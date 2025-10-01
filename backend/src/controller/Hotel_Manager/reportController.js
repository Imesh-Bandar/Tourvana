import HotelRoomBooking from '../../models/Booking/HotelRoomBooking.model.js';
import Room from '../../models/Hotel_Manager/hotel_rooms.model.js';
import Package from '../../models/Hotel_Manager/room_package.model.js';
import User from '../../models/Auth/User.Model.js';
import PDFDocument from 'pdfkit';

/**
 * Generate Hotel Manager Booking Report
 */
export const generateHotelBookingReport = async (req, res) => {
  try {
    const managerId = req.user.userId;
    const { 
      start_date, 
      end_date, 
      status, 
      format = 'json',
      include_details = 'true'
    } = req.query;

    // Build filter
    const filter = { hotel_manager_id: managerId };
    
    if (start_date || end_date) {
      filter.createdAt = {};
      if (start_date) filter.createdAt.$gte = new Date(start_date);
      if (end_date) filter.createdAt.$lte = new Date(end_date);
    }
    
    if (status && status !== 'all') {
      filter.status = status;
    }

    // Fetch bookings with population
    const bookings = await HotelRoomBooking.find(filter)
      .populate('tourist_id', 'name email contact_number')
      .populate('rooms.room_id', 'room_type price_per_night')
      .populate('package_id', 'name package_type price_per_night')
      .sort({ createdAt: -1 });

    // Calculate statistics
    const stats = {
      total_bookings: bookings.length,
      pending_bookings: bookings.filter(b => b.status === 'pending').length,
      confirmed_bookings: bookings.filter(b => b.status === 'confirmed').length,
      checked_in_bookings: bookings.filter(b => b.status === 'checked_in').length,
      checked_out_bookings: bookings.filter(b => b.status === 'checked_out').length,
      cancelled_bookings: bookings.filter(b => b.status === 'cancelled').length,
      total_nights: bookings.reduce((sum, b) => sum + (b.number_of_nights || 0), 0),
      total_guests: bookings.reduce((sum, b) => sum + (b.number_of_guests || 0), 0),
      total_revenue: bookings
        .filter(b => ['confirmed', 'checked_in', 'checked_out'].includes(b.status))
        .reduce((sum, b) => sum + (b.total_amount || 0), 0),
      average_booking_value: 0
    };

    if (stats.total_bookings > 0) {
      stats.average_booking_value = stats.total_revenue / stats.total_bookings;
    }

    // Monthly breakdown
    const monthlyStats = {};
    bookings.forEach(booking => {
      const month = booking.createdAt.toISOString().slice(0, 7);
      if (!monthlyStats[month]) {
        monthlyStats[month] = {
          count: 0,
          revenue: 0,
          nights: 0,
          guests: 0
        };
      }
      monthlyStats[month].count++;
      monthlyStats[month].nights += booking.number_of_nights || 0;
      monthlyStats[month].guests += booking.number_of_guests || 0;
      if (['confirmed', 'checked_in', 'checked_out'].includes(booking.status)) {
        monthlyStats[month].revenue += booking.total_amount || 0;
      }
    });

    // Room type analysis
    const roomTypeStats = {};
    bookings.forEach(booking => {
      if (booking.booking_type === 'room' && booking.rooms) {
        booking.rooms.forEach(room => {
          const roomType = room.room_id?.room_type || room.room_type || 'Unknown';
          if (!roomTypeStats[roomType]) {
            roomTypeStats[roomType] = {
              bookings: 0,
              revenue: 0,
              nights: 0
            };
          }
          roomTypeStats[roomType].bookings++;
          roomTypeStats[roomType].nights += booking.number_of_nights || 0;
          if (['confirmed', 'checked_in', 'checked_out'].includes(booking.status)) {
            roomTypeStats[roomType].revenue += booking.total_amount || 0;
          }
        });
      } else if (booking.booking_type === 'package') {
        const packageType = booking.package_id?.package_type || 'Package';
        if (!roomTypeStats[packageType]) {
          roomTypeStats[packageType] = {
            bookings: 0,
            revenue: 0,
            nights: 0
          };
        }
        roomTypeStats[packageType].bookings++;
        roomTypeStats[packageType].nights += booking.number_of_nights || 0;
        if (['confirmed', 'checked_in', 'checked_out'].includes(booking.status)) {
          roomTypeStats[packageType].revenue += booking.total_amount || 0;
        }
      }
    });

    const reportData = {
      report_type: 'hotel_manager_booking_report',
      generated_at: new Date(),
      period: {
        start_date: start_date || 'All time',
        end_date: end_date || 'All time'
      },
      manager_info: {
        id: managerId,
        name: req.user.name || 'Hotel Manager'
      },
      summary: stats,
      monthly_breakdown: monthlyStats,
      room_type_breakdown: roomTypeStats,
      bookings: include_details === 'true' ? bookings : []
    };

    if (format === 'pdf') {
      return generatePDFReport(res, reportData, 'hotel_manager_booking_report');
    }

    res.json({
      success: true,
      data: reportData
    });

  } catch (error) {
    console.error('Error generating hotel booking report:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating hotel booking report',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Report generation failed'
    });
  }
};

/**
 * Generate Hotel Manager Income Report
 */
export const generateHotelIncomeReport = async (req, res) => {
  try {
    const managerId = req.user.userId;
    const { 
      start_date, 
      end_date, 
      format = 'json'
    } = req.query;

    // Build filter for revenue bookings only
    const filter = { 
      hotel_manager_id: managerId,
      status: { $in: ['confirmed', 'checked_in', 'checked_out'] }
    };
    
    if (start_date || end_date) {
      filter.createdAt = {};
      if (start_date) filter.createdAt.$gte = new Date(start_date);
      if (end_date) filter.createdAt.$lte = new Date(end_date);
    }

    // Fetch revenue bookings
    const bookings = await HotelRoomBooking.find(filter)
      .populate('tourist_id', 'name')
      .populate('rooms.room_id', 'room_type price_per_night')
      .populate('package_id', 'name package_type')
      .sort({ createdAt: -1 });

    // Calculate income statistics
    const totalIncome = bookings.reduce((sum, b) => sum + (b.total_amount || 0), 0);
    const roomCharges = bookings.reduce((sum, b) => sum + (b.room_charges || 0), 0);
    const serviceCharges = bookings.reduce((sum, b) => sum + (b.service_charges || 0), 0);
    const taxes = bookings.reduce((sum, b) => sum + (b.tax || 0), 0);
    const extraCharges = bookings.reduce((sum, b) => sum + (b.extra_charges || 0), 0);
    const totalNights = bookings.reduce((sum, b) => sum + (b.number_of_nights || 0), 0);

    // Monthly income breakdown
    const monthlyIncome = {};
    bookings.forEach(booking => {
      const month = booking.createdAt.toISOString().slice(0, 7);
      if (!monthlyIncome[month]) {
        monthlyIncome[month] = {
          total: 0,
          room_charges: 0,
          service_charges: 0,
          taxes: 0,
          extra_charges: 0,
          nights: 0,
          booking_count: 0
        };
      }
      monthlyIncome[month].total += booking.total_amount || 0;
      monthlyIncome[month].room_charges += booking.room_charges || 0;
      monthlyIncome[month].service_charges += booking.service_charges || 0;
      monthlyIncome[month].taxes += booking.tax || 0;
      monthlyIncome[month].extra_charges += booking.extra_charges || 0;
      monthlyIncome[month].nights += booking.number_of_nights || 0;
      monthlyIncome[month].booking_count++;
    });

    // Room type income analysis
    const roomTypeIncome = {};
    bookings.forEach(booking => {
      if (booking.booking_type === 'room' && booking.rooms) {
        booking.rooms.forEach(room => {
          const roomType = room.room_id?.room_type || room.room_type || 'Unknown';
          if (!roomTypeIncome[roomType]) {
            roomTypeIncome[roomType] = {
              total_income: 0,
              nights: 0,
              bookings: 0
            };
          }
          roomTypeIncome[roomType].total_income += booking.total_amount || 0;
          roomTypeIncome[roomType].nights += booking.number_of_nights || 0;
          roomTypeIncome[roomType].bookings++;
        });
      } else if (booking.booking_type === 'package') {
        const packageType = booking.package_id?.package_type || 'Package';
        if (!roomTypeIncome[packageType]) {
          roomTypeIncome[packageType] = {
            total_income: 0,
            nights: 0,
            bookings: 0
          };
        }
        roomTypeIncome[packageType].total_income += booking.total_amount || 0;
        roomTypeIncome[packageType].nights += booking.number_of_nights || 0;
        roomTypeIncome[packageType].bookings++;
      }
    });

    const topRoomTypes = Object.entries(roomTypeIncome)
      .map(([type, data]) => ({
        room_type: type,
        ...data,
        average_per_night: data.nights > 0 ? data.total_income / data.nights : 0
      }))
      .sort((a, b) => b.total_income - a.total_income);

    const reportData = {
      report_type: 'hotel_manager_income_report',
      generated_at: new Date(),
      period: {
        start_date: start_date || 'All time',
        end_date: end_date || 'All time'
      },
      manager_info: {
        id: managerId,
        name: req.user.name || 'Hotel Manager'
      },
      income_summary: {
        total_income: totalIncome,
        room_charges: roomCharges,
        service_charges: serviceCharges,
        taxes: taxes,
        extra_charges: extraCharges,
        total_nights: totalNights,
        total_bookings: bookings.length,
        average_per_booking: bookings.length > 0 ? totalIncome / bookings.length : 0,
        average_per_night: totalNights > 0 ? totalIncome / totalNights : 0
      },
      monthly_income: monthlyIncome,
      room_type_performance: topRoomTypes,
      recent_bookings: bookings.slice(0, 20).map(booking => ({
        booking_number: booking.booking_number,
        tourist_name: booking.tourist_id?.name,
        check_in: booking.check_in_date,
        check_out: booking.check_out_date,
        nights: booking.number_of_nights,
        amount: booking.total_amount,
        status: booking.status,
        date: booking.createdAt
      }))
    };

    if (format === 'pdf') {
      return generatePDFReport(res, reportData, 'hotel_manager_income_report');
    }

    res.json({
      success: true,
      data: reportData
    });

  } catch (error) {
    console.error('Error generating hotel income report:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating hotel income report',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Report generation failed'
    });
  }
};

/**
 * Generate Room Occupancy Report
 */
export const generateOccupancyReport = async (req, res) => {
  try {
    const managerId = req.user.userId;
    const { 
      start_date, 
      end_date, 
      format = 'json'
    } = req.query;

    // Get all rooms for this manager
    const rooms = await Room.find({ hotel_manager_id: managerId });

    // Build date range
    const startDate = start_date ? new Date(start_date) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // Default 30 days ago
    const endDate = end_date ? new Date(end_date) : new Date();

    // Get bookings in the date range
    const bookings = await HotelRoomBooking.find({
      hotel_manager_id: managerId,
      status: { $in: ['confirmed', 'checked_in', 'checked_out'] },
      $or: [
        { check_in_date: { $gte: startDate, $lte: endDate } },
        { check_out_date: { $gte: startDate, $lte: endDate } },
        { 
          check_in_date: { $lte: startDate },
          check_out_date: { $gte: endDate }
        }
      ]
    }).populate('rooms.room_id', 'room_type');

    // Calculate occupancy statistics
    const totalRooms = rooms.length;
    const totalDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    const totalRoomNights = totalRooms * totalDays;

    let occupiedRoomNights = 0;
    const roomTypeOccupancy = {};

    // Initialize room type stats
    rooms.forEach(room => {
      if (!roomTypeOccupancy[room.room_type]) {
        roomTypeOccupancy[room.room_type] = {
          total_rooms: 0,
          occupied_nights: 0,
          total_nights: 0,
          occupancy_rate: 0
        };
      }
      roomTypeOccupancy[room.room_type].total_rooms++;
      roomTypeOccupancy[room.room_type].total_nights += totalDays;
    });

    // Calculate occupied nights
    bookings.forEach(booking => {
      if (booking.booking_type === 'room' && booking.rooms) {
        booking.rooms.forEach(roomBooking => {
          const roomType = roomBooking.room_id?.room_type || 'Unknown';
          const nights = booking.number_of_nights || 0;
          const roomCount = roomBooking.number_of_rooms || 1;
          
          occupiedRoomNights += nights * roomCount;
          
          if (roomTypeOccupancy[roomType]) {
            roomTypeOccupancy[roomType].occupied_nights += nights * roomCount;
          }
        });
      }
    });

    // Calculate occupancy rates
    Object.keys(roomTypeOccupancy).forEach(roomType => {
      const stats = roomTypeOccupancy[roomType];
      stats.occupancy_rate = stats.total_nights > 0 ? (stats.occupied_nights / stats.total_nights) * 100 : 0;
    });

    const overallOccupancyRate = totalRoomNights > 0 ? (occupiedRoomNights / totalRoomNights) * 100 : 0;

    const reportData = {
      report_type: 'hotel_manager_occupancy_report',
      generated_at: new Date(),
      period: {
        start_date: startDate.toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0],
        total_days: totalDays
      },
      manager_info: {
        id: managerId,
        name: req.user.name || 'Hotel Manager'
      },
      occupancy_summary: {
        total_rooms: totalRooms,
        total_room_nights: totalRoomNights,
        occupied_room_nights: occupiedRoomNights,
        overall_occupancy_rate: overallOccupancyRate,
        total_bookings: bookings.length
      },
      room_type_occupancy: roomTypeOccupancy
    };

    if (format === 'pdf') {
      return generatePDFReport(res, reportData, 'hotel_manager_occupancy_report');
    }

    res.json({
      success: true,
      data: reportData
    });

  } catch (error) {
    console.error('Error generating occupancy report:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating occupancy report',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Report generation failed'
    });
  }
};

/**
 * Generate PDF Report
 */
const generatePDFReport = (res, data, reportType) => {
  try {
    const doc = new PDFDocument();
    const filename = `${reportType}_${Date.now()}.pdf`;
    
    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    // Pipe PDF to response
    doc.pipe(res);

    // Add content based on report type
    if (reportType === 'hotel_manager_booking_report') {
      generateHotelBookingPDF(doc, data);
    } else if (reportType === 'hotel_manager_income_report') {
      generateHotelIncomePDF(doc, data);
    } else if (reportType === 'hotel_manager_occupancy_report') {
      generateOccupancyPDF(doc, data);
    }

    doc.end();
  } catch (error) {
    console.error('Error generating PDF:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating PDF report'
    });
  }
};

const generateHotelBookingPDF = (doc, data) => {
  // Header
  doc.fontSize(20).text('Hotel Manager Booking Report', 50, 50);
  doc.fontSize(12).text(`Generated: ${data.generated_at.toLocaleDateString()}`, 50, 80);
  doc.text(`Period: ${data.period.start_date} to ${data.period.end_date}`, 50, 95);
  doc.text(`Manager: ${data.manager_info.name}`, 50, 110);

  // Summary
  doc.fontSize(16).text('Summary', 50, 140);
  let yPos = 160;
  
  const summaryItems = [
    ['Total Bookings', data.summary.total_bookings],
    ['Pending Bookings', data.summary.pending_bookings],
    ['Confirmed Bookings', data.summary.confirmed_bookings],
    ['Checked-in Bookings', data.summary.checked_in_bookings],
    ['Checked-out Bookings', data.summary.checked_out_bookings],
    ['Cancelled Bookings', data.summary.cancelled_bookings],
    ['Total Nights', data.summary.total_nights],
    ['Total Guests', data.summary.total_guests],
    ['Total Revenue', `$${data.summary.total_revenue.toFixed(2)}`]
  ];

  summaryItems.forEach(([label, value]) => {
    doc.fontSize(12).text(`${label}: ${value}`, 50, yPos);
    yPos += 20;
  });

  // Room Type Breakdown
  if (Object.keys(data.room_type_breakdown).length > 0) {
    yPos += 20;
    doc.fontSize(16).text('Room Type Performance', 50, yPos);
    yPos += 20;

    Object.entries(data.room_type_breakdown).forEach(([type, stats]) => {
      doc.fontSize(12).text(
        `${type}: ${stats.bookings} bookings, ${stats.nights} nights, $${stats.revenue.toFixed(2)}`, 
        50, yPos
      );
      yPos += 15;
    });
  }
};

const generateHotelIncomePDF = (doc, data) => {
  // Header
  doc.fontSize(20).text('Hotel Manager Income Report', 50, 50);
  doc.fontSize(12).text(`Generated: ${data.generated_at.toLocaleDateString()}`, 50, 80);
  doc.text(`Period: ${data.period.start_date} to ${data.period.end_date}`, 50, 95);
  doc.text(`Manager: ${data.manager_info.name}`, 50, 110);

  // Income Summary
  doc.fontSize(16).text('Income Summary', 50, 140);
  let yPos = 160;
  
  const incomeItems = [
    ['Total Income', `$${data.income_summary.total_income.toFixed(2)}`],
    ['Room Charges', `$${data.income_summary.room_charges.toFixed(2)}`],
    ['Service Charges', `$${data.income_summary.service_charges.toFixed(2)}`],
    ['Taxes', `$${data.income_summary.taxes.toFixed(2)}`],
    ['Extra Charges', `$${data.income_summary.extra_charges.toFixed(2)}`],
    ['Total Nights', data.income_summary.total_nights],
    ['Total Bookings', data.income_summary.total_bookings],
    ['Average per Booking', `$${data.income_summary.average_per_booking.toFixed(2)}`],
    ['Average per Night', `$${data.income_summary.average_per_night.toFixed(2)}`]
  ];

  incomeItems.forEach(([label, value]) => {
    doc.fontSize(12).text(`${label}: ${value}`, 50, yPos);
    yPos += 20;
  });

  // Top Room Types
  if (data.room_type_performance.length > 0) {
    yPos += 20;
    doc.fontSize(16).text('Top Room Types by Income', 50, yPos);
    yPos += 20;

    data.room_type_performance.slice(0, 5).forEach((type, index) => {
      doc.fontSize(12).text(
        `${index + 1}. ${type.room_type}: $${type.total_income.toFixed(2)} (${type.nights} nights)`, 
        50, yPos
      );
      yPos += 15;
    });
  }
};

const generateOccupancyPDF = (doc, data) => {
  // Header
  doc.fontSize(20).text('Hotel Manager Occupancy Report', 50, 50);
  doc.fontSize(12).text(`Generated: ${data.generated_at.toLocaleDateString()}`, 50, 80);
  doc.text(`Period: ${data.period.start_date} to ${data.period.end_date} (${data.period.total_days} days)`, 50, 95);
  doc.text(`Manager: ${data.manager_info.name}`, 50, 110);

  // Summary
  doc.fontSize(16).text('Occupancy Summary', 50, 140);
  let yPos = 160;
  
  const summaryItems = [
    ['Total Rooms', data.occupancy_summary.total_rooms],
    ['Total Room Nights Available', data.occupancy_summary.total_room_nights],
    ['Occupied Room Nights', data.occupancy_summary.occupied_room_nights],
    ['Overall Occupancy Rate', `${data.occupancy_summary.overall_occupancy_rate.toFixed(1)}%`],
    ['Total Bookings', data.occupancy_summary.total_bookings]
  ];

  summaryItems.forEach(([label, value]) => {
    doc.fontSize(12).text(`${label}: ${value}`, 50, yPos);
    yPos += 20;
  });

  // Room Type Occupancy
  yPos += 20;
  doc.fontSize(16).text('Room Type Occupancy', 50, yPos);
  yPos += 20;

  Object.entries(data.room_type_occupancy).forEach(([type, stats]) => {
    doc.fontSize(12).text(
      `${type}: ${stats.occupancy_rate.toFixed(1)}% (${stats.occupied_nights}/${stats.total_nights} nights)`, 
      50, yPos
    );
    yPos += 15;
  });
};

export default {
  generateHotelBookingReport,
  generateHotelIncomeReport,
  generateOccupancyReport
};