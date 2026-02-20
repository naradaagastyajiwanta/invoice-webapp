import { createClient } from "@libsql/client"

// Turso database client
// Works locally with file: protocol or remotely with libsql:// protocol
const db = createClient({
  url: process.env.TURSO_DATABASE_URL || "file:local.db",
  authToken: process.env.TURSO_AUTH_TOKEN,
})

export default db

// ============ Types ============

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

// ============ Database Operations (server-side only) ============

export async function initDatabase() {
  await db.executeMultiple(`
    CREATE TABLE IF NOT EXISTS invoices (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' || substr(hex(randomblob(2)),2) || '-' || substr('89ab',abs(random()) % 4 + 1, 1) || substr(hex(randomblob(2)),2) || '-' || hex(randomblob(6)))),
      invoice_number TEXT UNIQUE NOT NULL,
      invoice_date TEXT NOT NULL,
      recipient_name TEXT NOT NULL,
      recipient_address TEXT,
      recipient_contact TEXT,
      subtotal REAL NOT NULL DEFAULT 0,
      total REAL NOT NULL DEFAULT 0,
      status TEXT DEFAULT 'draft',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS invoice_items (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' || substr(hex(randomblob(2)),2) || '-' || substr('89ab',abs(random()) % 4 + 1, 1) || substr(hex(randomblob(2)),2) || '-' || hex(randomblob(6)))),
      invoice_id TEXT REFERENCES invoices(id) ON DELETE CASCADE,
      item_name TEXT NOT NULL,
      size TEXT,
      quantity INTEGER NOT NULL DEFAULT 1,
      unit_price REAL NOT NULL,
      total_price REAL NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_invoices_invoice_number ON invoices(invoice_number);
    CREATE INDEX IF NOT EXISTS idx_invoices_created_at ON invoices(created_at);
    CREATE INDEX IF NOT EXISTS idx_invoice_items_invoice_id ON invoice_items(invoice_id);
  `)
}

function generateUUID(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === "x" ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

export async function dbGenerateInvoiceNumber(): Promise<string> {
  const year = new Date().getFullYear()
  const result = await db.execute({
    sql: `SELECT invoice_number FROM invoices 
          WHERE invoice_number LIKE ? 
          ORDER BY invoice_number DESC LIMIT 1`,
    args: [`INV-${year}-%`],
  })

  if (!result.rows || result.rows.length === 0) {
    return `INV-${year}-001`
  }

  const lastNumber = result.rows[0].invoice_number as string
  const numberPart = Number.parseInt(lastNumber.split("-")[2])
  const nextNumber = (numberPart + 1).toString().padStart(3, "0")

  return `INV-${year}-${nextNumber}`
}

export async function dbCreateInvoice(invoiceData: {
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
    await initDatabase()

    const invoice_number = await dbGenerateInvoiceNumber()
    const invoiceId = generateUUID()
    const now = new Date().toISOString()

    const subtotal = invoiceData.items.reduce(
      (sum, item) => sum + item.quantity * item.unit_price,
      0
    )

    // Insert invoice
    await db.execute({
      sql: `INSERT INTO invoices (id, invoice_number, invoice_date, recipient_name, recipient_address, recipient_contact, subtotal, total, status, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'completed', ?, ?)`,
      args: [
        invoiceId,
        invoice_number,
        invoiceData.invoice_date,
        invoiceData.recipient_name,
        invoiceData.recipient_address || null,
        invoiceData.recipient_contact || null,
        subtotal,
        subtotal,
        now,
        now,
      ],
    })

    // Insert items
    const invoiceItems: InvoiceItem[] = []
    for (const item of invoiceData.items) {
      const itemId = generateUUID()
      const totalPrice = item.quantity * item.unit_price

      await db.execute({
        sql: `INSERT INTO invoice_items (id, invoice_id, item_name, size, quantity, unit_price, total_price, created_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          itemId,
          invoiceId,
          item.item_name,
          item.size || null,
          item.quantity,
          item.unit_price,
          totalPrice,
          now,
        ],
      })

      invoiceItems.push({
        id: itemId,
        invoice_id: invoiceId,
        item_name: item.item_name,
        size: item.size || null,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total_price: totalPrice,
        created_at: now,
      })
    }

    return {
      id: invoiceId,
      invoice_number,
      invoice_date: invoiceData.invoice_date,
      recipient_name: invoiceData.recipient_name,
      recipient_address: invoiceData.recipient_address || null,
      recipient_contact: invoiceData.recipient_contact || null,
      subtotal,
      total: subtotal,
      status: "completed",
      created_at: now,
      updated_at: now,
      invoice_items: invoiceItems,
    }
  } catch (error) {
    console.error("Error creating invoice:", error)
    return null
  }
}

export async function dbGetInvoices(): Promise<InvoiceWithItems[]> {
  try {
    await initDatabase()

    const invoicesResult = await db.execute(
      `SELECT * FROM invoices ORDER BY created_at DESC`
    )

    const invoices: InvoiceWithItems[] = []

    for (const row of invoicesResult.rows) {
      const itemsResult = await db.execute({
        sql: `SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY created_at ASC`,
        args: [row.id as string],
      })

      invoices.push({
        id: row.id as string,
        invoice_number: row.invoice_number as string,
        invoice_date: row.invoice_date as string,
        recipient_name: row.recipient_name as string,
        recipient_address: row.recipient_address as string | null,
        recipient_contact: row.recipient_contact as string | null,
        subtotal: row.subtotal as number,
        total: row.total as number,
        status: row.status as string,
        created_at: row.created_at as string,
        updated_at: row.updated_at as string,
        invoice_items: itemsResult.rows.map((item) => ({
          id: item.id as string,
          invoice_id: item.invoice_id as string,
          item_name: item.item_name as string,
          size: item.size as string | null,
          quantity: item.quantity as number,
          unit_price: item.unit_price as number,
          total_price: item.total_price as number,
          created_at: item.created_at as string,
        })),
      })
    }

    return invoices
  } catch (error) {
    console.error("Error fetching invoices:", error)
    return []
  }
}

export async function dbGetInvoiceById(id: string): Promise<InvoiceWithItems | null> {
  try {
    await initDatabase()

    const invoiceResult = await db.execute({
      sql: `SELECT * FROM invoices WHERE id = ?`,
      args: [id],
    })

    if (!invoiceResult.rows || invoiceResult.rows.length === 0) {
      return null
    }

    const row = invoiceResult.rows[0]

    const itemsResult = await db.execute({
      sql: `SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY created_at ASC`,
      args: [id],
    })

    return {
      id: row.id as string,
      invoice_number: row.invoice_number as string,
      invoice_date: row.invoice_date as string,
      recipient_name: row.recipient_name as string,
      recipient_address: row.recipient_address as string | null,
      recipient_contact: row.recipient_contact as string | null,
      subtotal: row.subtotal as number,
      total: row.total as number,
      status: row.status as string,
      created_at: row.created_at as string,
      updated_at: row.updated_at as string,
      invoice_items: itemsResult.rows.map((item) => ({
        id: item.id as string,
        invoice_id: item.invoice_id as string,
        item_name: item.item_name as string,
        size: item.size as string | null,
        quantity: item.quantity as number,
        unit_price: item.unit_price as number,
        total_price: item.total_price as number,
        created_at: item.created_at as string,
      })),
    }
  } catch (error) {
    console.error("Error fetching invoice:", error)
    return null
  }
}
