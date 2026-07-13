/* GST Calculator */
(function (w) {
  const { fmtINR, fmtPct } = w.CalcFormat;
  w.CalcRegistry.register({
    id: 'gst', name: 'GST Calculator', icon: '🏷️', group: 'Tax',
    desc: 'Add or extract GST from a price.',
    fields: [
      { key: 'mode', label: 'Mode', type: 'select', default: 'exclusive',
        options: [
          { value: 'exclusive', label: 'Add GST (exclusive)' },
          { value: 'inclusive', label: 'Extract GST (inclusive)' },
        ] },
      { key: 'amount', label: 'Amount', type: 'number', default: 1000, prefix: '₹' },
      { key: 'rate', label: 'GST Rate', type: 'number', default: 18, suffix: '%' },
    ],
    compute: (v) => {
      const amt = +v.amount, r = +v.rate;
      if (v.mode === 'inclusive') {
        const base = amt / (1 + r / 100);
        const gst = amt - base;
        return {
          headline: { label: 'Base Price', value: fmtINR(base) },
          stats: [
            { k: 'Inclusive Price', v: fmtINR(amt) },
            { k: 'GST (' + r + '%)', v: fmtINR(gst) },
            { k: 'GST Portion', v: fmtPct(amt ? (gst / amt) * 100 : 0) },
            { k: 'Rate', v: fmtPct(r) },
          ],
          breakdown: { segments: [
            { label: 'Base', value: base, color: '#4f46e5' },
            { label: 'GST', value: gst, color: '#f59e0b' },
          ] },
        };
      }
      const gst = (amt * r) / 100;
      const total = amt + gst;
      return {
        headline: { label: 'Total (incl. GST)', value: fmtINR(total) },
        stats: [
          { k: 'Base Price', v: fmtINR(amt) },
          { k: 'GST (' + r + '%)', v: fmtINR(gst) },
          { k: 'Total', v: fmtINR(total) },
          { k: 'Rate', v: fmtPct(r) },
        ],
        breakdown: { segments: [
          { label: 'Base', value: amt, color: '#4f46e5' },
          { label: 'GST', value: gst, color: '#f59e0b' },
        ] },
      };
    },
  });
})(window);