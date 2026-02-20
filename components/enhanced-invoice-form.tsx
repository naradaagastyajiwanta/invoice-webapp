"use client"

import type React from "react"
import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Plus,
  Trash2,
  FileText,
  Calendar,
  User,
  MapPin,
  Phone,
  Package,
  ClipboardList,
  Search,
  ChevronDown,
  ChevronUp,
  CheckSquare,
  X,
  Ruler,
} from "lucide-react"
import { createInvoice } from "@/lib/invoice-service"
import { useToast } from "@/hooks/use-toast"
import { PRODUCT_CATALOG, CATEGORIES, getProductsByCategory, type CatalogProduct } from "@/lib/product-catalog"

type InvoiceItem = {
  item_name: string
  size: string
  quantity: number
  unit_price: number
}

type InvoiceFormProps = {
  onInvoiceCreated: (invoice: any) => void
}

const CATEGORY_STYLES: Record<string, { bg: string; border: string; text: string; badge: string }> = {
  "Linen - White": {
    bg: "from-blue-50 to-indigo-50",
    border: "border-blue-200",
    text: "text-blue-700",
    badge: "bg-blue-100 text-blue-700",
  },
  "Towel - Camel": {
    bg: "from-amber-50 to-yellow-50",
    border: "border-amber-200",
    text: "text-amber-700",
    badge: "bg-amber-100 text-amber-700",
  },
  "Towel - Grey": {
    bg: "from-slate-50 to-gray-50",
    border: "border-slate-200",
    text: "text-slate-700",
    badge: "bg-slate-100 text-slate-700",
  },
  "Towel - White": {
    bg: "from-emerald-50 to-teal-50",
    border: "border-emerald-200",
    text: "text-emerald-700",
    badge: "bg-emerald-100 text-emerald-700",
  },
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

  const [items, setItems] = useState<InvoiceItem[]>([{ item_name: "", size: "", quantity: 1, unit_price: 0 }])

  // Product picker state
  const [showCatalog, setShowCatalog] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set())
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(CATEGORIES.map((c) => c.name)))

  // Filtered products based on search
  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) return PRODUCT_CATALOG
    const q = searchQuery.toLowerCase()
    return PRODUCT_CATALOG.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.size.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q),
    )
  }, [searchQuery])

  // Group filtered products by category
  const groupedProducts = useMemo(() => {
    const groups: Record<string, CatalogProduct[]> = {}
    for (const product of filteredProducts) {
      if (!groups[product.category]) groups[product.category] = []
      groups[product.category].push(product)
    }
    return groups
  }, [filteredProducts])

  const selectedCount = selectedProducts.size

  const addItem = () => {
    setItems([...items, { item_name: "", size: "", quantity: 1, unit_price: 0 }])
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

  // Product picker functions
  const toggleProduct = (productId: string) => {
    const next = new Set(selectedProducts)
    if (next.has(productId)) {
      next.delete(productId)
    } else {
      next.add(productId)
    }
    setSelectedProducts(next)
  }

  const toggleCategory = (categoryName: string) => {
    const categoryProducts = getProductsByCategory(categoryName)
    const allSelected = categoryProducts.every((p) => selectedProducts.has(p.id))
    const next = new Set(selectedProducts)
    if (allSelected) {
      categoryProducts.forEach((p) => next.delete(p.id))
    } else {
      categoryProducts.forEach((p) => next.add(p.id))
    }
    setSelectedProducts(next)
  }

  const toggleExpandCategory = (name: string) => {
    const next = new Set(expandedCategories)
    if (next.has(name)) {
      next.delete(name)
    } else {
      next.add(name)
    }
    setExpandedCategories(next)
  }

  const selectAll = () => {
    setSelectedProducts(new Set(PRODUCT_CATALOG.map((p) => p.id)))
  }

  const deselectAll = () => {
    setSelectedProducts(new Set())
  }

  const addSelectedToInvoice = () => {
    if (selectedProducts.size === 0) return

    const newItems: InvoiceItem[] = Array.from(selectedProducts)
      .map((id) => PRODUCT_CATALOG.find((p) => p.id === id))
      .filter(Boolean)
      .map((p) => ({
        item_name: p!.name,
        size: p!.size,
        quantity: p!.defaultQty,
        unit_price: p!.unitPrice,
      }))

    // Replace if only one empty row, otherwise append
    const hasEmptyFirst =
      items.length === 1 && !items[0].item_name && !items[0].size && items[0].unit_price === 0
    if (hasEmptyFirst) {
      setItems(newItems)
    } else {
      setItems([...items, ...newItems])
    }

    toast({
      title: "Item Ditambahkan",
      description: `${newItems.length} item dari katalog berhasil ditambahkan`,
    })
    setSelectedProducts(new Set())
    setShowCatalog(false)
    setSearchQuery("")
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
        setItems([{ item_name: "", size: "", quantity: 1, unit_price: 0 }])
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
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Package className="h-5 w-5 text-green-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800">Daftar Item</h3>
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    onClick={() => {
                      setShowCatalog(!showCatalog)
                      if (!showCatalog) setSearchQuery("")
                    }}
                    className={`shadow-lg transition-all ${
                      showCatalog
                        ? "bg-gradient-to-r from-purple-600 to-indigo-700 ring-2 ring-purple-300"
                        : "bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700"
                    }`}
                  >
                    <ClipboardList className="h-4 w-4 mr-2" />
                    Katalog Produk
                    {showCatalog ? <ChevronUp className="h-4 w-4 ml-1" /> : <ChevronDown className="h-4 w-4 ml-1" />}
                  </Button>
                  <Button
                    type="button"
                    onClick={addItem}
                    className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-lg"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Item Manual
                  </Button>
                </div>
              </div>

              {/* ===== PRODUCT CATALOG PICKER ===== */}
              {showCatalog && (
                <div className="mb-6 bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50 rounded-xl border-2 border-purple-200 overflow-hidden">
                  {/* Catalog Header */}
                  <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-4 text-white">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                      <div>
                        <h4 className="text-lg font-bold flex items-center gap-2">
                          <ClipboardList className="h-5 w-5" />
                          Katalog Produk
                        </h4>
                        <p className="text-purple-200 text-sm">Pilih produk dari katalog untuk ditambahkan ke invoice</p>
                      </div>
                      <Button
                        type="button"
                        onClick={() => setShowCatalog(false)}
                        size="sm"
                        variant="ghost"
                        className="text-white hover:bg-white/20"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>

                    {/* Search */}
                    <div className="relative mt-3">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-purple-300" />
                      <Input
                        placeholder="Cari produk... (nama, ukuran, kategori)"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 bg-white/20 border-white/30 text-white placeholder:text-purple-200 focus:bg-white/30 focus:border-white/50"
                      />
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="px-4 py-3 bg-white/60 border-b border-purple-100 flex flex-wrap items-center gap-2">
                    <Button type="button" onClick={selectAll} size="sm" variant="outline" className="text-xs border-purple-300 text-purple-700 hover:bg-purple-100">
                      <CheckSquare className="h-3 w-3 mr-1" />
                      Pilih Semua
                    </Button>
                    <Button type="button" onClick={deselectAll} size="sm" variant="outline" className="text-xs border-gray-300 text-gray-600 hover:bg-gray-100">
                      <X className="h-3 w-3 mr-1" />
                      Hapus Pilihan
                    </Button>
                    <div className="flex-1" />
                    {selectedCount > 0 && (
                      <span className="text-sm font-semibold text-purple-700 bg-purple-100 px-3 py-1 rounded-full">
                        {selectedCount} item dipilih
                      </span>
                    )}
                  </div>

                  {/* Categories & Products */}
                  <div className="p-4 space-y-3 max-h-[500px] overflow-y-auto">
                    {Object.keys(groupedProducts).length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p className="font-medium">Tidak ada produk ditemukan</p>
                        <p className="text-sm">Coba kata kunci lain</p>
                      </div>
                    ) : (
                      CATEGORIES.filter((cat) => groupedProducts[cat.name]).map((cat) => {
                        const products = groupedProducts[cat.name] || []
                        const style = CATEGORY_STYLES[cat.name]
                        const isExpanded = expandedCategories.has(cat.name)
                        const catAllProducts = getProductsByCategory(cat.name)
                        const categoryAllSelected = catAllProducts.every((p) => selectedProducts.has(p.id))
                        const categorySomeSelected =
                          !categoryAllSelected && catAllProducts.some((p) => selectedProducts.has(p.id))

                        return (
                          <div key={cat.name} className={`rounded-lg border ${style.border} overflow-hidden`}>
                            {/* Category Header */}
                            <button
                              type="button"
                              className={`w-full bg-gradient-to-r ${style.bg} px-4 py-3 flex items-center gap-3 hover:opacity-90 transition-opacity`}
                              onClick={() => toggleExpandCategory(cat.name)}
                            >
                              <div onClick={(e) => e.stopPropagation()}>
                                <Checkbox
                                  checked={categoryAllSelected}
                                  onCheckedChange={() => toggleCategory(cat.name)}
                                  className="border-2"
                                />
                              </div>
                              <div className="flex-1 text-left">
                                <span className={`font-bold ${style.text}`}>{cat.name}</span>
                                <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${style.badge}`}>
                                  {products.length} produk
                                </span>
                                {categorySomeSelected && (
                                  <span className="ml-2 text-xs text-purple-500 font-medium">
                                    ({catAllProducts.filter((p) => selectedProducts.has(p.id)).length} dipilih)
                                  </span>
                                )}
                              </div>
                              {isExpanded ? (
                                <ChevronUp className={`h-4 w-4 ${style.text}`} />
                              ) : (
                                <ChevronDown className={`h-4 w-4 ${style.text}`} />
                              )}
                            </button>

                            {/* Products List */}
                            {isExpanded && (
                              <div className="divide-y divide-gray-100">
                                {/* Table Header */}
                                <div className="hidden sm:grid grid-cols-12 gap-2 px-4 py-2 bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                  <div className="col-span-1"></div>
                                  <div className="col-span-4">Nama Produk</div>
                                  <div className="col-span-2 text-center">Ukuran</div>
                                  <div className="col-span-2 text-center">Qty Default</div>
                                  <div className="col-span-3 text-right">Harga Satuan</div>
                                </div>

                                {products.map((product) => {
                                  const isSelected = selectedProducts.has(product.id)
                                  return (
                                    <div
                                      key={product.id}
                                      className={`grid grid-cols-1 sm:grid-cols-12 gap-2 px-4 py-3 items-center cursor-pointer transition-all duration-150 ${
                                        isSelected
                                          ? "bg-purple-50 border-l-4 border-l-purple-500"
                                          : "bg-white hover:bg-gray-50 border-l-4 border-l-transparent"
                                      }`}
                                      onClick={() => toggleProduct(product.id)}
                                    >
                                      <div className="sm:col-span-1 flex items-center gap-2">
                                        <Checkbox
                                          checked={isSelected}
                                          onCheckedChange={() => toggleProduct(product.id)}
                                          onClick={(e) => e.stopPropagation()}
                                        />
                                        <span className="sm:hidden text-sm font-medium text-gray-800">{product.name}</span>
                                      </div>
                                      <div className="hidden sm:block sm:col-span-4">
                                        <span className={`text-sm font-medium ${isSelected ? "text-purple-800" : "text-gray-800"}`}>
                                          {product.name}
                                        </span>
                                      </div>
                                      <div className="sm:col-span-2 text-center">
                                        <span className="text-xs font-mono bg-gray-100 text-gray-600 px-2 py-1 rounded inline-flex items-center gap-1">
                                          <Ruler className="h-3 w-3" />
                                          {product.size}
                                        </span>
                                      </div>
                                      <div className="sm:col-span-2 text-center">
                                        <span className="text-sm font-semibold text-blue-600">{product.defaultQty}</span>
                                        <span className="text-xs text-gray-400 ml-1">pcs</span>
                                      </div>
                                      <div className="sm:col-span-3 text-right">
                                        <span className="text-sm font-semibold text-green-600">
                                          {new Intl.NumberFormat("id-ID").format(product.unitPrice)}
                                        </span>
                                      </div>
                                    </div>
                                  )
                                })}
                              </div>
                            )}
                          </div>
                        )
                      })
                    )}
                  </div>

                  {/* Catalog Footer / Add Button */}
                  <div className="px-4 py-3 bg-white border-t border-purple-200 flex flex-col sm:flex-row justify-between items-center gap-3">
                    <p className="text-sm text-gray-500">
                      {selectedCount > 0 ? (
                        <>
                          <span className="font-bold text-purple-700">{selectedCount}</span> item siap ditambahkan
                        </>
                      ) : (
                        "Pilih item dari katalog di atas"
                      )}
                    </p>
                    <Button
                      type="button"
                      onClick={addSelectedToInvoice}
                      disabled={selectedCount === 0}
                      className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Tambahkan {selectedCount > 0 ? `${selectedCount} Item` : "Item"} ke Invoice
                    </Button>
                  </div>
                </div>
              )}

              {/* ===== INVOICE ITEMS TABLE ===== */}
              {/* Table Header */}
              <div className="hidden md:grid grid-cols-12 gap-3 px-4 py-3 bg-gradient-to-r from-gray-100 to-gray-50 rounded-t-lg border border-gray-200 text-xs font-bold text-gray-500 uppercase tracking-wider">
                <div className="col-span-4">Nama Item</div>
                <div className="col-span-2 text-center">Ukuran</div>
                <div className="col-span-1 text-center">Qty</div>
                <div className="col-span-2 text-right">Harga Satuan</div>
                <div className="col-span-2 text-right">Total</div>
                <div className="col-span-1"></div>
              </div>

              <div className="space-y-0">
                {items.map((item, index) => (
                  <div
                    key={index}
                    className={`bg-white border-x border-b border-gray-200 p-4 md:p-3 transition-colors hover:bg-orange-50/30 ${
                      index === 0 ? "md:border-t-0 border-t" : ""
                    } ${index === items.length - 1 ? "rounded-b-lg" : ""}`}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                      {/* Item Name */}
                      <div className="md:col-span-4 space-y-1">
                        <Label className="text-xs font-semibold text-gray-500 md:hidden">Nama Item</Label>
                        <Input
                          value={item.item_name}
                          onChange={(e) => updateItem(index, "item_name", e.target.value)}
                          placeholder="Nama produk"
                          className="border-gray-200 focus:border-orange-400 focus:ring-orange-400 text-sm h-9"
                        />
                      </div>

                      {/* Size */}
                      <div className="md:col-span-2 space-y-1">
                        <Label className="text-xs font-semibold text-gray-500 md:hidden flex items-center gap-1">
                          <Ruler className="h-3 w-3" /> Ukuran
                        </Label>
                        <Input
                          value={item.size}
                          onChange={(e) => updateItem(index, "size", e.target.value)}
                          placeholder="cth: 180x200"
                          className="border-gray-200 focus:border-orange-400 focus:ring-orange-400 text-sm font-mono h-9 text-center"
                        />
                      </div>

                      {/* Quantity */}
                      <div className="md:col-span-1 space-y-1">
                        <Label className="text-xs font-semibold text-gray-500 md:hidden">Qty</Label>
                        <Input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => updateItem(index, "quantity", Number.parseInt(e.target.value) || 1)}
                          className="border-gray-200 focus:border-orange-400 focus:ring-orange-400 text-sm h-9 text-center"
                        />
                      </div>

                      {/* Unit Price */}
                      <div className="md:col-span-2 space-y-1">
                        <Label className="text-xs font-semibold text-gray-500 md:hidden">Harga Satuan</Label>
                        <Input
                          type="number"
                          min="0"
                          value={item.unit_price}
                          onChange={(e) => updateItem(index, "unit_price", Number.parseFloat(e.target.value) || 0)}
                          placeholder="0"
                          className="border-gray-200 focus:border-orange-400 focus:ring-orange-400 text-sm h-9 text-right"
                        />
                      </div>

                      {/* Total */}
                      <div className="md:col-span-2">
                        <Label className="text-xs font-semibold text-gray-500 md:hidden">Total</Label>
                        <div className="text-right font-bold text-green-600 text-sm py-1">
                          {formatCurrency(item.quantity * item.unit_price)}
                        </div>
                      </div>

                      {/* Delete */}
                      <div className="md:col-span-1 flex justify-end">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeItem(index)}
                          disabled={items.length === 1}
                          className="h-9 w-9 p-0 border-red-200 text-red-500 hover:bg-red-50 hover:border-red-300 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Summary */}
              <div className="mt-6 flex flex-col sm:flex-row justify-between items-end gap-4">
                <div className="text-sm text-gray-500">
                  <span className="font-semibold text-gray-700">{items.length}</span> item dalam invoice
                </div>
                <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white p-5 rounded-xl shadow-lg">
                  <div className="text-center">
                    <div className="text-xs font-medium opacity-80 mb-1 uppercase tracking-wider">Total Keseluruhan</div>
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
