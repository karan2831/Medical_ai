import { jsPDF } from 'jspdf';
import { AnalysisResult } from './medicalLogic';

/**
 * Generates a high-density clinical text summary optimized for sharing.
 */
export function generateClinicalText(data: AnalysisResult, userName: string): string {
  const date = new Date().toLocaleDateString('en-US', { dateStyle: 'long' });
  const title = data.reportType.toUpperCase();
  
  let text = `--- CLINICAL SUMMARY: ${title} ANALYSIS ---\n`;
  text += `Patient: ${userName}\n`;
  text += `Date: ${date}\n`;
  text += `Status: ${data.overallSeverity}\n\n`;
  
  text += `KEY FINDINGS:\n`;
  data.markers.forEach(m => {
    text += `- ${m.name}: ${m.value} ${m.unit} (${m.status})\n`;
  });
  
  text += `\nDIAGNOSTIC SUMMARY:\n${data.summary}\n`;
  
  text += `\nRECOMMENDATIONS:\n`;
  data.recommendations.forEach(r => {
    text += `- ${r}\n`;
  });
  
  text += `\nGenerated via MediScan AI Sanctuary\n`;
  text += `-------------------------------------------`;
  
  return text;
}

/**
 * Generates and downloads a professional clinical PDF.
 */
export function downloadClinicalPDF(data: AnalysisResult, userName: string) {
  const doc = new jsPDF();
  const date = new Date().toLocaleDateString('en-US', { dateStyle: 'medium' });
  
  // Header
  doc.setFontSize(22);
  doc.setTextColor(17, 102, 119); // var(--primary)
  doc.text('MEDISCAN AI', 20, 25);
  
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text('CLINICAL ANALYSIS REPORT', 20, 32);
  doc.text(`DATE: ${date}`, 150, 25);

  // Patient Info
  doc.setFillColor(245, 247, 248);
  doc.rect(20, 40, 170, 20, 'F');
  doc.setFontSize(12);
  doc.setTextColor(0);
  doc.setFont('helvetica', 'bold');
  doc.text('PATIENT INFORMATION', 25, 48);
  doc.setFont('helvetica', 'normal');
  doc.text(`NAME: ${userName}`, 25, 55);

  // Findings Table Header
  let y = 75;
  doc.setFont('helvetica', 'bold');
  doc.text('MARKER', 20, y);
  doc.text('VALUE', 80, y);
  doc.text('UNIT', 110, y);
  doc.text('STATUS', 140, y);
  
  // Separator
  y += 2;
  doc.setLineWidth(0.5);
  doc.line(20, y, 190, y);
  
  // Findings Table Rows
  doc.setFont('helvetica', 'normal');
  y += 10;
  data.markers.forEach(m => {
    doc.text(m.name, 20, y);
    doc.text(String(m.value), 80, y);
    doc.text(m.unit, 110, y);
    
    // Status color
    if (m.severity === 'CRITICAL') doc.setTextColor(231, 76, 60);
    else if (m.severity === 'ELEVATED') doc.setTextColor(243, 156, 18);
    else doc.setTextColor(39, 174, 96);
    
    doc.text(m.status.toUpperCase(), 140, y);
    doc.setTextColor(0);
    y += 10;
  });

  // Summary
  y += 10;
  doc.setFont('helvetica', 'bold');
  doc.text('CLINICAL SUMMARY', 20, y);
  doc.setFont('helvetica', 'normal');
  y += 7;
  const splitSummary = doc.splitTextToSize(data.summary, 170);
  doc.text(splitSummary, 20, y);
  y += (splitSummary.length * 7) + 5;

  // Recommendations
  doc.setFont('helvetica', 'bold');
  doc.text('ACTIONABLE RECOMMENDATIONS', 20, y);
  doc.setFont('helvetica', 'normal');
  y += 7;
  data.recommendations.forEach(r => {
    const splitRec = doc.splitTextToSize(`• ${r}`, 160);
    doc.text(splitRec, 25, y);
    y += (splitRec.length * 7);
  });

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(150);
  doc.text('CONFIDENTIAL MEDICAL INFORMATION - FOR DIAGNOSTIC REVIEW ONLY', 105, 285, { align: 'center' });

  doc.save(`MediScan_Report_${userName.replace(/\s+/g, '_')}_${date}.pdf`);
}
