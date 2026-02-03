import jsPDF from 'jspdf'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import type { ExportRow } from '@/types/export'

export function exportToPDF(data: ExportRow[], filename: string, title: string) {
  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 20
  const lineHeight = 7
  const startY = 30

  // Title
  doc.setFontSize(18)
  doc.text(title, margin, 20)

  // Headers
  if (data.length > 0) {
    const headers = Object.keys(data[0])
    let y = startY

    // Draw header background
    doc.setFillColor(240, 240, 240)
    doc.rect(margin, y - 4, pageWidth - margin * 2, 8, 'F')

    // Draw headers
    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    let x = margin + 5
    const colWidth = (pageWidth - margin * 2 - 10) / headers.length

    headers.forEach((header, index) => {
      doc.text(header, x + index * colWidth, y)
    })

    y += lineHeight

    // Draw data
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(60, 60, 60)

    data.forEach((row, rowIndex) => {
      // Check if we need a new page
      if (y > 270) {
        doc.addPage()
        y = 20
      }

      Object.values(row).forEach((value: unknown, colIndex) => {
        const text = String(value || '').substring(0, 30)
        doc.text(text, x + colIndex * colWidth, y)
      })
      y += lineHeight
    })
  }

  doc.save(`${filename}.pdf`)
}

export function exportToExcel(data: ExportRow[], filename: string) {
  const worksheet = XLSX.utils.json_to_sheet(data)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Données')

  // Auto-size columns
  const maxWidths: { [key: string]: number } = {}
  Object.keys(data[0] || {}).forEach(key => {
    maxWidths[key] = key.length
  })

  data.forEach(row => {
    Object.keys(row).forEach(key => {
      const value = String(row[key] || '')
      maxWidths[key] = Math.max(maxWidths[key], value.length)
    })
  })

  const colWidths = Object.values(maxWidths).map(w => ({ wch: Math.min(w + 2, 50) }))
  worksheet['!cols'] = colWidths

  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  saveAs(blob, `${filename}.xlsx`)
}

// handleExport removed - API routes no longer available
// Use exportToPDF or exportToExcel directly with your data
