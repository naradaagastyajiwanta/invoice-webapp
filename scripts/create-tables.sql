-- Create invoices table
CREATE TABLE IF NOT EXISTS invoices (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  invoice_number VARCHAR(50) UNIQUE NOT NULL,
  invoice_date DATE NOT NULL,
  recipient_name VARCHAR(255) NOT NULL,
  recipient_address TEXT,
  recipient_contact VARCHAR(100),
  subtotal DECIMAL(12,2) NOT NULL DEFAULT 0,
  total DECIMAL(12,2) NOT NULL DEFAULT 0,
  status VARCHAR(20) DEFAULT 'draft',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create invoice_items table
CREATE TABLE IF NOT EXISTS invoice_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  invoice_id UUID REFERENCES invoices(id) ON DELETE CASCADE,
  item_name VARCHAR(255) NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(12,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_invoices_invoice_number ON invoices(invoice_number);
CREATE INDEX IF NOT EXISTS idx_invoices_created_at ON invoices(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_invoice_items_invoice_id ON invoice_items(invoice_id);

-- Insert sample data
INSERT INTO invoices (invoice_number, invoice_date, recipient_name, recipient_address, recipient_contact, subtotal, total, status) VALUES
('INV-2024-001', '2024-01-15', 'PT. Fashion Store', 'Jl. Raya Denpasar No. 123, Denpasar, Bali', '+62 361 123456', 750000, 750000, 'completed'),
('INV-2024-002', '2024-01-16', 'Toko Busana Indah', 'Jl. Monkey Forest Road No. 45, Ubud, Bali', '+62 361 789012', 1200000, 1200000, 'completed');

INSERT INTO invoice_items (invoice_id, item_name, quantity, unit_price, total_price) VALUES
((SELECT id FROM invoices WHERE invoice_number = 'INV-2024-001'), 'Kemeja Batik Pria', 5, 150000, 750000),
((SELECT id FROM invoices WHERE invoice_number = 'INV-2024-002'), 'Dress Batik Wanita', 4, 200000, 800000),
((SELECT id FROM invoices WHERE invoice_number = 'INV-2024-002'), 'Selendang Tradisional', 8, 50000, 400000);
