"use client"

import { Button } from "@/components/ui/button"
import { Download, Printer, Mail } from "lucide-react"
import { MockSale } from "@/lib/mock-data"
import { jsPDF } from "jspdf"

interface InvoiceReceiptProps {
  sale: MockSale
  type?: "invoice" | "receipt"
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(value)
}

export function InvoiceReceipt({ sale, type = "receipt" }: InvoiceReceiptProps) {
  const generatePDF = () => {
    const doc = new jsPDF()
    
    // En-tête
    doc.setFontSize(20)
    doc.text(type === "invoice" ? "FACTURE" : "REÇU", 20, 20)
    
    doc.setFontSize(12)
    doc.text(`N° ${sale.saleNumber}`, 20, 30)
    doc.text(`Date: ${new Date(sale.createdAt).toLocaleDateString("fr-FR")}`, 20, 35)
    
    // Client
    if (sale.customer) {
      doc.text(`Client: ${sale.customer.firstName} ${sale.customer.lastName}`, 20, 45)
    }
    
    // Articles
    let y = 60
    doc.text("Articles:", 20, y)
    y += 10
    
    sale.items.forEach(item => {
      doc.text(`${item.productName} - ${item.quantity}x ${formatCurrency(item.unitPrice)}`, 20, y)
      y += 7
    })
    
    // Totaux
    y += 10
    doc.text(`Sous-total: ${formatCurrency(sale.subtotal)}`, 20, y)
    y += 7
    if (sale.discount > 0) {
      doc.text(`Remise: -${formatCurrency(sale.discount)}`, 20, y)
      y += 7
    }
    doc.text(`TVA: ${formatCurrency(sale.tax)}`, 20, y)
    y += 7
    doc.setFontSize(14)
    doc.text(`TOTAL: ${formatCurrency(sale.total)}`, 20, y)
    
    // Paiement
    y += 15
    doc.setFontSize(12)
    const paymentMethods: Record<string, string> = {
      cash: "Espèces",
      card: "Carte",
      mobile_money: "Mobile Money",
      transfer: "Virement",
    }
    doc.text(`Paiement: ${paymentMethods[sale.paymentMethod] || sale.paymentMethod}`, 20, y)
    
    doc.save(`${type === "invoice" ? "facture" : "recu"}-${sale.saleNumber}.pdf`)
  }

  const print = () => {
    window.print()
  }

  const sendEmail = () => {
    // Simulation: dans un vrai système, on enverrait un email
    console.log("Envoi email pour:", sale.saleNumber)
    alert("Fonctionnalité d'envoi email à implémenter")
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button variant="outline" onClick={generatePDF}>
          <Download className="h-4 w-4 mr-2" />
          Télécharger PDF
        </Button>
        <Button variant="outline" onClick={print}>
          <Printer className="h-4 w-4 mr-2" />
          Imprimer
        </Button>
        {sale.customer?.email && (
          <Button variant="outline" onClick={sendEmail}>
            <Mail className="h-4 w-4 mr-2" />
            Envoyer par email
          </Button>
        )}
      </div>

      {/* Aperçu facture/reçu */}
      <div className="border rounded-lg p-6 space-y-4 print:border-0">
        <div className="text-center">
          <h2 className="text-2xl font-bold">{type === "invoice" ? "FACTURE" : "REÇU"}</h2>
          <p className="text-muted-foreground">N° {sale.saleNumber}</p>
          <p className="text-sm text-muted-foreground">
            Date: {new Date(sale.createdAt).toLocaleDateString("fr-FR")}
          </p>
        </div>

        {sale.customer && (
          <div>
            <h3 className="font-semibold mb-2">Client</h3>
            <p>{sale.customer.firstName} {sale.customer.lastName}</p>
          </div>
        )}

        <div>
          <h3 className="font-semibold mb-2">Articles</h3>
          <div className="space-y-2">
            {sale.items.map(item => (
              <div key={item.id} className="flex justify-between">
                <span>
                  {item.productName} × {item.quantity}
                </span>
                <span>{formatCurrency(item.total)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t pt-4 space-y-2">
          <div className="flex justify-between">
            <span>Sous-total</span>
            <span>{formatCurrency(sale.subtotal)}</span>
          </div>
          {sale.discount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Remise</span>
              <span>-{formatCurrency(sale.discount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>TVA (20%)</span>
            <span>{formatCurrency(sale.tax)}</span>
          </div>
          <div className="flex justify-between font-bold text-lg border-t pt-2">
            <span>Total</span>
            <span>{formatCurrency(sale.total)}</span>
          </div>
        </div>

        <div>
          <p className="text-sm text-muted-foreground">
            Paiement: {sale.paymentMethod}
          </p>
        </div>
      </div>
    </div>
  )
}

