# ChainlyDocs — Surat, PDF & Tanda Tangan Digital

Document tools for the Chainly ecosystem: official letter maker, PDF
extraction, merge/split tools, visual e-signature, and a chart dashboard.
Live demo: https://zmsg.my.id/chainlydocs/

**Privacy first: every file is processed locally in the browser**
(pdf-lib + pdf.js). Files are never uploaded to a server. Drafts, the saved
signature, and statistics live in `localStorage`, scoped per ChainlySSO
account on the same device.

## Features

- **Pembuatan Surat (letter maker)** — 8 Indonesian templates (lamaran
  kerja, izin tidak masuk, keterangan, kuasa, undangan, pengunduran diri,
  penawaran, berita acara), customizable letterhead (kop surat), automatic
  letter numbering (`001/CD/XII/2026`), live A4 preview, export PDF (print),
  copy text, download `.doc`, saved drafts per account, optional saved
  signature in the sign-off block.
- **Ekstrak PDF** — text per page, extract a page range into a new PDF,
  extract embedded images as PNG, metadata (pages, size, title, author),
  download `.txt`.
- **Gabung & Pisah File** — merge multiple PDFs with reordering, images to
  PDF, split by range, rotate pages, page numbers, diagonal watermark.
- **TTD Digital (e-signature)** — draw with mouse/touch (pen color/size,
  undo/clear), upload a signature image, or type a name in handwriting
  fonts; save a signature profile per account; stamp it onto a PDF page
  (click to place, drag to move, resize, optional name + date); download PNG.
  Honest label: this is a *visual* electronic signature, not a certified
  PSrE digital signature with a cryptographic certificate.
- **Dashboard Grafik** — hero line chart of documents per day (7/30 days,
  touch tooltip), donut by tool type, KPI cards, recent documents. Real
  usage data from this device, no samples.
- ChainlySSO single sign-on sync via the shared `chainlysso.js` client
  (same-browser), ID/EN toggle, blue-white identity, mobile bottom nav.

## Run locally

```bash
npm test          # backend store tests (10)
npm start         # http://localhost:4175
```

The backend (`server.js`, zero dependencies) serves the static demo and
mirrors metadata APIs (templates, drafts, activity, stats, letter numbers).
Document files themselves never reach the backend.

## Structure

```
public/index.html   the whole demo app (letter/PDF/signature/dashboard)
public/icon.svg
server.js           static server + metadata API
src/store.js        in-memory store (templates, drafts, activity, stats)
tests/store.test.js
```

Part of the Chainly ecosystem by Zico Marchellino Sinaga —
portfolio https://zmsg.my.id · GitHub https://github.com/zicomarchellinos

MIT License.
