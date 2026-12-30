# Frontend

React with Vite and Recharts. Needs Node.js 20.19 or newer (22 recommended).

```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
npm run build    # creates dist/ for deployment
```

The backend must be running. Its address is `http://localhost:8000` unless `VITE_API_URL` is set.

| Path | Job |
| --- | --- |
| `src/App.jsx` | Header and list of pages. Add a page here |
| `src/api.js` | Every request to the backend goes through this file |
| `src/format.js` | Shared colors, dates and number formats |
| `src/pages/` | One file per page |
| `src/components/` | Charts, filters, table, forms |

No dashboard numbers are written in the code. They all come from the API.
