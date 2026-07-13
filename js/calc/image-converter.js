/* Image / File Converter — PNG, JPG, WEBP, PDF (client-side, no libraries).
   Self-registers as a converter-type tool. */
(function (w) {
  w.CalcRegistry.register({
    id: 'image-converter',
    name: 'Image Converter',
    icon: '🖼️',
    group: 'Converters',
    type: 'converter',
    desc: 'Convert images between PNG, JPG, WEBP and PDF — 100% in your browser.',
    mount: function (root) {
      root.innerHTML = `
        <h2>Image Converter</h2>
        <p class="sub">Convert between PNG, JPG, WEBP and PDF. Files never leave your device.</p>
        <div class="field">
          <label>Drop images here or click to choose</label>
          <div class="dropzone" id="drop">📂 Select images<div class="hint">PNG, JPG, WEBP supported</div></div>
          <input type="file" id="file" accept="image/png,image/jpeg,image/webp" multiple hidden />
        </div>
        <div class="field">
          <label>Convert to</label>
          <select id="fmt">
            <option value="image/png">PNG</option>
            <option value="image/jpeg">JPG</option>
            <option value="image/webp">WEBP</option>
            <option value="application/pdf">PDF</option>
          </select>
        </div>
        <div class="field" id="qualityField">
          <label>Quality (JPG/WEBP) <span class="hint">· 0.1 – 1.0</span></label>
          <input type="number" id="quality" value="0.92" min="0.1" max="1" step="0.01" />
        </div>
        <button class="btn" id="convert">Convert & Download</button>
        <div id="status" class="conv-status"></div>
      `;

      const drop = root.querySelector('#drop');
      const fileInput = root.querySelector('#file');
      const fmtSel = root.querySelector('#fmt');
      const qualityInput = root.querySelector('#quality');
      const qualityField = root.querySelector('#qualityField');
      const status = root.querySelector('#status');
      let files = [];

      const syncQuality = () => {
        const f = fmtSel.value;
        qualityField.style.display = (f === 'image/jpeg' || f === 'image/webp') ? '' : 'none';
      };
      fmtSel.addEventListener('change', syncQuality);
      syncQuality();

      drop.addEventListener('click', () => fileInput.click());
      ['dragover', 'dragenter'].forEach((e) => drop.addEventListener(e, (ev) => { ev.preventDefault(); drop.classList.add('drag'); }));
      ['dragleave', 'drop'].forEach((e) => drop.addEventListener(e, (ev) => { ev.preventDefault(); drop.classList.remove('drag'); }));
      drop.addEventListener('drop', (ev) => { if (ev.dataTransfer.files) addFiles(ev.dataTransfer.files); });
      fileInput.addEventListener('change', () => addFiles(fileInput.files));

      function addFiles(list) {
        files = Array.from(list).filter((f) => f.type.startsWith('image/'));
        status.textContent = files.length ? files.length + ' file(s) selected.' : 'No valid images selected.';
      }

      root.querySelector('#convert').addEventListener('click', async () => {
        if (!files.length) { status.textContent = 'Please select at least one image.'; return; }
        const outFmt = fmtSel.value;
        const q = Math.min(1, Math.max(0.1, parseFloat(qualityInput.value) || 0.92));
        status.textContent = 'Converting…';
        try {
          if (outFmt === 'application/pdf') {
            const imgs = [];
            for (const f of files) imgs.push(await fileToImage(f));
            const pdf = await buildPDF(imgs);
            download(new Blob([pdf], { type: 'application/pdf' }), baseName(files[0].name) + '.pdf');
          } else {
            for (const f of files) {
              const img = await fileToImage(f);
              const blob = await canvasToBlob(img, outFmt, q);
              const ext = outFmt === 'image/png' ? 'png' : outFmt === 'image/jpeg' ? 'jpg' : 'webp';
              download(blob, baseName(f.name) + '.' + ext);
            }
          }
          status.textContent = 'Done! Your file(s) have been downloaded.';
        } catch (e) {
          status.textContent = 'Error: ' + e.message;
        }
      });

      function fileToImage(file) {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = reader.result;
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      }

      function canvasToBlob(img, type, q) {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth; c.height = img.naturalHeight;
        c.getContext('2d').drawImage(img, 0, 0);
        return new Promise((res) => c.toBlob(res, type, q));
      }

      function download(blob, name) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = name; a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
      }

      function baseName(n) { return (n || 'image').replace(/\.[^.]+$/, ''); }

      /* ---- Minimal PDF writer: embeds each image as a raw JPEG (DCTDecode) ---- */
      function strBytes(s) {
        const u = new Uint8Array(s.length);
        for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 0xff;
        return u;
      }
      function concat(arrs) {
        let len = 0; arrs.forEach((a) => (len += a.length));
        const out = new Uint8Array(len); let o = 0;
        arrs.forEach((a) => { out.set(a, o); o += a.length; });
        return out;
      }
      function canvasToJpegBytes(img) {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth; c.height = img.naturalHeight;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0);
        return new Promise((res) => c.toBlob((b) => b.arrayBuffer().then((ab) => res(new Uint8Array(ab))), 'image/jpeg', 0.92));
      }

      async function buildPDF(images) {
        const W = 595.28, H = 841.89; // A4 points
        const parts = [];
        let len = 0;
        const off = {};
        const push = (u) => { parts.push(u); len += u.length; };
        const pushStr = (s) => push(strBytes(s));

        const header = strBytes('%PDF-1.4\n');
        const headerLen = header.length;

        let n = 1;
        const cat = n++;
        const pages = n++;
        const plan = images.map(() => ({ img: n++, content: n++, page: n++ }));
        const jpegs = [];
        for (const img of images) jpegs.push(await canvasToJpegBytes(img));

        for (let i = 0; i < images.length; i++) {
          const img = images[i];
          const jpeg = jpegs[i];
          const w = img.naturalWidth, h = img.naturalHeight;
          const margin = 40;
          const scale = Math.min((W - 2 * margin) / w, (H - 2 * margin) / h, 1);
          const dw = w * scale, dh = h * scale;
          const x = (W - dw) / 2, y = (H - dh) / 2;
          const p = plan[i];

          off[p.img] = headerLen + len;
          pushStr(`${p.img} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`);
          push(jpeg);
          pushStr(`\nendobj\n`);

          const content = `q ${dw.toFixed(2)} 0 0 ${dh.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm /Im0 Do Q`;
          off[p.content] = headerLen + len;
          pushStr(`${p.content} 0 obj\n<< /Length ${content.length} >>\nstream\n${content}\nendstream\nendobj\n`);

          off[p.page] = headerLen + len;
          pushStr(`${p.page} 0 obj\n<< /Type /Page /Parent ${pages} 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${p.img} 0 R >> >> /Contents ${p.content} 0 R >>\nendobj\n`);
        }

        off[cat] = headerLen + len;
        pushStr(`${cat} 0 obj\n<< /Type /Catalog /Pages ${pages} 0 R >>\nendobj\n`);
        const kids = plan.map((p) => p.page + ' 0 R').join(' ');
        off[pages] = headerLen + len;
        pushStr(`${pages} 0 obj\n<< /Type /Pages /Kids [${kids}] /Count ${plan.length} >>\nendobj\n`);

        const xref = `xref\n0 ${n}\n0000000000 65535 f \n` +
          Array.from({ length: n - 1 }, (_, i) => String(off[i + 1]).padStart(10, '0') + ' 00000 n \n').join('') +
          `trailer\n<< /Size ${n} /Root ${cat} 0 R >>\nstartxref\n${headerLen + len}\n%%EOF`;

        return concat([header, ...parts, strBytes(xref)]);
      }
    },
  });
})(window);