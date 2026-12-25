# BillSync AI — Backend

Express API server (Node.js, port 3001).

## Files

| File | Purpose |
|------|---------|
| `index.js` | Express app, all API routes (`/api/*`) |
| `extract.js` | PDF text extraction (pdf-parse) + OCR (tesseract.js) + invoice parser |
| `bank.js` | Bank statement text parser, running-balance validator |
| `tally.js` | Tally Prime XML builder (purchase vouchers + bank payment/receipt vouchers) |

## Run standalone

```bash
cd backend
npm install
npm start          # production
npm run dev        # with --watch (auto-restart on file change)
```

## Run with the frontend (recommended)

From the project root:

```bash
npm run dev:all    # starts both Vite (port 5173) and this server (port 3001)
```

## API routes

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/credits` | Remaining page credits |
| POST | `/api/convert` | Upload files, extract rows |
| GET | `/api/batches` | List all batches |
| GET | `/api/batches/:id` | Get a single batch |
| PUT | `/api/batches/:id/rows` | Autosave edited rows |
| GET | `/api/dashboard` | Dashboard stats |
| GET | `/api/billing` | Billing history |
| POST | `/api/export/xlsx` | Export rows as .xlsx |
| POST | `/api/export/tally` | Export rows as Tally XML |
