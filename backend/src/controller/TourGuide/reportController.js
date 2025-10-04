import TourGuideBooking from '../../models/Booking/TourGuideBooking.model.js';
import TripPackage from '../../models/TourGuide/TripPackage.model.js';
import User from '../../models/Auth/User.Model.js';
import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';

/**
 * Generate Tour Guide Booking Report
 */
export const generateBookingReport = async (req, res) => {
  try {
    // Get manager ID from multiple possible sources
    const guideId = req.user.id || req.user._id || req.user.userId;
    console.log("Guide ID for report:", guideId);

    const {
      start_date,
      end_date,
      status,
      format = 'json',
      include_details = 'true'
    } = req.query;

    // Build filter
    const filter = {
      $or: [
        { tour_guide_id: guideId },
        { tour_guide_id: new mongoose.Types.ObjectId(guideId) }
      ]
    };

    // Add date filters if present
    if (start_date || end_date) {
      filter.createdAt = {};
      if (start_date) filter.createdAt.$gte = new Date(start_date);
      if (end_date) filter.createdAt.$lte = new Date(end_date);
    }

    if (status && status !== 'all') {
      filter.status = status;
    }

    console.log("Applied filter:", filter);

    // Fetch bookings with population
    const bookings = await TourGuideBooking.find(filter)
      .populate('tourist_id', 'name email contact_number')
      .populate('trip_package_id', 'package_name tour_type')
      .sort({ createdAt: -1 });

    console.log("Found bookings:", bookings.length);

    // Calculate statistics
    const stats = {
      total_bookings: bookings.length,
      pending_bookings: bookings.filter(b => b.status === 'pending').length,
      confirmed_bookings: bookings.filter(b => b.status === 'confirmed').length,
      completed_bookings: bookings.filter(b => b.status === 'completed').length,
      cancelled_bookings: bookings.filter(b => b.status === 'cancelled').length,
      total_revenue: bookings
        .filter(b => ['confirmed', 'in_progress', 'completed'].includes(b.status))
        .reduce((sum, b) => sum + (b.total_amount || 0), 0),
      average_booking_value: 0
    };

    if (stats.total_bookings > 0) {
      stats.average_booking_value = stats.total_revenue / stats.total_bookings;
    }

    // Monthly breakdown
    const monthlyStats = {};
    bookings.forEach(booking => {
      const month = booking.createdAt.toISOString().slice(0, 7); // YYYY-MM
      if (!monthlyStats[month]) {
        monthlyStats[month] = {
          count: 0,
          revenue: 0,
          completed: 0
        };
      }
      monthlyStats[month].count++;
      if (['confirmed', 'in_progress', 'completed'].includes(booking.status)) {
        monthlyStats[month].revenue += booking.total_amount || 0;
      }
      if (booking.status === 'completed') {
        monthlyStats[month].completed++;
      }
    });

    const reportData = {
      report_type: 'tour_guide_booking_report',
      generated_at: new Date(),
      period: {
        start_date: start_date || 'All time',
        end_date: end_date || 'All time'
      },
      guide_info: {
        id: guideId,
        name: req.user.name || 'Tour Guide'
      },
      summary: stats,
      monthly_breakdown: monthlyStats,
      bookings: include_details === 'true' ? bookings : []
    };

    if (format === 'pdf') {
      return generatePDFReport(res, reportData, 'tour_guide_booking_report');
    }

    res.json({
      success: true,
      data: reportData
    });

  } catch (error) {
    console.error("Error in generateBookingReport:", error);
    res.status(500).json({
      success: false,
      message: "Error generating booking report",
      error: error.message,
      guide_id: req.user?.id || req.user?._id || req.user?.userId
    });
  }
};

/**
 * Generate Tour Guide Income Report
 */
export const generateIncomeReport = async (req, res) => {
  try {
    // Get manager ID from multiple possible sources
    const guideId = req.user.id || req.user._id || req.user.userId;
    console.log("Guide ID for income report:", guideId);

    const {
      start_date,
      end_date,
      format = 'json'
    } = req.query;

    // Build filter for completed bookings only
    const filter = {
      $or: [
        { tour_guide_id: guideId },
        { tour_guide_id: new mongoose.Types.ObjectId(guideId) }
      ],
      status: { $in: ['confirmed', 'in_progress', 'completed'] }
    };

    if (start_date || end_date) {
      filter.createdAt = {};
      if (start_date) filter.createdAt.$gte = new Date(start_date);
      if (end_date) filter.createdAt.$lte = new Date(end_date);
    }

    console.log("Applied filter:", filter);

    // Fetch revenue bookings
    const bookings = await TourGuideBooking.find(filter)
      .populate('tourist_id', 'name')
      .populate('trip_package_id', 'package_name')
      .sort({ createdAt: -1 });

    console.log("Found bookings:", bookings.length);

    // Calculate income statistics
    const totalIncome = bookings.reduce((sum, b) => sum + (b.total_amount || 0), 0);
    const packageIncome = bookings
      .filter(b => b.booking_type === 'package')
      .reduce((sum, b) => sum + (b.total_amount || 0), 0);
    const customIncome = bookings
      .filter(b => b.booking_type === 'custom')
      .reduce((sum, b) => sum + (b.total_amount || 0), 0);

    // Monthly income breakdown
    const monthlyIncome = {};
    bookings.forEach(booking => {
      const month = booking.createdAt.toISOString().slice(0, 7);
      if (!monthlyIncome[month]) {
        monthlyIncome[month] = {
          total: 0,
          package_bookings: 0,
          custom_bookings: 0,
          booking_count: 0
        };
      }
      monthlyIncome[month].total += booking.total_amount || 0;
      monthlyIncome[month].booking_count++;
      if (booking.booking_type === 'package') {
        monthlyIncome[month].package_bookings += booking.total_amount || 0;
      } else {
        monthlyIncome[month].custom_bookings += booking.total_amount || 0;
      }
    });

    // Top destinations by income
    const destinationIncome = {};
    bookings.forEach(booking => {
      const destination = booking.destination;
      if (!destinationIncome[destination]) {
        destinationIncome[destination] = {
          total_income: 0,
          booking_count: 0
        };
      }
      destinationIncome[destination].total_income += booking.total_amount || 0;
      destinationIncome[destination].booking_count++;
    });

    const topDestinations = Object.entries(destinationIncome)
      .map(([destination, data]) => ({
        destination,
        ...data,
        average_per_booking: data.total_income / data.booking_count
      }))
      .sort((a, b) => b.total_income - a.total_income)
      .slice(0, 10);

    const reportData = {
      report_type: 'tour_guide_income_report',
      generated_at: new Date(),
      period: {
        start_date: start_date || 'All time',
        end_date: end_date || 'All time'
      },
      guide_info: {
        id: guideId,
        name: req.user.name || 'Tour Guide'
      },
      income_summary: {
        total_income: totalIncome,
        package_income: packageIncome,
        custom_income: customIncome,
        total_bookings: bookings.length,
        average_per_booking: bookings.length > 0 ? totalIncome / bookings.length : 0
      },
      monthly_income: monthlyIncome,
      top_destinations: topDestinations,
      recent_bookings: bookings.slice(0, 20).map(booking => ({
        booking_number: booking.booking_number,
        tourist_name: booking.tourist_id?.name,
        destination: booking.destination,
        amount: booking.total_amount,
        booking_type: booking.booking_type,
        status: booking.status,
        date: booking.createdAt
      }))
    };

    if (format === 'pdf') {
      return generatePDFReport(res, reportData, 'tour_guide_income_report');
    }

    res.json({
      success: true,
      data: reportData
    });

  } catch (error) {
    console.error("Error in generateIncomeReport:", error);
    res.status(500).json({
      success: false,
      message: "Error generating income report",
      error: error.message,
      guide_id: req.user?.id || req.user?._id || req.user?.userId
    });
  }
};

/**
 * Generate Package Performance Report
 */
export const generatePackageReport = async (req, res) => {
  try {
    // Get manager ID from multiple possible sources
    const guideId = req.user.id || req.user._id || req.user.userId;
    console.log("Guide ID for package report:", guideId);

    // Update filter to handle both string and ObjectId
    const packagesFilter = {
      $or: [
        { tour_guide_id: guideId },
        { tour_guide_id: new mongoose.Types.ObjectId(guideId) }
      ]
    };

    const packages = await TripPackage.find(packagesFilter);
    console.log("Found packages:", packages.length);

    // Get bookings for each package
    const packageStats = await Promise.all(
      packages.map(async (pkg) => {
        const bookings = await TourGuideBooking.find({
          tour_guide_id: guideId,
          trip_package_id: pkg._id
        });

        const completedBookings = bookings.filter(b => b.status === 'completed');
        const totalRevenue = bookings
          .filter(b => ['confirmed', 'in_progress', 'completed'].includes(b.status))
          .reduce((sum, b) => sum + (b.total_amount || 0), 0);

        return {
          package_id: pkg._id,
          package_name: pkg.package_name,
          destination: pkg.destination,
          price_per_person: pkg.price_per_person,
          total_bookings: bookings.length,
          completed_bookings: completedBookings.length,
          total_revenue: totalRevenue,
          average_rating: pkg.average_rating || 0,
          total_reviews: pkg.total_reviews || 0,
          is_active: pkg.is_active,
          conversion_rate: bookings.length > 0 ? (completedBookings.length / bookings.length) * 100 : 0
        };
      })
    );

    // Sort by total revenue
    packageStats.sort((a, b) => b.total_revenue - a.total_revenue);

    const reportData = {
      report_type: 'tour_guide_package_report',
      generated_at: new Date(),
      guide_info: {
        id: guideId,
        name: req.user.name || 'Tour Guide'
      },
      summary: {
        total_packages: packages.length,
        active_packages: packages.filter(p => p.is_active).length,
        total_package_revenue: packageStats.reduce((sum, p) => sum + p.total_revenue, 0),
        total_package_bookings: packageStats.reduce((sum, p) => sum + p.total_bookings, 0),
        average_package_rating: packageStats.reduce((sum, p) => sum + p.average_rating, 0) / packageStats.length || 0
      },
      package_performance: packageStats
    };

    if (format === 'pdf') {
      return generatePDFReport(res, reportData, 'tour_guide_package_report');
    }

    res.json({
      success: true,
      data: reportData
    });

  } catch (error) {
    console.error("Error in generatePackageReport:", error);
    res.status(500).json({
      success: false,
      message: "Error generating package report",
      error: error.message,
      guide_id: req.user?.id || req.user?._id || req.user?.userId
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
    if (reportType === 'tour_guide_booking_report') {
      generateBookingPDF(doc, data);
    } else if (reportType === 'tour_guide_income_report') {
      generateIncomePDF(doc, data);
    } else if (reportType === 'tour_guide_package_report') {
      generatePackagePDF(doc, data);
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

const generateBookingPDF = (doc, data) => {
  // Header
  doc.fontSize(20).text('Tour Guide Booking Report', 50, 50);
  doc.fontSize(12).text(`Generated: ${data.generated_at.toLocaleDateString()}`, 50, 80);
  doc.text(`Period: ${data.period.start_date} to ${data.period.end_date}`, 50, 95);
  doc.text(`Guide: ${data.guide_info.name}`, 50, 110);

  // Summary
  doc.fontSize(16).text('Summary', 50, 140);
  let yPos = 160;

  const summaryItems = [
    ['Total Bookings', data.summary.total_bookings],
    ['Pending Bookings', data.summary.pending_bookings],
    ['Confirmed Bookings', data.summary.confirmed_bookings],
    ['Completed Bookings', data.summary.completed_bookings],
    ['Cancelled Bookings', data.summary.cancelled_bookings],
    ['Total Revenue', `$${data.summary.total_revenue.toFixed(2)}`],
    ['Average Booking Value', `$${data.summary.average_booking_value.toFixed(2)}`]
  ];

  summaryItems.forEach(([label, value]) => {
    doc.fontSize(12).text(`${label}: ${value}`, 50, yPos);
    yPos += 20;
  });

  // Monthly breakdown
  if (Object.keys(data.monthly_breakdown).length > 0) {
    yPos += 20;
    doc.fontSize(16).text('Monthly Breakdown', 50, yPos);
    yPos += 20;

    Object.entries(data.monthly_breakdown).forEach(([month, stats]) => {
      doc.fontSize(12).text(`${month}: ${stats.count} bookings, $${stats.revenue.toFixed(2)} revenue`, 50, yPos);
      yPos += 15;
    });
  }
};

const generateIncomePDF = (doc, data) => {
  // Header
  doc.fontSize(20).text('Tour Guide Income Report', 50, 50);
  doc.fontSize(12).text(`Generated: ${data.generated_at.toLocaleDateString()}`, 50, 80);
  doc.text(`Period: ${data.period.start_date} to ${data.period.end_date}`, 50, 95);
  doc.text(`Guide: ${data.guide_info.name}`, 50, 110);

  // Income Summary
  doc.fontSize(16).text('Income Summary', 50, 140);
  let yPos = 160;

  const incomeItems = [
    ['Total Income', `$${data.income_summary.total_income.toFixed(2)}`],
    ['Package Income', `$${data.income_summary.package_income.toFixed(2)}`],
    ['Custom Tour Income', `$${data.income_summary.custom_income.toFixed(2)}`],
    ['Total Bookings', data.income_summary.total_bookings],
    ['Average per Booking', `$${data.income_summary.average_per_booking.toFixed(2)}`]
  ];

  incomeItems.forEach(([label, value]) => {
    doc.fontSize(12).text(`${label}: ${value}`, 50, yPos);
    yPos += 20;
  });

  // Top Destinations
  if (data.top_destinations.length > 0) {
    yPos += 20;
    doc.fontSize(16).text('Top Destinations by Income', 50, yPos);
    yPos += 20;

    data.top_destinations.slice(0, 5).forEach((dest, index) => {
      doc.fontSize(12).text(
        `${index + 1}. ${dest.destination}: $${dest.total_income.toFixed(2)} (${dest.booking_count} bookings)`,
        50, yPos
      );
      yPos += 15;
    });
  }
};

const generatePackagePDF = (doc, data) => {
  // Header
  doc.fontSize(20).text('Tour Guide Package Performance Report', 50, 50);
  doc.fontSize(12).text(`Generated: ${data.generated_at.toLocaleDateString()}`, 50, 80);
  doc.text(`Guide: ${data.guide_info.name}`, 50, 95);

  // Summary
  doc.fontSize(16).text('Summary', 50, 125);
  let yPos = 145;

  const summaryItems = [
    ['Total Packages', data.summary.total_packages],
    ['Active Packages', data.summary.active_packages],
    ['Total Package Revenue', `$${data.summary.total_package_revenue.toFixed(2)}`],
    ['Total Package Bookings', data.summary.total_package_bookings],
    ['Average Package Rating', data.summary.average_package_rating.toFixed(1)]
  ];

  summaryItems.forEach(([label, value]) => {
    doc.fontSize(12).text(`${label}: ${value}`, 50, yPos);
    yPos += 20;
  });

  // Package Performance
  yPos += 20;
  doc.fontSize(16).text('Package Performance', 50, yPos);
  yPos += 20;

  data.package_performance.slice(0, 10).forEach((pkg, index) => {
    doc.fontSize(12).text(
      `${index + 1}. ${pkg.package_name} - $${pkg.total_revenue.toFixed(2)} (${pkg.total_bookings} bookings)`,
      50, yPos
    );
    yPos += 15;
  });
};

export default {
  generateBookingReport,
  generateIncomeReport,
  generatePackageReport
};