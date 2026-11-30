// App entry point (loaded by index.html via Vite). Only mounts <App />;
// all state and page logic live in App.jsx.
// Enable React's development checks for components rendered in this entry point.
import { StrictMode } from 'react';
// Import the React DOM API used to mount the application.
import { createRoot } from 'react-dom/client';
// Load the global stylesheet before rendering the application.
import './styles.css';
// Import the root application component.
import App from './App.jsx';

// Mount React into the root element declared in index.html.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* Render the SmartPrep app with development-only Strict Mode checks
        (effects run twice in dev to surface missing cleanups). */}
    <App />
  </StrictMode>
);
