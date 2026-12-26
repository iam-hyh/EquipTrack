# EquipTrack — Equipment Inventory & Inspection Manager

A client-side inventory management and inspection compliance web application with real-time analytics dashboards, barcode/QR scanning, printable asset tags, structured inspection checklists, statutory certificate generation, and CAPA defect tracking.

## Features

- **Analytics Dashboard** — Real-time overview of equipment status, inspection outcomes, open defects, and recent activity feed.
- **Equipment Inventory** — Register, edit, remove, and track assets across categories (`lifting_equipment`, `lifting_accessory`, `scaffolding`, `heavy_machinery`, `pressure_vessel`) with statuses such as *Fit for Use*, *Under Inspection*, *Rejected*, *Quarantined*, and *Decommissioned*.
- **Barcode & QR Scanning** — Scan equipment tags via camera (or enter codes manually) to jump straight to an asset, start an inspection, or register new equipment pre-filled with the scanned code.
- **Printable Asset Tags** — Generate and print industrial barcode labels for registered equipment.
- **Guided Inspections** — Complete category-specific checklists with pass/fail/N/A and numeric checks, defect severity ratings (`minor`, `major`, `critical`), remarks, and signatures.
- **Statutory Certificates** — Automatically issue inspection certificates with certificate numbers, expiry dates, and a printable view.
- **CAPA & Defect Tracking** — Track defects raised during inspections and close them with verification notes and resolution dates.
- **Role Switcher** — Switch between *Field Engineer*, *QA Reviewer*, *Operations Admin*, and *Client Representative* views from the navigation bar.
- **Browser Persistence** — All equipment, inspections, defects, and activity logs are automatically persisted in `localStorage` and seeded with sample data on first load.

## Tech Stack

- [React 19](https://react.dev/) & [TypeScript](https://www.typescriptlang.org/)
- [Vite 6](https://vite.dev/)
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Lucide React](https://lucide.dev/) icons
- [Motion](https://motion.dev/) animations
- [canvas-confetti](https://www.npmjs.com/package/canvas-confetti)

## Getting Started

### Prerequisites

- Node.js 18+ (Node 22 recommended)
- npm

### Installation & Local Development

```bash
npm install
npm run dev
```

The development server starts on port `3000`.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run clean` | Remove build artifacts (`dist/`) |

## Project Structure

```text
├── .github/workflows/deploy.yml   # GitHub Pages CI/CD workflow
├── index.html                     # App entry HTML & fetch compatibility shim
├── vite.config.ts                 # Vite config (configured with base: './')
└── src/
    ├── App.tsx                    # Root app state, localStorage sync & modals
    ├── types.ts                   # Shared TypeScript interfaces and types
    ├── data/
    │   └── initialData.ts         # Seed data for equipment, inspections & defects
    ├── utils/
    │   └── barcode.ts             # Barcode helpers
    └── components/
        ├── Navbar.tsx
        ├── DashboardView.tsx
        ├── InventoryView.tsx
        ├── CertificatesListView.tsx
        ├── DefectsView.tsx
        ├── BarcodeScannerModal.tsx
        ├── BarcodeVisual.tsx
        ├── EquipmentModal.tsx
        ├── InspectionFlowModal.tsx
        ├── CertificateViewModal.tsx
        └── AssetTagPrintModal.tsx
```

## Deploying to GitHub Pages

This repository is pre-configured for GitHub Pages:

- `vite.config.ts` uses `base: './'` so assets resolve properly under repository subpaths (e.g. `https://<username>.github.io/<repo>/`).
- `.github/workflows/deploy.yml` builds `dist/` and deploys it automatically on pushes to `main` or `master` (and supports manual runs via `workflow_dispatch`).

To publish:

1. Push this repository to GitHub.
2. Open your repository on GitHub and go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Wait for the **Deploy to GitHub Pages** workflow to finish — your live URL will appear in the Pages settings and workflow run summary.

## Notes

- **Camera Access**: Live barcode/QR scanning requires camera permission and a secure context (`https://` or `localhost`). GitHub Pages serves over HTTPS by default.
- **Data Storage**: Data is stored locally in your browser via `localStorage` under `tpi_equipment`, `tpi_inspections`, `tpi_defects`, and `tpi_activities`. Clearing site data resets the app to its initial sample dataset.
