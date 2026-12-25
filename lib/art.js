// Dawn over the Haram: drawn in code so it stays sharp and needs no licensed photo.
function minaret(x, h, w = 26) {
  const y = 600 - h;
  const tier = (yy, ww, hh) =>
    `<rect x="${x - ww / 2}" y="${yy}" width="${ww}" height="${hh}" fill="#fff4ec"/><rect x="${x + ww * 0.08}" y="${yy}" width="${ww * 0.42}" height="${hh}" fill="#dfb9b4"/>`;
  const balcony = (yy, ww) =>
    `<path d="M${x - ww / 2} ${yy}h${ww}l-6 13h${12 - ww}z" fill="#f0cfc2"/><rect x="${x - ww / 2}" y="${yy - 7}" width="${ww}" height="7" fill="#fffaf5"/>`;
  return `<g>${tier(y + h * 0.42, w, h * 0.58)}${tier(y + h * 0.2, w * 0.76, h * 0.22)}${tier(y + h * 0.08, w * 0.5, h * 0.12)}
    ${balcony(y + h * 0.42, w * 1.7)}${balcony(y + h * 0.2, w * 1.35)}
    <path d="M${x - w * 0.3} ${y + h * 0.08}q0-${h * 0.05} ${w * 0.3}-${h * 0.08}q${w * 0.3} ${h * 0.03} ${w * 0.3} ${h * 0.08}z" fill="#d9a02b"/>
    <path d="M${x} ${y}v-20" stroke="#d9a02b" stroke-width="3"/><path d="M${x - 6} ${y - 30}a7 7 0 1 0 12 0a8 8 0 0 1-12 0z" fill="#d9a02b"/></g>`;
}

function arcade(y, h, step, fill, hole) {
  let d = '';
  for (let x = -10; x < 1450; x += step) {
    const w = step * 0.62, a = x + step * 0.19, top = y + h * 0.52;
    d += `M${a} ${y + h}V${top}Q${a} ${y + h * 0.25} ${a + w / 2} ${y + h * 0.18}Q${a + w} ${y + h * 0.25} ${a + w} ${top}V${y + h}z`;
  }
  return `<rect x="0" y="${y}" width="1440" height="${h}" fill="${fill}"/><path d="${d}" fill="${hole}"/><rect x="0" y="${y - 6}" width="1440" height="8" fill="#fffaf5"/>`;
}

function pilgrims() {
  const cx = 420, cy = 668;
  const dots = [];
  for (let ring = 0; ring < 7; ring++) {
    const rx = 235 + ring * 62, ry = 42 + ring * 17, n = 30 + ring * 9;
    for (let i = 0; i < n; i++) {
      const jitter = Math.sin(i * 12.9 + ring * 78.2);
      const a = (i / n) * Math.PI * 2 + jitter * 0.07;
      const x = cx + Math.cos(a) * (rx + jitter * 16), y = cy + Math.sin(a) * (ry + jitter * 5);
      if (y < 640 && Math.abs(x - cx) < 185) continue; // hidden behind the Kaaba
      if (x < -10 || x > 1450 || y > 800 || y < 618) continue;
      dots.push({ x, y, s: 0.55 + (y - 600) / 190, dark: (i * 7 + ring) % 4 === 0 });
    }
  }
  return dots.sort((a, b) => a.y - b.y).map(({ x, y, s, dark }) =>
    `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})"><ellipse cx="7" cy="1" rx="11" ry="3" fill="#c99a97"/><path d="M-6 0Q-7-17 0-19Q7-17 6 0z" fill="${dark ? '#3a1a2a' : '#fff'}"/><circle cy="-22" r="4" fill="${dark ? '#3a1a2a' : '#8a5a48'}"/></g>`).join('');
}

export const heroArt = `<svg class="art" viewBox="0 0 1440 800" preserveAspectRatio="xMinYMax slice" role="img" aria-label="رسم للكعبة المشرفة والمعتمرين يطوفون حولها عند الفجر">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5c1730"/><stop offset=".45" stop-color="#a63f48"/><stop offset=".78" stop-color="#f0a878"/></linearGradient>
<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3cfc0"/><stop offset="1" stop-color="#fff6f0"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f3c65a"/><stop offset="1" stop-color="#c98a1c"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#ffe2b0" stop-opacity=".9"/><stop offset="1" stop-color="#ffbe84" stop-opacity="0"/></radialGradient>
<clipPath id="ground"><rect y="622" width="1440" height="178"/></clipPath>
</defs>
<rect width="1440" height="800" fill="url(#sky)"/>
<ellipse cx="420" cy="520" rx="620" ry="330" fill="url(#glow)"/>
<path d="M0 500Q120 400 250 450T520 420T800 480Q1000 520 1440 490V620H0z" fill="#c96a5e"/>
<path d="M0 540Q180 470 340 510T700 490T1000 525T1440 515V620H0z" fill="#b2545a"/>
${minaret(70, 440)}${minaret(150, 400, 23)}${minaret(735, 400, 23)}${minaret(815, 440)}
${arcade(500, 62, 48, '#f6d9cb', '#a9595c')}${arcade(558, 66, 66, '#fdeadf', '#8c3f4d')}
<rect y="622" width="1440" height="178" fill="url(#floor)"/>
<g clip-path="url(#ground)" fill="none" stroke="#e2b3a6" stroke-width="2"><ellipse cx="420" cy="668" rx="300" ry="58"/><ellipse cx="420" cy="668" rx="460" ry="98"/><ellipse cx="420" cy="668" rx="640" ry="142"/></g>
<path d="M300 700L540 700L760 672L600 640z" fill="#d9a59c"/>
<path d="M258 402L470 384L470 700L258 682z" fill="#1c1216"/><path d="M470 384L590 404L590 678L470 700z" fill="#0d070a"/>
<path d="M258 402L380 390L590 404L470 384z" fill="#3b2a2f"/>
<path d="M258 474L470 462V492L258 501z" fill="url(#gold)"/><path d="M470 462L590 476V502L470 492z" fill="#a8741a"/>
<path d="M262 484L466 473M262 492L466 482" stroke="#1c1216" stroke-width="2.5" stroke-dasharray="9 5 3 6 14 4"/>
<path d="M392 548L440 546V662L392 658z" fill="url(#gold)"/><path d="M399 556L433 554V654L399 651zM416 555V652" fill="none" stroke="#8a5a10" stroke-width="2"/>
<path d="M254 682L470 700L594 678V688L470 712L254 693z" fill="#fffaf5"/>
${pilgrims()}
</svg>`;
