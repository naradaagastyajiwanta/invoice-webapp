import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Invoice = {
  id: string
  invoice_number: string
  invoice_date: string
  recipient_name: string
  recipient_address: string | null
  recipient_contact: string | null
  subtotal: number
  total: number
  status: string
  created_at: string
  updated_at: string
}

export type InvoiceItem = {
  id: string
  invoice_id: string
  item_name: string
  size: string | null
  quantity: number
  unit_price: number
  total_price: number
  created_at: string
}

export type InvoiceWithItems = Invoice & {
  invoice_items: InvoiceItem[]
}
