/* Lump Sum Calculator */
(function (w) {
  const { fmtINR, fmtPct } = w.CalcFormat;
  w.CalcRegistry.register({
    id: 'lumpsum', name: 'Lump Sum Calculator', icon: '💰', group: 'Investment',
    desc: 'Growth of a one-time investment with compounding.',
    fields: [
      { key: 'principal', label: 'Investment Amount', type: 'number', default: 100000, prefix: '₹' },
      { key: 'rate', label: 'Expected Annual Return', type: 'number', default: 12, suffix: '%' },
      { key: 'years', label: 'Holding Period', type: 'number', default: 10, suffix: 'yr' },
    ],
    compute: (v) => {
      const P = +v.principal, r = +v.rate, y = +v.years;
      const fv = P * Math.pow(1 + r / 100, y);
      const gains = fv - P;
      const yearly = [];
      for (let yr = 1; yr <= y; yr++) yearly.push({ year: yr, value: P * Math.pow(1 + r / 100, yr) });
      return {
        headline: { label: 'Maturity Value', value: fmtINR(fv) },
        stats: [
          { k: 'Invested', v: fmtINR(P) },
          { k: 'Gains', v: fmtINR(gains) },
          { k: 'Growth', v: fmtPct(P ? (gains / P) * 100 : 0) },
          { k: 'CAGR', v: fmtPct(r) },
        ],
        breakdown: { segments: [
          { label: 'Invested', value: P, color: '#4f46e5' },
          { label: 'Gains', value: gains, color: '#10b981' },
        ] },
        chart: { labels: yearly.map((d) => 'Y' + d.year), series: [
          { name: 'Value', color: '#10b981', data: yearly.map((d) => d.value) },
        ] },
      };
    },
  });
})(window);