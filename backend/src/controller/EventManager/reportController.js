import EventBooking from '../../models/Booking/EventBooking.model.js';
import Event from '../../models/EventManager/Event.model.js';
import User from '../../models/Auth/User.Model.js';
import PDFDocument from 'pdfkit';

/**
 * Generate Event Manager Booking Report
 */
export const generateEventBookingReport = async (req, res) => {
  try {
    const managerId = req.user.userId;
    const { 
      start_date, 
      end_date, 
      status, 
      event_id,
      format = 'json',
      include_details = 'true'
    } = req.query;

    // Build filter
    const filter = { event_manager_id: managerId };
    
    if (start_date || end_date) {
      filter.createdAt = {};
      if (start_date) filter.createdAt.$gte = new Date(start_date);
      if (end_date) filter.createdAt.$lte = new Date(end_date);
    }
    
    if (status && status !== 'all') {
      filter.status = status;
    }

    if (event_id) {
      filter.event_id = event_id;
    }

    // Fetch bookings with population
    const bookings = await EventBooking.find(filter)
      .populate('tourist_id', 'name email contact_number')
      .populate('event_id', 'title event_date location capacity price')
      .sort({ createdAt: -1 });

    // Calculate statistics
    const stats = {
      total_bookings: bookings.length,
      pending_bookings: bookings.filter(b => b.status === 'pending').length,
      confirmed_bookings: bookings.filter(b => b.status === 'confirmed').length,
      checked_in_bookings: bookings.filter(b => b.status === 'checked_in').length,
      cancelled_bookings: bookings.filter(b => b.status === 'cancelled').length,
      total_tickets: bookings.reduce((sum, b) => sum + (b.number_of_tickets || 0), 0),
      total_revenue: bookings
        .filter(b => ['confirmed', 'checked_in'].includes(b.status))
        .reduce((sum, b) => sum + (b.total_amount || 0), 0),
      average_booking_value: 0
    };

    if (stats.total_bookings > 0) {
      stats.average_booking_value = stats.total_revenue / stats.total_bookings;
    }

    // Event breakdown
    const eventStats = {};
    bookings.forEach(booking => {
      const eventTitle = booking.event_id?.title || 'Unknown Event';
      if (!eventStats[eventTitle]) {
        eventStats[eventTitle] = {
          bookings: 0,
          tickets: 0,
          revenue: 0,
          event_id: booking.event_id?._id
        };
      }
      eventStats[eventTitle].bookings++;
      eventStats[eventTitle].tickets += booking.number_of_tickets || 0;
      if (['confirmed', 'checked_in'].includes(booking.status)) {
        eventStats[eventTitle].revenue += booking.total_amount || 0;
      }
    });

    const reportData = {
      report_type: 'event_manager_booking_report',
      generated_at: new Date(),
      period: {
        start_date: start_date || 'All time',
        end_date: end_date || 'All time'
      },
      manager_info: {
        id: managerId,
        name: req.user.name || 'Event Manager'
      },
      summary: stats,
      event_breakdown: eventStats,
      bookings: include_details === 'true' ? bookings : []
    };

    if (format === 'pdf') {
      return generatePDFReport(res, reportData, 'event_manager_booking_report');
    }

    res.json({
      success: true,
      data: reportData
    });

  } catch (error) {
    console.error('Error generating event booking report:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating event booking report',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Report generation failed'
    });
  }
};

/**
 * Generate Event Manager Income Report
 */
export const generateEventIncomeReport = async (req, res) => {
  try {
    const managerId = req.user.userId;
    const { 
      start_date, 
      end_date, 
      format = 'json'
    } = req.query;

    // Build filter for confirmed/checked-in bookings only
    const filter = { 
      event_manager_id: managerId,
      status: { $in: ['confirmed', 'checked_in'] }
    };
    
    if (start_date || end_date) {
      filter.createdAt = {};
      if (start_date) filter.createdAt.$gte = new Date(start_date);
      if (end_date) filter.createdAt.$lte = new Date(end_date);
    }

    // Fetch revenue bookings
    const bookings = await EventBooking.find(filter)
      .populate('tourist_id', 'name')
      .populate('event_id', 'title event_date location price')
      .sort({ createdAt: -1 });

    // Calculate income statistics
    const totalIncome = bookings.reduce((sum, b) => sum + (b.total_amount || 0), 0);
    const totalTickets = bookings.reduce((sum, b) => sum + (b.number_of_tickets || 0), 0);

    // Monthly income breakdown
    const monthlyIncome = {};
    bookings.forEach(booking => {
      const month = booking.createdAt.toISOString().slice(0, 7);
      if (!monthlyIncome[month]) {
        monthlyIncome[month] = {
          total: 0,
          tickets: 0,
          booking_count: 0
        };
      }
      monthlyIncome[month].total += booking.total_amount || 0;
      monthlyIncome[month].tickets += booking.number_of_tickets || 0;
      monthlyIncome[month].booking_count++;
    });

    // Top events by income
    const eventIncome = {};
    bookings.forEach(booking => {
      const eventTitle = booking.event_id?.title || 'Unknown Event';
      if (!eventIncome[eventTitle]) {
        eventIncome[eventTitle] = {
          total_income: 0,
          tickets_sold: 0,
          booking_count: 0,
          event_date: booking.event_id?.event_date
        };
      }
      eventIncome[eventTitle].total_income += booking.total_amount || 0;
      eventIncome[eventTitle].tickets_sold += booking.number_of_tickets || 0;
      eventIncome[eventTitle].booking_count++;
    });

    const topEvents = Object.entries(eventIncome)
      .map(([title, data]) => ({
        event_title: title,
        ...data,
        average_per_booking: data.total_income / data.booking_count
      }))
      .sort((a, b) => b.total_income - a.total_income)
      .slice(0, 10);

    const reportData = {
      report_type: 'event_manager_income_report',
      generated_at: new Date(),
      period: {
        start_date: start_date || 'All time',
        end_date: end_date || 'All time'
      },
      manager_info: {
        id: managerId,
        name: req.user.name || 'Event Manager'
      },
      income_summary: {
        total_income: totalIncome,
        total_tickets_sold: totalTickets,
        total_bookings: bookings.length,
        average_per_booking: bookings.length > 0 ? totalIncome / bookings.length : 0,
        average_per_ticket: totalTickets > 0 ? totalIncome / totalTickets : 0
      },
      monthly_income: monthlyIncome,
      top_events: topEvents,
      recent_bookings: bookings.slice(0, 20).map(booking => ({
        booking_id: booking.booking_id,
        tourist_name: booking.tourist_id?.name,
        event_title: booking.event_id?.title,
        tickets: booking.number_of_tickets,
        amount: booking.total_amount,
        status: booking.status,
        date: booking.createdAt
      }))
    };

    if (format === 'pdf') {
      return generatePDFReport(res, reportData, 'event_manager_income_report');
    }

    res.json({
      success: true,
      data: reportData
    });

  } catch (error) {
    console.error('Error generating event income report:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating event income report',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Report generation failed'
    });
  }
};

/**
 * Generate Ticket Order List for Specific Event (PDF)
 */
export const generateEventTicketList = async (req, res) => {
  try {
    const managerId = req.user.userId;
    const { eventId } = req.params;
    const { status = 'all' } = req.query;

    // Verify event belongs to this manager
    const event = await Event.findOne({ _id: eventId, organizer_id: managerId });
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found or unauthorized'
      });
    }

    // Build filter
    const filter = { 
      event_id: eventId,
      event_manager_id: managerId
    };

    if (status !== 'all') {
      filter.status = status;
    }

    // Fetch bookings
    const bookings = await EventBooking.find(filter)
      .populate('tourist_id', 'name email contact_number')
      .sort({ createdAt: -1 });

    const reportData = {
      report_type: 'event_ticket_list',
      generated_at: new Date(),
      event_info: {
        title: event.title,
        date: event.event_date,
        location: event.location,
        capacity: event.capacity
      },
      manager_info: {
        id: managerId,
        name: req.user.name || 'Event Manager'
      },
      summary: {
        total_bookings: bookings.length,
        total_tickets: bookings.reduce((sum, b) => sum + (b.number_of_tickets || 0), 0),
        confirmed_bookings: bookings.filter(b => b.status === 'confirmed').length,
        checked_in_bookings: bookings.filter(b => b.status === 'checked_in').length
      },
      bookings
    };

    // Always generate PDF for ticket lists
    return generatePDFReport(res, reportData, 'event_ticket_list');

  } catch (error) {
    console.error('Error generating event ticket list:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating event ticket list',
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
    if (reportType === 'event_manager_booking_report') {
      generateEventBookingPDF(doc, data);
    } else if (reportType === 'event_manager_income_report') {
      generateEventIncomePDF(doc, data);
    } else if (reportType === 'event_ticket_list') {
      generateTicketListPDF(doc, data);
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

const generateEventBookingPDF = (doc, data) => {
  // Header
  doc.fontSize(20).text('Event Manager Booking Report', 50, 50);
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
    ['Cancelled Bookings', data.summary.cancelled_bookings],
    ['Total Tickets', data.summary.total_tickets],
    ['Total Revenue', `$${data.summary.total_revenue.toFixed(2)}`]
  ];

  summaryItems.forEach(([label, value]) => {
    doc.fontSize(12).text(`${label}: ${value}`, 50, yPos);
    yPos += 20;
  });

  // Event breakdown
  if (Object.keys(data.event_breakdown).length > 0) {
    yPos += 20;
    doc.fontSize(16).text('Event Breakdown', 50, yPos);
    yPos += 20;

    Object.entries(data.event_breakdown).forEach(([event, stats]) => {
      doc.fontSize(12).text(
        `${event}: ${stats.bookings} bookings, ${stats.tickets} tickets, $${stats.revenue.toFixed(2)}`, 
        50, yPos
      );
      yPos += 15;
    });
  }
};

const generateEventIncomePDF = (doc, data) => {
  // Header
  doc.fontSize(20).text('Event Manager Income Report', 50, 50);
  doc.fontSize(12).text(`Generated: ${data.generated_at.toLocaleDateString()}`, 50, 80);
  doc.text(`Period: ${data.period.start_date} to ${data.period.end_date}`, 50, 95);
  doc.text(`Manager: ${data.manager_info.name}`, 50, 110);

  // Income Summary
  doc.fontSize(16).text('Income Summary', 50, 140);
  let yPos = 160;
  
  const incomeItems = [
    ['Total Income', `$${data.income_summary.total_income.toFixed(2)}`],
    ['Total Tickets Sold', data.income_summary.total_tickets_sold],
    ['Total Bookings', data.income_summary.total_bookings],
    ['Average per Booking', `$${data.income_summary.average_per_booking.toFixed(2)}`],
    ['Average per Ticket', `$${data.income_summary.average_per_ticket.toFixed(2)}`]
  ];

  incomeItems.forEach(([label, value]) => {
    doc.fontSize(12).text(`${label}: ${value}`, 50, yPos);
    yPos += 20;
  });

  // Top Events
  if (data.top_events.length > 0) {
    yPos += 20;
    doc.fontSize(16).text('Top Events by Income', 50, yPos);
    yPos += 20;

    data.top_events.slice(0, 5).forEach((event, index) => {
      doc.fontSize(12).text(
        `${index + 1}. ${event.event_title}: $${event.total_income.toFixed(2)} (${event.tickets_sold} tickets)`, 
        50, yPos
      );
      yPos += 15;
    });
  }
};

const generateTicketListPDF = (doc, data) => {
  // Header
  doc.fontSize(20).text('Event Ticket Order List', 50, 50);
  doc.fontSize(14).text(`Event: ${data.event_info.title}`, 50, 80);
  doc.fontSize(12).text(`Date: ${new Date(data.event_info.date).toLocaleDateString()}`, 50, 100);
  doc.text(`Location: ${data.event_info.location}`, 50, 115);
  doc.text(`Generated: ${data.generated_at.toLocaleDateString()}`, 50, 130);

  // Summary
  doc.fontSize(16).text('Summary', 50, 160);
  let yPos = 180;
  
  const summaryItems = [
    ['Total Bookings', data.summary.total_bookings],
    ['Total Tickets', data.summary.total_tickets],
    ['Confirmed Bookings', data.summary.confirmed_bookings],
    ['Checked-in Bookings', data.summary.checked_in_bookings]
  ];

  summaryItems.forEach(([label, value]) => {
    doc.fontSize(12).text(`${label}: ${value}`, 50, yPos);
    yPos += 20;
  });

  // Ticket List
  yPos += 20;
  doc.fontSize(16).text('Ticket Orders', 50, yPos);
  yPos += 20;

  // Table headers
  doc.fontSize(10)
     .text('Booking ID', 50, yPos)
     .text('Tourist Name', 150, yPos)
     .text('Email', 250, yPos)
     .text('Tickets', 350, yPos)
     .text('Status', 400, yPos)
     .text('Phone', 450, yPos);
  
  yPos += 15;
  doc.moveTo(50, yPos).lineTo(550, yPos).stroke();
  yPos += 10;

  // Booking rows
  data.bookings.forEach((booking) => {
    if (yPos > 750) { // New page if needed
      doc.addPage();
      yPos = 50;
    }

    doc.fontSize(9)
       .text(booking.booking_id || 'N/A', 50, yPos)
       .text(booking.tourist_id?.name || booking.contact_name || 'N/A', 150, yPos)
       .text(booking.tourist_id?.email || booking.contact_email || 'N/A', 250, yPos)
       .text(booking.number_of_tickets.toString(), 350, yPos)
       .text(booking.status, 400, yPos)
       .text(booking.tourist_id?.contact_number || booking.contact_phone || 'N/A', 450, yPos);
    
    yPos += 15;
  });
};

export default {
  generateEventBookingReport,
  generateEventIncomeReport,
  generateEventTicketList
};