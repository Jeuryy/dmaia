CREATE TABLE invoice_counter (
  id INT PRIMARY KEY CHECK (id = 1),
  last_number INT NOT NULL
);
INSERT INTO invoice_counter VALUES (1, 0);

CREATE TABLE invoices (
  id UUID PRIMARY KEY,
  number INT NOT NULL UNIQUE,
  client_name TEXT NOT NULL,
  subtotal NUMERIC(12,2) NOT NULL DEFAULT 0,
  itbis NUMERIC(12,2) NOT NULL DEFAULT 0,
  total NUMERIC(12,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  confirmation_code TEXT,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE invoice_items (
  id SERIAL PRIMARY KEY,
  invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  quantity NUMERIC(10,2) NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(12,2) NOT NULL CHECK (unit_price > 0)
);

ALTER TABLE invoice_counter ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_items ENABLE ROW LEVEL SECURITY;

ALTER TABLE invoices ADD COLUMN tax_included BOOLEAN NOT NULL DEFAULT false;