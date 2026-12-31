import express from 'express';
import cors from 'cors';
import { z } from 'zod';
import { extractOrder } from './extract-order';

const app = express();
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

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

const port = Number(process.env.PORT) || 8080;
app.listen(port, () => console.log(`API running on port ${port}`));