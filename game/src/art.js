// art.js — all artwork is drawn here as inline SVG: the flooded archive
// backdrop, the two heroes and every creature. No external assets.
export function backdrop() {
  let shelves = '';
  for (let side = 0; side < 2; side++) {
    for (let r = 0; r < 4; r++) {
      const x = side ? 1035 : 18, y = 86 + r * 118;
      shelves += `<rect x="${x}" y="${y}" width="228" height="104" rx="6" fill="rgba(4,26,36,.55)" stroke="rgba(255,205,120,.14)"/>`;
      for (let b = 0; b < 9; b++) {
        const bx = x + 12 + b * 24, bh = 52 + ((b * 37 + r * 19) % 30);
        const hues = ['#7a3b2e','#2e5a6b','#6b5320','#3d4a7a','#5e2e4a','#2e6b4f'];
        shelves += `<rect x="${bx}" y="${y + 96 - bh}" width="17" height="${bh}" rx="2" fill="${hues[(b + r) % 6]}" opacity=".72"/>`;
      }
    }
  }
  let arches = '';
  for (let i = 0; i < 5; i++) {
    const x = 300 + i * 170;
    arches += `<path d="M${x} 620 L${x} 250 Q${x + 65} 130 ${x + 130} 250 L${x + 130} 620" fill="none" stroke="rgba(150,220,228,.13)" stroke-width="16"/>`;
  }
  let motes = '';
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % 1280, y = 70 + ((i * 97) % 470), r = 1.6 + (i % 3);
    motes += `<circle cx="${x}" cy="${y}" r="${r}" fill="rgba(255,220,150,${.25 + (i % 4) * .13})"/>`;
  }
  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="none">
    <defs><radialGradient id="moon" cx="50%" cy="50%"><stop offset="0%" stop-color="#dff6f8"/><stop offset="70%" stop-color="#8fc9d4"/><stop offset="100%" stop-color="#8fc9d4" stop-opacity="0"/></radialGradient></defs>
    <circle cx="640" cy="128" r="118" fill="url(#moon)" opacity=".8"/>
    <circle cx="640" cy="128" r="52" fill="#eafafc" opacity=".9"/>
    ${arches}${shelves}${motes}
    <ellipse cx="640" cy="640" rx="560" ry="46" fill="rgba(120,220,230,.10)"/>
  </svg>`;
}
const eyes = (x1, y, x2, c = '#ffd24d') =>
  `<circle cx="${x1}" cy="${y}" r="7" fill="${c}"/><circle cx="${x2}" cy="${y}" r="7" fill="${c}"/><circle cx="${x1}" cy="${y}" r="3" fill="#14080a"/><circle cx="${x2}" cy="${y}" r="3" fill="#14080a"/>`;
export function creature(kind, size = 190) {
  const g = {
    squid: `<path d="M100 18 Q160 40 156 108 Q152 150 128 142 L118 178 Q112 196 100 178 L88 196 Q76 178 70 142 Q44 150 44 104 Q42 40 100 18Z" fill="#4a2a7a"/><path d="M100 18 Q160 40 156 108 Q120 84 100 84 Q76 84 44 104 Q42 40 100 18Z" fill="#6a44a8"/>${eyes(76, 92, 124, '#7df2e8')}<path d="M84 122 Q100 134 116 122" stroke="#d8b8ff" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="62" cy="66" r="8" fill="#9a6ad8"/><circle cx="140" cy="60" r="6" fill="#9a6ad8"/>`,
    golem: `<rect x="48" y="52" width="104" height="118" rx="10" fill="#e8dcc0"/><rect x="48" y="52" width="104" height="26" rx="10" fill="#a8324a"/><rect x="60" y="92" width="80" height="8" fill="#b8a888"/><rect x="60" y="112" width="66" height="8" fill="#b8a888"/><rect x="60" y="132" width="74" height="8" fill="#b8a888"/>${eyes(80, 66, 120, '#ff5c3a')}<rect x="14" y="78" width="34" height="86" rx="14" fill="#d8c8a4"/><rect x="152" y="78" width="34" height="86" rx="14" fill="#d8c8a4"/><rect x="62" y="168" width="28" height="30" fill="#c9b68e"/><rect x="110" y="168" width="28" height="30" fill="#c9b68e"/>`,
    eel: `<path d="M16 150 Q60 60 118 84 Q172 106 158 52 Q190 92 168 140 Q140 196 70 186 Q20 178 16 150Z" fill="#12886b"/><path d="M16 150 Q60 60 118 84 Q90 110 60 158 Q34 176 16 150Z" fill="#1eb894"/>${eyes(132, 96, 158, '#ffe97a')}<path d="M140 128 L152 140 L164 126" stroke="#eafaf0" stroke-width="5" fill="none"/><path d="M40 120 Q70 96 104 108" stroke="#7df2c8" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    moth: `<ellipse cx="48" cy="92" rx="48" ry="66" fill="#8a7ab8" transform="rotate(-24 48 92)"/><ellipse cx="152" cy="92" rx="48" ry="66" fill="#8a7ab8" transform="rotate(24 152 92)"/><ellipse cx="58" cy="104" rx="30" ry="44" fill="#b8a8e0" transform="rotate(-24 58 104)"/><ellipse cx="142" cy="104" rx="30" ry="44" fill="#b8a8e0" transform="rotate(24 142 104)"/><ellipse cx="100" cy="116" rx="27" ry="62" fill="#4a3a6b"/>${eyes(88, 78, 112, '#ffd24d')}<path d="M88 52 Q70 22 48 18M112 52 Q130 22 152 18" stroke="#d8ccff" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="48" cy="86" r="10" fill="#ffd24d" opacity=".8"/><circle cx="152" cy="86" r="10" fill="#ffd24d" opacity=".8"/>`,
    crab: `<ellipse cx="100" cy="126" rx="66" ry="48" fill="#c24a2e"/><ellipse cx="100" cy="112" rx="52" ry="36" fill="#e0683f"/><circle cx="26" cy="76" r="30" fill="#c24a2e"/><circle cx="174" cy="76" r="30" fill="#c24a2e"/><path d="M26 52 L44 76 L20 84Z" fill="#8a2c16"/><path d="M174 52 L156 76 L180 84Z" fill="#8a2c16"/><path d="M82 84 L76 54M118 84 L124 54" stroke="#8a2c16" stroke-width="7" stroke-linecap="round"/>${eyes(76, 48, 124, '#fff2c8')}<path d="M44 158 L14 186M62 170 L40 198M156 158 L186 186M138 170 L160 198" stroke="#a83a20" stroke-width="9" stroke-linecap="round"/>`,
    ghost: `<path d="M100 20 Q156 30 152 104 L148 186 L126 160 L104 188 L82 160 L58 186 L50 104 Q46 30 100 20Z" fill="rgba(190,235,240,.88)"/><path d="M100 20 Q156 30 152 104 Q118 76 100 76 Q76 76 50 104 Q46 30 100 20Z" fill="rgba(230,250,252,.95)"/>${eyes(78, 96, 122, '#123a4a')}<ellipse cx="100" cy="128" rx="11" ry="16" fill="#123a4a"/><path d="M52 128 Q24 138 18 112M148 128 Q176 138 182 112" stroke="rgba(190,235,240,.9)" stroke-width="15" fill="none" stroke-linecap="round"/>`,
    hydra: `<path d="M40 200 Q34 110 62 66M100 200 Q100 96 100 44M160 200 Q166 110 138 66" stroke="#12886b" stroke-width="34" fill="none" stroke-linecap="round"/><ellipse cx="62" cy="56" rx="30" ry="24" fill="#1eb894"/><ellipse cx="100" cy="36" rx="34" ry="27" fill="#25c8a0"/><ellipse cx="138" cy="56" rx="30" ry="24" fill="#1eb894"/>${eyes(52, 52, 72, '#ffe97a')}${eyes(88, 32, 112, '#ffe97a')}${eyes(128, 52, 148, '#ffe97a')}<ellipse cx="100" cy="196" rx="76" ry="22" fill="#0d6b52"/>`,
    leviathan: `<path d="M8 168 Q40 66 118 58 Q186 52 196 118 Q200 168 150 182 L44 190 Q10 188 8 168Z" fill="#1d5a7a"/><path d="M8 168 Q40 66 118 58 Q84 104 60 168Z" fill="#2e86ad"/><path d="M60 66 L84 22 L104 60 L130 16 L146 58" fill="#ffd24d"/>${eyes(140, 108, 172, '#ff5c3a')}<path d="M118 148 Q154 166 190 142 L182 164 Q148 182 122 166Z" fill="#eafafc"/><path d="M30 120 Q8 96 22 66 Q48 92 46 126Z" fill="#2e86ad"/>`,
    archivist: `<path d="M100 14 Q158 26 154 110 L158 198 L42 198 L46 110 Q42 26 100 14Z" fill="#2a1a3e"/><path d="M100 14 Q158 26 154 110 Q122 82 100 82 Q74 82 46 110 Q42 26 100 14Z" fill="#4a2a6b"/>${eyes(78, 104, 122, '#ffd24d')}<rect x="62" y="138" width="76" height="52" rx="5" fill="#e8dcc0"/><rect x="62" y="138" width="76" height="14" fill="#a8324a"/><path d="M100 152 L100 190" stroke="#b8a888" stroke-width="4"/><circle cx="100" cy="40" r="13" fill="#ffd24d"/><path d="M46 130 Q16 150 24 182M154 130 Q184 150 176 182" stroke="#2a1a3e" stroke-width="20" fill="none" stroke-linecap="round"/>`,
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 200 210">${g[kind] || g.squid}</svg>`;
}
export function hero(cls, size = 210) {
  const robe = cls === 'tidewitch' ? '#0d5a7a' : '#7a2c16';
  const trim = cls === 'tidewitch' ? '#7adcf2' : '#ffb02e';
  return `<svg width="${size}" height="${size * 1.12}" viewBox="0 0 200 224">
    <path d="M100 30 Q146 44 142 116 L152 210 L48 210 L58 116 Q54 44 100 30Z" fill="${robe}"/>
    <path d="M100 30 Q146 44 142 116 Q118 92 100 92 Q78 92 58 116 Q54 44 100 30Z" fill="rgba(0,0,0,.28)"/>
    <circle cx="100" cy="76" r="27" fill="#f2c89b"/>
    <path d="M70 72 Q74 38 100 36 Q128 38 132 74 Q116 56 100 56 Q82 56 70 72Z" fill="#2c1a10"/>
    ${eyes(90, 78, 110, '#2c1a10')}
    <path d="M90 94 Q100 100 110 94" stroke="#8a4a2a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M58 128 Q100 146 142 128 L146 152 Q100 170 54 152Z" fill="${trim}"/>
    <path d="M142 118 Q172 128 170 158" stroke="${robe}" stroke-width="20" fill="none" stroke-linecap="round"/>
    <circle cx="170" cy="176" r="30" fill="rgba(255,190,80,.35)"/>
    <rect x="156" y="156" width="28" height="38" rx="7" fill="#3a2c10" stroke="#ffd27a" stroke-width="3"/>
    <circle cx="170" cy="175" r="10" fill="#ffd24d"/>
    <path d="M58 122 Q34 140 40 168" stroke="${robe}" stroke-width="19" fill="none" stroke-linecap="round"/>
    <rect x="24" y="160" width="34" height="44" rx="4" fill="#e8dcc0" transform="rotate(-12 41 182)"/>
    <rect x="24" y="160" width="34" height="11" fill="#a8324a" transform="rotate(-12 41 182)"/>
  </svg>`;
}
