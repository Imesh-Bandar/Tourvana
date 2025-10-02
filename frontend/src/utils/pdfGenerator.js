/**
 * PDF Generator Utility
 * 
 * Generates PDF documents for bookings using jsPDF library.
 * Creates professional, well-formatted booking receipts/confirmations.
 */

import { 
  formatBookingDate, 
  formatBookingTime, 
  getBookingStatusConfig,
  generateBookingReference 
} from './bookingHelpers';

/**
 * Generate and download booking PDF
 * @param {object} booking - Booking data
 * @param {string} userRole - 'tourist' or 'provider'
 */
export const generateBookingPDF = async (booking, userRole = 'tourist') => {
  // Dynamically import jsPDF to reduce bundle size
  const jsPDF = (await import('jspdf')).default;
  
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;
  const pageHeight = doc.internal.pageSize.height;
  let yPos = 20;
  
  const statusConfig = getBookingStatusConfig(booking.status);
  const bookingRef = generateBookingReference(booking._id);

  // Helper function to add text with wrapping
  const addText = (text, x, y, options = {}) => {
    const maxWidth = options.maxWidth || pageWidth - 40;
    const fontSize = options.fontSize || 10;
    const fontStyle = options.fontStyle || 'normal';
    const align = options.align || 'left';
    
    doc.setFontSize(fontSize);
    doc.setFont('helvetica', fontStyle);
    
    if (align === 'center') {
      doc.text(text, pageWidth / 2, y, { maxWidth, align: 'center' });
    } else if (align === 'right') {
      doc.text(text, pageWidth - 20, y, { maxWidth, align: 'right' });
    } else {
      doc.text(text, x, y, { maxWidth });
    }
    
    return fontSize * 0.5; // Return approximate line height
  };

  // Header with gradient effect (simulated with rectangles)
  doc.setFillColor(249, 115, 22); // Orange
  doc.rect(0, 0, pageWidth, 35, 'F');
  
  // Company name / Title
  doc.setTextColor(255, 255, 255);
  addText('BOOKING CONFIRMATION', pageWidth / 2, 15, { 
    fontSize: 20, 
    fontStyle: 'bold', 
    align: 'center' 
  });
  addText('Tourvana Tourism Platform', pageWidth / 2, 25, { 
    fontSize: 12, 
    align: 'center' 
  });
  
  yPos = 45;
  doc.setTextColor(0, 0, 0);

  // Booking Reference
  doc.setFillColor(243, 244, 246); // Light gray
  doc.rect(20, yPos, pageWidth - 40, 15, 'F');
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(`Booking Reference: ${bookingRef}`, 25, yPos + 10);
  
  yPos += 25;

  // Status Badge
  let statusColor = [156, 163, 175]; // Gray
  if (booking.status === 'approved' || booking.status === 'confirmed') {
    statusColor = [34, 197, 94]; // Green
  } else if (booking.status === 'pending') {
    statusColor = [234, 179, 8]; // Yellow
  } else if (booking.status === 'rejected' || booking.status === 'cancelled') {
    statusColor = [239, 68, 68]; // Red
  }
  
  doc.setFillColor(...statusColor);
  doc.roundedRect(20, yPos, 40, 8, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(statusConfig.label.toUpperCase(), 23, yPos + 5.5);
  
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`Created: ${formatBookingDate(booking.createdAt || booking.created_at)}`, pageWidth - 20, yPos + 5.5, { align: 'right' });
  
  yPos += 20;

  // Customer Information Section
  doc.setFillColor(249, 115, 22); // Orange
  doc.rect(20, yPos, pageWidth - 40, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(userRole === 'provider' ? 'CUSTOMER INFORMATION' : 'YOUR INFORMATION', 25, yPos + 5.5);
  
  yPos += 15;
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  
  // Customer details
  const customerData = [
    ['Full Name:', booking.contact_name],
    ['Email:', booking.contact_email],
    ['Phone:', booking.contact_phone]
  ];
  
  if (userRole === 'tourist' && booking.provider_id) {
    customerData.push(['Provider:', booking.provider_id.name || 'N/A']);
  }
  
  customerData.forEach(([label, value]) => {
    doc.setFont('helvetica', 'bold');
    doc.text(label, 25, yPos);
    doc.setFont('helvetica', 'normal');
    doc.text(value || 'N/A', 60, yPos);
    yPos += 7;
  });
  
  yPos += 5;

  // Service Details Section
  doc.setFillColor(249, 115, 22);
  doc.rect(20, yPos, pageWidth - 40, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('SERVICE DETAILS', 25, yPos + 5.5);
  
  yPos += 15;
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  
  const serviceData = [
    ['Booking Date:', formatBookingDate(booking.booking_date)],
    ['Time:', booking.start_time ? `${formatBookingTime(booking.start_time)}${booking.end_time ? ` - ${formatBookingTime(booking.end_time)}` : ''}` : 'N/A'],
    ['Number of Guests:', `${booking.number_of_people} ${booking.number_of_people === 1 ? 'person' : 'people'}`],
    ['Location:', booking.location || 'N/A']
  ];
  
  serviceData.forEach(([label, value]) => {
    doc.setFont('helvetica', 'bold');
    doc.text(label, 25, yPos);
    doc.setFont('helvetica', 'normal');
    const textLines = doc.splitTextToSize(value, pageWidth - 90);
    doc.text(textLines, 60, yPos);
    yPos += 7 * textLines.length;
  });
  
  yPos += 5;

  // Special Requests
  if (booking.special_requests) {
    doc.setFillColor(243, 244, 246);
    doc.rect(20, yPos, pageWidth - 40, 8, 'F');
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('SPECIAL REQUESTS', 25, yPos + 5.5);
    
    yPos += 13;
    doc.setFont('helvetica', 'normal');
    const requestLines = doc.splitTextToSize(booking.special_requests, pageWidth - 50);
    doc.text(requestLines, 25, yPos);
    yPos += 7 * requestLines.length + 10;
  }

  // Provider Response
  if (booking.provider_response && booking.status !== 'pending') {
    // Check if we need a new page
    if (yPos > pageHeight - 60) {
      doc.addPage();
      yPos = 20;
    }
    
    let responseColor = [243, 244, 246]; // Gray
    if (booking.status === 'approved') responseColor = [220, 252, 231]; // Light green
    else if (booking.status === 'rejected') responseColor = [254, 226, 226]; // Light red
    
    doc.setFillColor(...responseColor);
    doc.rect(20, yPos, pageWidth - 40, 8, 'F');
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('PROVIDER RESPONSE', 25, yPos + 5.5);
    
    yPos += 13;
    doc.setFont('helvetica', 'normal');
    const responseLines = doc.splitTextToSize(booking.provider_response, pageWidth - 50);
    doc.text(responseLines, 25, yPos);
    yPos += 7 * responseLines.length + 5;
    
    if (booking.response_date) {
      doc.setFontSize(8);
      doc.setTextColor(100, 100, 100);
      doc.text(`Responded on ${formatBookingDate(booking.response_date)}`, 25, yPos);
      yPos += 10;
    }
    doc.setTextColor(0, 0, 0);
  }

  // Pricing Section
  if (yPos > pageHeight - 50) {
    doc.addPage();
    yPos = 20;
  }
  
  doc.setFillColor(255, 237, 213); // Light orange
  doc.rect(20, yPos, pageWidth - 40, 40, 'F');
  
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('PRICING BREAKDOWN', 25, yPos + 8);
  
  yPos += 15;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  
  // Pricing details
  doc.text('Estimated Price:', 25, yPos);
  doc.text(`$${(booking.estimated_price || 0).toFixed(2)}`, pageWidth - 25, yPos, { align: 'right' });
  yPos += 7;
  
  if (booking.final_price && booking.final_price !== booking.estimated_price) {
    doc.setFont('helvetica', 'bold');
    doc.text('Final Price:', 25, yPos);
    doc.setTextColor(249, 115, 22);
    doc.text(`$${(booking.final_price || 0).toFixed(2)}`, pageWidth - 25, yPos, { align: 'right' });
    doc.setTextColor(0, 0, 0);
    yPos += 10;
  } else {
    yPos += 3;
  }
  
  // Total line
  doc.setLineWidth(0.5);
  doc.line(25, yPos, pageWidth - 25, yPos);
  yPos += 7;
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('TOTAL AMOUNT:', 25, yPos);
  doc.setTextColor(249, 115, 22);
  doc.text(`$${(booking.final_price || booking.estimated_price || 0).toFixed(2)}`, pageWidth - 25, yPos, { align: 'right' });
  doc.setTextColor(0, 0, 0);
  
  yPos += 15;

  // Footer
  yPos = pageHeight - 30;
  doc.setLineWidth(0.3);
  doc.setDrawColor(200, 200, 200);
  doc.line(20, yPos, pageWidth - 20, yPos);
  
  yPos += 7;
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.setFont('helvetica', 'normal');
  doc.text('Thank you for choosing Tourvana Tourism Platform', pageWidth / 2, yPos, { align: 'center' });
  yPos += 5;
  doc.text('For support, contact us at support@tourvana.com', pageWidth / 2, yPos, { align: 'center' });
  yPos += 5;
  doc.text(`Generated on ${new Date().toLocaleString()}`, pageWidth / 2, yPos, { align: 'center' });

  // Save the PDF
  const filename = `booking-${bookingRef}-${Date.now()}.pdf`;
  doc.save(filename);
};

/**
 * Generate booking receipt PDF (simplified version)
 * @param {object} booking - Booking data
 */
export const generateBookingReceipt = async (booking) => {
  const jsPDF = (await import('jspdf')).default;
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;
  let yPos = 20;

  const bookingRef = generateBookingReference(booking._id);

  // Header
  doc.setFillColor(249, 115, 22);
  doc.rect(0, 0, pageWidth, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('RECEIPT', pageWidth / 2, 20, { align: 'center' });

  yPos = 45;
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`Receipt #: ${bookingRef}`, 20, yPos);
  doc.text(`Date: ${formatBookingDate(new Date())}`, pageWidth - 20, yPos, { align: 'right' });

  yPos += 15;

  // Simple table-like structure
  const receiptData = [
    ['Service Date', formatBookingDate(booking.booking_date)],
    ['Customer', booking.contact_name],
    ['Guests', `${booking.number_of_people}`],
    ['Amount Paid', `$${(booking.final_price || booking.estimated_price || 0).toFixed(2)}`]
  ];

  receiptData.forEach(([label, value]) => {
    doc.setFont('helvetica', 'normal');
    doc.text(label, 20, yPos);
    doc.setFont('helvetica', 'bold');
    doc.text(value, pageWidth - 20, yPos, { align: 'right' });
    yPos += 10;
  });

  // Save
  doc.save(`receipt-${bookingRef}.pdf`);
};

/**
 * Batch download multiple bookings as PDF
 * @param {Array} bookings - Array of booking objects
 * @param {string} userRole - User role
 */
export const generateBatchBookingPDF = async (bookings, userRole = 'tourist') => {
  const jsPDF = (await import('jspdf')).default;
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;

  // Cover page
  doc.setFillColor(249, 115, 22);
  doc.rect(0, 0, pageWidth, 50, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('BOOKING REPORT', pageWidth / 2, 30, { align: 'center' });
  
  doc.setFontSize(12);
  doc.text(`Total Bookings: ${bookings.length}`, pageWidth / 2, 42, { align: 'center' });

  let yPos = 70;
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);

  bookings.forEach((booking, index) => {
    if (yPos > 250) {
      doc.addPage();
      yPos = 20;
    }

    const bookingRef = generateBookingReference(booking._id);
    const statusConfig = getBookingStatusConfig(booking.status);

    doc.setFont('helvetica', 'bold');
    doc.text(`${index + 1}. ${bookingRef}`, 20, yPos);
    doc.setFont('helvetica', 'normal');
    doc.text(booking.contact_name, 80, yPos);
    doc.text(formatBookingDate(booking.booking_date), 130, yPos);
    doc.text(statusConfig.label, pageWidth - 30, yPos, { align: 'right' });
    
    yPos += 8;
  });

  doc.save(`bookings-report-${Date.now()}.pdf`);
};

export default {
  generateBookingPDF,
  generateBookingReceipt,
  generateBatchBookingPDF
};
