import {Eye} from "lucide-react";

const Orders = () => {
  return (
    <div className="w-full">
        <p className="text-left mb-3">Lista de pedidos</p>
        <table className="w-full text-left text-sm">
            <thead>
                <tr className="bg-primary-color text-white [&>th]:m-5">
                    <th>Cliente</th>
                    <th>Productos</th>
                    <th>Subtotal</th>
                    <th>Total</th>
                    <th>Ver</th>
                </tr>
            </thead>
            <tbody>
                <tr className="bg-gray-100 [&>td]:m-5">                
                    <td>order</td>
                    <td>order</td>
                    <td>order</td>
                    <td>order</td>
                    <td><Eye className="cursor-pointer text-primary-color" /></td>
                </tr>
                <tr className="bg-gray-100 [&>td]:m-5">                
                    <td>order</td>
                    <td>order</td>
                    <td>order</td>
                    <td>order</td>
                    <td><Eye className="cursor-pointer text-primary-color" /></td>
                </tr>
            </tbody>
        </table>
    </div>
  )
}

export default Orders
