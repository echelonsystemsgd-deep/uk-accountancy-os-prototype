import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { SalesInvoice, AccountingEntity, DLAEntry } from '@/lib/types/accounting';
import { formatGBP } from './doubleEntryEngine';

/**
 * Generates an institutional A4 UK Sales Invoice vector PDF.
 */
export function generateInvoicePDF(invoice: SalesInvoice, entity: AccountingEntity): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Background Header Accent
  doc.setFillColor(8, 14, 11); // Deep obsidian forest
  doc.rect(0, 0, 210, 42, 'F');

  // Header Title & Branding
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text(entity.legalName.toUpperCase(), 14, 18);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(164, 244, 207); // Mint accent
  doc.text(`MERCIAN WEALTH OPERATING SYSTEM • CO. REG: ${entity.companyNumber}`, 14, 25);

  doc.setTextColor(200, 200, 200);
  doc.text(`REGISTERED IN ENGLAND & WALES • ${entity.registeredOffice}`, 14, 32);

  // Invoice Number & Meta Banner
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(16, 185, 129); // Emerald
  doc.text('VAT INVOICE', 196, 18, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text(`INVOICE NO: ${invoice.invoiceNumber}`, 196, 25, { align: 'right' });
  doc.text(`DATE: ${invoice.issueDate}`, 196, 32, { align: 'right' });

  // Bill To Details
  doc.setTextColor(40, 40, 40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('INVOICE TO (CLIENT):', 14, 54);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(invoice.customerName, 14, 61);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(80, 80, 80);
  doc.text(invoice.customerEmail, 14, 67);
  doc.text(invoice.customerAddress || 'United Kingdom', 14, 73);

  // Payment Terms & Due Date Column
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(40, 40, 40);
  doc.text('PAYMENT DETAILS:', 130, 54);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(80, 80, 80);
  doc.text(`Due Date: ${invoice.dueDate}`, 130, 61);
  doc.text(`Payment Terms: Net 14 Days`, 130, 67);
  doc.text(`Currency: British Pounds (GBP £)`, 130, 73);
  if (entity.vatNumber) {
    doc.text(`VAT Number: ${entity.vatNumber}`, 130, 79);
  }

  // Line Items Table
  const tableRows = invoice.lines.map((line, idx) => [
    idx + 1,
    line.description,
    line.quantity,
    formatGBP(line.unitAmount),
    line.taxType === 'OUTPUT2' ? '20% VAT' : 'No VAT',
    formatGBP(line.totalAmount),
  ]);

  autoTable(doc, {
    startY: 88,
    head: [['#', 'Description', 'Qty', 'Unit Price', 'VAT Rate', 'Line Total']],
    body: tableRows,
    theme: 'grid',
    headStyles: {
      fillColor: [15, 23, 19],
      textColor: [255, 255, 255],
      fontSize: 9,
      fontStyle: 'bold',
    },
    bodyStyles: {
      fontSize: 9,
      textColor: [40, 40, 40],
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 85 },
      2: { cellWidth: 15, halign: 'center' },
      3: { cellWidth: 26, halign: 'right' },
      4: { cellWidth: 24, halign: 'center' },
      5: { cellWidth: 36, halign: 'right', fontStyle: 'bold' },
    },
    margin: { left: 14, right: 14 },
  });

  const finalY = (doc as any).lastAutoTable.finalY + 10;

  // Financial Summary Breakdown Box
  doc.setFillColor(248, 250, 248);
  doc.rect(120, finalY, 76, 38, 'F');
  doc.setDrawColor(220, 225, 220);
  doc.rect(120, finalY, 76, 38, 'D');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(80, 80, 80);
  doc.text('Subtotal (Net):', 124, finalY + 8);
  doc.text(formatGBP(invoice.subtotal), 192, finalY + 8, { align: 'right' });

  doc.text('VAT Total (20%):', 124, finalY + 16);
  doc.text(formatGBP(invoice.totalTax), 192, finalY + 16, { align: 'right' });

  doc.setDrawColor(200, 200, 200);
  doc.line(124, finalY + 20, 192, finalY + 20);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(16, 185, 129);
  doc.text('Total Amount Due:', 124, finalY + 30);
  doc.text(formatGBP(invoice.totalAmount), 192, finalY + 30, { align: 'right' });

  // Bank Settlement Instructions Footer
  doc.setFillColor(242, 245, 243);
  doc.rect(14, finalY + 46, 182, 34, 'F');
  doc.setDrawColor(220, 225, 220);
  doc.rect(14, finalY + 46, 182, 34, 'D');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 19);
  doc.text('REMITTANCE & DIRECT BANK SETTLEMENT:', 18, finalY + 54);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(60, 60, 60);
  doc.text(`Bank Name: Barclays Bank UK Plc`, 18, finalY + 61);
  doc.text(`Account Name: ${entity.legalName}`, 18, finalY + 67);
  doc.text(`Sort Code: 20-45-78    •    Account Number: 83920194`, 18, finalY + 73);
  doc.text(`Payment Reference: ${invoice.invoiceNumber}`, 130, finalY + 73);

  // Footer Note
  doc.setFontSize(8);
  doc.setTextColor(140, 140, 140);
  doc.text(
    'Generated by Mercian Wealth Accounting OS • HMRC MTD & Companies House Compliant Vector Record',
    105,
    290,
    { align: 'center' }
  );

  doc.save(`${invoice.invoiceNumber}.pdf`);
}

/**
 * Generates an institutional Director Loan Account (DLA) statement vector PDF.
 */
export function generateDLAStatementPDF(entries: DLAEntry[], entity: AccountingEntity): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Header Banner
  doc.setFillColor(8, 14, 11);
  doc.rect(0, 0, 210, 36, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(`${entity.legalName.toUpperCase()}`, 14, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(164, 244, 207);
  doc.text(`STATUTORY DIRECTOR'S LOAN ACCOUNT (DLA) AUDIT STATEMENT • HMRC S455 COMPLIANT`, 14, 24);

  // Table
  const tableRows = entries.map((e, idx) => [
    idx + 1,
    e.date,
    e.description,
    e.direction === 'inflow_to_company' ? formatGBP(e.amount) : '-',
    e.direction === 'outflow_to_director' ? formatGBP(e.amount) : '-',
    formatGBP(e.runningBalance),
  ]);

  autoTable(doc, {
    startY: 44,
    head: [['#', 'Date', 'Transaction Description', 'Injected (Credit)', 'Withdrawn (Debit)', 'Net Balance']],
    body: tableRows,
    theme: 'grid',
    headStyles: {
      fillColor: [15, 23, 19],
      textColor: [255, 255, 255],
      fontSize: 8.5,
    },
    bodyStyles: {
      fontSize: 8.5,
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 24 },
      2: { cellWidth: 80 },
      3: { cellWidth: 24, halign: 'right' },
      4: { cellWidth: 24, halign: 'right' },
      5: { cellWidth: 24, halign: 'right', fontStyle: 'bold' },
    },
    margin: { left: 14, right: 14 },
  });

  doc.save(`DLA_Statement_${entity.id}.pdf`);
}
