/**
 * CSV Export Utility
 * 
 * Functions for exporting data to CSV format
 */

/**
 * Converts an array of objects to CSV format and triggers download
 * 
 * @param {Array} data - Array of objects to export
 * @param {string} filename - Base filename for the download (without extension)
 * @param {Array} columns - Optional array of column definitions [{key: 'field', label: 'Header'}]
 */
export const exportToCSV = (data, filename, columns = null) => {
  if (!data || data.length === 0) {
    alert('No data to export');
    return;
  }

  try {
    // Determine columns
    const cols = columns || Object.keys(data[0]).map(key => ({ key, label: key }));
    
    // Create CSV header row
    const headers = cols.map(col => escapeCSVValue(col.label)).join(',');
    
    // Create CSV data rows
    const rows = data.map(row => 
      cols.map(col => {
        const value = getNestedValue(row, col.key);
        return escapeCSVValue(value);
      }).join(',')
    );

    // Combine headers and rows
    const csvContent = [headers, ...rows].join('\n');

    // Create and trigger download
    downloadCSV(csvContent, filename);
  } catch (error) {
    console.error('Error exporting to CSV:', error);
    alert('Failed to export data to CSV');
  }
};

/**
 * Escapes a value for CSV format
 * Handles commas, quotes, and newlines
 * 
 * @param {any} value - Value to escape
 * @returns {string} Escaped CSV value
 */
const escapeCSVValue = (value) => {
  if (value === null || value === undefined) {
    return '';
  }

  // Convert to string
  let str = String(value);

  // Handle dates
  if (value instanceof Date) {
    str = value.toISOString();
  }

  // Handle objects/arrays
  if (typeof value === 'object' && !(value instanceof Date)) {
    str = JSON.stringify(value);
  }

  // Escape quotes
  str = str.replace(/"/g, '""');

  // Wrap in quotes if contains comma, quote, or newline
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    str = `"${str}"`;
  }

  return str;
};

/**
 * Gets nested value from object using dot notation
 * 
 * @param {object} obj - Object to get value from
 * @param {string} path - Dot-notation path (e.g., 'user.name')
 * @returns {any} Value at path or undefined
 */
const getNestedValue = (obj, path) => {
  return path.split('.').reduce((current, key) => current?.[key], obj);
};

/**
 * Creates a blob and triggers browser download
 * 
 * @param {string} csvContent - CSV content string
 * @param {string} filename - Base filename
 */
const downloadCSV = (csvContent, filename) => {
  // Add BOM for Excel UTF-8 support
  const BOM = '\uFEFF';
  const csvWithBOM = BOM + csvContent;
  
  // Create blob
  const blob = new Blob([csvWithBOM], { type: 'text/csv;charset=utf-8;' });
  
  // Create download link
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  // Set attributes
  const timestamp = new Date().toISOString().split('T')[0];
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${timestamp}.csv`);
  link.style.visibility = 'hidden';
  
  // Trigger download
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  // Clean up
  URL.revokeObjectURL(url);
};

/**
 * Export table data to CSV
 * Useful for exporting data directly from a table element
 * 
 * @param {HTMLTableElement} tableElement - Table DOM element
 * @param {string} filename - Base filename
 */
export const exportTableToCSV = (tableElement, filename) => {
  if (!tableElement) {
    alert('Table element not found');
    return;
  }

  try {
    const rows = Array.from(tableElement.querySelectorAll('tr'));
    
    const csvContent = rows.map(row => {
      const cells = Array.from(row.querySelectorAll('th, td'));
      return cells.map(cell => escapeCSVValue(cell.textContent.trim())).join(',');
    }).join('\n');

    downloadCSV(csvContent, filename);
  } catch (error) {
    console.error('Error exporting table to CSV:', error);
    alert('Failed to export table to CSV');
  }
};

/**
 * Export data with custom formatting
 * 
 * @param {Array} data - Array of objects to export
 * @param {string} filename - Base filename
 * @param {Function} formatter - Function to format each row
 */
export const exportToCSVWithFormatter = (data, filename, formatter) => {
  if (!data || data.length === 0) {
    alert('No data to export');
    return;
  }

  try {
    const formattedData = data.map(formatter);
    exportToCSV(formattedData, filename);
  } catch (error) {
    console.error('Error exporting formatted data:', error);
    alert('Failed to export data');
  }
};

export default {
  exportToCSV,
  exportTableToCSV,
  exportToCSVWithFormatter
};
