import FoodBooking from '../../models/Booking/FoodBooking.model.js';
import FoodItem from '../../models/Food/FoodMenu.Model.js';
import User from '../../models/Auth/User.Model.js';
import PDFDocument from 'pdfkit';

/**
 * Generate Food Provider Booking Report
 */
export const generateFoodBookingReport = async (req, res) => {
  try {
    const providerId = req.user.userId;
    const { 
      start_date, 
      end_date, 
      status, 
      format = 'json',
      include_details = 'true'
    } = req.query;

    // Build filter
    const filter = { provider_id: providerId };
    
    if (start_date || end_date) {
      filter.createdAt = {};
      if (start_date) filter.createdAt.$gte = new Date(start_date);
      if (end_date) filter.createdAt.$lte = new Date(end_date);
    }
    
    if (status && status !== 'all') {
      filter.status = status;
    }

    // Fetch bookings with population
    const bookings = await FoodBooking.find(filter)
      .populate('tourist_id', 'name email contact_number')
      .populate('items.menu_item_id', 'name price category')
      .sort({ createdAt: -1 });

    // Calculate statistics
    const stats = {
      total_orders: bookings.length,
      pending_orders: bookings.filter(b => b.status === 'pending').length,
      confirmed_orders: bookings.filter(b => b.status === 'confirmed').length,
      preparing_orders: bookings.filter(b => b.status === 'preparing').length,
      delivered_orders: bookings.filter(b => b.status === 'delivered').length,
      cancelled_orders: bookings.filter(b => b.status === 'cancelled').length,
      total_revenue: bookings
        .filter(b => ['confirmed', 'preparing', 'delivered'].includes(b.status))
        .reduce((sum, b) => sum + (b.total_amount || 0), 0),
      average_order_value: 0
    };

    if (stats.total_orders > 0) {
      stats.average_order_value = stats.total_revenue / stats.total_orders;
    }

    // Monthly breakdown
    const monthlyStats = {};
    bookings.forEach(booking => {
      const month = booking.createdAt.toISOString().slice(0, 7);
      if (!monthlyStats[month]) {
        monthlyStats[month] = {
          count: 0,
          revenue: 0,
          delivered: 0
        };
      }
      monthlyStats[month].count++;
      if (['confirmed', 'preparing', 'delivered'].includes(booking.status)) {
        monthlyStats[month].revenue += booking.total_amount || 0;
      }
      if (booking.status === 'delivered') {
        monthlyStats[month].delivered++;
      }
    });

    // Popular items analysis
    const itemStats = {};
    bookings.forEach(booking => {
      booking.items.forEach(item => {
        const itemName = item.menu_item_id?.name || item.name || 'Unknown Item';
        if (!itemStats[itemName]) {
          itemStats[itemName] = {
            quantity: 0,
            revenue: 0,
            orders: 0
          };
        }
        itemStats[itemName].quantity += item.quantity;
        itemStats[itemName].revenue += (item.price * item.quantity);
        itemStats[itemName].orders++;
      });
    });

    const popularItems = Object.entries(itemStats)
      .map(([name, data]) => ({ item_name: name, ...data }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10);

    const reportData = {
      report_type: 'food_provider_booking_report',
      generated_at: new Date(),
      period: {
        start_date: start_date || 'All time',
        end_date: end_date || 'All time'
      },
      provider_info: {
        id: providerId,
        name: req.user.name || 'Food Provider'
      },
      summary: stats,
      monthly_breakdown: monthlyStats,
      popular_items: popularItems,
      bookings: include_details === 'true' ? bookings : []
    };

    if (format === 'pdf') {
      return generatePDFReport(res, reportData, 'food_provider_booking_report');
    }

    res.json({
      success: true,
      data: reportData
    });

  } catch (error) {
    console.error('Error generating food booking report:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating food booking report',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Report generation failed'
    });
  }
};

/**
 * Generate Food Provider Income Report
 */
export const generateFoodIncomeReport = async (req, res) => {
  try {
    const providerId = req.user.userId;
    const { 
      start_date, 
      end_date, 
      format = 'json'
    } = req.query;

    // Build filter for delivered orders only
    const filter = { 
      provider_id: providerId,
      status: { $in: ['confirmed', 'preparing', 'delivered'] }
    };
    
    if (start_date || end_date) {
      filter.createdAt = {};
      if (start_date) filter.createdAt.$gte = new Date(start_date);
      if (end_date) filter.createdAt.$lte = new Date(end_date);
    }

    // Fetch revenue bookings
    const bookings = await FoodBooking.find(filter)
      .populate('tourist_id', 'name')
      .populate('items.menu_item_id', 'name category')
      .sort({ createdAt: -1 });

    // Calculate income statistics
    const totalIncome = bookings.reduce((sum, b) => sum + (b.total_amount || 0), 0);
    const subtotalIncome = bookings.reduce((sum, b) => sum + (b.subtotal || 0), 0);
    const deliveryFees = bookings.reduce((sum, b) => sum + (b.delivery_fee || 0), 0);
    const taxes = bookings.reduce((sum, b) => sum + (b.tax || 0), 0);

    // Monthly income breakdown
    const monthlyIncome = {};
    bookings.forEach(booking => {
      const month = booking.createdAt.toISOString().slice(0, 7);
      if (!monthlyIncome[month]) {
        monthlyIncome[month] = {
          total: 0,
          subtotal: 0,
          delivery_fees: 0,
          taxes: 0,
          order_count: 0
        };
      }
      monthlyIncome[month].total += booking.total_amount || 0;
      monthlyIncome[month].subtotal += booking.subtotal || 0;
      monthlyIncome[month].delivery_fees += booking.delivery_fee || 0;
      monthlyIncome[month].taxes += booking.tax || 0;
      monthlyIncome[month].order_count++;
    });

    // Category income breakdown
    const categoryIncome = {};
    bookings.forEach(booking => {
      booking.items.forEach(item => {
        const category = item.menu_item_id?.category || 'Other';
        if (!categoryIncome[category]) {
          categoryIncome[category] = {
            revenue: 0,
            quantity: 0,
            orders: 0
          };
        }
        categoryIncome[category].revenue += (item.price * item.quantity);
        categoryIncome[category].quantity += item.quantity;
        categoryIncome[category].orders++;
      });
    });

    const topCategories = Object.entries(categoryIncome)
      .map(([category, data]) => ({
        category,
        ...data,
        average_per_order: data.revenue / data.orders
      }))
      .sort((a, b) => b.revenue - a.revenue);

    const reportData = {
      report_type: 'food_provider_income_report',
      generated_at: new Date(),
      period: {
        start_date: start_date || 'All time',
        end_date: end_date || 'All time'
      },
      provider_info: {
        id: providerId,
        name: req.user.name || 'Food Provider'
      },
      income_summary: {
        total_income: totalIncome,
        subtotal_income: subtotalIncome,
        delivery_fees: deliveryFees,
        taxes: taxes,
        total_orders: bookings.length,
        average_per_order: bookings.length > 0 ? totalIncome / bookings.length : 0
      },
      monthly_income: monthlyIncome,
      category_breakdown: topCategories,
      recent_orders: bookings.slice(0, 20).map(booking => ({
        order_number: booking.order_number,
        tourist_name: booking.tourist_id?.name,
        items_count: booking.items.length,
        amount: booking.total_amount,
        status: booking.status,
        date: booking.createdAt
      }))
    };

    if (format === 'pdf') {
      return generatePDFReport(res, reportData, 'food_provider_income_report');
    }

    res.json({
      success: true,
      data: reportData
    });

  } catch (error) {
    console.error('Error generating food income report:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating food income report',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Report generation failed'
    });
  }
};

/**
 * Generate Menu Performance Report
 */
export const generateMenuPerformanceReport = async (req, res) => {
  try {
    const providerId = req.user.userId;
    const { format = 'json' } = req.query;

    // Get all menu items for this provider
    const menuItems = await FoodItem.find({ provider_id: providerId });

    // Get all orders for analysis
    const bookings = await FoodBooking.find({ 
      provider_id: providerId,
      status: { $in: ['confirmed', 'preparing', 'delivered'] }
    });

    // Analyze each menu item performance
    const itemPerformance = menuItems.map(item => {
      let totalQuantity = 0;
      let totalRevenue = 0;
      let orderCount = 0;

      bookings.forEach(booking => {
        booking.items.forEach(orderItem => {
          if (orderItem.menu_item_id && orderItem.menu_item_id.toString() === item._id.toString()) {
            totalQuantity += orderItem.quantity;
            totalRevenue += (orderItem.price * orderItem.quantity);
            orderCount++;
          }
        });
      });

      return {
        item_id: item._id,
        item_name: item.name,
        category: item.category,
        price: item.price,
        is_available: item.is_available,
        total_quantity_sold: totalQuantity,
        total_revenue: totalRevenue,
        order_count: orderCount,
        average_per_order: orderCount > 0 ? totalQuantity / orderCount : 0
      };
    });

    // Sort by revenue
    itemPerformance.sort((a, b) => b.total_revenue - a.total_revenue);

    // Category summary
    const categoryStats = {};
    itemPerformance.forEach(item => {
      if (!categoryStats[item.category]) {
        categoryStats[item.category] = {
          items_count: 0,
          total_revenue: 0,
          total_quantity: 0,
          avg_price: 0
        };
      }
      categoryStats[item.category].items_count++;
      categoryStats[item.category].total_revenue += item.total_revenue;
      categoryStats[item.category].total_quantity += item.total_quantity_sold;
    });

    // Calculate average prices
    Object.keys(categoryStats).forEach(category => {
      const categoryItems = itemPerformance.filter(item => item.category === category);
      categoryStats[category].avg_price = categoryItems.reduce((sum, item) => sum + item.price, 0) / categoryItems.length;
    });

    const reportData = {
      report_type: 'food_provider_menu_report',
      generated_at: new Date(),
      provider_info: {
        id: providerId,
        name: req.user.name || 'Food Provider'
      },
      summary: {
        total_menu_items: menuItems.length,
        active_items: menuItems.filter(item => item.is_available).length,
        total_categories: Object.keys(categoryStats).length,
        total_menu_revenue: itemPerformance.reduce((sum, item) => sum + item.total_revenue, 0)
      },
      category_stats: categoryStats,
      item_performance: itemPerformance,
      top_performers: itemPerformance.slice(0, 10),
      low_performers: itemPerformance.filter(item => item.total_quantity_sold === 0)
    };

    if (format === 'pdf') {
      return generatePDFReport(res, reportData, 'food_provider_menu_report');
    }

    res.json({
      success: true,
      data: reportData
    });

  } catch (error) {
    console.error('Error generating menu performance report:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating menu performance report',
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
    if (reportType === 'food_provider_booking_report') {
      generateFoodBookingPDF(doc, data);
    } else if (reportType === 'food_provider_income_report') {
      generateFoodIncomePDF(doc, data);
    } else if (reportType === 'food_provider_menu_report') {
      generateMenuPerformancePDF(doc, data);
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

const generateFoodBookingPDF = (doc, data) => {
  // Header
  doc.fontSize(20).text('Food Provider Booking Report', 50, 50);
  doc.fontSize(12).text(`Generated: ${data.generated_at.toLocaleDateString()}`, 50, 80);
  doc.text(`Period: ${data.period.start_date} to ${data.period.end_date}`, 50, 95);
  doc.text(`Provider: ${data.provider_info.name}`, 50, 110);

  // Summary
  doc.fontSize(16).text('Summary', 50, 140);
  let yPos = 160;
  
  const summaryItems = [
    ['Total Orders', data.summary.total_orders],
    ['Pending Orders', data.summary.pending_orders],
    ['Confirmed Orders', data.summary.confirmed_orders],
    ['Preparing Orders', data.summary.preparing_orders],
    ['Delivered Orders', data.summary.delivered_orders],
    ['Cancelled Orders', data.summary.cancelled_orders],
    ['Total Revenue', `$${data.summary.total_revenue.toFixed(2)}`],
    ['Average Order Value', `$${data.summary.average_order_value.toFixed(2)}`]
  ];

  summaryItems.forEach(([label, value]) => {
    doc.fontSize(12).text(`${label}: ${value}`, 50, yPos);
    yPos += 20;
  });

  // Popular Items
  if (data.popular_items.length > 0) {
    yPos += 20;
    doc.fontSize(16).text('Popular Items', 50, yPos);
    yPos += 20;

    data.popular_items.slice(0, 5).forEach((item, index) => {
      doc.fontSize(12).text(
        `${index + 1}. ${item.item_name}: ${item.quantity} sold, $${item.revenue.toFixed(2)}`, 
        50, yPos
      );
      yPos += 15;
    });
  }
};

const generateFoodIncomePDF = (doc, data) => {
  // Header
  doc.fontSize(20).text('Food Provider Income Report', 50, 50);
  doc.fontSize(12).text(`Generated: ${data.generated_at.toLocaleDateString()}`, 50, 80);
  doc.text(`Period: ${data.period.start_date} to ${data.period.end_date}`, 50, 95);
  doc.text(`Provider: ${data.provider_info.name}`, 50, 110);

  // Income Summary
  doc.fontSize(16).text('Income Summary', 50, 140);
  let yPos = 160;
  
  const incomeItems = [
    ['Total Income', `$${data.income_summary.total_income.toFixed(2)}`],
    ['Subtotal Income', `$${data.income_summary.subtotal_income.toFixed(2)}`],
    ['Delivery Fees', `$${data.income_summary.delivery_fees.toFixed(2)}`],
    ['Taxes', `$${data.income_summary.taxes.toFixed(2)}`],
    ['Total Orders', data.income_summary.total_orders],
    ['Average per Order', `$${data.income_summary.average_per_order.toFixed(2)}`]
  ];

  incomeItems.forEach(([label, value]) => {
    doc.fontSize(12).text(`${label}: ${value}`, 50, yPos);
    yPos += 20;
  });

  // Category Breakdown
  if (data.category_breakdown.length > 0) {
    yPos += 20;
    doc.fontSize(16).text('Top Categories by Revenue', 50, yPos);
    yPos += 20;

    data.category_breakdown.slice(0, 5).forEach((cat, index) => {
      doc.fontSize(12).text(
        `${index + 1}. ${cat.category}: $${cat.revenue.toFixed(2)} (${cat.quantity} items)`, 
        50, yPos
      );
      yPos += 15;
    });
  }
};

const generateMenuPerformancePDF = (doc, data) => {
  // Header
  doc.fontSize(20).text('Food Provider Menu Performance Report', 50, 50);
  doc.fontSize(12).text(`Generated: ${data.generated_at.toLocaleDateString()}`, 50, 80);
  doc.text(`Provider: ${data.provider_info.name}`, 50, 95);

  // Summary
  doc.fontSize(16).text('Summary', 50, 125);
  let yPos = 145;
  
  const summaryItems = [
    ['Total Menu Items', data.summary.total_menu_items],
    ['Active Items', data.summary.active_items],
    ['Total Categories', data.summary.total_categories],
    ['Total Menu Revenue', `$${data.summary.total_menu_revenue.toFixed(2)}`]
  ];

  summaryItems.forEach(([label, value]) => {
    doc.fontSize(12).text(`${label}: ${value}`, 50, yPos);
    yPos += 20;
  });

  // Top Performers
  yPos += 20;
  doc.fontSize(16).text('Top Performing Items', 50, yPos);
  yPos += 20;

  data.top_performers.slice(0, 10).forEach((item, index) => {
    doc.fontSize(12).text(
      `${index + 1}. ${item.item_name} - $${item.total_revenue.toFixed(2)} (${item.total_quantity_sold} sold)`, 
      50, yPos
    );
    yPos += 15;
  });
};

export default {
  generateFoodBookingReport,
  generateFoodIncomeReport,
  generateMenuPerformanceReport
};