"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download, Printer } from "lucide-react"
import type { InvoiceWithItems } from "@/lib/database"

type InvoicePreviewProps = {
  invoice: InvoiceWithItems
  onDownloadPDF: () => void
}

export function EnhancedInvoicePreview({ invoice, onDownloadPDF }: InvoicePreviewProps) {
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
    <div className="w-full max-w-5xl mx-auto">
      <Card className="shadow-2xl border-0 overflow-hidden">
        <CardContent className="p-0">
          {/* Invoice Header */}
          <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-red-600 text-white p-8 relative overflow-hidden">
            <div className="absolute inset-0 bg-black/10"></div>
            <div className="relative z-10 text-center">
              <div className="mb-4">
                <h1 className="text-5xl font-extrabold tracking-wider mb-2">OMENG BALI</h1>
                <p className="text-xl font-medium opacity-90">Garment & Fashion</p>
                <div className="w-24 h-1 bg-white/50 mx-auto mt-3 rounded-full"></div>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 inline-block">
                <p className="text-sm font-medium">Jl. Raya Ubud, Gianyar, Bali</p>
                <p className="text-sm">Tel: +62 361 123456 | Email: info@omengbali.com</p>
              </div>
            </div>
            <div className="absolute -right-20 -top-20 w-40 h-40 bg-white/10 rounded-full"></div>
            <div className="absolute -left-16 -bottom-16 w-32 h-32 bg-white/10 rounded-full"></div>
          </div>

          {/* Invoice Content */}
          <div className="p-8 bg-gradient-to-br from-orange-50 to-amber-50">
            {/* Invoice Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div className="bg-white rounded-xl p-6 shadow-lg border border-orange-100">
                <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <div className="w-2 h-8 bg-gradient-to-b from-orange-500 to-red-500 rounded-full"></div>
                  INVOICE
                </h2>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="font-semibold text-gray-600">No. Invoice:</span>
                    <span className="font-bold text-orange-600">{invoice.invoice_number}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-gray-600">Tanggal:</span>
                    <span className="font-medium">{formatDate(invoice.invoice_date)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-gray-600">Status:</span>
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                      {invoice.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-lg border border-blue-100">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <div className="w-2 h-8 bg-gradient-to-b from-blue-500 to-purple-500 rounded-full"></div>
                  INVOICE TO
                </h3>
                <div className="space-y-2">
                  <p className="font-bold text-lg text-blue-800">{invoice.recipient_name}</p>
                  {invoice.recipient_address && (
                    <p className="text-gray-600 leading-relaxed">{invoice.recipient_address}</p>
                  )}
                  {invoice.recipient_contact && (
                    <p className="text-gray-600 font-medium">{invoice.recipient_contact}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Items Table */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden mb-8">
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-4 border-b">
                <h3 className="text-lg font-bold text-gray-800">Detail Pembelian</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-orange-100 to-amber-100">
                    <tr>
                      <th className="px-6 py-4 text-left font-bold text-gray-800">Item</th>
                      <th className="px-4 py-4 text-center font-bold text-gray-800">Ukuran</th>
                      <th className="px-4 py-4 text-center font-bold text-gray-800">Qty</th>
                      <th className="px-6 py-4 text-right font-bold text-gray-800">Harga Satuan</th>
                      <th className="px-6 py-4 text-right font-bold text-gray-800">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoice.invoice_items.map((item, index) => (
                      <tr key={index} className="border-b border-gray-100 hover:bg-orange-50 transition-colors">
                        <td className="px-6 py-4 font-medium text-gray-800">{item.item_name}</td>
                        <td className="px-4 py-4 text-center">
                          {item.size ? (
                            <span className="font-mono text-sm bg-gray-100 text-gray-600 px-2 py-1 rounded">{item.size}</span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td className="px-4 py-4 text-center font-semibold text-blue-600">{item.quantity}</td>
                        <td className="px-6 py-4 text-right text-gray-700">{formatCurrency(item.unit_price)}</td>
                        <td className="px-6 py-4 text-right font-bold text-green-600">
                          {formatCurrency(item.total_price)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Total Section */}
            <div className="flex justify-end mb-8">
              <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 w-full max-w-md">
                <div className="space-y-3">
                  <div className="flex justify-between text-gray-600">
                    <span className="font-semibold">Subtotal:</span>
                    <span className="font-medium">{formatCurrency(invoice.subtotal)}</span>
                  </div>
                  <div className="border-t-2 border-gradient-to-r from-orange-500 to-red-500 pt-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xl font-bold text-gray-800">TOTAL:</span>
                      <span className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                        {formatCurrency(invoice.total)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Signatures */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 text-center">
                <p className="text-gray-600 font-medium mb-16">Hormat kami,</p>
                <div className="border-t-2 border-orange-300 pt-3">
                  <p className="font-bold text-orange-600 text-lg">Omeng Bali</p>
                  <p className="text-sm text-gray-500">Management</p>
                </div>
              </div>
              <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 text-center">
                <p className="text-gray-600 font-medium mb-16">Diterima oleh,</p>
                <div className="border-t-2 border-blue-300 pt-3">
                  <p className="font-bold text-blue-600 text-lg">{invoice.recipient_name}</p>
                  <p className="text-sm text-gray-500">Penerima</p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row justify-center gap-4 pt-6 border-t border-orange-200">
              <Button
                onClick={onDownloadPDF}
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-3 px-8 shadow-lg transform transition-all duration-200 hover:scale-105"
              >
                <Download className="h-5 w-5 mr-2" />
                Download PDF
              </Button>
              <Button
                variant="outline"
                className="border-orange-300 text-orange-600 hover:bg-orange-50 font-bold py-3 px-8 shadow-lg bg-transparent"
              >
                <Printer className="h-5 w-5 mr-2" />
                Print Invoice
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
