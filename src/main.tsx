import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { GuideProgressProvider } from './hooks/useGuideProgress';

function applyInitialTheme(): void {
  try {
    const mirrored = window.localStorage.getItem('ff16Guide.theme');
    let theme: 'dark' | 'light' = mirrored === 'light' ? 'light' : 'dark';
    if (mirrored !== 'light' && mirrored !== 'dark') {
      const raw =
        window.localStorage.getItem('ff16Guide.state.v2:guest') ??
        window.localStorage.getItem('ff16Guide.state.v2');
      if (raw) {
        const parsed = JSON.parse(raw) as { preferences?: { theme?: unknown } };
        if (parsed?.preferences?.theme === 'light') theme = 'light';
      }
    }
    document.documentElement.classList.toggle('dark', theme === 'dark');
  } catch {
    document.documentElement.classList.add('dark');
  }
}

applyInitialTheme();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GuideProgressProvider>
      <App />
    </GuideProgressProvider>
  </StrictMode>,
);
