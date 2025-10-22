import React from 'react';
import ReactDOM from 'react-dom/client';
import ScrollToTop from './components/ScrollToTop';
import './index.css';
import { EasyFlightApp } from './EasyFlightApp';
import { BrowserRouter } from 'react-router-dom';
import "./config/axiosConfig.js";


const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <BrowserRouter>
  <ScrollToTop/>
    <React.StrictMode>
      <EasyFlightApp />
    </React.StrictMode>
  </BrowserRouter>
);
