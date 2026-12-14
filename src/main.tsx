import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { StudioProvider } from './context/StudioContext';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StudioProvider>
      <App />
    </StudioProvider>
  </StrictMode>
);
