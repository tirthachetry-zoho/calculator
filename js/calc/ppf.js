/* PPF Calculator */
(function (w) {
  const { fmtINR, fmtNum } = w.CalcFormat;
  w.CalcRegistry.register({
    id: 'ppf', name: 'PPF Calculator', icon: '🏦', group: 'Retirement',
    desc: 'Public Provident Fund maturity (15-yr lock-in).',
    fields: [
      { key: 'annual', label: 'Annual Contribution', type: 'number', default: 150000, prefix: '₹', hint: 'Max ₹1.5 lakh/yr' },
      { key: 'rate', label: 'Interest Rate', type: 'number', default: 7.1, suffix: '%' },
      { key: 'years', label: 'Tenure', type: 'number', default: 15, suffix: 'yr' },
    ],
    compute: (v) => {
      const P = +v.annual, r = +v.rate / 100, y = +v.years;
      const fv = P * ((Math.pow(1 + r, y) - 1) / r) * (1 + r);
      const invested = P * y;
      const gains = fv - invested;
      const yearly = [];
      let bal = 0;
      for (let yr = 1; yr <= y; yr++) { bal = (bal + P) * (1 + r); yearly.push({ year: yr, value: bal }); }
      return {
        headline: { label: 'Maturity Value', value: fmtINR(fv) },
        stats: [
          { k: 'Invested', v: fmtINR(invested) },
          { k: 'Interest Earned', v: fmtINR(gains) },
          { k: 'Multiple', v: fmtNum(invested ? fv / invested : 0, 2) + '×' },
          { k: 'Tax', v: 'Fully Exempt' },
        ],
        breakdown: { segments: [
          { label: 'Invested', value: invested, color: '#4f46e5' },
          { label: 'Interest', value: gains, color: '#10b981' },
        ] },
        chart: { labels: yearly.map((d) => 'Y' + d.year), series: [
          { name: 'Balance', color: '#10b981', data: yearly.map((d) => d.value) },
        ] },
      };
    },
  });
})(window);