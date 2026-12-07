import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { MenuProvider } from './context/MenuContext'
import { CartProvider } from './context/CartContext'
import { OrdersProvider } from './context/OrdersContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <MenuProvider>
        <OrdersProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </OrdersProvider>
      </MenuProvider>
    </BrowserRouter>
  </StrictMode>,
)