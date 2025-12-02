import React from 'react';
import ReactDOM from 'react-dom/client';
// 1. Importa el componente desde el nuevo archivo
import GoogleOAuthApp from './GoogleOAuthApp.jsx'; 
import './index.css'; // Mantenlo si estás usando estilos o Tailwind

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* 2. Usa el componente importado */}
    <GoogleOAuthApp /> 
  </React.StrictMode>,
);