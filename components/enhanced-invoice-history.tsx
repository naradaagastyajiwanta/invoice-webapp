"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Eye, History, Search, Calendar, User, DollarSign, FileText } from "lucide-react"
import { getInvoices, type InvoiceWithItems } from "@/lib/invoice-service"

type InvoiceHistoryProps = {
  onViewInvoice: (invoice: InvoiceWithItems) => void
}

export function EnhancedInvoiceHistory({ onViewInvoice }: InvoiceHistoryProps) {
  const [invoices, setInvoices] = useState<InvoiceWithItems[]>([])
  const [filteredInvoices, setFilteredInvoices] = useState<InvoiceWithItems[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    loadInvoices()
  }, [])

  useEffect(() => {
    const filtered = invoices.filter(
      (invoice) =>
        invoice.invoice_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invoice.recipient_name.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    setFilteredInvoices(filtered)
  }, [searchTerm, invoices])

  const loadInvoices = async () => {
    setLoading(true)
    const data = await getInvoices()
    setInvoices(data)
    setFilteredInvoices(data)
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

  const getTotalRevenue = () => {
    return filteredInvoices.reduce((sum, invoice) => sum + invoice.total, 0)
  }

  if (loading) {
    return (
      <div className="w-full max-w-6xl mx-auto">
        <Card className="shadow-2xl border-0">
          <CardContent className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-orange-600 mx-auto mb-4"></div>
            <p className="text-xl text-gray-600 font-medium">Memuat riwayat invoice...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Total Invoice</p>
                <p className="text-3xl font-bold">{filteredInvoices.length}</p>
              </div>
              <FileText className="h-12 w-12 text-blue-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">Total Pendapatan</p>
                <p className="text-2xl font-bold">{formatCurrency(getTotalRevenue())}</p>
              </div>
              <DollarSign className="h-12 w-12 text-green-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">Rata-rata Invoice</p>
                <p className="text-2xl font-bold">
                  {filteredInvoices.length > 0 ? formatCurrency(getTotalRevenue() / filteredInvoices.length) : "Rp 0"}
                </p>
              </div>
              <Calendar className="h-12 w-12 text-purple-200" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main History Card */}
      <Card className="shadow-2xl border-0 overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-amber-600 via-orange-600 to-red-600 text-white">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <CardTitle className="text-2xl font-bold flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-full">
                <History className="h-6 w-6" />
              </div>
              Riwayat Invoice
            </CardTitle>
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/70" />
              <Input
                placeholder="Cari invoice atau nama penerima..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-white/20 border-white/30 text-white placeholder:text-white/70 focus:bg-white/30"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0 bg-gradient-to-br from-orange-50 to-amber-50">
          {filteredInvoices.length === 0 ? (
            <div className="text-center py-16">
              <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-xl text-gray-500 font-medium">
                {searchTerm ? "Tidak ada invoice yang ditemukan" : "Belum ada invoice yang dibuat"}
              </p>
              {searchTerm && <p className="text-gray-400 mt-2">Coba kata kunci yang berbeda</p>}
            </div>
          ) : (
            <div className="p-6">
              <div className="space-y-4">
                {filteredInvoices.map((invoice) => (
                  <div
                    key={invoice.id}
                    className="bg-white rounded-xl p-6 shadow-lg border border-orange-100 hover:shadow-xl transition-all duration-300 hover:scale-[1.01]"
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                      {/* Invoice Info */}
                      <div className="lg:col-span-3">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="p-2 bg-orange-100 rounded-lg">
                            <FileText className="h-4 w-4 text-orange-600" />
                          </div>
                          <div>
                            <p className="font-bold text-orange-600 text-lg">{invoice.invoice_number}</p>
                            <p className="text-sm text-gray-500 flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {formatDate(invoice.invoice_date)}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Recipient Info */}
                      <div className="lg:col-span-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            <User className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800">{invoice.recipient_name}</p>
                            <p className="text-sm text-gray-500">{invoice.invoice_items.length} item(s)</p>
                          </div>
                        </div>
                      </div>

                      {/* Amount & Status */}
                      <div className="lg:col-span-3 text-center lg:text-right">
                        <p className="text-2xl font-bold text-green-600 mb-1">{formatCurrency(invoice.total)}</p>
                        <Badge variant="success" className="text-xs">
                          {invoice.status}
                        </Badge>
                      </div>

                      {/* Actions */}
                      <div className="lg:col-span-2 flex justify-end">
                        <Button
                          onClick={() => onViewInvoice(invoice)}
                          className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg transform transition-all duration-200 hover:scale-105"
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          Lihat
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
