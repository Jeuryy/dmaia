export type InvoiceDraft = {
  clientName: string | null;
  items: {
    description: string;
    quantity: number | null;
    unitPrice: number | null;
  }[];
  taxIncluded: boolean;
};

export type Invoice = {
  id: string;
  number: number;
  clientName: string;
  items: {
    description: string;
    quantity: number;
    unitPrice: number;
  }[];
  subtotal: string;
  itbis: string;
  total: string;
  status: 'pending' | 'accepted' | 'rejected';
  confirmationCode: string | null;
  rejectionReason: string | null;
  taxIncluded: boolean;
};