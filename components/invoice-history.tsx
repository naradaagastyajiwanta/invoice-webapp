"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Eye, History } from "lucide-react"
import { getInvoices, type InvoiceWithItems } from "@/lib/invoice-service"

type InvoiceHistoryProps = {
  onViewInvoice: (invoice: InvoiceWithItems) => void
}

export function InvoiceHistory({ onViewInvoice }: InvoiceHistoryProps) {
  const [invoices, setInvoices] = useState<InvoiceWithItems[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadInvoices()
  }, [])

  const loadInvoices = async () => {
    setLoading(true)
    const data = await getInvoices()
    setInvoices(data)
    setLoading(false)
  }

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
      month: "short",
      day: "numeric",
    })
  }

  if (loading) {
    return (
      <Card className="w-full max-w-6xl mx-auto">
        <CardContent className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat riwayat invoice...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-6xl mx-auto">
      <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-t-lg">
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <History className="h-5 w-5" />
          Riwayat Invoice
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {invoices.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">Belum ada invoice yang dibuat.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {invoices.map((invoice) => (
              <div key={invoice.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-center">
                  <div className="md:col-span-2">
                    <p className="font-semibold text-blue-800">{invoice.invoice_number}</p>
                    <p className="text-sm text-gray-600">{formatDate(invoice.invoice_date)}</p>
                  </div>

                  <div className="md:col-span-2">
                    <p className="font-medium">{invoice.recipient_name}</p>
                    <p className="text-sm text-gray-600">{invoice.invoice_items.length} item(s)</p>
                  </div>

                  <div className="text-right">
                    <p className="font-bold text-green-600">{formatCurrency(invoice.total)}</p>
                    <Badge variant="secondary" className="mt-1">
                      {invoice.status}
                    </Badge>
                  </div>

                  <div className="flex gap-2 justify-end">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onViewInvoice(invoice)}
                      className="flex items-center gap-1"
                    >
                      <Eye className="h-3 w-3" />
                      Lihat
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
