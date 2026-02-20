"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { EnhancedInvoiceForm } from "@/components/enhanced-invoice-form"
import { EnhancedInvoicePreview } from "@/components/enhanced-invoice-preview"
import { EnhancedInvoiceHistory } from "@/components/enhanced-invoice-history"
import { generateEnhancedInvoicePDF } from "@/lib/enhanced-pdf-generator"
import type { InvoiceWithItems } from "@/lib/database"
import { Toaster } from "@/components/ui/toaster"

export default function HomePage() {
  const [currentInvoice, setCurrentInvoice] = useState<InvoiceWithItems | null>(null)
  const [activeTab, setActiveTab] = useState("create")

  const handleInvoiceCreated = (invoice: InvoiceWithItems) => {
    setCurrentInvoice(invoice)
    setActiveTab("preview")
  }

  const handleViewInvoice = (invoice: InvoiceWithItems) => {
    setCurrentInvoice(invoice)
    setActiveTab("preview")
  }

  const handleDownloadPDF = () => {
    if (currentInvoice) {
      generateEnhancedInvoicePDF(currentInvoice)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-red-50 py-8 px-4">
      <div className="container mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-extrabold bg-gradient-to-r from-amber-600 via-orange-600 to-red-600 bg-clip-text text-transparent mb-4">
            Omeng Bali
          </h1>
          <p className="text-2xl text-gray-600 font-medium">Sistem Manajemen Invoice</p>
          <div className="w-24 h-1 bg-gradient-to-r from-orange-500 to-red-500 mx-auto mt-4 rounded-full"></div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 max-w-md mx-auto mb-8 bg-white shadow-lg border border-orange-200">
            <TabsTrigger
              value="create"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-500 data-[state=active]:text-white font-semibold"
            >
              Buat Invoice
            </TabsTrigger>
            <TabsTrigger
              value="preview"
              disabled={!currentInvoice}
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-500 data-[state=active]:text-white font-semibold"
            >
              Preview
            </TabsTrigger>
            <TabsTrigger
              value="history"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-500 data-[state=active]:text-white font-semibold"
            >
              Riwayat
            </TabsTrigger>
          </TabsList>

          <TabsContent value="create" className="space-y-6">
            <EnhancedInvoiceForm onInvoiceCreated={handleInvoiceCreated} />
          </TabsContent>

          <TabsContent value="preview" className="space-y-6">
            {currentInvoice ? (
              <EnhancedInvoicePreview invoice={currentInvoice} onDownloadPDF={handleDownloadPDF} />
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500">Tidak ada invoice untuk ditampilkan</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            <EnhancedInvoiceHistory onViewInvoice={handleViewInvoice} />
          </TabsContent>
        </Tabs>
      </div>

      <Toaster />
    </div>
  )
}
