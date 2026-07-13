/* CAGR Calculator */
(function (w) {
  const { fmtINR, fmtNum } = w.CalcFormat;
  w.CalcRegistry.register({
    id: 'cagr', name: 'CAGR Calculator', icon: '📐', group: 'General',
    desc: 'Compound Annual Growth Rate of an investment.',
    fields: [
      { key: 'begin', label: 'Beginning Value', type: 'number', default: 100000, prefix: '₹' },
      { key: 'end', label: 'Ending Value', type: 'number', default: 200000, prefix: '₹' },
      { key: 'years', label: 'Period', type: 'number', default: 5, suffix: 'yr' },
    ],
    compute: (v) => {
      const b = +v.begin, e = +v.end, y = +v.years;
      const cagr = (Math.pow(e / b, 1 / y) - 1) * 100;
      const abs = e - b;
      return {
        headline: { label: 'CAGR', value: fmtNum(cagr, 2) + '%' },
        stats: [
          { k: 'Beginning', v: fmtINR(b) },
          { k: 'Ending', v: fmtINR(e) },
          { k: 'Absolute Gain', v: fmtINR(abs) },
          { k: 'Multiple', v: fmtNum(b ? e / b : 0, 2) + '×' },
        ],
        breakdown: { segments: [
          { label: 'Gain', value: abs, color: '#10b981' },
          { label: 'Base', value: b, color: '#4f46e5' },
        ] },
      };
    },
  });
})(window);