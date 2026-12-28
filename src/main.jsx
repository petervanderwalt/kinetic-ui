import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './lib/kinetic.css'
import './demo.css'

class EB extends React.Component {
  constructor(p){super(p);this.state={err:null}}
  static getDerivedStateFromError(e){return {err:e}}
  render(){if(this.state.err) return React.createElement('pre',null,String(this.state.err&&this.state.err.stack||this.state.err)); return this.props.children}
}
createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <EB><App /></EB>
  </React.StrictMode>
)
