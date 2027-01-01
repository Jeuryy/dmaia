import pg from 'pg';
import { z } from 'zod';
import { sendToExternalService, type SimulatedResponse } from './external-service';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

export const invoiceSchema = z.object({
  id: z.uuid(),
  clientName: z.string().trim().min(1),
  taxIncluded: z.boolean(),
  simulatedResponse: z.enum(['accepted', 'rejected', 'timeout']).default('accepted'),
  items: z
    .array(
      z.object({
        description: z.string().trim().min(1),
        quantity: z.number().min(0.01),
        unitPrice: z.number().min(0.01),
      }),
    )
    .min(1),
});

type InvoiceInput = z.infer<typeof invoiceSchema>;

const selectInvoices = `
  SELECT id, number, client_name AS "clientName", tax_included AS "taxIncluded",
    subtotal, itbis, total, status,
    confirmation_code AS "confirmationCode", rejection_reason AS "rejectionReason",
    COALESCE((SELECT json_agg(json_build_object(
        'description', ii.description, 'quantity', ii.quantity, 'unitPrice', ii.unit_price
      ) ORDER BY ii.id)
      FROM invoice_items ii WHERE ii.invoice_id = invoices.id), '[]') AS items
  FROM invoices`;

async function inTransaction(work: (client: pg.PoolClient) => Promise<void>) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await work(client);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function saveItems(client: pg.PoolClient, id: string, items: InvoiceInput['items']) {
  for (const item of items) {
    await client.query(
      'INSERT INTO invoice_items (invoice_id, description, quantity, unit_price) VALUES ($1, $2, $3, $4)',
      [id, item.description, item.quantity, item.unitPrice],
    );
  }

  await client.query(
    `UPDATE invoices SET
       subtotal = CASE WHEN tax_included THEN ROUND(t.amount / 1.18, 2) ELSE t.amount END,
       itbis = CASE WHEN tax_included THEN t.amount - ROUND(t.amount / 1.18, 2)
                    ELSE ROUND(t.amount * 0.18, 2) END,
       total = CASE WHEN tax_included THEN t.amount ELSE t.amount + ROUND(t.amount * 0.18, 2) END
     FROM (SELECT SUM(ROUND(quantity * unit_price, 2)) AS amount
           FROM invoice_items WHERE invoice_id = $1) t
     WHERE invoices.id = $1`,
    [id],
  );
}

async function findInvoice(id: string) {
  const result = await pool.query(`${selectInvoices} WHERE id = $1`, [id]);
  return result.rows[0];
}

export async function listInvoices() {
  const result = await pool.query(`${selectInvoices} ORDER BY number DESC`);
  return result.rows;
}

export async function submitInvoice(id: string, simulated: SimulatedResponse = 'accepted') {
  const invoice = await findInvoice(id);
  if (!invoice || invoice.status !== 'pending') return invoice;

  const response = await sendToExternalService(id, simulated);

  if (response) {
    await pool.query(
      `UPDATE invoices SET status = $2, confirmation_code = $3, rejection_reason = $4
       WHERE id = $1 AND status = 'pending'`,
      response.accepted
        ? [id, 'accepted', response.code, null]
        : [id, 'rejected', null, response.reason],
    );
  }

  return findInvoice(id);
}

export async function createInvoice(input: InvoiceInput) {
  const { id, clientName, taxIncluded, items, simulatedResponse } = input;
  if (await findInvoice(id)) return findInvoice(id);

  await inTransaction(async (client) => {
    const counter = await client.query(
  `INSERT INTO invoice_counter (id, last_number) VALUES (1, 1)
   ON CONFLICT (id) DO UPDATE SET last_number = invoice_counter.last_number + 1
   RETURNING last_number`,
);
    await client.query(
      'INSERT INTO invoices (id, number, client_name, tax_included) VALUES ($1, $2, $3, $4)',
      [id, counter.rows[0].last_number, clientName, taxIncluded],
    );
    await saveItems(client, id, items);
  });

  return submitInvoice(id, simulatedResponse);
}

export async function fixInvoice(input: InvoiceInput) {
  const { id, clientName, taxIncluded, items, simulatedResponse } = input;

  await inTransaction(async (client) => {
    const updated = await client.query(
      `UPDATE invoices SET client_name = $2, tax_included = $3,
         status = 'pending', rejection_reason = NULL
       WHERE id = $1 AND status = 'rejected'`,
      [id, clientName, taxIncluded],
    );
    if (updated.rowCount === 0) return;

    await client.query('DELETE FROM invoice_items WHERE invoice_id = $1', [id]);
    await saveItems(client, id, items);
  });

  return submitInvoice(id, simulatedResponse);
}