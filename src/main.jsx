import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'
import './index.css'
import './styles/theme.css'
import './components/common/common.css'
import './styles/scenery.css'
import App from './App.jsx'
import { ToastProvider } from './components/common/Toast.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { initializeData } from './data/initializeData.js'

try {
  initializeData()
} catch (error) {
  console.error(error)
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ToastProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
