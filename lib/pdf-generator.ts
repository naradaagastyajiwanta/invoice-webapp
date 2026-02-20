"use client"

import type { InvoiceWithItems } from "./supabase"

export function generateInvoicePDF(invoice: InvoiceWithItems) {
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
      month: "long",
      day: "numeric",
    })
  }

  // Create a new window for printing
  const printWindow = window.open("", "_blank")

  if (!printWindow) {
    alert("Please allow popups to download PDF")
    return
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Invoice ${invoice.invoice_number}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          margin: 0;
          padding: 20px;
          color: #333;
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
        }
        .company-name {
          font-size: 32px;
          font-weight: bold;
          color: #1e40af;
          margin-bottom: 8px;
        }
        .company-subtitle {
          color: #666;
          margin-bottom: 4px;
        }
        .company-contact {
          font-size: 12px;
          color: #888;
        }
        .divider {
          border-top: 2px solid #1e40af;
          margin: 20px 0;
        }
        .invoice-info {
          display: flex;
          justify-content: space-between;
          margin-bottom: 30px;
        }
        .invoice-details h2 {
          font-size: 24px;
          margin-bottom: 15px;
        }
        .invoice-to h3 {
          margin-bottom: 10px;
        }
        .invoice-to p {
          margin: 4px 0;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 30px;
        }
        th, td {
          border: 1px solid #ddd;
          padding: 12px;
          text-align: left;
        }
        th {
          background-color: #f8fafc;
          font-weight: bold;
        }
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .total-section {
          display: flex;
          justify-content: flex-end;
          margin-bottom: 40px;
        }
        .total-box {
          width: 300px;
        }
        .total-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-top: 1px solid #ddd;
        }
        .total-final {
          border-top: 2px solid #1e40af;
          font-weight: bold;
          font-size: 18px;
        }
        .signatures {
          display: flex;
          justify-content: space-between;
          margin-top: 60px;
        }
        .signature-box {
          text-align: center;
          width: 200px;
        }
        .signature-line {
          border-top: 1px solid #666;
          margin-top: 80px;
          padding-top: 8px;
        }
        @media print {
          body { margin: 0; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="company-name">OMENG BALI</div>
        <div class="company-subtitle">Garment & Fashion</div>
        <div class="company-contact">Jl. Raya Ubud, Gianyar, Bali | Tel: +62 361 123456</div>
      </div>

      <div class="divider"></div>

      <div class="invoice-info">
        <div class="invoice-details">
          <h2>INVOICE</h2>
          <p><strong>No. Invoice:</strong> ${invoice.invoice_number}</p>
          <p><strong>Tanggal:</strong> ${formatDate(invoice.invoice_date)}</p>
        </div>
        
        <div class="invoice-to">
          <h3>INVOICE TO:</h3>
          <p><strong>${invoice.recipient_name}</strong></p>
          ${invoice.recipient_address ? `<p>${invoice.recipient_address}</p>` : ""}
          ${invoice.recipient_contact ? `<p>${invoice.recipient_contact}</p>` : ""}
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th class="text-center">Qty</th>
            <th class="text-right">Harga Satuan</th>
            <th class="text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          ${invoice.invoice_items
            .map(
              (item) => `
            <tr>
              <td>${item.item_name}</td>
              <td class="text-center">${item.quantity}</td>
              <td class="text-right">${formatCurrency(item.unit_price)}</td>
              <td class="text-right">${formatCurrency(item.total_price)}</td>
            </tr>
          `,
            )
            .join("")}
        </tbody>
      </table>

      <div class="total-section">
        <div class="total-box">
          <div class="total-row">
            <span>Subtotal:</span>
            <span>${formatCurrency(invoice.subtotal)}</span>
          </div>
          <div class="total-row total-final">
            <span>TOTAL:</span>
            <span>${formatCurrency(invoice.total)}</span>
          </div>
        </div>
      </div>

      <div class="signatures">
        <div class="signature-box">
          <p>Hormat kami,</p>
          <div class="signature-line">
            <strong>Omeng Bali</strong>
          </div>
        </div>
        <div class="signature-box">
          <p>Diterima oleh,</p>
          <div class="signature-line">
            <strong>${invoice.recipient_name}</strong>
          </div>
        </div>
      </div>

      <script>
        window.onload = function() {
          window.print();
          window.onafterprint = function() {
            window.close();
          }
        }
      </script>
    </body>
    </html>
  `

  printWindow.document.write(htmlContent)
  printWindow.document.close()
}
