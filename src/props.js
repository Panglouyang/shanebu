// 案上道具：香炉（香即倒计时）、笔砚（点击下判）、善恶簿本体（点击翻开判官手册）
// 有 assets/props/*.webp 时用图，没有时用下面的矢量占位
const SVG = {
  censer: `<svg viewBox="0 0 160 130" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="cz" x1="0" x2="1"><stop offset="0" stop-color="#3b2a17"/><stop offset=".45" stop-color="#8a6a36"/><stop offset=".6" stop-color="#a88446"/><stop offset="1" stop-color="#2e2112"/></linearGradient>
      <radialGradient id="ash" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#d9d2c4"/><stop offset="1" stop-color="#8d857a"/></radialGradient>
    </defs>
    <ellipse cx="80" cy="122" rx="62" ry="7" fill="#000" opacity=".45"/>
    <path d="M44 92 l-8 28 h7 l10 -24z M116 92 l8 28 h-7 l-10 -24z M76 98 l-2 24 h12 l-2 -24z" fill="#2c2011"/>
    <path d="M28 46 Q28 104 80 104 Q132 104 132 46 z" fill="url(#cz)"/>
    <path d="M36 62 Q80 74 124 62" stroke="#d7b46a" stroke-width="2" fill="none" opacity=".55"/>
    <path d="M44 78 q8 -8 16 0 t16 0 t16 0 t16 0" stroke="#5a4220" stroke-width="2" fill="none"/>
    <ellipse cx="80" cy="46" rx="54" ry="10" fill="#4a3519"/>
    <ellipse cx="80" cy="46" rx="48" ry="7.5" fill="url(#ash)"/>
    <path d="M22 40 q-6 -14 6 -16 v8 q-4 2 0 8z M138 40 q6 -14 -6 -16 v8 q4 2 0 8z" fill="#6b5028"/>
  </svg>`,
  inkstone: `<svg viewBox="0 0 220 120" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3a3c"/><stop offset="1" stop-color="#141416"/></linearGradient></defs>
    <ellipse cx="110" cy="108" rx="96" ry="8" fill="#000" opacity=".45"/>
    <path d="M24 60 L176 60 L196 98 L14 98 Z" fill="url(#st)"/>
    <path d="M14 98 L196 98 L196 106 L14 106 Z" fill="#0d0d0e"/>
    <ellipse cx="112" cy="78" rx="56" ry="11" fill="#060607"/>
    <ellipse cx="104" cy="75" rx="20" ry="3" fill="#ffffff" opacity=".08"/>
    <path d="M40 70 q8 -6 14 0" stroke="#5a5a5e" stroke-width="2" fill="none"/>
    <rect x="150" y="62" width="10" height="34" rx="2" fill="#2a1a10" transform="rotate(-62 155 79)"/>
    <path d="M30 40 L196 18" stroke="#6b4a26" stroke-width="7" stroke-linecap="round"/>
    <path d="M30 40 L58 36" stroke="#c9a76a" stroke-width="7" stroke-linecap="round" opacity=".5"/>
    <path d="M196 18 L214 14 Q222 13 218 18 L198 22 Z" fill="#111"/>
    <path d="M150 24 L150 58 M128 28 L128 60" stroke="#3b2814" stroke-width="5"/>
    <path d="M118 26 q22 -8 44 -4" stroke="#4a3219" stroke-width="6" fill="none" stroke-linecap="round"/>
  </svg>`,
  ledger: `<svg viewBox="0 0 220 150" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="112" cy="138" rx="100" ry="9" fill="#000" opacity=".45"/>
    <g transform="rotate(-6 110 80)">
      <rect x="18" y="38" width="184" height="96" rx="3" fill="#e6d7b4"/>
      <path d="M22 128 h176 M22 124 h176 M22 120 h176" stroke="#b8a37a" stroke-width="1"/>
      <rect x="14" y="26" width="190" height="96" rx="3" fill="#1d2b3a"/>
      <rect x="14" y="26" width="190" height="96" rx="3" fill="none" stroke="#0e161f" stroke-width="2"/>
      <path d="M30 26 v96" stroke="#c9b48a" stroke-width="1.5"/>
      <g fill="#c9b48a"><circle cx="30" cy="40" r="2"/><circle cx="30" cy="62" r="2"/><circle cx="30" cy="86" r="2"/><circle cx="30" cy="108" r="2"/></g>
      <rect x="150" y="34" width="34" height="80" fill="#efe3c4"/>
      <rect x="150" y="34" width="34" height="80" fill="none" stroke="#a8261b" stroke-width="1.5"/>
      <text x="167" y="56" font-family="Noto Serif SC, serif" font-size="17" font-weight="700" fill="#1a1410" text-anchor="middle">善</text>
      <text x="167" y="80" font-family="Noto Serif SC, serif" font-size="17" font-weight="700" fill="#1a1410" text-anchor="middle">恶</text>
      <text x="167" y="104" font-family="Noto Serif SC, serif" font-size="17" font-weight="700" fill="#1a1410" text-anchor="middle">簿</text>
      <path d="M118 120 l6 22 l5 -6 l5 6 l4 -22z" fill="#a8261b"/>
    </g>
  </svg>`,
};

export class DeskProps {
  constructor(root, { onLedger, onInk }) {
    this.el = document.createElement('div');
    this.el.id = 'props';
    this.el.innerHTML = `
      <div class="prop" id="prop-ledger" title="善恶簿 · 翻开判官手册（H）">${SVG.ledger}</div>
      <div class="prop" id="prop-ink" title="笔砚 · 下判（J）">${SVG.inkstone}</div>
      <div class="prop" id="prop-censer" title="香尽退堂">
        <div class="incense"><i class="stick"></i><i class="ember"></i><i class="smoke s1"></i><i class="smoke s2"></i><i class="smoke s3"></i></div>
        ${SVG.censer}
        <span class="incense-time"></span>
      </div>`;
    root.appendChild(this.el);
    this.stick = this.el.querySelector('.incense');
    this.time = this.el.querySelector('.incense-time');
    this.el.querySelector('#prop-ledger').onclick = onLedger;
    this.el.querySelector('#prop-ink').onclick = onInk;
    // 有正式美术就替换矢量占位
    [['prop-censer', 'censer'], ['prop-ink', 'inkstone'], ['prop-ledger', 'ledger']].forEach(([id, file]) => {
      const im = new Image();
      im.onload = () => { const svg = this.el.querySelector(`#${id} svg`); if (svg) { svg.replaceWith(im); this.el.querySelector('#' + id).classList.add('has-art'); } };
      im.src = `./assets/props/${file}.webp`;
    });
    this.set(1, 0);
  }
  /** frac：剩余香的比例；secs：剩余秒数 */
  set(frac, secs) {
    const f = Math.max(0, Math.min(1, frac));
    this.stick.style.setProperty('--h', f.toFixed(4));
    this.stick.classList.toggle('out', f <= 0);
    this.stick.classList.toggle('low', f > 0 && secs < 45);
    const t = Math.max(0, Math.ceil(secs));
    this.time.textContent = secs > 0 ? `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}` : '';
  }
  setLit(on) { this.el.classList.toggle('lit', on); }
}
