/* Shared formatting + math helpers (classic script — works on file:// and http) */
(function (w) {
  function fmtINR(n, dec = 0) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    const neg = n < 0;
    n = Math.abs(n);
    const s = n.toLocaleString('en-IN', { maximumFractionDigits: dec, minimumFractionDigits: dec });
    return (neg ? '-' : '') + '₹' + s;
  }
  function fmtNum(n, dec = 0) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    return n.toLocaleString('en-IN', { maximumFractionDigits: dec, minimumFractionDigits: dec });
  }
  function fmtPct(n, dec = 2) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    return n.toFixed(dec) + '%';
  }
  function sipFutureValue(monthly, annualRate, years) {
    const i = annualRate / 12 / 100;
    const m = years * 12;
    if (i === 0) return monthly * m;
    return monthly * ((Math.pow(1 + i, m) - 1) / i) * (1 + i);
  }
  w.CalcFormat = { fmtINR, fmtNum, fmtPct, sipFutureValue };
})(window);