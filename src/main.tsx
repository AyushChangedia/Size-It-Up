import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/mona-sans/wdth.css';
import './styles/base.css';
import './styles/home.css';
import './styles/play.css';
import './styles/pages.css';
import { App } from './App';
import { openGallery } from './art/gallery';

openGallery();
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
