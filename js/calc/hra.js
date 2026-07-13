/* HRA Exemption Calculator */
(function (w) {
  const { fmtINR } = w.CalcFormat;
  w.CalcRegistry.register({
    id: 'hra', name: 'HRA Exemption', icon: '🏡', group: 'Tax',
    desc: 'Calculate House Rent Allowance exemption.',
    fields: [
      { key: 'salary', label: 'Basic + DA (annual)', type: 'number', default: 800000, prefix: '₹' },
      { key: 'hra', label: 'HRA Received (annual)', type: 'number', default: 300000, prefix: '₹' },
      { key: 'rent', label: 'Rent Paid (annual)', type: 'number', default: 360000, prefix: '₹' },
      { key: 'metro', label: 'City', type: 'select', default: 'metro',
        options: [
          { value: 'metro', label: 'Metro (Delhi/Mumbai/Kolkata/Chennai)' },
          { value: 'non', label: 'Non-metro' },
        ] },
    ],
    compute: (v) => {
      const basic = +v.salary, hra = +v.hra, rent = +v.rent;
      const pct = v.metro === 'metro' ? 0.5 : 0.4;
      const exempt = Math.min(hra, basic * pct, Math.max(0, rent - 0.1 * basic));
      const taxable = Math.max(0, hra - exempt);
      return {
        headline: { label: 'HRA Exempt', value: fmtINR(exempt) },
        stats: [
          { k: 'HRA Received', v: fmtINR(hra) },
          { k: 'Taxable HRA', v: fmtINR(taxable) },
          { k: 'Rent Paid', v: fmtINR(rent) },
          { k: 'Basic (10%)', v: fmtINR(0.1 * basic) },
        ],
        breakdown: { segments: [
          { label: 'Exempt', value: exempt, color: '#10b981' },
          { label: 'Taxable', value: taxable, color: '#ef4444' },
        ] },
      };
    },
  });
})(window);