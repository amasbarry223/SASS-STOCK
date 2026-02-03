import jsPDF from 'jspdf'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import type { ExportRow } from '@/types/export'

export async function exportToPDF(data: ExportRow[], filename: string, title: string) {
  const doc = new jsPDF()
  
  // Title
  doc.setFontSize(18)
  doc.text(title, 14, 22)
  
  // Date
  doc.setFontSize(10)
  doc.text(`Généré le: ${new Date().toLocaleDateString('fr-FR')}`, 14, 30)
  
  // Table headers
  if (data.length > 0) {
    const headers = Object.keys(data[0])
    let y = 45
    
    // Header row
    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    let x = 14
    const colWidth = (180 - 14) / headers.length
    
    headers.forEach((header, index) => {
      doc.text(header, x, y)
      x += colWidth
    })
    
    // Data rows
    doc.setFont('helvetica', 'normal')
    y += 10
    
    data.forEach((row, rowIndex) => {
      if (y > 280) {
        doc.addPage()
        y = 20
      }
      
      x = 14
      headers.forEach((header) => {
        const value = String(row[header] || '').substring(0, 25)
        doc.text(value, x, y)
        x += colWidth
      })
      
      y += 8
    })
  }
  
  doc.save(`${filename}.pdf`)
}

export async function exportToExcel(data: ExportRow[], filename: string) {
  const worksheet = XLSX.utils.json_to_sheet(data)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Données')
  
  // Auto-size columns
  const colWidths = Object.keys(data[0] || {}).map(key => ({
    wch: Math.max(key.length, ...data.map(row => String(row[key] || '').length))
  }))
  worksheet['!cols'] = colWidths
  
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  saveAs(blob, `${filename}.xlsx`)
}

// fetchDataAndExport removed - API routes no longer available
// Use exportToPDF or exportToExcel directly with your data
