# CalcHub — Finance Calculators

A fast, fully client-side finance calculator web app built with plain HTML, CSS and JavaScript (no framework, no build step, no ES-module/CORS issues). Everything runs in the browser.

## Calculators included
- **Investment:** SIP, Lump Sum, Goal SIP
- **Retirement:** NPS, Retirement Planner, PPF
- **Loan:** EMI / Loan
- **Savings:** FD, RD
- **Tax:** Income Tax (New Regime FY 2024-25), GST, HRA Exemption, Gratuity
- **General:** Compound Interest, CAGR, Inflation

## Features
- Live, instant results as you type
- Clean, modern responsive UI with light/dark mode
- Searchable calculator list
- SVG growth charts and breakdown bars
- Works offline — no data leaves your device
- **Works by double-clicking `index.html` (file://) AND on Vercel** — uses classic scripts, not ES modules

## Modular architecture
Each calculator is its own file and self-registers into a global `CalcRegistry`:

```
js/
  format.js        # shared formatting + math helpers (global CalcFormat)
  calculators.js   # creates the global CalcRegistry
  app.js           # UI: nav, rendering, charts, theme
  calc/
    sip.js         # one file per calculator — calls CalcRegistry.register({...})
    emi.js
    tax.js
    ... (16 modules)
```

A calculator module:
```js
(function (w) {
  const { fmtINR } = w.CalcFormat;
  w.CalcRegistry.register({
    id: 'sip', name: 'SIP Calculator', icon: '📈', group: 'Investment',
    desc: '...',
    fields: [ { key: 'monthly', label: 'Monthly', type: 'number', default: 5000, prefix: '₹' } ],
    compute: (v) => ({ headline: {...}, stats: [...], breakdown: {...}, chart: {...} })
  });
})(window);
```
Add a new file under `js/calc/`, include its `<script>` tag in `index.html`, and it appears in the nav automatically.

## Run locally
Just open `index.html` in a browser (double-click works), or serve it:
```bash
npx serve .      # or: python3 -m http.server 8000
```

## Deploy to Vercel
Static site — no build needed. Either:
1. Push to GitHub and import at [vercel.com/new](https://vercel.com/new), **or**
2. From this folder run `npx vercel`.

`vercel.json` is included (SPA-style rewrite to `index.html`).

> Disclaimer: For informational/educational use only. Not financial advice.