/* Gratuity Calculator */
(function (w) {
  const { fmtINR } = w.CalcFormat;
  w.CalcRegistry.register({
    id: 'gratuity', name: 'Gratuity Calculator', icon: '🎁', group: 'Tax',
    desc: 'Gratuity payable under the Payment of Gratuity Act.',
    fields: [
      { key: 'salary', label: 'Last Basic + DA (monthly)', type: 'number', default: 80000, prefix: '₹' },
      { key: 'years', label: 'Years of Service', type: 'number', default: 10, suffix: 'yr' },
    ],
    compute: (v) => {
      const y = Math.floor(+v.years);
      const eligible = y >= 5;
      const gratuity = eligible ? (15 / 26) * (+v.salary) * y : 0;
      return {
        headline: { label: 'Gratuity Payable', value: fmtINR(gratuity) },
        stats: [
          { k: 'Monthly Basic+DA', v: fmtINR(+v.salary) },
          { k: 'Years (rounded)', v: y + ' yr' },
          { k: 'Eligible', v: eligible ? 'Yes (≥5 yr)' : 'No (<5 yr)' },
          { k: 'Formula', v: '15/26 × salary × yrs' },
        ],
        breakdown: eligible ? { segments: [
          { label: 'Gratuity', value: gratuity, color: '#10b981' },
          { label: '—', value: 0.0001, color: '#e6e9f0' },
        ] } : null,
      };
    },
  });
})(window);