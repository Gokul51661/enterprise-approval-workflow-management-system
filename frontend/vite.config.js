import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The proxy keeps frontend and API on one origin, so the login cookie works without CORS.
// Change the port if your backend .env uses a different PORT.
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:3000' } },
});
