import type {Invoice} from "../types/invoice";

type Props = {
  invoices: Invoice[];
  onFix: (invoice: Invoice) => void;
  onRetry: (id: string) => void;
  retryingId: string | null;
};

const Orders = ({ invoices, onFix, onRetry, retryingId }: Props) => {
    invoices.sort((a, b) => a.number - b.number);
  return (
    <div className="w-full">
        <p className="text-left mb-3">Lista de pedidos</p>
        <table className="w-full text-left text-sm">
            <thead>
                <tr className="bg-primary-color text-white [&>th]:m-5">
                    <th>Numero de factura</th>
                    <th>Cliente</th>
                    <th>Productos</th>
                    <th>Subtotal</th>
                    <th>Total</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody>
                {invoices?.map((invoice, index) => (
                    <tr key={index} className="bg-gray-100 [&>td]:m-5">  
                        <td>{(invoice.number.toString())}</td>          
                        <td>{invoice.clientName}</td>
                        <td>{invoice.items.length}</td>
                        <td>{invoice.subtotal}</td>
                        <td>{invoice.total}</td>
                        <td>{invoice.status === 'rejected' && (
                            <button onClick={() => onFix(invoice)} className="
                            cursor-pointer text-primary-color">Corregir</button>
                            )}
                            {invoice.status === 'pending' && (
                            <button disabled={retryingId !== null} onClick={() => onRetry(invoice.id)}
                            className={`cursor-pointer text-primary-color ${retryingId !== null ? 'opacity-40 cursor-not-allowed' : ''}`}>
                                {retryingId === invoice.id ? 'Enviando...' : 'Reintentar'}
                            </button>
                            )}
                        </td>
                </tr>))}
            </tbody>
        </table>
    </div>
  )
}

export default Orders
