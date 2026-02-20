"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"
import type { InvoiceWithItems } from "@/lib/database"

type InvoicePreviewProps = {
  invoice: InvoiceWithItems
  onDownloadPDF: () => void
}

export function InvoicePreview({ invoice, onDownloadPDF }: InvoicePreviewProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardContent className="p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-blue-800 mb-2">OMENG BALI</h1>
          <p className="text-gray-600">Garment & Fashion</p>
          <p className="text-sm text-gray-500">Jl. Raya Ubud, Gianyar, Bali | Tel: +62 361 123456</p>
        </div>

        <div className="border-t-2 border-blue-600 mb-6"></div>

        {/* Invoice Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div>
            <h2 className="text-xl font-semibold mb-4">INVOICE</h2>
            <div className="space-y-2">
              <p>
                <span className="font-medium">No. Invoice:</span> {invoice.invoice_number}
              </p>
              <p>
                <span className="font-medium">Tanggal:</span> {formatDate(invoice.invoice_date)}
              </p>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">INVOICE TO:</h3>
            <div className="space-y-1">
              <p className="font-medium">{invoice.recipient_name}</p>
              {invoice.recipient_address && <p className="text-sm text-gray-600">{invoice.recipient_address}</p>}
              {invoice.recipient_contact && <p className="text-sm text-gray-600">{invoice.recipient_contact}</p>}
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="mb-8">
          <table className="w-full border-collapse border border-gray-300">
            <thead>
              <tr className="bg-blue-50">
                <th className="border border-gray-300 px-4 py-2 text-left">Item</th>
                <th className="border border-gray-300 px-4 py-2 text-center">Qty</th>
                <th className="border border-gray-300 px-4 py-2 text-right">Harga Satuan</th>
                <th className="border border-gray-300 px-4 py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {invoice.invoice_items.map((item, index) => (
                <tr key={index}>
                  <td className="border border-gray-300 px-4 py-2">{item.item_name}</td>
                  <td className="border border-gray-300 px-4 py-2 text-center">{item.quantity}</td>
                  <td className="border border-gray-300 px-4 py-2 text-right">{formatCurrency(item.unit_price)}</td>
                  <td className="border border-gray-300 px-4 py-2 text-right">{formatCurrency(item.total_price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Total */}
        <div className="flex justify-end mb-8">
          <div className="w-64">
            <div className="flex justify-between py-2 border-t border-gray-300">
              <span className="font-semibold">Subtotal:</span>
              <span>{formatCurrency(invoice.subtotal)}</span>
            </div>
            <div className="flex justify-between py-2 border-t-2 border-blue-600 font-bold text-lg">
              <span>TOTAL:</span>
              <span>{formatCurrency(invoice.total)}</span>
            </div>
          </div>
        </div>

        {/* Signature */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
          <div className="text-center">
            <p className="mb-16">Hormat kami,</p>
            <div className="border-t border-gray-400 pt-2">
              <p className="font-medium">Omeng Bali</p>
            </div>
          </div>
          <div className="text-center">
            <p className="mb-16">Diterima oleh,</p>
            <div className="border-t border-gray-400 pt-2">
              <p className="font-medium">{invoice.recipient_name}</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center gap-4 mt-8 pt-6 border-t">
          <Button onClick={onDownloadPDF} className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
