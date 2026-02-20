import { NextResponse } from "next/server"
import { dbGetInvoices, dbCreateInvoice } from "@/lib/database"

export async function GET() {
  try {
    const invoices = await dbGetInvoices()
    return NextResponse.json(invoices)
  } catch (error) {
    console.error("GET /api/invoices error:", error)
    return NextResponse.json({ error: "Failed to fetch invoices" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const invoice = await dbCreateInvoice(body)

    if (!invoice) {
      return NextResponse.json({ error: "Failed to create invoice" }, { status: 500 })
    }

    return NextResponse.json(invoice, { status: 201 })
  } catch (error) {
    console.error("POST /api/invoices error:", error)
    return NextResponse.json({ error: "Failed to create invoice" }, { status: 500 })
  }
}
