import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './lib/kinetic.css'
import './demo.css'

console.log('MAIN EXECUTING')
window.addEventListener('error', (e) => { console.error('WINDOW ERROR', e.message, e.error && e.error.stack) })
window.addEventListener('unhandledrejection', (e) => { console.error('UNHANDLED REJECTION', e.reason) })
console.log('ROOT EL', document.getElementById('root'))
createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
