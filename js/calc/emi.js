/* EMI / Loan Calculator */
(function (w) {
  const { fmtINR, fmtPct } = w.CalcFormat;
  w.CalcRegistry.register({
    id: 'emi', name: 'EMI / Loan Calculator', icon: '🏠', group: 'Loan',
    desc: 'Home, car or personal loan EMI & interest outgo.',
    fields: [
      { key: 'principal', label: 'Loan Amount', type: 'number', default: 5000000, prefix: '₹' },
      { key: 'rate', label: 'Annual Interest Rate', type: 'number', default: 8.5, suffix: '%' },
      { key: 'years', label: 'Loan Tenure', type: 'number', default: 20, suffix: 'yr' },
    ],
    compute: (v) => {
      const P = +v.principal, i = +v.rate / 12 / 100, m = +v.years * 12;
      const emi = i === 0 ? P / m : (P * i * Math.pow(1 + i, m)) / (Math.pow(1 + i, m) - 1);
      const total = emi * m, interest = total - P;
      const yearly = [];
      let bal = P;
      for (let yr = 1; yr <= +v.years; yr++) {
        let yi = 0, yp = 0;
        for (let mo = 0; mo < 12; mo++) {
          const intr = bal * i, prin = emi - intr;
          bal -= prin; yi += intr; yp += prin;
        }
        yearly.push({ year: yr, balance: Math.max(0, bal), interest: yi, principal: yp });
      }
      return {
        headline: { label: 'Monthly EMI', value: fmtINR(emi) },
        stats: [
          { k: 'Principal', v: fmtINR(P) },
          { k: 'Total Interest', v: fmtINR(interest) },
          { k: 'Total Payment', v: fmtINR(total) },
          { k: 'Interest %', v: fmtPct(total ? (interest / total) * 100 : 0) },
        ],
        breakdown: { segments: [
          { label: 'Principal', value: P, color: '#4f46e5' },
          { label: 'Interest', value: interest, color: '#ef4444' },
        ] },
        chart: { labels: yearly.map((d) => 'Y' + d.year), series: [
          { name: 'Balance', color: '#4f46e5', data: yearly.map((d) => d.balance) },
          { name: 'Interest Paid', color: '#ef4444', data: yearly.map((d) => d.interest) },
        ] },
        table: {
          headers: ['Year', 'Principal Paid', 'Interest Paid', 'Balance'],
          rows: yearly.map((d) => ['Y' + d.year, fmtINR(d.principal), fmtINR(d.interest), fmtINR(d.balance)]),
        },
      };
    },
  });
})(window);