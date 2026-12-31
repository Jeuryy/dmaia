"use client"
import Link from 'next/link'
import Orders from '../../components/Orders'
import { useState } from 'react';
import {Suspense} from 'react';
import * as React from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

const Pedido = () => {
    const [order, setOrder] = useState <string>("");
    const [open, setOpen] = React.useState(false);

  const handleOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleConfirm = () => {
    alert(`Pedido confirmado: ${order}`);
    setOpen(false);
    /*Add order to table */
  }
    //const [openOrder, setOpenOrder] = useState <boolean>(false);
  return (
    <div className="flex min-h-screen flex-col items-center p-10 sm:p-24">
        <p className="text-gray-600 font-bold mb-4">Realizar pedido</p>
        <div className="flex flex-col md:flex-row  items-center w-full justify-center">
            <textarea 
                className="border border-gray-300 rounded py-2 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-100 md:w-200 max-h-50 min-h-20"
                value={order} 
                onChange={(e) => setOrder(e.target.value)}/>
        <button
            onClick={handleOpen}
            className="md:mx-5 bg-primary-color hover:bg-secondary-color text-white font-bold py-2 px-4 rounded cursor-pointer mt-2">Continuar</button>
        </div>

<Suspense fallback={<div>Loading...</div>}>
    <React.Fragment>
      <Dialog
        open={open}
        onClose={handleClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        role="alertdialog"
      >
        <DialogTitle id="alert-dialog-title">
          {"Detalles de la factura"}
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            {order}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <button onClick={handleConfirm} className="mx-5 text-primary-color/50 hover:text-primary-color uppercase text-sm cursor-pointer">
            Confirmar
          </button>
          <button onClick={handleClose} className="text-red-300 hover:text-red-500 uppercase text-sm cursor-pointer">
            Cancelar
          </button>
        </DialogActions>
      </Dialog>
    </React.Fragment>
    </Suspense>


        <div className="mt-10 w-full">
            <Orders/>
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
