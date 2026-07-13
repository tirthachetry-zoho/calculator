/* RD Calculator */
(function (w) {
  const { fmtINR, fmtNum } = w.CalcFormat;
  w.CalcRegistry.register({
    id: 'rd', name: 'RD Calculator', icon: '🔁', group: 'Savings',
    desc: 'Recurring deposit maturity (quarterly compounding).',
    fields: [
      { key: 'monthly', label: 'Monthly Deposit', type: 'number', default: 5000, prefix: '₹' },
      { key: 'rate', label: 'Interest Rate', type: 'number', default: 6.5, suffix: '%' },
      { key: 'years', label: 'Tenure', type: 'number', default: 5, suffix: 'yr' },
    ],
    compute: (v) => {
      const P = +v.monthly, r = +v.rate, y = +v.years;
      const i = r / 400;
      const n = 4 * y;
      const fv = P * ((Math.pow(1 + i, n) - 1) / (1 - Math.pow(1 + i, -1 / 3)));
      const invested = P * 12 * y;
      const interest = fv - invested;
      return {
        headline: { label: 'Maturity Value', value: fmtINR(fv) },
        stats: [
          { k: 'Deposited', v: fmtINR(invested) },
          { k: 'Interest Earned', v: fmtINR(interest) },
          { k: 'Multiple', v: fmtNum(invested ? fv / invested : 0, 2) + '×' },
          { k: 'Tenure', v: y + ' yr' },
        ],
        breakdown: { segments: [
          { label: 'Deposited', value: invested, color: '#4f46e5' },
          { label: 'Interest', value: interest, color: '#10b981' },
        ] },
      };
    },
  });
})(window);