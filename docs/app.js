{
const $ = id => document.getElementById(id), fmt = n => n.toLocaleString('en-US');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const N = FOOD.n;
let F, rnd, INDIA, land, V;

/* ---------- plain page parts ---------- */
$('adv').innerHTML = [
  ['Show “New” instead of 1.0', 'A new restaurant should not look like the worst one in town. Without the empty scores, the average moves from 2.9 to 3.4.', 2.9, 5, 'Average with the 1.0s', 3.4, 'Average without them', '', 0],
  ['Ask for the first four votes', 'In Noida 36% of restaurants have no rating yet, in Gurgaon 20%. A nudge after each order is a cheap way to fill them in.', 36, 50, 'Not rated, Noida', 20, 'Not rated, Gurgaon', '%', 0],
  ['Bring cheap places online', 'Half of the restaurants in India are in the lowest price level, but few deliver. The next level up delivers almost three times as often.', 16, 60, 'Deliver online, price level 1', 45, 'Deliver online, price level 2', '%', 0],
].map(a => `<div><div class="two"><div><i style="--v:${a[2] / a[3] * 72}%"></i>${a[2]}${a[7]}<small>${a[4]}</small></div><div class="b"><i style="--v:${a[5] / a[3] * 72}%"></i>${a[5]}${a[7]}<small>${a[6]}</small></div></div><h3>${a[0]}</h3><p>${a[1]}</p></div>`).join('');

const Q = [
 ['Who shows 1.0', `SELECT
    CASE WHEN rating = 1 THEN 'Rating is 1.0' ELSE 'Rating above 1.0' END AS rating_group,
    COUNT(*) AS restaurants,
    MIN(votes) AS min_votes,
    MAX(votes) AS max_votes
FROM v_restaurants
GROUP BY rating_group;`, ["Group", "Restaurants", "Min votes", "Max votes"], [["Rating is 1.0", "2,148", "0", "3"], ["Rating above 1.0", "7,403", "4", "10,934"]]],
 ['True average', `SELECT
    ROUND(AVG(rating), 2) AS avg_all_rows,
    ROUND(AVG(real_rating), 2) AS avg_rated_only,
    SUM(real_rating IS NULL) AS not_rated,
    ROUND(AVG(real_rating IS NULL) * 100, 1) AS not_rated_pct
FROM v_restaurants;`, ["All rows", "Rated only", "Not rated", "Share"], [["2.89", "3.44", "2,148", "22.5%"]]],
 ['Bookings by price', `SELECT
    price_range,
    ROUND(AVG(CASE WHEN table_booking THEN real_rating END), 2) AS with_booking,
    ROUND(AVG(CASE WHEN NOT table_booking THEN real_rating END), 2) AS without_booking,
    SUM(table_booking) AS places_with_booking,
    SUM(NOT table_booking) AS places_without
FROM v_restaurants
WHERE country = 'India' AND real_rating IS NOT NULL AND price_range > 1
GROUP BY price_range
ORDER BY price_range;`, ["Price level", "With booking", "Without"], [["2", "3.36", "3.31"], ["3", "3.59", "3.79"], ["4", "3.62", "3.94"]]],
 ['Best and worst cuisines', `WITH c AS (
    SELECT
        cuisine,
        COUNT(real_rating) AS rated_restaurants,
        AVG(real_rating) AS avg_rating,
        ROW_NUMBER() OVER (ORDER BY AVG(real_rating) DESC) AS best,
        ROW_NUMBER() OVER (ORDER BY AVG(real_rating)) AS worst
    FROM v_cuisines
    WHERE country = 'India'
    GROUP BY cuisine
    HAVING COUNT(real_rating) >= 100
)
SELECT cuisine, rated_restaurants, ROUND(avg_rating, 2) AS avg_rating
FROM c
WHERE best <= 5 OR worst <= 5
ORDER BY avg_rating DESC;`, ["Cuisine", "Rated", "Average"], [["European", "117", "3.91"], ["Asian", "181", "3.85"], ["Mexican", "124", "3.83"], ["Italian", "644", "3.71"], ["Continental", "687", "3.70"], ["Street Food", "395", "3.27"], ["Fast Food", "1,540", "3.25"], ["Pizza", "260", "3.24"], ["South Indian", "480", "3.23"], ["Mithai", "251", "3.14"]]],
];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const paint = s => esc(s).replace(/('[^']*')|\b(SELECT|FROM|WHERE|GROUP BY|ORDER BY|OVER|WITH|AS|CASE|WHEN|THEN|ELSE|END|DESC|IN|AVG|SUM|COUNT|MAX|MIN|OR|JOIN|ON|HAVING|LIMIT|AND|IS|NOT|NULL|ROUND|LAG|ROW_NUMBER|YEAR)\b/g, (m, a) => `<span class="${a ? 'st' : 'kw'}">${m}</span>`);
let cur = 0;
const showQ = i => { cur = i; $('q').innerHTML = paint(Q[i][1]); $('copy').textContent = 'Copy query';
  $('res').innerHTML = `<thead><tr>${Q[i][2].map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${Q[i][3].map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>`;
  [...$('tabs').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); };
$('tabs').innerHTML = Q.map((q, i) => `<button type="button" data-i="${i}">${q[0]}</button>`).join('');
$('tabs').onclick = e => e.target.dataset.i && showQ(+e.target.dataset.i); showQ(0);
$('copy').onclick = () => navigator.clipboard.writeText(Q[cur][1]).then(() => $('copy').textContent = 'Copied', () => $('copy').textContent = 'Select the text to copy');

/* ---------- dinner picker ---------- */
let cset, areas;
function pick() {
  const a = $('fa').value, c = $('fc').value, b = +$('fb').value, hit = []; let n = 0;
  for (let i = 0; i < N; i++) if (F.ct[i] === INDIA && (!a || F.loc[i] === +a) && (!c || cset[F.cu[i]].includes(c)) && F.cost[i] > 0 && F.cost[i] <= b) { n++; if (F.v[i] >= 50) hit.push(i); }
  hit.sort((x, y) => F.r[y] - F.r[x] || F.v[y] - F.v[x]);
  $('say').textContent = !n ? 'No match here. Raise the budget or pick another area.' : `${fmt(n)} ${n === 1 ? 'restaurant fits' : 'restaurants fit'}. ${hit.length ? hit.length > 5 ? 'These five are rated highest.' : hit.length > 1 ? 'These have at least 50 votes.' : 'This one has at least 50 votes.' : 'None has 50 votes yet, so there is no safe pick.'}`;
  const h = hit.slice(0, 5).map(i => `<li><b></b><strong>${(F.r[i] / 10).toFixed(1)}</strong><span></span><span>${fmt(F.v[i])} votes, ₹${fmt(F.cost[i])} for two</span></li>`).join(''); $('menu').innerHTML = h;
  [...$('menu').children].forEach((e, k) => { const i = hit[k]; e.children[0].textContent = F.names[i]; e.children[2].textContent = F.locs[F.loc[i]]; });
}
function setPick() {
  cset = F.cuis.map(s => s.split(', ')); const ac = {}, cc = {}; for (let i = 0; i < N; i++) if (F.ct[i] === INDIA) { ac[F.loc[i]] = (ac[F.loc[i]] || 0) + 1; for (const c of cset[F.cu[i]]) cc[c] = (cc[c] || 0) + 1; }
  const opt = (v, t) => { const o = document.createElement('option'); o.value = v; o.textContent = t; return o; };
  $('fa').append(opt('', 'Anywhere in India'), ...Object.keys(ac).filter(k => ac[k] >= 15).map(k => [k, F.locs[k]]).sort((x, y) => x[1].localeCompare(y[1])).map(x => opt(...x)));
  $('fc').append(opt('', 'Any cuisine'), ...Object.keys(cc).filter(k => cc[k] >= 30).sort().map(k => opt(k, k)));
  for (const k of ['fa', 'fc', 'fb']) $(k).onchange = pick; pick();
}

/* ---------- layouts: each returns target positions in CSS pixels plus labels ---------- */
const stage = $('stage'), lab = $('lab'), gl = $('gl').getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
let W, H, box, big;
const size = () => { W = stage.clientWidth; H = stage.clientHeight; big = W > 820;
  box = big ? { x: W * .43, y: H * .1, w: W * .52, h: H * .78 } : { x: 18, y: 30, w: W - 36, h: H * .44 }; };
const fill = (P, ids, x, y, w, h) => { // pack points evenly into a rectangle, from the bottom up
  const n = ids.length; if (!n || w <= 0 || h <= 0) return; const cols = Math.max(1, Math.round(Math.sqrt(n * w / h))), rows = Math.ceil(n / cols), sx = w / cols, sy = h / rows;
  for (let k = 0; k < n; k++) { const i = ids[k]; P[i * 2] = x + (k % cols + .5 + (rnd[i] - .5) * .9) * sx; P[i * 2 + 1] = y + h - ((k / cols | 0) + .5 + (rnd[(i * 7) % N] - .5) * .9) * sy; } };
const groups = (n, f) => { const g = Array.from({ length: n }, () => []); for (let i = 0; i < N; i++) g[f(i)].push(i); return g; };
const L = (x, y, html, c = '', t = 'translate(-50%,0)') => `<span class="${c}" style="left:${x}px;top:${y}px;transform:${t}">${html}</span>`;
const line = (x1, y1, x2, y2) => `<i style="left:${x1}px;top:${y1}px;width:${Math.hypot(x2 - x1, y2 - y1)}px;transform:rotate(${Math.atan2(y2 - y1, x2 - x1)}rad)"></i>`;


const BX = [76.94, 77.56, 28.36, 28.75], off = (P, i) => { P[i * 2] = P[i * 2 + 1] = -99; };
const gauss = i => { const u = Math.sqrt(-2 * Math.log(rnd[(i * 3 + 1) % N] + 1e-6)), a = rnd[(i * 5 + 2) % N] * 6.2832; return [u * Math.cos(a), u * Math.sin(a)]; };
// spread points sideways so that points with equal values do not overlap
const swarm = (P, ids, y, cx, half, step) => { const rows = new Map(); for (const i of ids) { const k = Math.round(y(i) / step); (rows.get(k) || rows.set(k, []).get(k)).push(i); }
  let mx = 0; for (const a of rows.values()) mx = Math.max(mx, a.length); const w = Math.min(step, half * 2 / mx); for (const [k, a] of rows) a.forEach((i, r) => { P[i * 2] = cx + (r - (a.length - 1) / 2) * w; P[i * 2 + 1] = k * step + (rnd[i] - .5) * step * .5; }); };

const scenes = [
  P => { const s = big ? Math.min(W * .56, H * 1.06) : Math.min(W * .98, H * .5), k = Math.cos(28.6 * Math.PI / 180), lw = (BX[1] - BX[0]) * k, lh = BX[3] - BX[2], u = s / Math.max(lw, lh), x0 = big ? W * .7 - lw * u / 2 : (W - lw * u) / 2, y0 = big ? (H - lh * u) / 2 : 24;
    const at = (lo, la) => [x0 + (lo - BX[0]) * k * u, y0 + (BX[3] - la) * u]; for (let i = 0; i < N; i++) { if (!F.ncr[i]) { off(P, i); continue; } const p = at(F.lon[i], F.lat[i]), g = gauss(i); P[i * 2] = p[0] + g[0] * 1.7; P[i * 2 + 1] = p[1] + g[1] * 1.7; }
    const c = (n, lo, la, t) => L(...at(lo, la), n, 'ax', t); return { mode: 1, siz: big ? 4.4 : 2.6, html: c('<b>Delhi</b>', 77.13, 28.735, 'translate(-50%,-50%)') + c('<b>Gurgaon</b>', 76.985, 28.43, 'translate(-20%,0)') + c('<b>Noida</b>', 77.44, 28.535, 'translate(0,0)') + c('<b>Faridabad</b>', 77.345, 28.4, 'translate(0,0)') }; },
  P => { const w = big ? W * .6 : W * .98, x0 = big ? W * .385 : W * .01, u = w / 360, yc = big ? H * .56 : H * .29; const at = (lo, la) => [x0 + (lo + 180) * u, yc - la * u * 1.12];
    for (let i = 0; i < N; i++) { if (Math.abs(F.lat[i]) < 1.2 && F.ct[i] !== SG || !F.lat[i]) { off(P, i); continue; } const p = at(F.lon[i], F.lat[i]), g = gauss(i), j = F.ct[i] === INDIA ? 2.2 : 1.6; P[i * 2] = p[0] + g[0] * j * (big ? 1 : .5); P[i * 2 + 1] = p[1] + g[1] * j * (big ? 1 : .5); }
    for (let i = 0; i < land.length / 2; i++) { const p = at(land[i * 2 + 1] / 180, land[i * 2] / 180); P[(N + i) * 2] = p[0]; P[(N + i) * 2 + 1] = p[1]; }
    const c = (n, t, lo, la, tr) => L(...at(lo, la), `<b>${n}</b>${t}`, '', tr); return { mode: 2, siz: big ? 3 : 2, html: c('8,652', 'India', 78, 4, 'translate(-50%,0)') + c('434', 'United States', -97, 29, 'translate(-50%,0)') + (big ? c('80', 'United Kingdom', -6, 57, 'translate(-100%,-60%)') + c('60', 'South Africa', 25, -37, 'translate(-50%,0)') + c('60', 'Brazil', -40, -26, 'translate(0,0)') + c('60', 'UAE', 52, 23, 'translate(-100%,-20%)') : '') }; },
  P => { const g = Array.from({ length: 41 }, () => []); for (let i = 0; i < N; i++) g[Math.min(40, F.r[i] - 10)].push(i); const w = box.w / 40, b = box.y + box.h - 36, u = (box.h - 90) / 2148; let html = '';
    g.forEach((a, k) => fill(P, a, box.x + w * k, b - a.length * u, w * .82, a.length * u)); for (let k = 0; k <= 40; k += 5) html += L(box.x + w * (k + .4), b + 8, k === 40 ? '5.0' : ((k + 10) / 10).toFixed(1), 'ax');
    const xa = v => box.x + w * ((v - 1) * 10 + .4), ty = b - 520 * u; html += L(box.x + w * 1.4, b - 2148 * u, '<b>2,148</b>show exactly 1.0', '', 'none');
    for (const [v, t, y, tr] of [[2.89, 'average with the 1.0s', ty - 62, 'translate(-50%,0)'], [3.44, 'average without', ty - (big ? 4 : 0) - 130, 'translate(-50%,0)']]) html += line(xa(v), y + 48, xa(v), b) + L(xa(v), y, `<b>${v}</b>${t}`, '', tr);
    return { mode: 1, siz: big ? 3 : 2, html }; },
  P => { const x = v => box.x + 26 + (v < 4 ? v / 3 * box.w * .1 : box.w * .16 + Math.log(v / 4) / Math.log(11000 / 4) * (box.w * .84 - 40)), y = r => box.y + 20 + (49 - r) / 39 * (box.h - 76), bot = box.y + box.h - 34;
    for (let i = 0; i < N; i++) { const g = gauss(i); P[i * 2] = x(F.v[i]) + (F.v[i] < 4 ? (rnd[i] - .5) * box.w * .034 : g[0] * (F.v[i] < 12 ? 5 : 1.5)); P[i * 2 + 1] = y(F.r[i]) + (F.r[i] === 10 ? -rnd[(i * 7) % N] * box.h * .2 : (rnd[(i * 7) % N] - .5) * box.h * .022); }
    let html = L(box.x + 26 + box.w * .05, bot, '0 to 3', '', 'translate(-50%,4px)'); for (const v of [4, 10, 100, 1000, 10000]) html += L(x(v), bot, fmt(v), 'ax', 'translate(-50%,4px)'); for (const r of [20, 30, 40]) html += L(box.x - 4, y(r), (r / 10).toFixed(1), 'ax', 'translate(-60%,-50%)');
    return { mode: 5, siz: big ? 3 : 2, html: html + L(box.x + box.w * .55, bot + 20, 'Number of votes', 'ax') + L(box.x + box.w * .16, y(13), '<b>2,148 not rated</b>', '', big ? 'translate(0,-50%)' : 'translate(16px,-50%)') }; },
  P => { const g = [[], [], [], []]; for (let i = 0; i < N; i++) F.ct[i] === INDIA && F.r[i] > 10 ? g[F.p[i] - 1].push(i) : off(P, i); const gap = 14, w = (box.w - gap * 3) / 4, top = box.y + 40, h = box.h - 100; let html = '';
    g.forEach((a, k) => { const x0 = box.x + (w + gap) * k; a.sort((p, q) => F.r[p] - F.r[q]); fill(P, a, x0, top, w, h); const s = a.filter(i => F.r[i] >= 40).length / a.length;
      const cost = ['about ₹280', 'about ₹620', 'about ₹1,260', 'about ₹2,580'][k]; html += L(x0 + w / 2, top - 32, `<b>${Math.round(s * 100)}%</b>`, 'c') + L(x0 + w / 2, top + h + 10, `<b>${'₹'.repeat(k + 1)}</b>${big ? cost : ''}`, 'c'); });
    return { mode: 6, siz: big ? 4 : 2.4, html: html + L(box.x, top - 56, 'Share of rated restaurants with 4.0 or more', 'ax', 'none') }; },
  P => { const y = r => box.y + 34 + (49 - r) / 31 * (box.h - 100), g = [[], [], [], [], [], []]; for (let i = 0; i < N; i++) F.ct[i] === INDIA && F.r[i] > 10 && F.p[i] > 1 ? g[(F.p[i] - 2) * 2 + F.b[i]].push(i) : off(P, i);
    const cw = box.w / 6; let html = ''; g.forEach((a, k) => { const cx = box.x + cw * (k + .5) + (k % 2 ? -cw * .04 : cw * .04), m = a.reduce((s, i) => s + F.r[i], 0) / a.length; swarm(P, a, i => y(F.r[i]), cx, cw * .42, Math.max(3, (box.h - 100) / 31));
      html += line(cx - cw * .4, y(m), cx + cw * .4, y(m)) + L(cx, box.y + 2, `<b>${(m / 10).toFixed(2)}</b>`); });
    ['₹₹', '₹₹₹', '₹₹₹₹'].forEach((t, k) => html += L(box.x + cw * (k * 2 + 1), box.y + box.h - 44, `<b>${t}</b>`)); for (const r of [20, 30, 40]) html += L(box.x - 6, y(r), (r / 10).toFixed(1), 'ax', 'translate(-60%,-50%)');
    return { mode: 3, siz: big ? 3.6 : 2.2, html: html + L(box.x, box.y - 20, 'Average rating at each price level', 'ax', 'none') }; },
  P => { const m = {}; for (let i = 0; i < N; i++) { const c = F.cuis[F.cu[i]].split(', ')[0]; (m[c] = m[c] || []).push(i); } const a = Object.entries(m).sort((p, q) => q[1].length - p[1].length), top = a.slice(0, big ? 14 : 9); a.slice(top.length).forEach(e => e[1].forEach(i => off(P, i)));
    const cx = box.x + box.w / 2, cy = box.y + box.h / 2, k = Math.sqrt(box.w * box.h * .56 / Math.PI / top.reduce((s, e) => s + e[1].length, 0)), pos = [], asp = box.w / box.h; let html = '';
    top.forEach(([n, ids]) => { const r = k * Math.sqrt(ids.length) + 4; let best = null; for (let q = 0; q < 2600; q++) { const t = q * .5, d = .42 * t, x = cx + Math.cos(t) * d * Math.sqrt(asp), y = cy + Math.sin(t) * d / Math.sqrt(asp); if (pos.every(o => Math.hypot(o.x - x, o.y - y) > o.r + r)) { best = { x, y, r }; break; } } best = best || { x: cx, y: cy, r }; pos.push(best);
      ids.forEach((i, j) => { const q = Math.sqrt((j + .5) / ids.length) * (r - 5), t = j * 2.39996; P[i * 2] = best.x + Math.cos(t) * q; P[i * 2 + 1] = best.y + Math.sin(t) * q; }); html += L(best.x, best.y, ids.length > (big ? 400 : 800) ? `<b>${n}</b>${fmt(ids.length)}` : n, 'c', 'translate(-50%,-50%)'); });
    return { mode: 0, siz: big ? 4 : 2.4, html }; },
];

/* ---------- WebGL: move and recolour every point between two layouts on the GPU ---------- */
let prog, U = {}, bufA, bufB, A, B, t = 1, t0 = 0, now = -1, meta = {}, prev = {}, live = true, SG;
function start() {
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, `attribute vec2 a,b;attribute vec4 m;uniform vec2 res;uniform float t,dpr,ma,mb,time,sa,sb;varying vec4 c;
    const vec3 R=vec3(1.,.353,.235),G=vec3(.647,.81,.31),Y=vec3(.95,.70,.24),D=vec3(.54,.45,.39);
    vec4 col(float k){float r=m.x;bool un=r<1.05;
      if(m.w>.5)return vec4(.50,.38,.30,k>1.5&&k<2.5?.85:0.);
      if(k<.5)return un?vec4(R,.55):r<3.95?vec4(mix(D,Y,clamp((r-2.6)/1.2,0.,1.)),.7):vec4(G,.98);
      if(k<1.5)return un?vec4(R,.98):vec4(G,.66);
      if(k<2.5)return m.z<.5?vec4(G,.75):vec4(Y,.95);
      if(k<3.5)return m.y<0.?vec4(Y,.9):vec4(G,.75);
      if(k<5.5)return un?vec4(R,.85):vec4(mix(Y,G,clamp((r-2.8)/1.4,0.,1.)),.62);
      return r<2.95?vec4(D,.85):r<3.95?vec4(Y,.8):vec4(G,1.);}
    void main(){float q=abs(m.y);float k=clamp(t*1.7-q*.7,0.,1.);k=k*k*(3.-2.*k);
      vec2 d=b-a;vec2 v=mix(a,b,k)+vec2(-d.y,d.x)*sin(k*3.14159)*(q-.5)*.4;if(a.x<-50.||b.x<-50.)v=b;
      gl_Position=vec4(v/res*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);c=mix(col(ma),col(mb),smoothstep(.2,.9,k));if(a.x<-50.)c.a*=smoothstep(.55,1.,t);
      c.a*=.8+.2*sin(time*1.6+q*900.);gl_PointSize=dpr*(m.w>.5?1.6:mix(sa,sb,k));}`));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `precision mediump float;varying vec4 c;void main(){float d=length(gl_PointCoord-.5);float s=smoothstep(.5,.34,d);gl_FragColor=vec4(c.rgb*c.a*s,c.a*s);}`));
  gl.linkProgram(prog); gl.useProgram(prog);
  for (const u of ['res','t','dpr','ma','mb','time','sa','sb']) U[u] = gl.getUniformLocation(prog, u);
  V = N + land.length / 2; const D = new Float32Array(V * 4); for (let i = 0; i < V; i++) i < N ? D.set([F.r[i] / 10, (rnd[i] + .001) * (F.b[i] ? -1 : 1), F.ct[i] === INDIA ? 0 : 1, 0], i * 4) : D.set([0, rnd[i % N], 0, 1], i * 4);
  const buf = (name, n, data) => { const b = gl.createBuffer(), l = gl.getAttribLocation(prog, name); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0); return b; };
  A = new Float32Array(V * 2).fill(-99); B = new Float32Array(V * 2).fill(-99); bufA = buf('a', 2, A); bufB = buf('b', 2, B); buf('m', 4, D);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(20 / 255, 13 / 255, 10 / 255, 1);
}
const up = () => { gl.bindBuffer(gl.ARRAY_BUFFER, bufA); gl.bufferSubData(gl.ARRAY_BUFFER, 0, A); gl.bindBuffer(gl.ARRAY_BUFFER, bufB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, B); };
function go(s, jump) {
  if (s === now && !jump) return; const T = A; A = B; B = T; prev = meta; B.fill(-99, N * 2); meta = scenes[s](B); now = s; if (jump || calm) A.set(B), prev = meta; up();
  t = jump || calm ? 1 : 0; t0 = performance.now() - (jump ? 1900 : 0); lab.style.opacity = 0; clearTimeout(go.k); go.k = setTimeout(() => { lab.innerHTML = meta.html; lab.style.opacity = 1; }, jump || calm ? 0 : 1100);
}
function resize() { size(); const d = Math.min(devicePixelRatio || 1, 2), c = $('gl'); c.width = W * d; c.height = H * d; gl.viewport(0, 0, c.width, c.height); gl.uniform2f(U.res, W, H); gl.uniform1f(U.dpr, d); if (now >= 0) go(now, true); }
function frame(ms) {
  requestAnimationFrame(frame); if (!live) return;
  const steps = $('steps').children, mid = innerHeight * (W > 820 ? .62 : .8); let s = 0; for (let i = 0; i < steps.length; i++) if (steps[i].getBoundingClientRect().top < mid) s = i; go(s, now < 0);
  t = calm ? 1 : Math.min(1, (ms - t0) / 1900);
  gl.uniform1f(U.t, t); gl.uniform1f(U.ma, prev.mode ?? meta.mode); gl.uniform1f(U.mb, meta.mode); gl.uniform1f(U.sa, prev.siz ?? meta.siz); gl.uniform1f(U.sb, meta.siz); gl.uniform1f(U.time, calm ? 0 : ms / 1000);
  gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, V);
}

const unzip = async (s, how) => new Response(new Blob([Uint8Array.from(atob(s), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip')))[how]();
(async () => {
  F = await unzip(FOOD.data, 'json'); land = new Int16Array(await unzip(FOOD.land, 'arrayBuffer')); INDIA = F.countries.indexOf('India'); SG = F.countries.indexOf('Singapore');
  let r = 7; rnd = new Float32Array(N).map(() => (r = (r * 16807) % 2147483647) / 2147483647); setPick();
  if (!gl) { $('load').textContent = 'The moving restaurants need WebGL, which this browser has turned off. The findings are all in the text.'; return; }
  start(); resize(); new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(e => live = e[0].isIntersecting).observe($('story')); $('load').remove(); requestAnimationFrame(frame);
})().catch(e => { $('load').textContent = 'The moving restaurants could not start here. The findings are all in the text.'; console.error(e); });
}
