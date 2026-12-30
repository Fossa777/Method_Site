(() => {
  'use strict';
  // Repeated shortcodes may include the same asset. Initialise only once.
  if (window.__fossaMythRealityLoaded) return;
  window.__fossaMythRealityLoaded = true;
  const variants = ['puzzle', 'yeti', 'nessie', 'moray', 'park'];
  const words = {
    ru: ['МИФ','РЕАЛЬНОСТЬ','Сейчас открыт раздел «Миф» — распространённые представления, а не рекомендации автора.','Сейчас открыт раздел «Реальность» — научный разбор автора.'],
    en: ['MYTH','REALITY','Viewing Myth — common beliefs, not the author’s recommendations.','Viewing Reality — the author’s scientific analysis.']
  };
  const focus = (body, transform = '') => `<g class="mr-scene"><g class="mr-focus"><g transform="${transform}" stroke-linecap="round" stroke-linejoin="round">${body}</g></g></g>`;
  function puzzle() {
    // Shared complementary edges: no new pieces appear; all four travel.
    const pieces = [
      ['M0 0 H50 V17 C65 9 65 41 50 33 V50 H33 C41 65 9 65 17 50 H0 Z','#bca17b',24,39,-17,220,35],
      ['M0 0 H50 V50 H33 C41 35 9 35 17 50 H0 V33 C15 41 15 9 0 17 Z','#819ba0',105,36,13,270,35],
      ['M0 0 H17 C9 15 41 15 33 0 H50 V17 C35 9 35 41 50 33 V50 H0 Z','#a8ad82',19,101,12,220,85],
      ['M0 0 H17 C9 -15 41 -15 33 0 H50 V50 H0 V33 C-15 41 -15 9 0 17 Z','#ad8a80',112,100,-13,270,85]
    ];
    // Coordinates at the common edge are identical, including the knob curves.
    return pieces.map(([d,c,mx,my,a,rx,ry],i)=>`<g class="mr-piece" style="--mx:${mx}px;--my:${my}px;--angle:${a}deg;--rx:${rx}px;--ry:${ry}px;--delay:${i*55}ms"><path d="${d}" fill="${c}" stroke="#242629" stroke-width="1.3" stroke-linejoin="round"/></g>`).join('');
  }
  function yeti() { return focus(`
    <ellipse cx="0" cy="67" rx="45" ry="4" fill="#141618" opacity=".6"/>
    <path d="M-15 -39 Q-29 -35 -35 -20 Q-40 -5 -44 10 L-45 19 L-33 23 Q-28 11 -24 3 L-20 -7 L-22 26 L-28 60 L-38 65 L-13 65 L-5 24 L4 24 L12 64 L37 64 L25 57 L21 -7 L26 3 Q31 13 34 23 L46 19 L40 0 L35 -20 Q29 -35 15 -39 Z" fill="#746a5d" stroke="#c6bdab" stroke-width="1.5"/>
    <path d="M-45 19 Q-48 24 -48 29 Q-48 33 -45 34 Q-43 36 -41 34 Q-38 36 -36 32 L-34 28 Q-30 30 -29 27 Q-29 24 -33 23 Z M46 19 Q49 24 49 29 Q49 33 46 34 Q44 36 42 34 Q39 36 37 32 L35 28 Q31 30 30 27 Q30 24 34 23 Z" fill="#746a5d" stroke="#c6bdab" stroke-width="1.3"/>
    <path d="M-22 -36 Q-29 -59 -14 -66 Q2 -78 19 -62 Q29 -52 20 -35 L12 -24 L-12 -24 Z" fill="#746a5d" stroke="#c6bdab" stroke-width="1.4"/>
    <path d="M-12 -47 Q0 -53 14 -47 L12 -29 Q0 -23 -11 -31 Z" fill="#333436"/>
    <path d="M-8 -43 H-2 M5 -43 H11" stroke="#d7ccbc" stroke-width="2"/>
    <g class="mr-detail" fill="none" stroke="#ded2ba" stroke-width="1.2"><path d="M0 -23 V23" stroke-dasharray="2 2"/><path d="M3 -23 V-17 H-3 V-23 Z M-21 -31 Q0 -13 21 -31 M-45 19 L-33 23 M-44 16 L-32 20 M34 23 L46 19 M33 20 L45 16 M-33 -21 Q-24 -17 -20 -7 M33 -21 Q24 -17 21 -7 M-25 57 L-13 57 M13 57 L25 57 M-10 -38 Q0 -30 11 -38 M-23 -13 L-18 -9 M19 -12 L23 -7 M-17 8 L-13 12 M11 7 L16 12 M-20 34 L-15 38 M15 33 L20 37"/><path d="M-44 27 L-45 32 M-40 28 L-41 33 M45 27 L46 32 M41 28 L42 33" stroke-width=".8"/></g>
    `,'translate(90 89) scale(.82)'); }
  function nessie() { return focus(`
    <path d="M6 105 Q22 102 37 105 T70 105 T103 105 T136 105 T168 105 V128 H6 Z" fill="#445c67" opacity=".62"/>
    <g class="mr-detail"><ellipse cx="88" cy="110" rx="62" ry="15" fill="#282c2f" stroke="#777f80" stroke-width="2"/><ellipse cx="88" cy="107" rx="43" ry="7" fill="#536d77" stroke="#919a99" stroke-width="1.2"/><path d="M32 113 L38 119 M44 117 L50 122 M61 120 L66 124 M114 122 L120 118 M132 119 L140 114" fill="none" stroke="#747b7c" stroke-width="2"/></g>
    <path d="M28 105 Q37 75 54 88 Q64 101 73 105 Q83 73 98 88 Q104 98 112 104 L115 83 Q116 68 109 54 Q99 31 115 24 Q129 17 143 28 L155 31 Q161 35 155 39 L140 41 Q130 41 131 53 Q134 70 140 86 L146 105 Z" fill="#737e74" stroke="#aab7a9" stroke-width="1.5"/>
    <g class="mr-detail" fill="none" stroke="#c4c6a9" stroke-width="1.3"><path d="M32 103 L144 103 M50 89 L50 103 M94 90 L94 103 M121 48 Q126 54 131 55 M136 37 L155 36"/><circle cx="140" cy="30" r="1.6" fill="#2a3432" stroke="none"/><path d="M47 104 V109 M103 104 V109 M130 104 V109" stroke="#9a8063" stroke-width="2.4"/></g>
    <g fill="none" stroke="#91a9b0" stroke-width="1.4"><path d="M9 112 H25 M9 126 H52 M77 132 H120 M139 126 H167 M149 111 H169"/><path class="mr-detail" d="M22 135 H65 M115 137 H154"/></g>
  `,'translate(4 12) scale(.98)'); }
  function moray() { return focus(`
    <path class="mr-hand" d="M7 181 C20 172 36 160 47 150 C54 141 66 137 77 140 C89 141 91 149 103 151 C117 151 134 147 149 146 L165 144 C174 143 179 147 175 152 C171 156 162 157 152 160 L125 169 C115 173 110 178 98 178 C83 177 70 174 59 178 C46 181 35 191 22 199 L7 199 Z" stroke-width="1.25"/>
    <g class="mr-detail"><path d="M48 154 C56 142 69 141 78 146 C87 151 89 156 104 156 C99 165 88 168 73 164 C61 161 55 158 48 154 Z" fill="#d2af93" opacity=".8"/><path d="M10 192 C31 177 44 168 57 169 C73 170 89 178 101 174 C119 169 135 162 152 159" fill="none" stroke="#866958" stroke-width="2" opacity=".65"/><path d="M64 148 C75 143 85 146 95 150 C106 151 117 149 125 149 C132 149 135 153 130 157 C125 160 114 159 106 162 C91 167 76 163 69 158" fill="#c5a187" stroke="#967866"/><path d="M116 151 Q123 149 128 151 Q131 154 126 156 L117 157 Q114 154 116 151 Z" fill="#e1c4ad" stroke="#ae8b74" stroke-width=".7"/><path d="M136 155 Q151 152 169 149 M139 160 L159 155 M99 169 Q110 170 122 165 M43 158 Q49 163 48 171 M47 156 Q53 161 53 166" fill="none" stroke="#987966" stroke-width=".9"/><path d="M162 145 Q170 145 173 148 L164 151" fill="#d8b89e" stroke="#a88a75" stroke-width=".75"/></g>
    <path class="mr-fin" d="M18 146 Q32 112 48 108 Q62 104 74 128 Q82 139 90 129 Q102 104 114 111 Q126 116 130 127 Q136 132 140 118 L139 84 Q136 66 148 53 L154 57 Q145 75 153 94 L154 127 Q147 151 133 145 Q119 139 113 128 Q110 123 104 136 Q88 158 73 145 Q62 136 56 122 Q45 115 18 146 Z"/>
    <path class="mr-fish" d="M18 146 C36 126 36 113 49 114 C65 114 63 148 83 150 C100 151 105 121 114 124 C123 126 125 153 142 150 C159 146 159 120 152 98 C146 80 149 73 160 66 L170 63 L173 58 L160 59 L174 50 Q167 42 152 46 Q137 50 135 66 C130 87 143 109 141 130 C139 146 132 119 121 116 C101 105 95 137 84 139 C73 137 72 105 51 104 C34 105 25 133 18 146 Z" stroke-width="1.3"/>
    <g class="mr-detail"><path d="M155 59 L171 58 M152 65 Q157 68 164 65" fill="none" stroke="#263b40" stroke-width="1.2"/><circle cx="158" cy="51" r="2.4" fill="#e1cf9b"/><circle cx="158.5" cy="51" r="1.3" fill="#17282d"/><path d="M171 50 L175 46 M170 62 L175 64" stroke="#a9c5cb" stroke-width="1.3" fill="none"/><path d="M139 72 Q136 77 140 80" fill="none" stroke="#263b40" stroke-width="1.5"/><path d="M163 59 L165 62 L167 59" stroke="#e1e2d6" fill="none" stroke-width=".8"/><path d="M42 116 Q53 108 60 124 M70 141 Q80 152 89 144 M102 128 Q113 113 122 131 M134 143 Q148 148 150 128 M143 88 Q139 75 145 64" fill="none" stroke="#9bbdc5" stroke-width=".8" opacity=".65"/></g>
    `,'translate(17 -5) scale(.78)'); }
  function park(uid) { return focus(`
    <defs><clipPath id="${uid}-park"><rect x="10" y="36" width="186" height="169" rx="5"/></clipPath></defs>
    <g clip-path="url(#${uid}-park)">
    <rect class="mr-sky" x="9" y="35" width="188" height="171"/><circle class="mr-sun" cx="105" cy="72" r="26"/>
    <g class="mr-night" fill="#d9e0e5"><circle cx="33" cy="55" r="1"/><circle cx="155" cy="49" r="1.4"/><circle cx="178" cy="75" r="1"/></g>
    <path class="mr-ground" d="M7 166 Q45 149 92 159 T198 157 V210 H7 Z"/>
    <path class="mr-detail" d="M90 208 C113 186 78 175 108 161 L121 161 C106 178 148 188 146 208 Z" fill="#c6bd9c"/>
    <g class="mr-foliage" fill="#698653"><ellipse cx="46" cy="88" rx="40" ry="38"/><ellipse cx="155" cy="97" rx="38" ry="43"/></g>
    <g class="mr-branches" fill="none"><path d="M42 199 Q48 158 42 125 Q35 91 47 51" stroke-width="12"/><path d="M42 133 Q21 111 14 84 M42 112 Q61 93 71 65 M44 157 Q66 142 76 118" stroke-width="6"/><path d="M14 84 L7 65 M14 84 L28 65 M71 65 L79 46 M71 65 L57 48 M76 118 L90 97 M76 118 L92 124 M47 51 L39 39 M47 51 L59 42" stroke-width="3"/><path d="M157 197 Q143 155 150 126 Q160 95 153 65" stroke-width="13"/><path d="M150 140 Q126 116 118 92 M154 118 Q172 104 183 80 M151 163 Q174 150 184 131" stroke-width="6"/><path d="M118 92 L108 72 M118 92 L134 79 M183 80 L191 61 M183 80 L170 63 M184 131 L195 115 M153 65 L143 46 M153 65 L169 44" stroke-width="3"/></g>
    <g class="mr-foliage" fill="#91b56b"><path d="M12 82 Q-1 67 18 58 Q13 42 34 46 Q44 29 61 43 Q79 35 87 54 Q106 60 92 77 Q97 96 77 99 Q65 116 50 103 Q30 115 19 96 Q5 99 12 82 Z"/><path d="M117 88 Q101 75 119 62 Q118 43 139 47 Q152 31 167 47 Q188 37 197 56 V108 Q181 125 165 114 Q143 126 134 107 Q112 106 117 88 Z"/><path d="M62 123 Q54 108 71 103 Q80 91 92 101 Q110 102 106 118 Q116 131 99 141 Q86 150 74 138 Q59 140 62 123 Z"/><path d="M163 133 Q156 117 172 110 Q184 100 197 111 V155 Q181 164 170 150 Q158 149 163 133 Z"/></g>
    <path class="mr-detail" stroke="#adca87" fill="none" stroke-width="1.3" d="M20 71 Q30 62 40 64 M48 48 Q59 45 67 54 M65 84 Q75 76 83 80 M132 66 Q143 56 152 61 M165 52 Q178 48 183 59 M165 91 Q179 84 190 90 M73 118 Q83 109 93 115"/>
    <g transform="translate(113 178)"><path d="M0 -7 H23 V-1 H0 Z M0 4 H23 V8 H0 Z" fill="#a08367"/><path d="M3 -1 V17 M20 -1 V17" stroke="#44494a" stroke-width="2.5"/><path class="mr-detail" stroke="#d1b594" d="M1 -5 H22 M1 6 H22"/></g>
    <path class="mr-detail" stroke="#456b3b" stroke-width="1.4" fill="none" d="M15 197 L12 187 M15 197 L22 190 M66 190 L63 181 M66 190 L73 179 M175 197 L170 188 M175 197 L180 185"/>
    </g>`,'translate(16 2) scale(.73)'); }
  const renderers = {puzzle, yeti, nessie, moray, park};
  let serial = 0;
  function svg(variant, labels) {
    const uid = `fossa-svg-${++serial}`;
    return `<svg class="fossa-mr__svg" viewBox="0 0 360 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <rect width="360" height="160" rx="9" fill="#232629"/>
      <rect class="mr-left" x="3" y="3" width="174" height="154" rx="7"/>
      <rect class="mr-right" x="183" y="3" width="174" height="154" rx="7"/>
      <g font-family="system-ui,sans-serif" font-size="13" text-anchor="middle" letter-spacing="1"><text class="mr-label-left" x="90" y="21">${labels[0]}</text><text class="mr-label-right" x="270" y="21">${labels[1]}</text></g>
      ${renderers[variant](uid)}
      <path d="M173 81 H187 M182 76 L187 81 L182 86 M178 76 L173 81 L178 86" fill="none" stroke="#a8abad" stroke-width="1.4"/>
    </svg>`;
  }
  function init() {
    for (const block of document.querySelectorAll('.fossa-mr[data-fossa-variant]')) {
      if (block.dataset.fossaReady) continue;
      const button = block.querySelector(':scope > .fossa-mr__button');
      const first = block.querySelector(':scope > .toggle-content.first');
      const second = block.querySelector(':scope > .toggle-content.second');
      const status = block.querySelector(':scope > .fossa-mr__status');
      if (!button || !first || !second || !status) continue;
      const variant = variants.includes(block.dataset.fossaVariant) ? block.dataset.fossaVariant : variants[Math.floor(Math.random()*variants.length)];
      const labels = words[block.dataset.fossaLang] || words.en;
      button.innerHTML = svg(variant, labels);
      block.dataset.fossaSelected = variant;
      block.dataset.fossaReady = '1';
      let real = false;
      function update() {
        block.classList.toggle('is-reality',real);
        button.setAttribute('aria-pressed',String(real));
        first.hidden = real; second.hidden = !real;
        first.style.display = real ? 'none' : '';
        second.style.display = real ? '' : 'none';
        status.textContent = labels[real ? 3 : 2];
      }
      button.addEventListener('click',()=>{ real = !real; update(); });
      update();
    }
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
