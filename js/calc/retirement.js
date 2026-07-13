/* Retirement Calculator */
(function (w) {
  const { fmtINR, sipFutureValue } = w.CalcFormat;
  w.CalcRegistry.register({
    id: 'retirement', name: 'Retirement Calculator', icon: '🌅', group: 'Retirement',
    desc: 'Plan the corpus you need and what you will accumulate.',
    fields: [
      { key: 'age', label: 'Current Age', type: 'number', default: 30, suffix: 'yr' },
      { key: 'retire', label: 'Retirement Age', type: 'number', default: 60, suffix: 'yr' },
      { key: 'monthly', label: 'Current Monthly Expenses', type: 'number', default: 50000, prefix: '₹' },
      { key: 'savings', label: 'Current Savings', type: 'number', default: 500000, prefix: '₹' },
      { key: 'contrib', label: 'Monthly Contribution', type: 'number', default: 20000, prefix: '₹' },
      { key: 'rate', label: 'Return (pre & post)', type: 'number', default: 9, suffix: '%' },
      { key: 'inflation', label: 'Inflation', type: 'number', default: 6, suffix: '%' },
    ],
    compute: (v) => {
      const y = Math.max(1, +v.retire - +v.age);
      const infl = +v.inflation / 100, ret = +v.rate / 100;
      const monthlyAtRetire = +v.monthly * Math.pow(1 + infl, y);
      const yearsNeeded = 25;
      const realRate = (1 + ret) / (1 + infl) - 1;
      const corpusNeeded = (monthlyAtRetire * 12 * yearsNeeded) / Math.max(0.01, realRate);
      const projected = sipFutureValue(+v.contrib, +v.rate, y) + +v.savings * Math.pow(1 + ret, y);
      return {
        headline: { label: 'Corpus Needed', value: fmtINR(corpusNeeded) },
        stats: [
          { k: 'Projected Corpus', v: fmtINR(projected) },
          { k: 'Monthly Exp. at Retirement', v: fmtINR(monthlyAtRetire) },
          { k: 'Gap', v: fmtINR(corpusNeeded - projected) },
          { k: 'On Track', v: projected >= corpusNeeded ? '✅ Yes' : '⚠️ Short' },
        ],
        breakdown: { segments: [
          { label: 'Projected', value: projected, color: '#10b981' },
          { label: 'Shortfall', value: Math.max(0, corpusNeeded - projected), color: '#ef4444' },
        ] },
      };
    },
  });
})(window);