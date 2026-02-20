"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Trash2, FileText } from "lucide-react"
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

export function InvoiceForm({ onInvoiceCreated }: InvoiceFormProps) {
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

    // Validation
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

        // Reset form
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
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader className="text-center bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-t-lg">
        <CardTitle className="text-2xl font-bold flex items-center justify-center gap-2">
          <FileText className="h-6 w-6" />
          Omeng Bali - Buat Invoice Baru
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Invoice Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="invoice_date">Tanggal Invoice</Label>
              <Input
                id="invoice_date"
                type="date"
                value={formData.invoice_date}
                onChange={(e) => setFormData({ ...formData, invoice_date: e.target.value })}
                required
              />
            </div>
          </div>

          {/* Recipient Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">Informasi Penerima</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="recipient_name">Nama Penerima *</Label>
                <Input
                  id="recipient_name"
                  value={formData.recipient_name}
                  onChange={(e) => setFormData({ ...formData, recipient_name: e.target.value })}
                  placeholder="Nama perusahaan atau individu"
                  required
                />
              </div>
              <div>
                <Label htmlFor="recipient_contact">Kontak</Label>
                <Input
                  id="recipient_contact"
                  value={formData.recipient_contact}
                  onChange={(e) => setFormData({ ...formData, recipient_contact: e.target.value })}
                  placeholder="Nomor telepon atau email"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="recipient_address">Alamat</Label>
              <Textarea
                id="recipient_address"
                value={formData.recipient_address}
                onChange={(e) => setFormData({ ...formData, recipient_address: e.target.value })}
                placeholder="Alamat lengkap penerima"
                rows={3}
              />
            </div>
          </div>

          {/* Items */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800">Daftar Item</h3>
              <Button type="button" onClick={addItem} size="sm" className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Tambah Item
              </Button>
            </div>

            <div className="space-y-3">
              {items.map((item, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 border rounded-lg bg-gray-50">
                  <div className="md:col-span-5">
                    <Label>Nama Item</Label>
                    <Input
                      value={item.item_name}
                      onChange={(e) => updateItem(index, "item_name", e.target.value)}
                      placeholder="Nama produk"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label>Jumlah</Label>
                    <Input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => updateItem(index, "quantity", Number.parseInt(e.target.value) || 1)}
                    />
                  </div>
                  <div className="md:col-span-3">
                    <Label>Harga Satuan</Label>
                    <Input
                      type="number"
                      min="0"
                      value={item.unit_price}
                      onChange={(e) => updateItem(index, "unit_price", Number.parseFloat(e.target.value) || 0)}
                      placeholder="0"
                    />
                  </div>
                  <div className="md:col-span-1 flex items-end">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeItem(index)}
                      disabled={items.length === 1}
                      className="w-full"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="md:col-span-1 flex items-end">
                    <div className="text-sm font-medium text-right w-full">
                      {formatCurrency(item.quantity * item.unit_price)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="flex justify-end">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="text-lg font-bold text-blue-800">Total: {formatCurrency(calculateTotal())}</div>
              </div>
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          >
            {loading ? "Membuat Invoice..." : "Buat Invoice"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
