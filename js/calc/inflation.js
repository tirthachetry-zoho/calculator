/* Inflation Calculator */
(function (w) {
  const { fmtINR, fmtPct } = w.CalcFormat;
  w.CalcRegistry.register({
    id: 'inflation', name: 'Inflation Calculator', icon: '🔥', group: 'General',
    desc: 'Future cost of an expense due to inflation.',
    fields: [
      { key: 'amount', label: 'Current Amount', type: 'number', default: 50000, prefix: '₹' },
      { key: 'rate', label: 'Inflation Rate', type: 'number', default: 6, suffix: '%' },
      { key: 'years', label: 'Years Ahead', type: 'number', default: 15, suffix: 'yr' },
    ],
    compute: (v) => {
      const A = +v.amount, r = +v.rate / 100, y = +v.years;
      const future = A * Math.pow(1 + r, y);
      const increase = future - A;
      return {
        headline: { label: 'Future Value', value: fmtINR(future) },
        stats: [
          { k: 'Today', v: fmtINR(A) },
          { k: 'Increase', v: fmtINR(increase) },
          { k: 'Inflation', v: fmtPct(+v.rate) },
          { k: 'After', v: y + ' yr' },
        ],
        breakdown: { segments: [
          { label: 'Today', value: A, color: '#4f46e5' },
          { label: 'Due to Inflation', value: increase, color: '#ef4444' },
        ] },
      };
    },
  });
})(window);