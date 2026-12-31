import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { z } from 'zod';

const draftSchema = z.object({
  clientName: z.string().nullable().describe('Name of the person or business the order is for'),
  items: z.array(
    z.object({
      description: z.string(),
      quantity: z.number().nullable(),
      unitPrice: z.number().nullable(),
    }),
  ),
});

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const instructions = `
Extract the client name and the order items from the message, written in Spanish.
Amounts are in Dominican pesos.
Prices are unit prices unless the text says otherwise.
If only a line total is given, divide it by the quantity.
If a value is missing, return null. Never invent data.
Do not calculate taxes or invoice totals.

The client is whoever the order is for. It can appear as "para Juan",
"a nombre de Ferretería López", "cliente: Ana", "soy Pedro", or as a name
alone at the start or end of the message.
`;

export async function extractOrder(text: string) {
  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL ?? 'gemini-3.8-flash',
    contents: text,
    config: {
      systemInstruction: instructions,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseJsonSchema: z.toJSONSchema(draftSchema),
    },
  });

  return draftSchema.parse(JSON.parse(response.text ?? ''));
}