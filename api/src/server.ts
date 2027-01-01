import express from 'express';
import cors from 'cors';
import { z } from 'zod';
import { extractOrder } from './extract-order';
import { createInvoice, invoiceSchema, listInvoices, fixInvoice, submitInvoice } from './invoices';

const app = express();
app.use(cors({ origin: 'https://dmaia-mauve.vercel.app' }));
app.use(express.json());

app.use(cors({ origin: process.env.FRONTEND_URL ?? 'http://localhost:3000' }));

const draftRequestSchema = z.object({
  text: z.string().trim().min(1).max(2000),
});

app.post('/api/drafts', async (req, res) => {
  const result = draftRequestSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({ error: 'Por favor ingrese un pedido valido' });
    return;
  }

  try {
    res.json(await extractOrder(result.data.text));
  } catch (error) {
    console.error(error);
    res.status(502).json({ error: 'Could not analyze the order' });
  }
});

app.post('/api/invoices', async (req, res) => {
  const result = invoiceSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({ error: 'Factura no valida' });
    return;
  }

  res.status(201).json(await createInvoice(result.data));
});

app.get('/api/invoices', async (_req, res) => {
  res.json(await listInvoices());
});

app.post('/api/invoices/:id/send', async (req, res) => {
  res.json(await submitInvoice(req.params.id));
});

app.put('/api/invoices/:id', async (req, res) => {
  const result = invoiceSchema.safeParse({ ...req.body, id: req.params.id });
  if (!result.success) {
    res.status(400).json({ error: 'Invalid invoice' });
    return;
  }
  res.json(await fixInvoice(result.data));
});

const port = Number(process.env.PORT) || 8080;
app.listen(port, () => console.log(`API running on port ${port}`));