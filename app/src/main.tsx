import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

const rootEl = document.querySelector('#root');
if (!rootEl) {
  throw new Error('Missing #root — index.html must contain <div id="root"></div> before the script.');
}

const root = createRoot(rootEl);

// In development, React StrictMode double-mounts the tree. @react-three/fiber tears down WebGL on
// the first unmount; the second mount often leaves a broken or empty canvas and can blank the UI.
// StrictMode still does not double-invoke effects in production builds, so we keep it for prod only.
if (import.meta.env.PROD) {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
} else {
  root.render(<App />);
}
