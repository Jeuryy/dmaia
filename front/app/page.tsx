import Image from "next/image";
import logo from "../images/logo.jpg"
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center p-10 md:p-15 bg-linear-to-r">
          <Image src={logo} alt="Next.js Logo" width={400} height={100} />
          <div className="mb-20 [&>p]:font-bold [&_span]:font-normal [&>p]:my-3 [&>p]:text-center [&>p]:max-w-75 flex flex-col lg:flex-row [&>p]:mx-5 [&>p]:text-gray-600">
            <p className="flex flex-col">Pedidos rápidos y sencillos <span className="text-gray-500">Olvídate de procesos largos. Pide lo que necesitas desde cualquier lugar. </span></p>
            <p className="flex flex-col">Compras seguras <span className="text-gray-500">Un proceso de pedido transparente y confiable.</span></p>
            <p className="flex flex-col">Desde cualquier dispositivo <span className="text-gray-500">Accede a nuestra plataforma desde tu celular, tablet o computadora.</span></p>
          </div>
          <p className="text-gray-500 text-xs font-bold text-center">Hacer tu pedido nunca ha sido tan facil. Empieza ahora!</p>
          <Link 
            href="/realizar-pedido"
            className="bg-primary-color hover:bg-secondary-color text-white font-bold py-2 px-4 rounded cursor-pointer mt-2">
            Iniciar
          </Link>
    </div>
  );
}
