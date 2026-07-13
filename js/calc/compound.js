/* Compound Interest Calculator */
(function (w) {
  const { fmtINR, fmtPct } = w.CalcFormat;
  w.CalcRegistry.register({
    id: 'compound', name: 'Compound Interest', icon: '📊', group: 'General',
    desc: 'Compound interest with flexible frequency.',
    fields: [
      { key: 'principal', label: 'Principal', type: 'number', default: 100000, prefix: '₹' },
      { key: 'rate', label: 'Annual Rate', type: 'number', default: 8, suffix: '%' },
      { key: 'years', label: 'Time', type: 'number', default: 10, suffix: 'yr' },
      { key: 'freq', label: 'Compounding', type: 'select', default: '12',
        options: [
          { value: '1', label: 'Yearly' }, { value: '2', label: 'Half-yearly' },
          { value: '4', label: 'Quarterly' }, { value: '12', label: 'Monthly' },
          { value: '365', label: 'Daily' },
        ] },
    ],
    compute: (v) => {
      const P = +v.principal, r = +v.rate / 100, y = +v.years, n = +v.freq;
      const fv = P * Math.pow(1 + r / n, n * y);
      const interest = fv - P;
      return {
        headline: { label: 'Final Amount', value: fmtINR(fv) },
        stats: [
          { k: 'Principal', v: fmtINR(P) },
          { k: 'Interest', v: fmtINR(interest) },
          { k: 'Effective Rate', v: fmtPct((Math.pow(1 + r / n, n) - 1) * 100) },
          { k: 'Growth', v: fmtPct(P ? (interest / P) * 100 : 0) },
        ],
        breakdown: { segments: [
          { label: 'Principal', value: P, color: '#4f46e5' },
          { label: 'Interest', value: interest, color: '#10b981' },
        ] },
      };
    },
  });
})(window);