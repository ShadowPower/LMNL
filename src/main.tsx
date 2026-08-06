import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles.css'
import { registerSW } from 'virtual:pwa-register'
import ErrorBoundary from './components/ErrorBoundary'
import { preloadDefaultSoundFont } from './soundfont/loader'

registerSW({ immediate: true })
void preloadDefaultSoundFont().catch(() => { /* App reports the failure and playback can retry. */ })

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><ErrorBoundary><App /></ErrorBoundary></React.StrictMode>,
)
