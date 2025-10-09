// React StrictMode - helps find bugs during development
import { StrictMode } from 'react'

// createRoot - the new way to render React apps (React 18+)
import { createRoot } from 'react-dom/client'

// Global styles - applies to entire application
import './index.css'

// Main App component - the root of our application
import App from './App.jsx'

/**
 * Application Entry Point
 * This is where the React app starts.
 * 
 * What happens here:
 * 1. Find the 'root' element in index.html
 * 2. Create a React root at that element
 * 3. Render the App component inside StrictMode
 * 
 * StrictMode helps during development by:
 * - Warning about unsafe lifecycle methods
 * - Detecting unexpected side effects
 * - Checking for deprecated features
 */
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
