/* Goal SIP Calculator */
(function (w) {
  const { fmtINR } = w.CalcFormat;
  w.CalcRegistry.register({
    id: 'target-sip', name: 'Goal SIP Calculator', icon: '🎯', group: 'Investment',
    desc: 'How much SIP is needed to reach your goal?',
    fields: [
      { key: 'goal', label: 'Target Amount', type: 'number', default: 1000000, prefix: '₹' },
      { key: 'rate', label: 'Expected Annual Return', type: 'number', default: 12, suffix: '%' },
      { key: 'years', label: 'Time to Goal', type: 'number', default: 8, suffix: 'yr' },
    ],
    compute: (v) => {
      const G = +v.goal, r = +v.rate, y = +v.years;
      const i = r / 12 / 100, m = y * 12;
      const sip = i === 0 ? G / m : G / (((Math.pow(1 + i, m) - 1) / i) * (1 + i));
      const invested = sip * m;
      return {
        headline: { label: 'Required Monthly SIP', value: fmtINR(sip) },
        stats: [
          { k: 'Target Goal', v: fmtINR(G) },
          { k: 'Total Invested', v: fmtINR(invested) },
          { k: 'Gains', v: fmtINR(G - invested) },
          { k: 'Time', v: y + ' yr' },
        ],
        breakdown: { segments: [
          { label: 'Invested', value: invested, color: '#4f46e5' },
          { label: 'Gains', value: G - invested, color: '#10b981' },
        ] },
      };
    },
  });
})(window);