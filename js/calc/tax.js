/* Income Tax Calculator */
(function (w) {
  const { fmtINR, fmtPct } = w.CalcFormat;
  w.CalcRegistry.register({
    id: 'tax', name: 'Income Tax Calculator', icon: '🧾', group: 'Tax',
    desc: 'Estimate tax under the New Regime (FY 2024-25).',
    fields: [
      { key: 'income', label: 'Gross Annual Income', type: 'number', default: 1200000, prefix: '₹' },
      { key: 'deductions', label: 'Deductions (80C/80D/etc.)', type: 'number', default: 50000, prefix: '₹', hint: 'New regime standard deduction ₹75k auto-applied' },
    ],
    compute: (v) => {
      const gross = +v.income;
      const stdDed = 75000;
      const ded = +v.deductions;
      let taxable = Math.max(0, gross - stdDed - ded);
      const slabs = [
        { upTo: 300000, rate: 0 }, { upTo: 700000, rate: 0.05 },
        { upTo: 1000000, rate: 0.1 }, { upTo: 1200000, rate: 0.15 },
        { upTo: 1500000, rate: 0.2 }, { upTo: Infinity, rate: 0.3 },
      ];
      let tax = 0, prev = 0;
      for (const s of slabs) {
        if (taxable > prev) {
          const amt = Math.min(taxable, s.upTo) - prev;
          tax += amt * s.rate;
          prev = s.upTo;
        }
      }
      let rebate = 0;
      if (taxable <= 700000) rebate = tax;
      tax = Math.max(0, tax - rebate);
      const cess = tax * 0.04;
      const totalTax = tax + cess;
      const effective = gross ? (totalTax / gross) * 100 : 0;
      return {
        headline: { label: 'Total Tax Payable', value: fmtINR(totalTax) },
        stats: [
          { k: 'Taxable Income', v: fmtINR(taxable) },
          { k: 'Base Tax', v: fmtINR(tax) },
          { k: 'Health & Edu Cess', v: fmtINR(cess) },
          { k: 'Effective Rate', v: fmtPct(effective) },
        ],
        breakdown: { segments: [
          { label: 'Take-home', value: gross - totalTax, color: '#10b981' },
          { label: 'Tax', value: totalTax, color: '#ef4444' },
        ] },
      };
    },
  });
})(window);