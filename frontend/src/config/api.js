// Same-origin API in production when served from unified Vercel deployment.
// In local Vite dev mode, falls back to http://localhost:3000.
export const API_URL =
  import.meta.env.VITE_API_URL !== undefined && import.meta.env.VITE_API_URL !== ''
    ? import.meta.env.VITE_API_URL
    : import.meta.env.DEV
      ? 'http://localhost:3000'
      : ''
