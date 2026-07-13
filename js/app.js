/* ============================================================
   CalcHub — App: rendering, navigation, charts, interactions
   Classic script (uses global CalcRegistry + CalcFormat).
   ============================================================ */
(function () {
  'use strict';

  const state = { current: null, values: {} };
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const fmtINR = (n, d) => window.CalcFormat.fmtINR(n, d);

  function getCalc(id) {
    return window.CalcRegistry.all.find((c) => c.id === id);
  }

  /* ---------- Sidebar nav grouped by category ---------- */
  function buildNav() {
    const nav = $('#nav');
    const list = window.CalcRegistry.all;
    const groups = {};
    list.forEach((c) => (groups[c.group] = groups[c.group] || []).push(c));
    nav.innerHTML = '';
    Object.keys(groups).forEach((group) => {
      const title = document.createElement('div');
      title.className = 'nav-group-title';
      title.textContent = group;
      nav.appendChild(title);
      groups[group].forEach((c) => {
        const item = document.createElement('div');
        item.className = 'nav-item';
        item.dataset.id = c.id;
        item.innerHTML = `<span class="ico">${c.icon}</span><span>${c.name}</span>`;
        item.addEventListener('click', () => openCalculator(c.id));
        nav.appendChild(item);
      });
    });
  }

  /* ---------- Home screen ---------- */
  function renderHome() {
    state.current = null;
    $('#calcTitle').textContent = 'All Calculators';
    $('#calcDesc').textContent = 'Pick a calculator from the menu, or browse below.';
    $$('.nav-item').forEach((n) => n.classList.remove('active'));

    const content = $('#content');
    let html = '<h2 class="section-title">Popular Calculators</h2><div class="home-grid">';
    window.CalcRegistry.all.forEach((c) => {
      html += `<div class="home-card" data-id="${c.id}">
        <div class="ico">${c.icon}</div>
        <h3>${c.name}</h3>
        <p>${c.desc}</p>
      </div>`;
    });
    html += '</div>';
    content.innerHTML = html;
    $$('.home-card', content).forEach((card) =>
      card.addEventListener('click', () => openCalculator(card.dataset.id))
    );
  }

  /* ---------- Open a calculator or converter ---------- */
  function openCalculator(id) {
    const calc = getCalc(id);
    if (!calc) return;
    state.current = id;

    $('#calcTitle').textContent = calc.name;
    $('#calcDesc').textContent = calc.desc;
    $$('.nav-item').forEach((n) => n.classList.toggle('active', n.dataset.id === id));
    closeSidebar();

    const content = $('#content');

    // Converter-type tools render their own UI via mount().
    if (calc.type === 'converter') {
      content.innerHTML = '<div class="card converter-card" id="convRoot"></div>';
      if (typeof calc.mount === 'function') calc.mount($('#convRoot'));
      return;
    }

    state.values = {};
    calc.fields.forEach((f) => (state.values[f.key] = f.default));

    let html =
      '<div class="grid"><div class="card"><h2>Inputs</h2><p class="sub">Adjust the values and results update live.</p>';
    calc.fields.forEach((f) => (html += renderField(f)));
    html +=
      '</div><div class="card result-card" id="resultCard"><div class="result-headline"><div class="label">Result</div><div class="value">—</div></div></div></div>';
    content.innerHTML = html;

    calc.fields.forEach((f) => {
      const el = $(`[data-field="${f.key}"]`);
      if (!el) return;
      const onInput = () => {
        state.values[f.key] = el.value;
        computeAndRender();
      };
      el.addEventListener('input', onInput);
      el.addEventListener('change', onInput);
    });
    computeAndRender();
  }

  function renderField(f) {
    if (f.type === 'select') {
      let opts = '';
      f.options.forEach((o) => {
        opts += `<option value="${o.value}" ${o.value == f.default ? 'selected' : ''}>${o.label}</option>`;
      });
      return `<div class="field"><label>${f.label}</label><select data-field="${f.key}">${opts}</select></div>`;
    }
    const prefix = f.prefix ? `<span class="prefix">${f.prefix}</span>` : '';
    const suffix = f.suffix ? `<span class="suffix">${f.suffix}</span>` : '';
    const wrapCls = f.prefix ? 'has-prefix' : f.suffix ? 'has-suffix' : '';
    const hint = f.hint ? `<span class="hint"> · ${f.hint}</span>` : '';
    return `<div class="field">
      <label>${f.label}${hint}</label>
      <div class="input-wrap ${wrapCls}">${prefix}${suffix}
        <input type="number" data-field="${f.key}" value="${f.default}" step="any" />
      </div>
    </div>`;
  }

  /* ---------- Compute & render result ---------- */
  function computeAndRender() {
    const calc = getCalc(state.current);
    if (!calc) return;
    let res;
    try {
      res = calc.compute(state.values);
    } catch (e) {
      res = { headline: { label: 'Error', value: '—' }, stats: [{ k: 'Message', v: e.message }] };
    }
    const card = $('#resultCard');
    if (!card) return;

    let html = `<div class="result-headline"><div class="label">${res.headline.label}</div><div class="value">${res.headline.value}</div></div>`;

    if (res.stats && res.stats.length) {
      html += '<div class="stat-row">';
      res.stats.forEach((s) => {
        html += `<div class="stat"><div class="k">${s.k}</div><div class="v">${s.v}</div></div>`;
      });
      html += '</div>';
    }

    if (res.breakdown && res.breakdown.segments && res.breakdown.segments.length) {
      const segs = res.breakdown.segments.filter((s) => s.value > 0);
      const total = segs.reduce((a, s) => a + s.value, 0) || 1;
      html += '<div class="breakdown"><div class="bar">';
      segs.forEach((s) => {
        const pct = (s.value / total) * 100;
        html += `<span style="width:${pct}%;background:${s.color}"></span>`;
      });
      html += '</div><div class="legend">';
      segs.forEach((s) => {
        html += `<span><i style="background:${s.color}"></i>${s.label}: ${fmtINR(s.value)}</span>`;
      });
      html += '</div></div>';
    }

    if (res.chart) html += renderChart(res.chart);

    if (res.table) {
      html += '<div class="table-wrap"><table><thead><tr>';
      res.table.headers.forEach((h) => (html += `<th>${h}</th>`));
      html += '</tr></thead><tbody>';
      res.table.rows.forEach((row) => {
        html += '<tr>';
        row.forEach((cell) => (html += `<td>${cell}</td>`));
        html += '</tr>';
      });
      html += '</tbody></table></div>';
    }

    card.innerHTML = html;
  }

  /* ---------- Simple SVG line chart ---------- */
  function renderChart(chart) {
    const W = 600, H = 240, pad = 36;
    const labels = chart.labels;
    const allData = chart.series.flatMap((s) => s.data);
    const maxV = Math.max(...allData, 1);
    const minV = Math.min(...allData, 0);
    const range = maxV - minV || 1;
    const n = labels.length;
    const x = (i) => pad + (i * (W - 2 * pad)) / Math.max(1, n - 1);
    const y = (v) => H - pad - ((v - minV) / range) * (H - 2 * pad);

    let svg = `<div class="chart-wrap"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Growth chart">`;
    for (let g = 0; g <= 4; g++) {
      const gy = pad + (g * (H - 2 * pad)) / 4;
      svg += `<line x1="${pad}" y1="${gy}" x2="${W - pad}" y2="${gy}" stroke="var(--border)" stroke-width="1"/>`;
    }
    chart.series.forEach((s) => {
      let d = '';
      s.data.forEach((v, i) => (d += (i === 0 ? 'M' : 'L') + x(i).toFixed(1) + ' ' + y(v).toFixed(1) + ' '));
      svg += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.5" stroke-linejoin="round"/>`;
      s.data.forEach((v, i) => {
        svg += `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="2.5" fill="${s.color}"/>`;
      });
    });
    svg += '</svg><div class="legend" style="margin-top:8px">';
    chart.series.forEach((s) => {
      svg += `<span><i style="background:${s.color}"></i>${s.name}</span>`;
    });
    svg += '</div></div>';
    return svg;
  }

  /* ---------- Search ---------- */
  function setupSearch() {
    const input = $('#search');
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      $$('.nav-item').forEach((n) => {
        const c = getCalc(n.dataset.id);
        const match =
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.desc.toLowerCase().includes(q) ||
          c.group.toLowerCase().includes(q);
        n.style.display = match ? '' : 'none';
      });
      $$('.nav-group-title').forEach((t) => {
        let sib = t.nextElementSibling;
        let any = false;
        while (sib && sib.classList.contains('nav-item')) {
          if (sib.style.display !== 'none') any = true;
          sib = sib.nextElementSibling;
        }
        t.style.display = any ? '' : 'none';
      });
    });
  }

  /* ---------- Theme toggle ---------- */
  function setupTheme() {
    const btn = $('#themeToggle');
    const saved = localStorage.getItem('calchub-theme');
    if (saved === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    updateThemeBtn();
    btn.addEventListener('click', () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (isDark) {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('calchub-theme', 'light');
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('calchub-theme', 'dark');
      }
      updateThemeBtn();
    });
  }
  function updateThemeBtn() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    $('#themeToggle').innerHTML = isDark ? '☀️ <span>Light</span>' : '🌙 <span>Dark</span>';
  }

  /* ---------- Mobile sidebar ---------- */
  function setupSidebar() {
    $('#menuBtn').addEventListener('click', () => {
      $('#sidebar').classList.add('open');
      $('#overlay').classList.add('show');
    });
    $('#overlay').addEventListener('click', closeSidebar);
  }
  function closeSidebar() {
    $('#sidebar').classList.remove('open');
    $('#overlay').classList.remove('show');
  }

  /* ---------- Go to home ---------- */
  function goHome() {
    renderHome();
    closeSidebar();
  }

  /* ---------- Init ---------- */
  function init() {
    buildNav();
    setupSearch();
    setupTheme();
    setupSidebar();
    renderHome();

    const homeBtn = $('#homeBtn');
    if (homeBtn) homeBtn.addEventListener('click', goHome);
    const brand = $('#brandHome');
    if (brand) {
      brand.addEventListener('click', goHome);
      brand.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goHome(); }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();