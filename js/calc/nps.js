/* NPS Calculator */
(function (w) {
  const { fmtINR, sipFutureValue } = w.CalcFormat;
  w.CalcRegistry.register({
    id: 'nps', name: 'NPS Calculator', icon: '🏛️', group: 'Retirement',
    desc: 'Estimate your National Pension System corpus & pension.',
    fields: [
      { key: 'age', label: 'Current Age', type: 'number', default: 30, suffix: 'yr' },
      { key: 'retire', label: 'Retirement Age', type: 'number', default: 60, suffix: 'yr' },
      { key: 'monthly', label: 'Monthly Contribution', type: 'number', default: 5000, prefix: '₹' },
      { key: 'rate', label: 'Expected Return', type: 'number', default: 10, suffix: '%' },
      { key: 'annuity', label: 'Annuity Return (pension)', type: 'number', default: 6, suffix: '%' },
    ],
    compute: (v) => {
      const y = Math.max(1, +v.retire - +v.age);
      const corpus = sipFutureValue(+v.monthly, +v.rate, y);
      const lump = corpus * 0.6;
      const annuityAmt = corpus * 0.4;
      const monthlyPension = annuityAmt * (+v.annuity / 12 / 100);
      const invested = +v.monthly * y * 12;
      return {
        headline: { label: 'Projected Corpus', value: fmtINR(corpus) },
        stats: [
          { k: 'Lump Sum (60%)', v: fmtINR(lump) },
          { k: 'Annuity Corpus (40%)', v: fmtINR(annuityAmt) },
          { k: 'Est. Monthly Pension', v: fmtINR(monthlyPension) },
          { k: 'Total Invested', v: fmtINR(invested) },
        ],
        breakdown: { segments: [
          { label: 'Lump Sum', value: lump, color: '#4f46e5' },
          { label: 'Annuity', value: annuityAmt, color: '#06b6d4' },
        ] },
      };
    },
  });
})(window);