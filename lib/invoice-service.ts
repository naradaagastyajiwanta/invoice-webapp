import { supabase, type InvoiceWithItems } from "./supabase"

export async function generateInvoiceNumber(): Promise<string> {
  const year = new Date().getFullYear()
  const { data, error } = await supabase
    .from("invoices")
    .select("invoice_number")
    .like("invoice_number", `INV-${year}-%`)
    .order("invoice_number", { ascending: false })
    .limit(1)

  if (error) {
    console.error("Error fetching last invoice number:", error)
    return `INV-${year}-001`
  }

  if (!data || data.length === 0) {
    return `INV-${year}-001`
  }

  const lastNumber = data[0].invoice_number
  const numberPart = Number.parseInt(lastNumber.split("-")[2])
  const nextNumber = (numberPart + 1).toString().padStart(3, "0")

  return `INV-${year}-${nextNumber}`
}

export async function createInvoice(invoiceData: {
  invoice_date: string
  recipient_name: string
  recipient_address: string
  recipient_contact: string
  items: Array<{
    item_name: string
    quantity: number
    unit_price: number
  }>
}): Promise<InvoiceWithItems | null> {
  try {
    const invoice_number = await generateInvoiceNumber()

    // Calculate totals
    const subtotal = invoiceData.items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0)

    // Create invoice
    const { data: invoice, error: invoiceError } = await supabase
      .from("invoices")
      .insert({
        invoice_number,
        invoice_date: invoiceData.invoice_date,
        recipient_name: invoiceData.recipient_name,
        recipient_address: invoiceData.recipient_address,
        recipient_contact: invoiceData.recipient_contact,
        subtotal,
        total: subtotal,
        status: "completed",
      })
      .select()
      .single()

    if (invoiceError) throw invoiceError

    // Create invoice items
    const itemsToInsert = invoiceData.items.map((item) => ({
      invoice_id: invoice.id,
      item_name: item.item_name,
      quantity: item.quantity,
      unit_price: item.unit_price,
      total_price: item.quantity * item.unit_price,
    }))

    const { data: items, error: itemsError } = await supabase.from("invoice_items").insert(itemsToInsert).select()

    if (itemsError) throw itemsError

    return {
      ...invoice,
      invoice_items: items,
    }
  } catch (error) {
    console.error("Error creating invoice:", error)
    return null
  }
}

export async function getInvoices(): Promise<InvoiceWithItems[]> {
  const { data, error } = await supabase
    .from("invoices")
    .select(`
      *,
      invoice_items (*)
    `)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching invoices:", error)
    return []
  }

  return data || []
}

export async function getInvoiceById(id: string): Promise<InvoiceWithItems | null> {
  const { data, error } = await supabase
    .from("invoices")
    .select(`
      *,
      invoice_items (*)
    `)
    .eq("id", id)
    .single()

  if (error) {
    console.error("Error fetching invoice:", error)
    return null
  }

  return data
}
