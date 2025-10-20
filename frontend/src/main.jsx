import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { Elements } from '@stripe/react-stripe-js'
import { loadStripe } from '@stripe/stripe-js'

const stripePromise = loadStripe("pk_test_51SINVo0HtaajlDhnjKIROQE4OuFxKGSZG273S3ycrQP2F1dSLHo5nNINkxmextkE531HaX3KOwXR1lxZER6tGt0b00BsT9ndVc")

createRoot(document.getElementById('root')).render(
  <Elements stripe={stripePromise}>
  <BrowserRouter>
    <App />
  </BrowserRouter>
  </Elements>
)
