import TourBooking from '../../models/Booking/TourBooking.Model.js';
import EventBooking from '../../models/EventBookings/EventBooking.js';
import FoodBooking from '../../models/Booking/FoodBooking.model.js';
import RoomBooking from '../../models/Hotel_Manager/room_booking.js';
import PDFDocument from 'pdfkit';
import { Readable } from 'stream';

/**
 * Universal Report Generator Controller
 * Generates reports for all provider types
 */

// Generate Tour Guide Booking Report
export const generateTourGuideReport = async (req, res) => {
  try {
    const guideId = req.user.id;
    const { start_date, end_date, format = 'pdf' } = req.query;

    // Build query
    const query = { tour_guide_id: guideId };
    if (start_date || end_date) {
      query.start_date = {};
      if (start_date) query.start_date.$gte = new Date(start_date);
      if (end_date) query.start_date.$lte = new Date(end_date);
    }

    // Fetch bookings
    const bookings = await TourBooking.find(query)
      .populate('tourist_id', 'name email')
      .sort({ start_date: -1 });

    // Calculate statistics
    const stats = {
      totalBookings: bookings.length,
      confirmedBookings: bookings.filter(b => b.status === 'confirmed').length,
      completedBookings: bookings.filter(b => b.status === 'completed').length,
      cancelledBookings: bookings.filter(b => b.status === 'cancelled').length,
      totalRevenue: bookings
        .filter(b => ['confirmed', 'completed'].includes(b.status))
        .reduce((sum, b) => sum + (b.total_amount || 0), 0),
      averageBookingValue: 0,
      totalGuests: bookings.reduce((sum, b) => sum + (b.number_of_people || 0), 0),
    };

    stats.averageBookingValue = stats.totalBookings > 0 
      ? stats.totalRevenue / stats.totalBookings 
      : 0;

    if (format === 'pdf') {
      return generatePDFReport(res, {
        title: 'Tour Guide Booking Report',
        subtitle: `Report Period: ${start_date || 'All Time'} to ${end_date || 'Present'}`,
        stats,
        bookings,
        type: 'tour_guide'
      });
    }

    // Return JSON format
    res.json({
      success: true,
      data: {
        stats,
        bookings,
        period: { start_date, end_date }
      }
    });

  } catch (error) {
    console.error('Error generating tour guide report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate report',
      error: error.message
    });
  }
};

// Generate Event Manager Report
export const generateEventManagerReport = async (req, res) => {
  try {
    const managerId = req.user.id;
    const { start_date, end_date, format = 'pdf', event_id } = req.query;

    // Build query
    const query = { event_manager_id: managerId };
    if (event_id) query.event_id = event_id;
    if (start_date || end_date) {
      query.createdAt = {};
      if (start_date) query.createdAt.$gte = new Date(start_date);
      if (end_date) query.createdAt.$lte = new Date(end_date);
    }

    // Fetch bookings
    const bookings = await EventBooking.find(query)
      .populate('tourist_id', 'name email')
      .populate('event_id', 'title event_date location')
      .sort({ createdAt: -1 });

    // Calculate statistics
    const stats = {
      totalBookings: bookings.length,
      confirmedBookings: bookings.filter(b => b.status === 'confirmed').length,
      checkedInBookings: bookings.filter(b => b.status === 'checked_in').length,
      totalRevenue: bookings
        .filter(b => ['confirmed', 'checked_in', 'completed'].includes(b.status))
        .reduce((sum, b) => sum + (b.total_amount || 0), 0),
      totalTickets: bookings.reduce((sum, b) => sum + (b.number_of_tickets || 0), 0),
    };

    if (format === 'pdf') {
      return generatePDFReport(res, {
        title: 'Event Manager Booking Report',
        subtitle: event_id ? 'Event Specific Report' : 'All Events Report',
        stats,
        bookings,
        type: 'event_manager'
      });
    }

    res.json({
      success: true,
      data: {
        stats,
        bookings,
        period: { start_date, end_date }
      }
    });

  } catch (error) {
    console.error('Error generating event manager report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate report',
      error: error.message
    });
  }
};

// Generate Food Provider Income Report
export const generateFoodProviderReport = async (req, res) => {
  try {
    const providerId = req.user.id;
    const { start_date, end_date, format = 'pdf' } = req.query;

    // Build query
    const query = { provider_id: providerId };
    if (start_date || end_date) {
      query.booking_date = {};
      if (start_date) query.booking_date.$gte = new Date(start_date);
      if (end_date) query.booking_date.$lte = new Date(end_date);
    }

    // Fetch bookings
    const bookings = await FoodBooking.find(query)
      .populate('tourist_id', 'name email')
      .sort({ booking_date: -1 });

    // Calculate statistics
    const stats = {
      totalOrders: bookings.length,
      confirmedOrders: bookings.filter(b => b.status === 'confirmed').length,
      completedOrders: bookings.filter(b => b.status === 'completed').length,
      cancelledOrders: bookings.filter(b => b.status === 'cancelled').length,
      totalRevenue: bookings
        .filter(b => ['confirmed', 'completed', 'delivered'].includes(b.status))
        .reduce((sum, b) => sum + (b.total_amount || 0), 0),
      averageOrderValue: 0,
      deliveryOrders: bookings.filter(b => b.service_type === 'delivery').length,
      dineInOrders: bookings.filter(b => b.service_type === 'dine_in').length,
    };

    stats.averageOrderValue = stats.totalOrders > 0 
      ? stats.totalRevenue / stats.totalOrders 
      : 0;

    if (format === 'pdf') {
      return generatePDFReport(res, {
        title: 'Food Provider Income Report',
        subtitle: `Report Period: ${start_date || 'All Time'} to ${end_date || 'Present'}`,
        stats,
        bookings,
        type: 'food_provider'
      });
    }

    res.json({
      success: true,
      data: {
        stats,
        bookings,
        period: { start_date, end_date }
      }
    });

  } catch (error) {
    console.error('Error generating food provider report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate report',
      error: error.message
    });
  }
};

// Generate Hotel Manager Income Report
export const generateHotelManagerReport = async (req, res) => {
  try {
    const managerId = req.user.id;
    const { start_date, end_date, format = 'pdf' } = req.query;

    // Build query
    const query = { manager_id: managerId };
    if (start_date || end_date) {
      query.check_in_date = {};
      if (start_date) query.check_in_date.$gte = new Date(start_date);
      if (end_date) query.check_in_date.$lte = new Date(end_date);
    }

    // Fetch bookings
    const bookings = await RoomBooking.find(query)
      .populate('tourist_id', 'name email')
      .populate('room_id', 'room_type price_per_night')
      .sort({ check_in_date: -1 });

    // Calculate statistics
    const stats = {
      totalBookings: bookings.length,
      confirmedBookings: bookings.filter(b => b.status === 'confirmed').length,
      checkedInGuests: bookings.filter(b => b.status === 'checked_in').length,
      checkedOutGuests: bookings.filter(b => b.status === 'checked_out').length,
      cancelledBookings: bookings.filter(b => b.status === 'cancelled').length,
      totalRevenue: bookings
        .filter(b => ['confirmed', 'checked_in', 'checked_out'].includes(b.status))
        .reduce((sum, b) => sum + (b.total_amount || 0), 0),
      totalNights: bookings.reduce((sum, b) => sum + (b.number_of_nights || 0), 0),
      totalGuests: bookings.reduce((sum, b) => sum + (b.number_of_guests || 0), 0),
      averageBookingValue: 0,
      averageStayDuration: 0,
    };

    stats.averageBookingValue = stats.totalBookings > 0 
      ? stats.totalRevenue / stats.totalBookings 
      : 0;
    stats.averageStayDuration = stats.totalBookings > 0 
      ? stats.totalNights / stats.totalBookings 
      : 0;

    if (format === 'pdf') {
      return generatePDFReport(res, {
        title: 'Hotel Manager Income Report',
        subtitle: `Report Period: ${start_date || 'All Time'} to ${end_date || 'Present'}`,
        stats,
        bookings,
        type: 'hotel_manager'
      });
    }

    res.json({
      success: true,
      data: {
        stats,
        bookings,
        period: { start_date, end_date }
      }
    });

  } catch (error) {
    console.error('Error generating hotel manager report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate report',
      error: error.message
    });
  }
};

// Helper function to generate PDF report
const generatePDFReport = (res, data) => {
  try {
    const doc = new PDFDocument({ margin: 50 });
    
    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="report-${Date.now()}.pdf"`);
    
    // Pipe PDF to response
    doc.pipe(res);

    // Add header
    doc.fontSize(20).text(data.title, { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(12).text(data.subtitle, { align: 'center' });
    doc.moveDown(1);
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown(1);

    // Add statistics section
    doc.fontSize(16).text('Summary Statistics', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(11);

    const { stats } = data;
    
    if (data.type === 'tour_guide') {
      doc.text(`Total Bookings: ${stats.totalBookings}`);
      doc.text(`Confirmed Bookings: ${stats.confirmedBookings}`);
      doc.text(`Completed Bookings: ${stats.completedBookings}`);
      doc.text(`Cancelled Bookings: ${stats.cancelledBookings}`);
      doc.text(`Total Revenue: $${stats.totalRevenue.toFixed(2)}`);
      doc.text(`Average Booking Value: $${stats.averageBookingValue.toFixed(2)}`);
      doc.text(`Total Guests Served: ${stats.totalGuests}`);
    } else if (data.type === 'event_manager') {
      doc.text(`Total Bookings: ${stats.totalBookings}`);
      doc.text(`Confirmed Bookings: ${stats.confirmedBookings}`);
      doc.text(`Checked In: ${stats.checkedInBookings}`);
      doc.text(`Total Revenue: $${stats.totalRevenue.toFixed(2)}`);
      doc.text(`Total Tickets Sold: ${stats.totalTickets}`);
    } else if (data.type === 'food_provider') {
      doc.text(`Total Orders: ${stats.totalOrders}`);
      doc.text(`Confirmed Orders: ${stats.confirmedOrders}`);
      doc.text(`Completed Orders: ${stats.completedOrders}`);
      doc.text(`Cancelled Orders: ${stats.cancelledOrders}`);
      doc.text(`Total Revenue: $${stats.totalRevenue.toFixed(2)}`);
      doc.text(`Average Order Value: $${stats.averageOrderValue.toFixed(2)}`);
      doc.text(`Delivery Orders: ${stats.deliveryOrders}`);
      doc.text(`Dine-In Orders: ${stats.dineInOrders}`);
    } else if (data.type === 'hotel_manager') {
      doc.text(`Total Bookings: ${stats.totalBookings}`);
      doc.text(`Confirmed Bookings: ${stats.confirmedBookings}`);
      doc.text(`Checked In Guests: ${stats.checkedInGuests}`);
      doc.text(`Checked Out Guests: ${stats.checkedOutGuests}`);
      doc.text(`Total Revenue: $${stats.totalRevenue.toFixed(2)}`);
      doc.text(`Average Booking Value: $${stats.averageBookingValue.toFixed(2)}`);
      doc.text(`Total Nights Booked: ${stats.totalNights}`);
      doc.text(`Total Guests: ${stats.totalGuests}`);
      doc.text(`Average Stay Duration: ${stats.averageStayDuration.toFixed(1)} nights`);
    }

    doc.moveDown(2);

    // Add bookings details section
    doc.fontSize(16).text('Booking Details', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(9);

    if (data.bookings && data.bookings.length > 0) {
      // Table headers
      const tableTop = doc.y;
      const col1 = 50;
      const col2 = 150;
      const col3 = 300;
      const col4 = 450;

      doc.font('Helvetica-Bold');
      doc.text('Booking #', col1, tableTop);
      doc.text('Customer', col2, tableTop);
      doc.text('Status', col3, tableTop);
      doc.text('Amount', col4, tableTop);
      doc.font('Helvetica');

      let yPosition = tableTop + 20;

      // Add bookings (limit to first 30 for PDF size)
      const displayBookings = data.bookings.slice(0, 30);
      displayBookings.forEach((booking) => {
        if (yPosition > 700) {
          doc.addPage();
          yPosition = 50;
        }

        const bookingNum = booking.booking_number || booking.order_number || 'N/A';
        const customerName = booking.tourist_id?.name || booking.contact_name || 'N/A';
        const status = booking.status || 'N/A';
        const amount = `$${(booking.total_amount || 0).toFixed(2)}`;

        doc.text(bookingNum, col1, yPosition, { width: 90 });
        doc.text(customerName, col2, yPosition, { width: 140 });
        doc.text(status, col3, yPosition, { width: 140 });
        doc.text(amount, col4, yPosition, { width: 90 });

        yPosition += 20;
      });

      if (data.bookings.length > 30) {
        doc.moveDown(1);
        doc.text(`... and ${data.bookings.length - 30} more bookings`, { align: 'center', italics: true });
      }
    } else {
      doc.text('No bookings found for the selected period.', { align: 'center' });
    }

    // Add footer
    doc.moveDown(2);
    doc.fontSize(8).text(
      `Report generated on ${new Date().toLocaleString()}`,
      { align: 'center' }
    );

    // Finalize PDF
    doc.end();

  } catch (error) {
    console.error('Error generating PDF:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate PDF report',
      error: error.message
    });
  }
};

// Export ticket orders for events (Event Manager specific)
export const exportEventTicketOrders = async (req, res) => {
  try {
    const { event_id } = req.params;
    const { format = 'pdf' } = req.query;

    // Fetch bookings for specific event
    const bookings = await EventBooking.find({ event_id })
      .populate('tourist_id', 'name email phone')
      .populate('event_id', 'title event_date location')
      .sort({ createdAt: -1 });

    if (bookings.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No ticket orders found for this event'
      });
    }

    const event = bookings[0].event_id;

    if (format === 'pdf') {
      const doc = new PDFDocument({ margin: 50 });
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="event-tickets-${event_id}.pdf"`);
      
      doc.pipe(res);

      // Header
      doc.fontSize(20).text('Event Ticket Orders', { align: 'center' });
      doc.moveDown(0.5);
      doc.fontSize(14).text(event?.title || 'Event', { align: 'center' });
      doc.fontSize(10).text(`Date: ${event?.event_date ? new Date(event.event_date).toLocaleDateString() : 'TBD'}`, { align: 'center' });
      doc.fontSize(10).text(`Location: ${event?.location || 'TBD'}`, { align: 'center' });
      doc.moveDown(1);
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(1);

      // Summary
      doc.fontSize(12).text(`Total Orders: ${bookings.length}`);
      doc.text(`Total Tickets: ${bookings.reduce((sum, b) => sum + b.number_of_tickets, 0)}`);
      doc.moveDown(1);

      // Table
      doc.fontSize(9);
      const tableTop = doc.y;
      const col1 = 50;
      const col2 = 150;
      const col3 = 280;
      const col4 = 380;
      const col5 = 480;

      doc.font('Helvetica-Bold');
      doc.text('Order #', col1, tableTop);
      doc.text('Customer', col2, tableTop);
      doc.text('Email', col3, tableTop);
      doc.text('Tickets', col4, tableTop);
      doc.text('Status', col5, tableTop);
      doc.font('Helvetica');

      let yPosition = tableTop + 20;

      bookings.forEach((booking) => {
        if (yPosition > 700) {
          doc.addPage();
          yPosition = 50;
        }

        doc.text(booking.booking_number || 'N/A', col1, yPosition, { width: 90 });
        doc.text(booking.tourist_id?.name || 'N/A', col2, yPosition, { width: 120 });
        doc.text(booking.tourist_id?.email || 'N/A', col3, yPosition, { width: 90 });
        doc.text(String(booking.number_of_tickets), col4, yPosition, { width: 90 });
        doc.text(booking.status, col5, yPosition, { width: 60 });

        yPosition += 20;
      });

      doc.moveDown(2);
      doc.fontSize(8).text(
        `Report generated on ${new Date().toLocaleString()}`,
        { align: 'center' }
      );

      doc.end();
      return;
    }

    // CSV format
    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="event-tickets-${event_id}.csv"`);
      
      let csv = 'Order Number,Customer Name,Email,Phone,Tickets,Status,Total Amount\n';
      bookings.forEach((booking) => {
        csv += `"${booking.booking_number || 'N/A'}",`;
        csv += `"${booking.tourist_id?.name || 'N/A'}",`;
        csv += `"${booking.tourist_id?.email || 'N/A'}",`;
        csv += `"${booking.tourist_id?.phone || 'N/A'}",`;
        csv += `"${booking.number_of_tickets}",`;
        csv += `"${booking.status}",`;
        csv += `"$${(booking.total_amount || 0).toFixed(2)}"\n`;
      });
      
      return res.send(csv);
    }

    // JSON format (default)
    res.json({
      success: true,
      data: {
        event: event,
        orders: bookings,
        summary: {
          totalOrders: bookings.length,
          totalTickets: bookings.reduce((sum, b) => sum + b.number_of_tickets, 0)
        }
      }
    });

  } catch (error) {
    console.error('Error exporting ticket orders:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export ticket orders',
      error: error.message
    });
  }
};
