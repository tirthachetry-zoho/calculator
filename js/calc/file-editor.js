/* Online File / Code Editor — open, edit, preview and download any file.
   No storage; everything stays in the browser. */
(function (w) {
  w.CalcRegistry.register({
    id: 'file-editor',
    name: 'File Editor',
    icon: '📝',
    group: 'Converters',
    type: 'converter',
    desc: 'Open, edit and preview any file format with syntax highlighting. No upload, no storage.',
    mount: function (root) {
      root.classList.add('editor-full');
      root.innerHTML = `
        <h2>File Editor</h2>
        <p class="sub">Open any file, edit text with syntax highlighting, preview, and download. Nothing is uploaded or stored.</p>
        <div class="field">
          <label>Open a file</label>
          <div class="dropzone" id="drop">📂 Open file<div class="hint">Any format — text is editable, binaries are previewed</div></div>
          <input type="file" id="file" hidden />
        </div>
        <div class="field">
          <label>File name <span class="hint">· used when saving</span></label>
          <input type="text" id="fname" placeholder="untitled.txt" />
        </div>
        <div class="editor-toolbar">
          <select id="lang" title="Syntax mode">
            <option value="text">Plain Text</option>
            <option value="js">JavaScript</option>
            <option value="json">JSON</option>
            <option value="html">HTML</option>
            <option value="css">CSS</option>
            <option value="xml">XML</option>
            <option value="md">Markdown</option>
            <option value="py">Python</option>
            <option value="sql">SQL</option>
            <option value="sh">Shell</option>
          </select>
          <span id="meta" class="hint"></span>
        </div>
        <div class="editor-wrap">
          <textarea id="code" spellcheck="false" placeholder="Open a file or start typing…"></textarea>
          <pre id="hl" aria-hidden="true"></pre>
        </div>
        <div class="editor-actions">
          <button class="btn" id="save">Download file</button>
          <button class="btn btn-ghost" id="copy">Copy to clipboard</button>
          <button class="btn btn-ghost" id="clear">Clear</button>
        </div>
        <div id="status" class="conv-status"></div>
      `;

      const drop = root.querySelector('#drop');
      const fileInput = root.querySelector('#file');
      const fname = root.querySelector('#fname');
      const lang = root.querySelector('#lang');
      const meta = root.querySelector('#meta');
      const code = root.querySelector('#code');
      const hl = root.querySelector('#hl');
      const status = root.querySelector('#status');
      let currentName = 'untitled.txt';
      let isBinary = false;

      const KEYWORDS = {
        js: /\b(const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|class|extends|super|this|typeof|instanceof|in|of|try|catch|finally|throw|await|async|yield|import|export|from|default|null|undefined|true|false|void|delete)\b/g,
        json: /"[^"]*"(?=\s*:)/g,
        html: /(<\/?)([a-zA-Z0-9]+)/g,
        css: /([.#]?[a-zA-Z-]+)(?=\s*\{)/g,
        xml: /(<\/?)([a-zA-Z0-9:]+)/g,
        md: /(^#{1,6}\s|^\s*[-*]\s|\*\*[^*]+\*\*|\[[^\]]*\]\([^)]*\))/gm,
        py: /\b(def|return|if|elif|else|for|while|break|continue|class|import|from|as|try|except|finally|with|lambda|None|True|False|and|or|not|in|is|pass|yield|async|await|global)\b/g,
        sql: /\b(SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|DROP|ALTER|JOIN|LEFT|RIGHT|INNER|OUTER|ON|GROUP|BY|ORDER|HAVING|LIMIT|AND|OR|NOT|NULL|AS|DISTINCT|COUNT|SUM|AVG|MIN|MAX)\b/gi,
        sh: /\b(echo|cd|ls|pwd|mkdir|rm|cp|mv|cat|sudo|export|if|then|fi|for|do|done|while|case|esac|function|return|source)\b/g,
      };
      const STR = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)/g;
      const NUM = /\b(0x[0-9a-fA-F]+|\d+\.?\d*)\b/g;
      const COMM = {
        js: /\/\/.*$/gm, py: /#.*$/gm, sh: /#.*$/gm, sql: /--.*$/gm,
      };

      function escapeHtml(s) {
        return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      }

      function highlight(text, mode) {
        let h = escapeHtml(text);
        const cm = COMM[mode];
        if (cm) h = h.replace(cm, (m) => `<span class="tk-com">${m}</span>`);
        h = h.replace(STR, (m) => `<span class="tk-str">${m}</span>`);
        h = h.replace(NUM, (m) => `<span class="tk-num">${m}</span>`);
        const kw = KEYWORDS[mode];
        if (kw) h = h.replace(kw, (m) => `<span class="tk-kw">${m}</span>`);
        if (mode === 'json') h = h.replace(/"[^"]*"(?=\s*:)/g, (m) => `<span class="tk-kw">${m}</span>`);
        if (mode === 'html' || mode === 'xml') h = h.replace(/(<\/?)([a-zA-Z0-9:]+)/g, '$1<span class="tk-kw">$2</span>');
        if (mode === 'css') h = h.replace(/([.#]?[a-zA-Z-]+)(?=\s*\{)/g, '<span class="tk-kw">$1</span>');
        if (mode === 'md') h = h.replace(/(^#{1,6}\s[^\n]*|^\s*[-*]\s[^\n]*|\*\*[^*]+\*\*|\[[^\]]*\]\([^)]*\))/gm, (m) => `<span class="tk-kw">${m}</span>`);
        return h;
      }

      function render() {
        if (isBinary) { hl.innerHTML = ''; return; }
        const mode = lang.value === 'text' ? null : lang.value;
        hl.innerHTML = (mode ? highlight(code.value, mode) : escapeHtml(code.value)) + '\n';
        meta.textContent = code.value.length.toLocaleString() + ' chars · ' + new TextEncoder().encode(code.value).length.toLocaleString() + ' bytes';
      }

      code.addEventListener('input', render);
      lang.addEventListener('change', render);

      function autoLang(name) {
        const ext = (name.split('.').pop() || '').toLowerCase();
        const map = {
          js: 'js', mjs: 'js', cjs: 'js', json: 'json', html: 'html', htm: 'html',
          css: 'css', xml: 'xml', svg: 'xml', md: 'md', markdown: 'md', py: 'py',
          sql: 'sql', sh: 'sh', bash: 'sh', zsh: 'sh',
        };
        lang.value = map[ext] || 'text';
      }

      function openFile(file) {
        currentName = file.name || 'untitled';
        fname.value = currentName;
        autoLang(currentName);
        const isText = /text|json|xml|javascript|html|css|markdown|python|sql|shell|csv|yaml|yml/.test(file.type) ||
          /\.(txt|md|markdown|json|js|mjs|cjs|ts|jsx|tsx|html?|css|scss|less|xml|svg|py|rb|java|c|cpp|h|cs|go|rs|php|sql|sh|bash|zsh|yml|yaml|csv|log|ini|toml|env|gitignore)$/i.test(file.name);
        const reader = new FileReader();
        if (isText) {
          isBinary = false;
          reader.onload = () => { code.value = reader.result; render(); status.textContent = 'Opened: ' + currentName; };
          reader.readAsText(file);
        } else {
          isBinary = true;
          reader.onload = () => {
            const buf = reader.result;
            const bytes = new Uint8Array(buf);
            const head = Array.from(bytes.slice(0, 64)).map((b) => b.toString(16).padStart(2, '0')).join(' ');
            code.value = '[Binary file — preview not editable]\n\nSize: ' + bytes.length.toLocaleString() + ' bytes\nFirst 64 bytes (hex):\n' + head;
            code.readOnly = true;
            hl.innerHTML = '';
            meta.textContent = bytes.length.toLocaleString() + ' bytes · binary';
            status.textContent = 'Opened binary: ' + currentName + ' (preview only)';
          };
          reader.readAsArrayBuffer(file);
        }
      }

      drop.addEventListener('click', () => fileInput.click());
      ['dragover', 'dragenter'].forEach((e) => drop.addEventListener(e, (ev) => { ev.preventDefault(); drop.classList.add('drag'); }));
      ['dragleave', 'drop'].forEach((e) => drop.addEventListener(e, (ev) => { ev.preventDefault(); drop.classList.remove('drag'); }));
      drop.addEventListener('drop', (ev) => { if (ev.dataTransfer.files[0]) openFile(ev.dataTransfer.files[0]); });
      fileInput.addEventListener('change', () => { if (fileInput.files[0]) openFile(fileInput.files[0]); });

      root.querySelector('#save').addEventListener('click', () => {
        const name = fname.value || currentName || 'untitled.txt';
        const blob = new Blob([code.value], { type: 'application/octet-stream' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = name; a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        status.textContent = 'Downloaded: ' + name;
      });

      root.querySelector('#copy').addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(code.value); status.textContent = 'Copied to clipboard.'; }
        catch (e) { code.select(); document.execCommand('copy'); status.textContent = 'Copied.'; }
      });

      root.querySelector('#clear').addEventListener('click', () => {
        code.value = ''; code.readOnly = false; isBinary = false; render(); status.textContent = 'Cleared.';
      });

      render();
    },
  });
})(window);