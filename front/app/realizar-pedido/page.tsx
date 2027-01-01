"use client"
import Link from 'next/link'
import Orders from '../../components/Orders'
import { useState, useEffect } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import type { Invoice, InvoiceDraft } from '../../types/invoice';
import {LoaderCircle} from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';

const fetchInvoices = async (): Promise<Invoice[]> => {
  const res = await fetch(`${API_URL}/api/invoices`);
  if (!res.ok) throw new Error('Request failed');
  return res.json();
};

const Pedido = () => {
    const [order, setOrder] = useState <string>("");
    const [draft, setDraft] = useState <InvoiceDraft | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error,setError] = useState<string | null>(null);
    const [draftId, setDraftId] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [simulatedResponse, setSimulatedResponse] = useState('accepted');
    const [isFixing, setIsFixing] = useState(false);
    const [retryingId, setRetryingId] = useState<string | null>(null);

    const loadInvoices = () =>
    fetchInvoices()
        .then(setInvoices)
        .catch(() => setError('No se pudieron cargar las facturas.'));

    useEffect(() => {
    fetchInvoices()
        .then(setInvoices)
        .catch(() => setError('No se pudieron cargar las facturas.'));
    }, []);

    const handleFix = (invoice: Invoice) => {
        setDraft({
            clientName: invoice.clientName,
            taxIncluded: invoice.taxIncluded,
            items: invoice.items,
        });
        setDraftId(invoice.id);
        setIsFixing(true);
        setSimulatedResponse('accepted');
        setSaveError(null);
};

const handleRetry = async (id: string) => {
  setRetryingId(id);
  setError(null);

  try {
    const res = await fetch(`${API_URL}/api/invoices/${id}/send`, { method: 'POST' });
    if (!res.ok) throw new Error('Request failed');
    await loadInvoices();
  } catch {
    setError('No se pudo reintentar el envío.');
  } finally {
    setRetryingId(null);
  }
};


    type Item = InvoiceDraft['items'][number];

    const updateItem = (index: number, updatedItem: Partial<Item>) => {
        setDraft((current) => 
        current && {
            ...current,
            items: current.items.map((item, i) => (i === index ? { ...item, ...updatedItem } : item)),
        })
    }

    const toNumber = (value: string) => (value === '' ? null : Number(value));

    const amount =
        draft?.items.reduce((sum, i) => sum + Math.round((i.quantity ?? 0) * (i.unitPrice ?? 0) * 100) / 100, 0) ?? 0;
    const subtotal = draft?.taxIncluded ? Math.round((amount / 1.18) * 100) / 100 : amount;
    const itbis = draft?.taxIncluded ? amount - subtotal : Math.round(amount * 18) / 100;
    const total = subtotal + itbis;


    const isValid = !!draft?.clientName?.trim() && 
    draft.items.length > 0 && 
    draft.items.every(
        item => item.description.trim() && (item.quantity ?? 0) > 0 && (item.unitPrice ?? 0) > 0);


    const handleContinue = async () => {
        setIsLoading(true);
        setError(null);
        setIsFixing(false);
        setSimulatedResponse('accepted');
    try
    {
        const res = await fetch(`${API_URL}/api/drafts`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ text: order })
        });
        if (!res.ok) {
            const errorData = await res.json();
            setError(errorData.error || 'Error al generar el borrador');
            return;
        }

        setDraft(await res.json());
        setDraftId(crypto.randomUUID());
        setSaveError(null);
    } catch {
        setError('No se pudo crear el borrador. Intenta de nuevo.');
    } finally{
        setIsLoading(false);
    }
}

  const handleClose = () => {
    setDraft(null);
  };

const handleConfirm = async () => {
  setIsSaving(true);
  setSaveError(null);
  

  try {
    const res = await fetch(`${API_URL}/api/invoices${isFixing ? `/${draftId}` : ''}`, {
        method: isFixing ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: draftId, ...draft, simulatedResponse }),
    });

    if (!res.ok) throw new Error('Request failed');

    setDraft(null);
    setOrder('');
    await loadInvoices();
  } catch {
    setSaveError('No se pudo guardar la factura. Intenta de nuevo.');
  } finally {
    setIsSaving(false);
  }
};

  return (
    <div className="flex min-h-screen flex-col items-center p-10 sm:p-24">
        <p className="text-gray-600 font-bold mb-4">Realizar pedido</p>
        <div className="flex flex-col md:flex-row  items-center w-full justify-center">
            <textarea 
                className="border border-gray-300 rounded py-2 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-100 md:w-200 max-h-50 min-h-20"
                value={order} 
                onChange={(e) => setOrder(e.target.value)}/>
        <button
            disabled={isLoading || !order.trim()}
            onClick={handleContinue}
            className={`md:mx-5 ${isLoading ? 'bg-gray-500' : 'bg-primary-color'} hover:bg-secondary-color text-white font-bold py-2 px-4 rounded ${!isLoading && "cursor-pointer"} mt-2`}>
                {isLoading ? <LoaderCircle className="animate-spin" /> : 'Continuar'}
            </button>
        </div>

      <Dialog
        open={draft !==null}
        onClose={handleClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        role="alertdialog"
      >
        <DialogTitle id="alert-dialog-title">
          {"Factura borrador"}
        </DialogTitle>
        <DialogContent>
            {isFixing && (
            <p className="text-red-500 mb-2">
                {invoices.find((i) => i.id === draftId)?.rejectionReason}
            </p>
            )}
            <label className="block mb-3">
                Cliente
                <input
                className="block w-full border border-gray-300 rounded px-2 py-1"
                value={draft?.clientName ?? ''}
                onChange={(e) => setDraft((previousState) => previousState && { ...previousState, clientName: e.target.value })}
                />
            </label>

  <div className="grid grid-cols-[1fr_5rem_6rem] gap-2">
    <span>Producto</span>
    <span>Cant.</span>
    <span>Precio</span>

    {draft?.items.map((item, index) => (
      <div key={index} className="contents">
        <input
          aria-label="Producto"
          className="min-w-0 border border-gray-300 rounded px-2 py-1"
          value={item.description}
          onChange={(e) => updateItem(index, { description: e.target.value })}
        />
        <input
          aria-label="Cantidad"
          type="number"
          min="0"
          className="min-w-0 border border-gray-300 rounded px-2 py-1"
          value={item.quantity ?? ''}
          onChange={(e) => updateItem(index, { quantity: toNumber(e.target.value) })}
        />
        <input
          aria-label="Precio unitario"
          type="number"
          min="0"
          className="min-w-0 border border-gray-300 rounded px-2 py-1"
          value={item.unitPrice ?? ''}
          onChange={(e) => updateItem(index, { unitPrice: toNumber(e.target.value) })}
        />
      </div>
    ))}
  </div>

  <div className="mt-4 text-right">
    <p>Subtotal: RD$ {subtotal.toFixed(2)}</p>
    <p>ITBIS (18 %): RD$ {itbis.toFixed(2)}</p>
    <p className="font-bold">Total: RD$ {total.toFixed(2)}</p>
  </div>
    <label className="block mt-3">
    Respuesta simulada{' '}
    <select value={simulatedResponse} onChange={(e) => setSimulatedResponse(e.target.value)}>
        <option value="accepted">Aceptada</option>
        <option value="rejected">Rechazada</option>
        <option value="timeout">Sin respuesta</option>
    </select>
    </label>
    {saveError && <p className="text-red-500 mt-2">{saveError}</p>}
        </DialogContent>
        <DialogActions>
          <button onClick={handleConfirm} disabled={!isValid || isSaving} className="disabled:opacity-40 disabled:cursor-not-allowed mx-5 text-primary-color/50 hover:text-primary-color uppercase text-sm cursor-pointer">
            {isSaving ? <LoaderCircle className="animate-spin" /> : 'Confirmar'}
          </button>
          <button onClick={handleClose} className="text-red-300 hover:text-red-500 uppercase text-sm cursor-pointer">
            Cancelar
          </button>
        </DialogActions>
      </Dialog>


        <div className="mt-10 w-full">
            <Orders invoices={invoices} onFix={handleFix} onRetry={handleRetry} retryingId={retryingId}/>
        </div>
        
        <Link
            href="/"
            className="absolute bottom-4 bg-primary-color hover:bg-secondary-color text-white font-bold py-2 px-4 rounded cursor-pointer mt-2">
            Volver
        </Link>
    </div>
  )
}

export default Pedido
