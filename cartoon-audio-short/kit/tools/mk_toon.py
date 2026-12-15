# Patch mromidev toon.ts (MIT) with beard, boyar/tricorn hats, hold props; then strip types.
import re,subprocess,sys
src=open(sys.argv[1]).read()
def rep(a,b):
    global src
    assert src.count(a)==1, a[:60]
    src=src.replace(a,b)
# hold props on right hand
rep("""    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);""","""    } else if (opts.hold) {
      const S = sh(1), k = clamp(opts.hold.k ?? 0, 0, 1);
      const E = lerp2([tcx + 1.05 * T.a + 2 * u, S[1] + 0.42 * HH], [tcx + 1.2 * T.a + 12 * u, S[1] - 0.2 * HH], k);
      const Hd = lerp2([tcx + 0.45 * T.a, S[1] + 0.3 * HH], [tcx + 1.3 * T.a + 16 * u, S[1] - 0.72 * HH], k);
      arms.push({ pts: [S, E, Hd], front: true });
    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);""")
rep("""    const [hx, hy] = a.pts[2];
    if (prop === "icecream") {""","""    const [hx, hy] = a.pts[2];
    if (opts.hold && opts.hold.draw) { opts.hold.draw(p, hx, hy, u); if (!opts.hold.noHand) p.dot(hx, hy, 5.5 * u); }
    if (prop === "icecream") {""")
# left hand prop (drawn in front, at hanging left hand)
rep("""  if (prop === "shako") { // carried by the left hand""","""  if (opts.lhold) { const [hx, hy] = arms[0].pts[2]; opts.lhold(p, hx, hy, u); p.dot(hx, hy, 5.5 * u); }
  if (prop === "shako") { // carried by the left hand""")
# beard after head ring
rep("""  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);""","""  p.inkRing(hp, ow, thick);
  if (opts.stubble) { p.clip(hp, () => p.ell(300 + 2 * u * facing, hc + 0.62 * H.b, 0.62 * H.a, 0.42 * H.b, "rgba(90,110,150,0.28)", 0)); }
  if (o.beard && (opts.beardLen ?? 1) > 0.02) beardFront(p, 300 + 2 * u * facing, hc, H, u, o.beard, opts.beardLen ?? 1, light, thick, seed);
  hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);""")
# beard + hats
rep("""// ---------------- bodies ----------------""","""// ---------------- beards (barba) ----------------
export const beardPts = (cx: number, hc: number, H: Blob, u: number, len: number, seed: number): P2[] => {
  const pts: P2[] = [], a = H.a, b = H.b, n = 40, L = b * (0.35 + 1.25 * len);
  // top edge: cheek to cheek just under the eyes, dipping around the mouth
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = cx - a * 0.86 + 2 * a * 0.86 * t;
    const c = 2 * t - 1;
    const y = hc + b * (0.12 + 0.18 * c * c) + (Math.abs(c) < 0.38 ? b * 0.16 * (1 - (c / 0.38) ** 2) : 0);
    pts.push([x, y]);
  }
  // bottom: wavy scallops from right cheek down to a rounded point and back
  for (let i = 0; i <= 48; i++) {
    const t = i / 48, ang = Math.PI * t; // 0 = right, PI = left
    const rx = a * (0.88 + 0.06 * len), ry = L;
    const w = 1 + 0.06 * Math.sin(t * Math.PI * 9 + seed) * Math.sin(Math.PI * t);
    pts.push([cx + rx * Math.cos(ang) * w * (1 - 0.18 * Math.sin(ang) * len), hc + b * 0.2 + ry * Math.sin(ang) * w * (0.75 + 0.25 * Math.sin(ang))]);
  }
  return pts;
};
const beardFront = (p: Pen, cx: number, hc: number, H: Blob, u: number, col: string, len: number, light: number, thick: number, seed: number) => {
  const pts = beardPts(cx, hc, H, u, len, seed);
  p.shadedFill(pts, col, mul(col, [0.68, 0.66, 0.74]), light, H.a);
  p.clip(pts, () => {
    for (let i = 0; i < 9; i++) { // hair strands
      const x = cx + (i - 4) * H.a * 0.17, y0 = hc + H.b * (0.55 + 0.1 * Math.abs(i - 4) / 4);
      p.stroke([[x, y0], [x + (i - 4) * 1.5 * u, y0 + H.b * (0.4 + 0.9 * len)]], 1.6 * u, mul(col, [0.55, 0.52, 0.6]));
    }
  });
  p.inkRing(pts, 4 * u, thick, 0.45);
  // mouth gap in the beard
  p.ell(cx, hc + H.b * 0.36, 9 * u, 4.5 * u, mul(col, [0.45, 0.42, 0.5]), 1.6 * u);
};

// ---------------- bodies ----------------""")
rep("""  } else if (o.hat === "tophat") {""","""  } else if (o.hat === "boyar") {
    const yb = crown + 0.24 * HH, ht = 0.95 * HH, wb = 0.36 * W, wt = 0.42 * W, col = o.cap ?? "#b8323a";
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.poly(body, null, ow);
    const fur = R([...sag(yb + 2 * u, wb + 6 * u).reverse(), [cx - wb - 8 * u, yb - 0.3 * HH], [cx + wb + 8 * u, yb - 0.3 * HH]]);
    p.shadedFill(fur, "#6b4a30", "#4a3020", light, wb, 0.4);
    p.clip(fur, () => { for (let i = 0; i < 14; i++) p.dot(cx - wb + (i / 13) * 2 * wb, yb - 0.15 * HH + 6 * u * Math.sin(i * 2.1), 5 * u, "#7d5a3c"); });
    p.poly(fur, null, ow);
  } else if (o.hat === "tricorn") {
    const yb = crown + 0.26 * HH, col = "#24212b";
    const tri = R([[cx - 0.62 * W, yb + 2 * u], [cx - 0.3 * W, yb - 0.32 * HH], [cx, yb - 0.4 * HH], [cx + 0.3 * W, yb - 0.32 * HH], [cx + 0.62 * W, yb + 2 * u], [cx, yb + 0.06 * HH]]);
    p.shadedFill(tri, col, mul(col, SH_FELT), light, 0.6 * W, 0.4);
    p.poly(tri, null, ow);
    p.stroke(R([[cx - 0.58 * W, yb], [cx, yb + 0.05 * HH], [cx + 0.58 * W, yb]]), 3 * u, "#d8b14a");
  } else if (o.hat === "ushanka") {
    const col = o.cap ?? "#5b4636", yb = crown + 0.3 * HH;
    const top = R(blobPts(cx, crown + 0.06 * HH, { ...H, a: H.a * 1.08, b: H.b * 0.55, egg: 0, asym: 0, seed: H.seed + 5 }));
    p.shadedFill(top, col, mul(col, SH_FELT), light, H.a);
    p.inkRing(top, ow, 0.5);
    p.poly(R([[cx - 0.56 * W, yb - 0.08 * HH], [cx + 0.56 * W, yb - 0.08 * HH], [cx + 0.56 * W, yb + 0.06 * HH], [cx - 0.56 * W, yb + 0.06 * HH]]), "#8a6a4a", ow);
  } else if (o.hat === "tophat") {""")
open(sys.argv[2]+".ts","w").write(src)
