// ============================================================
// PDF Template — Layout jsPDF untuk RAB
// ============================================================
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { RabData, RabItem, ResourceItem, PdfOptions } from './types';

const COLORS = {
  primary: [31, 41, 55] as [number, number, number],      // slate-800
  header_bg: [243, 244, 246] as [number, number, number], // slate-100
  border: [209, 213, 219] as [number, number, number],    // slate-300
  text: [17, 24, 39] as [number, number, number],          // slate-900
  muted: [107, 114, 128] as [number, number, number],      // slate-500
  accent: [37, 99, 235] as [number, number, number],       // blue-600
};

function formatCurrency(n: number): string {
  if (!isFinite(n)) return 'Rp 0';
  return 'Rp ' + n.toLocaleString('id-ID', { maximumFractionDigits: 0 });
}

function formatNumber(n: number, decimals = 2): string {
  if (!isFinite(n)) return '0';
  return n.toLocaleString('id-ID', { maximumFractionDigits: decimals });
}

/**
 * Load image dari URL sebagai base64 untuk jsPDF
 */
async function loadImageAsBase64(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

/**
 * Gambar header standar (logo + company + project info) di setiap halaman
 */
async function drawHeader(
  doc: jsPDF,
  data: RabData,
  title: string,
  logoBase64: string | null
): Promise<number> {
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 12;
  const headerHeight = 28;

  // Border bottom
  doc.setDrawColor(...COLORS.border);
  doc.setLineWidth(0.5);

  // Logo (kiri)
  if (logoBase64) {
    try {
      doc.addImage(logoBase64, 'PNG', margin, 10, 18, 18);
    } catch {
      // Skip if image fails
    }
  }

  // Company info (kiri, setelah logo)
  const textStartX = logoBase64 ? margin + 22 : margin;
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.primary);
  doc.setFont('helvetica', 'bold');
  doc.text(data.company.name || 'Nama Perusahaan', textStartX, 15);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...COLORS.muted);
  const addr = data.company.address || '-';
  const contact = [data.company.phone, data.company.email].filter(Boolean).join(' · ');
  doc.text(addr, textStartX, 20);
  if (contact) doc.text(contact, textStartX, 24);

  // Project info (kanan)
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.primary);
  doc.setFont('helvetica', 'bold');
  const rightX = pageWidth - margin;
  doc.text(data.project.name, rightX, 15, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.muted);
  doc.text(`[${data.project.code}]`, rightX, 19, { align: 'right' });
  if (data.project.location) {
    doc.text(data.project.location, rightX, 23, { align: 'right' });
  }
  if (data.project.contract_number) {
    doc.text(`Kontrak: ${data.project.contract_number}`, rightX, 27, { align: 'right' });
  }

  // Divider
  doc.setDrawColor(...COLORS.border);
  doc.line(margin, headerHeight, pageWidth - margin, headerHeight);

  // Title
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLORS.primary);
  doc.text(title, pageWidth / 2, headerHeight + 6, { align: 'center' });

  // Return Y untuk content start
  return headerHeight + 12;
}

/**
 * Gambar footer di setiap halaman
 */
function drawFooter(doc: jsPDF, data: RabData) {
  const pageCount = doc.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 12;

  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(...COLORS.muted);
    doc.setFont('helvetica', 'normal');
    doc.text(
      `Dicetak: ${new Date(data.generated_at).toLocaleString('id-ID')}`,
      margin,
      pageHeight - 8
    );
    doc.text(
      `Halaman ${i} dari ${pageCount}`,
      pageWidth - margin,
      pageHeight - 8,
      { align: 'right' }
    );
  }
}

/**
 * COVER PAGE
 */
async function drawCover(doc: jsPDF, data: RabData, logoBase64: string | null) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const cx = pageWidth / 2;

  // Logo besar di tengah atas
  if (logoBase64) {
    try {
      const logoSize = 40;
      doc.addImage(logoBase64, 'PNG', cx - logoSize / 2, 30, logoSize, logoSize);
    } catch { /* skip */ }
  }

  // Company name
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLORS.primary);
  doc.text(data.company.name || 'Nama Perusahaan', cx, 90, { align: 'center' });

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...COLORS.muted);
  if (data.company.address) {
    doc.text(data.company.address, cx, 98, { align: 'center' });
  }
  const contact = [data.company.phone, data.company.email].filter(Boolean).join(' · ');
  if (contact) doc.text(contact, cx, 104, { align: 'center' });

  // Divider
  doc.setDrawColor(...COLORS.primary);
  doc.setLineWidth(1);
  doc.line(60, 120, pageWidth - 60, 120);

  // Title
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLORS.primary);
  doc.text('RENCANA ANGGARAN BIAYA', cx, 140, { align: 'center' });
  doc.text('(RAB)', cx, 152, { align: 'center' });

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...COLORS.muted);
  doc.text('Sesuai SE DJBK No. 47/SE/Dk/2026', cx, 162, { align: 'center' });

  // Project box
  const boxY = 180;
  const boxWidth = 140;
  const boxX = cx - boxWidth / 2;

  doc.setDrawColor(...COLORS.border);
  doc.setLineWidth(0.5);
  doc.setFillColor(...COLORS.header_bg);
  doc.rect(boxX, boxY, boxWidth, 60, 'FD');

  doc.setFontSize(9);
  doc.setTextColor(...COLORS.muted);
  doc.text('PROYEK', boxX + 5, boxY + 8);

  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLORS.primary);
  const projName = doc.splitTextToSize(data.project.name, boxWidth - 10);
  doc.text(projName, boxX + 5, boxY + 16);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...COLORS.muted);
  let infoY = boxY + 16 + projName.length * 6 + 2;

  const infos = [
    ['Kode', data.project.code],
    ['Lokasi', data.project.location || '-'],
    ['No. Kontrak', data.project.contract_number || '-'],
    ['Tanggal Kontrak', data.project.contract_date || '-'],
    ['Pemilik', data.project.owner_name || '-'],
  ];
  for (const [label, value] of infos) {
    doc.text(`${label}: ${value}`, boxX + 5, infoY);
    infoY += 5;
  }

  // Total biaya
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.muted);
  doc.text('TOTAL ANGGARAN', cx, boxY + 75, { align: 'center' });

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLORS.accent);
  doc.text(formatCurrency(data.grand_total), cx, boxY + 85, { align: 'center' });

  // Footer date
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...COLORS.muted);
  doc.text(
    `Disusun: ${new Date(data.generated_at).toLocaleDateString('id-ID', {
      day: 'numeric', month: 'long', year: 'numeric',
    })}`,
    cx,
    pageHeight - 30,
    { align: 'center' }
  );
}

/**
 * RAB TABLE
 */
async function drawRabTable(doc: jsPDF, data: RabData, logoBase64: string | null, startY: number) {
  const rows = data.items.map((item) => {
    const indent = '  '.repeat(item.outline_level);
    return [
      item.wbs_code,
      indent + item.task_name,
      item.unit || item.volume_unit || '-',
      formatNumber(item.volume),
      item.is_summary ? '' : formatCurrency(item.unit_price),
      item.is_summary ? '' : formatCurrency(item.subtotal),
    ];
  });

  autoTable(doc, {
    startY,
    head: [['WBS', 'Uraian Pekerjaan', 'Sat.', 'Volume', 'Harga Sat.', 'Jumlah']],
    body: rows,
    theme: 'grid',
    styles: {
      fontSize: 8,
      cellPadding: 2,
      textColor: COLORS.text,
      lineColor: COLORS.border,
      lineWidth: 0.1,
    },
    headStyles: {
      fillColor: COLORS.primary,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'center',
    },
    columnStyles: {
      0: { cellWidth: 20, fontStyle: 'bold' },
      1: { cellWidth: 'auto' },
      2: { cellWidth: 15, halign: 'center' },
      3: { cellWidth: 20, halign: 'right' },
      4: { cellWidth: 28, halign: 'right' },
      5: { cellWidth: 30, halign: 'right' },
    },
    didParseCell: (dataCell) => {
      // Bold summary rows
      if (dataCell.section === 'body') {
        const rowIdx = dataCell.row.index;
        const item = data.items[rowIdx];
        if (item?.is_summary) {
          dataCell.cell.styles.fontStyle = 'bold';
          dataCell.cell.styles.fillColor = COLORS.header_bg;
        }
      }
    },
    margin: { left: 12, right: 12, bottom: 15 },
  });

  // Summary box setelah table
  const finalY = (doc as any).lastAutoTable.finalY + 8;
  const pageWidth = doc.internal.pageSize.getWidth();
  const boxWidth = 80;
  const boxX = pageWidth - 12 - boxWidth;

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...COLORS.muted);

  let y = finalY;
  const lines: Array<[string, string, boolean]> = [
    ['Subtotal Pekerjaan', formatCurrency(data.total_rab), false],
    [`Overhead (${data.overhead_pct}%)`, formatCurrency(data.total_overhead), false],
    [`SMKK (${data.smkk_pct}%)`, formatCurrency(data.total_smkk), false],
  ];

  doc.setDrawColor(...COLORS.border);
  doc.setLineWidth(0.3);

  for (const [label, value, bold] of lines) {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setTextColor(...COLORS.text);
    doc.text(label, boxX, y);
    doc.text(value, pageWidth - 12, y, { align: 'right' });
    y += 5;
  }

  // Divider
  doc.line(boxX, y, pageWidth - 12, y);
  y += 2;

  // Grand total
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLORS.accent);
  doc.text('GRAND TOTAL', boxX, y + 4);
  doc.text(formatCurrency(data.grand_total), pageWidth - 12, y + 4, { align: 'right' });
}

/**
 * RESOURCE SUMMARY TABLE
 */
function drawResourceSection(
  doc: jsPDF,
  title: string,
  items: ResourceItem[],
  total: number,
  startY: number,
  pageWidth: number
): number {
  if (items.length === 0) return startY;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLORS.primary);
  doc.text(title, 12, startY);

  const rows = items.map((r) => [
    r.hsd_code,
    r.hsd_name,
    r.unit,
    formatNumber(r.total_qty),
    formatCurrency(r.unit_price),
    formatCurrency(r.subtotal),
  ]);

  autoTable(doc, {
    startY: startY + 3,
    head: [['Kode', 'Nama', 'Sat.', 'Total', 'Harga Sat.', 'Jumlah']],
    body: rows,
    foot: [['', '', '', '', 'TOTAL', formatCurrency(total)]],
    theme: 'striped',
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: {
      fillColor: COLORS.primary,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    footStyles: {
      fillColor: COLORS.header_bg,
      textColor: COLORS.primary,
      fontStyle: 'bold',
    },
    columnStyles: {
      0: { cellWidth: 22 },
      1: { cellWidth: 'auto' },
      2: { cellWidth: 15, halign: 'center' },
      3: { cellWidth: 22, halign: 'right' },
      4: { cellWidth: 28, halign: 'right' },
      5: { cellWidth: 30, halign: 'right' },
    },
    margin: { left: 12, right: 12, bottom: 15 },
  });

  return (doc as any).lastAutoTable.finalY + 10;
}

/**
 * SIGNATURE BLOCK
 */
function drawSignature(doc: jsPDF, data: RabData, startY: number) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 12;
  const colWidth = (pageWidth - 2 * margin) / 3;

  const signatures = [
    { label: 'Disusun Oleh', role: 'Pelaksana' },
    { label: 'Diperiksa Oleh', role: 'Pengawas' },
    { label: 'Disetujui Oleh', role: 'Pemilik Pekerjaan' },
  ];

  let y = startY;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...COLORS.text);

  for (let i = 0; i < signatures.length; i++) {
    const sig = signatures[i];
    const x = margin + i * colWidth + 10;
    doc.text(sig.label, x, y);
    doc.text('', x, y + 20); // space for signature
    doc.setDrawColor(...COLORS.border);
    doc.line(x, y + 25, x + colWidth - 20, y + 25);
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.muted);
    doc.text(sig.role, x, y + 30);
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.text);
  }
}

/**
 * MAIN: Generate RAB PDF
 */
export async function generateRabPdf(
  data: RabData,
  options: PdfOptions = {
    include_cover: true,
    include_rab: true,
    include_resources: true,
    include_signature: true,
    orientation: 'portrait',
  }
): Promise<Blob> {
  const doc = new jsPDF({
    orientation: options.orientation || 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Load logo as base64
  const logoBase64 = data.company.logo_url
    ? await loadImageAsBase64(data.company.logo_url)
    : null;

  // COVER
  if (options.include_cover) {
    await drawCover(doc, data, logoBase64);
    doc.addPage();
  }

  // RAB
  if (options.include_rab) {
    const startY = await drawHeader(doc, data, 'RINCIAN ANGGARAN BIAYA', logoBase64);
    await drawRabTable(doc, data, logoBase64, startY);

    // Signature
    if (options.include_signature) {
      const pageHeight = doc.internal.pageSize.getHeight();
      const finalY = (doc as any).lastAutoTable.finalY;
      if (finalY + 50 < pageHeight - 20) {
        drawSignature(doc, data, finalY + 15);
      } else {
        doc.addPage();
        const newY = await drawHeader(doc, data, 'LEMBAR PENGESAHAN', logoBase64);
        drawSignature(doc, data, newY + 20);
      }
    }
  }

  // RESOURCES
  if (options.include_resources) {
    doc.addPage();
    const startY = await drawHeader(doc, data, 'REKAPITULASI SUMBER DAYA', logoBase64);
    const pageWidth = doc.internal.pageSize.getWidth();

    let y = startY + 3;
    y = drawResourceSection(doc, 'A. TENAGA KERJA (UPAH)', data.resources.upah, data.resources.total_upah, y, pageWidth);

    if (y + 40 > doc.internal.pageSize.getHeight() - 20) {
      doc.addPage();
      y = await drawHeader(doc, data, 'REKAPITULASI SUMBER DAYA (lanj.)', logoBase64);
    }
    y = drawResourceSection(doc, 'B. BAHAN / MATERIAL', data.resources.bahan, data.resources.total_bahan, y, pageWidth);

    if (y + 40 > doc.internal.pageSize.getHeight() - 20) {
      doc.addPage();
      y = await drawHeader(doc, data, 'REKAPITULASI SUMBER DAYA (lanj.)', logoBase64);
    }
    y = drawResourceSection(doc, 'C. PERALATAN', data.resources.alat, data.resources.total_alat, y, pageWidth);

    // Grand total box
    if (y + 20 > doc.internal.pageSize.getHeight() - 20) {
      doc.addPage();
      y = await drawHeader(doc, data, 'REKAPITULASI SUMBER DAYA (lanj.)', logoBase64);
    }
    y += 3;
    doc.setDrawColor(...COLORS.border);
    doc.setFillColor(...COLORS.header_bg);
    doc.rect(12, y, pageWidth - 24, 12, 'FD');
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...COLORS.primary);
    doc.text('GRAND TOTAL', 16, y + 8);
    doc.setTextColor(...COLORS.accent);
    doc.text(formatCurrency(data.resources.grand_total), pageWidth - 16, y + 8, { align: 'right' });
  }

  // Footer semua halaman
  drawFooter(doc, data);

  return doc.output('blob');
}

/**
 * Print preview — buka PDF di window baru
 */
export async function printRabPdf(data: RabData, options?: PdfOptions): Promise<void> {
  const blob = await generateRabPdf(data, options);
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank');
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

/**
 * Download PDF
 */
export async function downloadRabPdf(
  data: RabData,
  filename?: string,
  options?: PdfOptions
): Promise<void> {
  const blob = await generateRabPdf(data, options);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename || `RAB-${data.project.code}-${Date.now()}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}