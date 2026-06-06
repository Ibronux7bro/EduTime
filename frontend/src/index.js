import React from 'react';
import ReactDOM from 'react-dom/client';
import './i18n/index';   // must import before App
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
