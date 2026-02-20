import type { InvoiceWithItems } from "./database"

export type { InvoiceWithItems }

export async function createInvoice(invoiceData: {
  invoice_date: string
  recipient_name: string
  recipient_address: string
  recipient_contact: string
  items: Array<{
    item_name: string
    size: string
    quantity: number
    unit_price: number
  }>
}): Promise<InvoiceWithItems | null> {
  try {
    const res = await fetch("/api/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(invoiceData),
    })

    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error || "Failed to create invoice")
    }

    return await res.json()
  } catch (error) {
    console.error("Error creating invoice:", error)
    return null
  }
}

export async function getInvoices(): Promise<InvoiceWithItems[]> {
  try {
    const res = await fetch("/api/invoices")

    if (!res.ok) {
      throw new Error("Failed to fetch invoices")
    }

    return await res.json()
  } catch (error) {
    console.error("Error fetching invoices:", error)
    return []
  }
}

export async function getInvoiceById(id: string): Promise<InvoiceWithItems | null> {
  try {
    const res = await fetch(`/api/invoices/${id}`)

    if (!res.ok) {
      throw new Error("Failed to fetch invoice")
    }

    return await res.json()
  } catch (error) {
    console.error("Error fetching invoice:", error)
    return null
  }
}
