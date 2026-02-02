import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { GalleryProvider } from './builder/components/gallery/index.ts';

// Firebase is loaded via CDN in index.html
// The grapesjs-firestore plugin will handle Firebase initialization
// We don't need to import or initialize Firebase here

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <GalleryProvider>
      <App />
    </GalleryProvider>
  </React.StrictMode>
);