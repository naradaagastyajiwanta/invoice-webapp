"use client"

import type { InvoiceWithItems } from "./database"

export function generateEnhancedInvoicePDF(invoice: InvoiceWithItems) {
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
      <title>Invoice ${invoice.invoice_number} - Omeng Bali</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.6;
          color: #333;
          background: linear-gradient(135deg, #fff5f0 0%, #fff8f0 100%);
        }
        
        .container {
          max-width: 800px;
          margin: 0 auto;
          background: white;
          box-shadow: 0 0 20px rgba(0,0,0,0.1);
        }
        
        .header {
          background: linear-gradient(135deg, #d97706 0%, #ea580c 50%, #dc2626 100%);
          color: white;
          padding: 40px 30px;
          text-align: center;
          position: relative;
          overflow: hidden;
        }
        
        .header::before {
          content: '';
          position: absolute;
          top: -50%;
          right: -20%;
          width: 200px;
          height: 200px;
          background: rgba(255,255,255,0.1);
          border-radius: 50%;
        }
        
        .header::after {
          content: '';
          position: absolute;
          bottom: -30%;
          left: -10%;
          width: 150px;
          height: 150px;
          background: rgba(255,255,255,0.1);
          border-radius: 50%;
        }
        
        .company-name {
          font-size: 48px;
          font-weight: 900;
          letter-spacing: 3px;
          margin-bottom: 8px;
          text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
          position: relative;
          z-index: 1;
        }
        
        .company-subtitle {
          font-size: 18px;
          font-weight: 500;
          opacity: 0.9;
          margin-bottom: 15px;
          position: relative;
          z-index: 1;
        }
        
        .company-contact {
          font-size: 14px;
          opacity: 0.8;
          background: rgba(255,255,255,0.2);
          padding: 10px 20px;
          border-radius: 25px;
          display: inline-block;
          position: relative;
          z-index: 1;
        }
        
        .content {
          padding: 40px 30px;
        }
        
        .invoice-details {
          display: flex;
          justify-content: space-between;
          margin-bottom: 40px;
          gap: 30px;
        }
        
        .invoice-info, .recipient-info {
          flex: 1;
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          padding: 25px;
          border-radius: 15px;
          border-left: 5px solid #d97706;
          box-shadow: 0 4px 6px rgba(0,0,0,0.05);
        }
        
        .recipient-info {
          border-left-color: #2563eb;
        }
        
        .section-title {
          font-size: 20px;
          font-weight: 700;
          margin-bottom: 15px;
          color: #1f2937;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        
        .section-title::before {
          content: '';
          width: 4px;
          height: 20px;
          background: linear-gradient(135deg, #d97706, #ea580c);
          border-radius: 2px;
        }
        
        .recipient-info .section-title::before {
          background: linear-gradient(135deg, #2563eb, #3b82f6);
        }
        
        .info-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
          padding: 5px 0;
        }
        
        .info-label {
          font-weight: 600;
          color: #6b7280;
        }
        
        .info-value {
          font-weight: 700;
          color: #1f2937;
        }
        
        .invoice-number {
          color: #d97706 !important;
          font-size: 18px;
        }
        
        .recipient-name {
          font-size: 18px;
          font-weight: 700;
          color: #2563eb;
          margin-bottom: 10px;
        }
        
        .items-section {
          margin-bottom: 40px;
        }
        
        .items-title {
          font-size: 22px;
          font-weight: 700;
          margin-bottom: 20px;
          color: #1f2937;
          text-align: center;
          padding: 15px;
          background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
          border-radius: 10px;
        }
        
        .items-table {
          width: 100%;
          border-collapse: collapse;
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 4px 6px rgba(0,0,0,0.05);
        }
        
        .items-table th {
          background: linear-gradient(135deg, #fed7aa 0%, #fdba74 100%);
          color: #9a3412;
          font-weight: 700;
          padding: 15px;
          text-align: left;
          font-size: 14px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        .items-table td {
          padding: 15px;
          border-bottom: 1px solid #f3f4f6;
          background: white;
        }
        
        .items-table tr:nth-child(even) td {
          background: #fefefe;
        }
        
        .items-table tr:hover td {
          background: #fff7ed;
        }
        
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        
        .item-name {
          font-weight: 600;
          color: #1f2937;
        }
        
        .quantity {
          font-weight: 700;
          color: #2563eb;
          font-size: 16px;
        }
        
        .price {
          font-weight: 600;
          color: #059669;
        }
        
        .total-section {
          display: flex;
          justify-content: flex-end;
          margin-bottom: 50px;
        }
        
        .total-box {
          background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
          border: 2px solid #e5e7eb;
          border-radius: 15px;
          padding: 25px;
          min-width: 350px;
          box-shadow: 0 4px 6px rgba(0,0,0,0.05);
        }
        
        .total-row {
          display: flex;
          justify-content: space-between;
          padding: 10px 0;
          border-bottom: 1px solid #e5e7eb;
        }
        
        .total-row:last-child {
          border-bottom: none;
          border-top: 3px solid #d97706;
          margin-top: 15px;
          padding-top: 15px;
        }
        
        .total-label {
          font-weight: 600;
          color: #6b7280;
        }
        
        .total-value {
          font-weight: 700;
          color: #1f2937;
        }
        
        .grand-total .total-label,
        .grand-total .total-value {
          font-size: 24px;
          font-weight: 900;
          color: #d97706;
        }
        
        .signatures {
          display: flex;
          justify-content: space-between;
          gap: 40px;
          margin-top: 60px;
        }
        
        .signature-box {
          flex: 1;
          text-align: center;
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          padding: 30px 20px;
          border-radius: 15px;
          border-top: 4px solid #d97706;
          box-shadow: 0 4px 6px rgba(0,0,0,0.05);
        }
        
        .signature-box:last-child {
          border-top-color: #2563eb;
        }
        
        .signature-label {
          font-weight: 600;
          color: #6b7280;
          margin-bottom: 80px;
          font-size: 16px;
        }
        
        .signature-line {
          border-top: 2px solid #d1d5db;
          padding-top: 15px;
        }
        
        .signature-name {
          font-weight: 700;
          font-size: 18px;
          color: #1f2937;
          margin-bottom: 5px;
        }
        
        .signature-title {
          font-size: 14px;
          color: #6b7280;
          font-style: italic;
        }
        
        .footer {
          text-align: center;
          margin-top: 40px;
          padding-top: 20px;
          border-top: 2px solid #e5e7eb;
          color: #6b7280;
          font-size: 12px;
        }
        
        @media print {
          body { 
            margin: 0; 
            background: white;
          }
          .container {
            box-shadow: none;
            max-width: none;
          }
          .no-print { 
            display: none; 
          }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="company-name">OMENG BALI</div>
          <div class="company-subtitle">Garment & Fashion</div>
          <div class="company-contact">
            Jl. Raya Ubud, Gianyar, Bali | Tel: +62 361 123456 | Email: info@omengbali.com
          </div>
        </div>

        <div class="content">
          <div class="invoice-details">
            <div class="invoice-info">
              <div class="section-title">INVOICE</div>
              <div class="info-row">
                <span class="info-label">No. Invoice:</span>
                <span class="info-value invoice-number">${invoice.invoice_number}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Tanggal:</span>
                <span class="info-value">${formatDate(invoice.invoice_date)}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Status:</span>
                <span class="info-value" style="color: #059669;">${invoice.status}</span>
              </div>
            </div>
            
            <div class="recipient-info">
              <div class="section-title">INVOICE TO</div>
              <div class="recipient-name">${invoice.recipient_name}</div>
              ${invoice.recipient_address ? `<div style="color: #6b7280; margin-bottom: 8px;">${invoice.recipient_address}</div>` : ""}
              ${invoice.recipient_contact ? `<div style="color: #6b7280; font-weight: 600;">${invoice.recipient_contact}</div>` : ""}
            </div>
          </div>

          <div class="items-section">
            <div class="items-title">DETAIL PEMBELIAN</div>
            <table class="items-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th class="text-center">Ukuran</th>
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
                    <td class="item-name">${item.item_name}</td>
                    <td class="text-center"><span style="font-family: monospace; background: #f3f4f6; padding: 2px 8px; border-radius: 4px; font-size: 13px; color: #4b5563;">${item.size || "-"}</span></td>
                    <td class="text-center quantity">${item.quantity}</td>
                    <td class="text-right price">${formatCurrency(item.unit_price)}</td>
                    <td class="text-right price" style="font-weight: 700; font-size: 16px;">${formatCurrency(item.total_price)}</td>
                  </tr>
                `,
                  )
                  .join("")}
              </tbody>
            </table>
          </div>

          <div class="total-section">
            <div class="total-box">
              <div class="total-row">
                <span class="total-label">Subtotal:</span>
                <span class="total-value">${formatCurrency(invoice.subtotal)}</span>
              </div>
              <div class="total-row grand-total">
                <span class="total-label">TOTAL:</span>
                <span class="total-value">${formatCurrency(invoice.total)}</span>
              </div>
            </div>
          </div>

          <div class="signatures">
            <div class="signature-box">
              <div class="signature-label">Hormat kami,</div>
              <div class="signature-line">
                <div class="signature-name">Omeng Bali</div>
                <div class="signature-title">Management</div>
              </div>
            </div>
            <div class="signature-box">
              <div class="signature-label">Diterima oleh,</div>
              <div class="signature-line">
                <div class="signature-name">${invoice.recipient_name}</div>
                <div class="signature-title">Penerima</div>
              </div>
            </div>
          </div>

          <div class="footer">
            <p>Terima kasih atas kepercayaan Anda kepada Omeng Bali</p>
            <p>Invoice ini dibuat secara otomatis dan sah tanpa tanda tangan basah</p>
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
