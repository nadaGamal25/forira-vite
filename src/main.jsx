import { createRoot } from 'react-dom/client'
import "@fortawesome/fontawesome-free/css/all.min.css"
import './index.css'
import App from './App.jsx'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from './lib/QueryClient.js'
import { ToastContainer } from 'react-toastify'

createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={queryClient}>
    <App />
    <ToastContainer
      data-portal-ignore-click-outside="true"
      position="top-left"
      autoClose={3000}
      newestOnTop
    />
  </QueryClientProvider>,
)
