import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { snowLeopardApiPlugin } from './server/apiPlugin';

export default defineConfig({
  plugins: [react(), snowLeopardApiPlugin()],
  server: {
    host: true,
    port: 5173,
  },
});
