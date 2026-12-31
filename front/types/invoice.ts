export type InvoiceDraft = {
  clientName: string | null;
  items: {
    description: string;
    quantity: number | null;
    unitPrice: number | null;
  }[];
};