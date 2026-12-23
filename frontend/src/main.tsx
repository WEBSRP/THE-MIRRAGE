import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ChristmasSeason } from './design-system/visuals/ChristmasSeason';
import './index.css';
import { AppProvider, ThemeProvider } from './state/AppState';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <AppProvider>
        <ChristmasSeason>
          <App />
        </ChristmasSeason>
      </AppProvider>
    </ThemeProvider>
  </StrictMode>,
);
