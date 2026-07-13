/* SIP Calculator — self-registers into CalcRegistry (classic script) */
(function (w) {
  const { fmtINR, fmtNum, fmtPct, sipFutureValue } = w.CalcFormat;
  w.CalcRegistry.register({
    id: 'sip', name: 'SIP Calculator', icon: '📈', group: 'Investment',
    desc: 'Project the maturity value of a Systematic Investment Plan.',
    fields: [
      { key: 'monthly', label: 'Monthly Investment', type: 'number', default: 5000, prefix: '₹' },
      { key: 'rate', label: 'Expected Annual Return', type: 'number', default: 12, suffix: '%' },
      { key: 'years', label: 'Investment Period', type: 'number', default: 10, suffix: 'yr' },
      { key: 'stepUp', label: 'Annual Step-up', type: 'number', default: 0, suffix: '%', hint: 'Increase SIP every year' },
    ],
    compute: (v) => {
      const m0 = +v.monthly, r = +v.rate, y = +v.years, su = (+v.stepUp || 0) / 100;
      const i = r / 12 / 100;
      let fv = 0, invested = 0, monthly = m0;
      const yearly = [];
      for (let yr = 1; yr <= y; yr++) {
        for (let mo = 0; mo < 12; mo++) { fv = fv * (1 + i) + monthly; invested += monthly; }
        yearly.push({ year: yr, invested, value: fv });
        monthly *= (1 + su);
      }
      const gains = fv - invested;
      return {
        headline: { label: 'Maturity Value', value: fmtINR(fv) },
        stats: [
          { k: 'Total Invested', v: fmtINR(invested) },
          { k: 'Wealth Gained', v: fmtINR(gains) },
          { k: 'X-Ray Multiple', v: fmtNum(invested ? fv / invested : 0, 2) + '×' },
          { k: 'Effective Return', v: fmtPct(r) },
        ],
        breakdown: { segments: [
          { label: 'Invested', value: invested, color: '#4f46e5' },
          { label: 'Gains', value: gains, color: '#10b981' },
        ] },
        chart: { labels: yearly.map((d) => 'Y' + d.year), series: [
          { name: 'Invested', color: '#4f46e5', data: yearly.map((d) => d.invested) },
          { name: 'Value', color: '#10b981', data: yearly.map((d) => d.value) },
        ] },
      };
    },
  });
})(window);