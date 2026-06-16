/**
 * PDF generation utilities using html2canvas and jsPDF or other libraries.
 * This file provides functions to generate certificates, invoices, etc.
 * Note: You need to install html2canvas and jsPDF: npm install html2canvas jspdf
 */
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Convert an HTML element to a PDF and download it.
 * @param {HTMLElement} element - The DOM element to render.
 * @param {string} filename - Output filename.
 * @param {object} options - PDF options (orientation, unit, format, etc.)
 */
export const downloadPDFFromElement = async (element, filename = 'document.pdf', options = {}) => {
  const {
    orientation = 'portrait',
    unit = 'mm',
    format = 'a4',
    scale = 2,
  } = options;

  if (!element) {
    throw new Error('Element not provided for PDF generation');
  }

  try {
    // Capture the element as canvas
    const canvas = await html2canvas(element, {
      scale,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF(orientation, unit, format);

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;

    // Calculate scaling to fit the PDF page
    const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
    const scaledWidth = imgWidth * ratio;
    const scaledHeight = imgHeight * ratio;

    const x = (pdfWidth - scaledWidth) / 2;
    const y = (pdfHeight - scaledHeight) / 2;

    pdf.addImage(imgData, 'PNG', x, y, scaledWidth, scaledHeight);
    pdf.save(filename);
    return true;
  } catch (error) {
    console.error('PDF generation failed:', error);
    throw error;
  }
};

/**
 * Generate a simple text-based PDF (for invoices, receipts)
 * @param {object} content - Structured content for the PDF.
 * @param {string} filename - Output filename.
 */
export const generateTextPDF = (content, filename = 'document.pdf') => {
  const doc = new jsPDF();
  let y = 20;

  const addLine = (text, fontSize = 12, style = 'normal') => {
    doc.setFontSize(fontSize);
    doc.setFont(style);
    doc.text(text, 20, y);
    y += fontSize * 0.5 + 4;
  };

  // Add title
  if (content.title) {
    addLine(content.title, 18, 'bold');
    y += 5;
  }

  // Add header
  if (content.header) {
    addLine(content.header, 12);
  }

  // Add items
  if (content.items && content.items.length) {
    content.items.forEach((item) => {
      addLine(`${item.label}: ${item.value}`, 11);
    });
    y += 5;
  }

  // Add footer
  if (content.footer) {
    addLine(content.footer, 10);
  }

  doc.save(filename);
};

/**
 * Generate a certificate PDF using a template element.
 * This uses the CertificateTemplate component in the UI.
 * @param {HTMLElement} templateElement - The rendered certificate template.
 * @param {string} studentName - Name of the student.
 * @param {string} courseName - Name of the course.
 * @param {string} date - Issue date.
 */
export const generateCertificatePDF = async (templateElement, studentName, courseName, date) => {
  // The templateElement should contain the certificate layout.
  // We simply render it to PDF using the generic function.
  return downloadPDFFromElement(
    templateElement,
    `Certificate_${studentName.replace(/\s/g, '_')}.pdf`,
    { orientation: 'landscape', format: 'a4', scale: 2 }
  );
};

/**
 * Generate invoice PDF from a table or structured data.
 */
export const generateInvoicePDF = async (invoiceElement, invoiceNumber) => {
  return downloadPDFFromElement(
    invoiceElement,
    `Invoice_${invoiceNumber}.pdf`,
    { orientation: 'portrait', format: 'a4', scale: 2 }
  );
};

export default {
  downloadPDFFromElement,
  generateTextPDF,
  generateCertificatePDF,
  generateInvoicePDF,
};