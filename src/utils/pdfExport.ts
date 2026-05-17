import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export async function exportCardToPDF(elementId: string, filename: string = 'invitation-card.pdf'): Promise<void> {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error('Element not found');
    return;
  }

  try {
    const canvas = await html2canvas(element, {
      scale: 2,
      backgroundColor: '#ffffff',
      logging: false,
      useCORS: true
    });
    
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });
    
    const imgWidth = 297; // A4 width in mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
    pdf.save(filename);
  } catch (error) {
    console.error('Error exporting PDF:', error);
  }
}

export async function exportMultipleCards(_zipFilename: string = 'invitation-cards.zip'): Promise<void> {
  // This would require a zip library like jszip
  console.log('Export multiple cards - feature coming soon');
}