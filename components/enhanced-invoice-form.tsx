"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Trash2, FileText, Calendar, User, MapPin, Phone, Package } from "lucide-react"
import { createInvoice } from "@/lib/invoice-service"
import { useToast } from "@/hooks/use-toast"

type InvoiceItem = {
  item_name: string
  quantity: number
  unit_price: number
}

type InvoiceFormProps = {
  onInvoiceCreated: (invoice: any) => void
}

export function EnhancedInvoiceForm({ onInvoiceCreated }: InvoiceFormProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    invoice_date: new Date().toISOString().split("T")[0],
    recipient_name: "",
    recipient_address: "",
    recipient_contact: "",
  })

  const [items, setItems] = useState<InvoiceItem[]>([{ item_name: "", quantity: 1, unit_price: 0 }])

  const addItem = () => {
    setItems([...items, { item_name: "", quantity: 1, unit_price: 0 }])
  }

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index))
    }
  }

  const updateItem = (index: number, field: keyof InvoiceItem, value: string | number) => {
    const updatedItems = [...items]
    updatedItems[index] = { ...updatedItems[index], [field]: value }
    setItems(updatedItems)
  }

  const calculateTotal = () => {
    return items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.recipient_name.trim()) {
      toast({
        title: "Error",
        description: "Nama penerima harus diisi",
        variant: "destructive",
      })
      return
    }

    const validItems = items.filter((item) => item.item_name.trim() && item.quantity > 0 && item.unit_price > 0)

    if (validItems.length === 0) {
      toast({
        title: "Error",
        description: "Minimal harus ada satu item yang valid",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    try {
      const invoice = await createInvoice({
        ...formData,
        items: validItems,
      })

      if (invoice) {
        toast({
          title: "Berhasil!",
          description: `Invoice ${invoice.invoice_number} berhasil dibuat`,
        })
        onInvoiceCreated(invoice)

        setFormData({
          invoice_date: new Date().toISOString().split("T")[0],
          recipient_name: "",
          recipient_address: "",
          recipient_contact: "",
        })
        setItems([{ item_name: "", quantity: 1, unit_price: 0 }])
      } else {
        throw new Error("Failed to create invoice")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Gagal membuat invoice. Silakan coba lagi.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-5xl mx-auto">
      <Card className="shadow-2xl border-0 overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-amber-600 via-orange-600 to-red-600 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative z-10">
            <CardTitle className="text-3xl font-bold flex items-center justify-center gap-3 mb-2">
              <div className="p-2 bg-white/20 rounded-full">
                <FileText className="h-8 w-8" />
              </div>
              <div className="text-center">
                <div className="text-4xl font-extrabold tracking-wide">OMENG BALI</div>
                <div className="text-lg font-medium opacity-90">Garment & Fashion</div>
              </div>
            </CardTitle>
            <p className="text-center text-amber-100 text-lg font-medium">Buat Invoice Baru</p>
          </div>
          <div className="absolute -right-20 -top-20 w-40 h-40 bg-white/10 rounded-full"></div>
          <div className="absolute -left-16 -bottom-16 w-32 h-32 bg-white/10 rounded-full"></div>
        </CardHeader>

        <CardContent className="p-8 bg-gradient-to-br from-orange-50 to-amber-50">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Invoice Date Section */}
            <div className="bg-white rounded-xl p-6 shadow-lg border border-orange-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Calendar className="h-5 w-5 text-orange-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-800">Informasi Invoice</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="invoice_date" className="text-sm font-semibold text-gray-700">
                    Tanggal Invoice
                  </Label>
                  <Input
                    id="invoice_date"
                    type="date"
                    value={formData.invoice_date}
                    onChange={(e) => setFormData({ ...formData, invoice_date: e.target.value })}
                    required
                    className="border-orange-200 focus:border-orange-400 focus:ring-orange-400"
                  />
                </div>
              </div>
            </div>

            {/* Recipient Information */}
            <div className="bg-white rounded-xl p-6 shadow-lg border border-orange-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <User className="h-5 w-5 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-800">Informasi Penerima</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="space-y-2">
                  <Label
                    htmlFor="recipient_name"
                    className="text-sm font-semibold text-gray-700 flex items-center gap-2"
                  >
                    <User className="h-4 w-4" />
                    Nama Penerima *
                  </Label>
                  <Input
                    id="recipient_name"
                    value={formData.recipient_name}
                    onChange={(e) => setFormData({ ...formData, recipient_name: e.target.value })}
                    placeholder="Nama perusahaan atau individu"
                    required
                    className="border-blue-200 focus:border-blue-400 focus:ring-blue-400"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="recipient_contact"
                    className="text-sm font-semibold text-gray-700 flex items-center gap-2"
                  >
                    <Phone className="h-4 w-4" />
                    Kontak
                  </Label>
                  <Input
                    id="recipient_contact"
                    value={formData.recipient_contact}
                    onChange={(e) => setFormData({ ...formData, recipient_contact: e.target.value })}
                    placeholder="Nomor telepon atau email"
                    className="border-blue-200 focus:border-blue-400 focus:ring-blue-400"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="recipient_address"
                  className="text-sm font-semibold text-gray-700 flex items-center gap-2"
                >
                  <MapPin className="h-4 w-4" />
                  Alamat
                </Label>
                <Textarea
                  id="recipient_address"
                  value={formData.recipient_address}
                  onChange={(e) => setFormData({ ...formData, recipient_address: e.target.value })}
                  placeholder="Alamat lengkap penerima"
                  rows={3}
                  className="border-blue-200 focus:border-blue-400 focus:ring-blue-400"
                />
              </div>
            </div>

            {/* Items Section */}
            <div className="bg-white rounded-xl p-6 shadow-lg border border-orange-100">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Package className="h-5 w-5 text-green-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800">Daftar Item</h3>
                </div>
                <Button
                  type="button"
                  onClick={addItem}
                  className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-lg"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Tambah Item
                </Button>
              </div>

              <div className="space-y-4">
                {items.map((item, index) => (
                  <div
                    key={index}
                    className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg p-5 border border-gray-200 shadow-sm"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                      <div className="md:col-span-5 space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">Nama Item</Label>
                        <Input
                          value={item.item_name}
                          onChange={(e) => updateItem(index, "item_name", e.target.value)}
                          placeholder="Nama produk garment"
                          className="border-gray-300 focus:border-orange-400 focus:ring-orange-400"
                        />
                      </div>
                      <div className="md:col-span-2 space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">Jumlah</Label>
                        <Input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => updateItem(index, "quantity", Number.parseInt(e.target.value) || 1)}
                          className="border-gray-300 focus:border-orange-400 focus:ring-orange-400"
                        />
                      </div>
                      <div className="md:col-span-3 space-y-2">
                        <Label className="text-sm font-semibold text-gray-700">Harga Satuan</Label>
                        <Input
                          type="number"
                          min="0"
                          value={item.unit_price}
                          onChange={(e) => updateItem(index, "unit_price", Number.parseFloat(e.target.value) || 0)}
                          placeholder="0"
                          className="border-gray-300 focus:border-orange-400 focus:ring-orange-400"
                        />
                      </div>
                      <div className="md:col-span-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeItem(index)}
                          disabled={items.length === 1}
                          className="w-full border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="md:col-span-1">
                        <div className="text-right">
                          <div className="text-sm text-gray-500 mb-1">Total</div>
                          <div className="text-lg font-bold text-green-600">
                            {formatCurrency(item.quantity * item.unit_price)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Grand Total */}
              <div className="mt-6 flex justify-end">
                <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white p-6 rounded-xl shadow-lg">
                  <div className="text-center">
                    <div className="text-sm font-medium opacity-90 mb-1">TOTAL KESELURUHAN</div>
                    <div className="text-3xl font-bold">{formatCurrency(calculateTotal())}</div>
                  </div>
                </div>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-amber-600 via-orange-600 to-red-600 hover:from-amber-700 hover:via-orange-700 hover:to-red-700 text-white font-bold py-4 text-lg shadow-xl transform transition-all duration-200 hover:scale-[1.02]"
            >
              {loading ? (
                <div className="flex items-center gap-3">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Membuat Invoice...
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5" />
                  Buat Invoice Sekarang
                </div>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
