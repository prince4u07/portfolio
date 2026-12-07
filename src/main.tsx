import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// Always open at the top: stop the browser restoring the last scroll position or jumping to a #section.
history.scrollRestoration = 'manual'
if (location.hash) history.replaceState(null, '', location.pathname + location.search)
window.scrollTo(0, 0)

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
