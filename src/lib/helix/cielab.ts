/**
 * HELIX PRIME 3333 — Exact CIELAB (D65) & CIEDE2000 (ΔE00) Color Verification
 * Implements IEC 61966-2-1 sRGB -> CIE XYZ (D65) -> CIE 1976 L*a*b*
 * and Sharma, Wu & Dalal (2005) CIEDE2000 color difference metric.
 */

export interface LabColor {
  L: number;
  a: number;
  b: number;
}

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

function srgbChannelToLinear(c: number): number {
  const u = c / 255.0;
  return u <= 0.04045 ? u / 12.92 : Math.pow((u + 0.055) / 1.055, 2.4);
}

export function hexToRgb(hex: string): RgbColor {
  const clean = hex.replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    throw new Error(`HELIX_INVALID_HEX_COLOR: "${hex}"`);
  }
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16)
  };
}

export function rgbToHex({ r, g, b }: RgbColor): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0').toUpperCase())
      .join('')
  );
}

export function rgbToLab(rgb: RgbColor): LabColor {
  const rl = srgbChannelToLinear(rgb.r);
  const gl = srgbChannelToLinear(rgb.g);
  const bl = srgbChannelToLinear(rgb.b);

  // sRGB D65 transformation matrix
  const x = (rl * 0.4124564 + gl * 0.3575761 + bl * 0.1804375) / 0.95047;
  const y = (rl * 0.2126729 + gl * 0.7151522 + bl * 0.0721750) / 1.00000;
  const z = (rl * 0.0193339 + gl * 0.1191920 + bl * 0.9503041) / 1.08883;

  const eps = 216 / 24389; // (6/29)^3
  const kappa = 24389 / 27; // (29/3)^3
  const f = (t: number) => (t > eps ? Math.cbrt(t) : (kappa * t + 16) / 116);

  const fx = f(x);
  const fy = f(y);
  const fz = f(z);

  return {
    L: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz)
  };
}

export function hexToLab(hex: string): LabColor {
  return rgbToLab(hexToRgb(hex));
}

/**
 * Exact CIEDE2000 (ΔE00) color difference formula (kL = kC = kH = 1).
 * Reference: Sharma, Wu & Dalal (2005), Color Research & Application 30(1):21-30.
 */
export function deltaE2000(lab1: LabColor, lab2: LabColor): number {
  const rad2deg = 180 / Math.PI;
  const deg2rad = Math.PI / 180;

  const C1 = Math.hypot(lab1.a, lab1.b);
  const C2 = Math.hypot(lab2.a, lab2.b);
  const Cbar = (C1 + C2) / 2;

  const Cbar7 = Math.pow(Cbar, 7);
  const G = 0.5 * (1 - Math.sqrt(Cbar7 / (Cbar7 + Math.pow(25, 7))));

  const a1p = (1 + G) * lab1.a;
  const a2p = (1 + G) * lab2.a;
  const C1p = Math.hypot(a1p, lab1.b);
  const C2p = Math.hypot(a2p, lab2.b);

  const hpAngle = (ap: number, b: number): number => {
    if (ap === 0 && b === 0) return 0;
    const deg = Math.atan2(b, ap) * rad2deg;
    return deg >= 0 ? deg : deg + 360;
  };

  const h1p = hpAngle(a1p, lab1.b);
  const h2p = hpAngle(a2p, lab2.b);

  const dLp = lab2.L - lab1.L;
  const dCp = C2p - C1p;

  let dhp = 0;
  if (C1p * C2p !== 0) {
    const diff = h2p - h1p;
    if (Math.abs(diff) <= 180) dhp = diff;
    else if (diff > 180) dhp = diff - 360;
    else dhp = diff + 360;
  }

  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin((dhp / 2) * deg2rad);

  const Lbarp = (lab1.L + lab2.L) / 2;
  const Cbarp = (C1p + C2p) / 2;

  let Hbarp = 0;
  if (C1p * C2p === 0) {
    Hbarp = h1p + h2p;
  } else if (Math.abs(h1p - h2p) <= 180) {
    Hbarp = (h1p + h2p) / 2;
  } else if (h1p + h2p < 360) {
    Hbarp = (h1p + h2p + 360) / 2;
  } else {
    Hbarp = (h1p + h2p - 360) / 2;
  }

  const T =
    1 -
    0.17 * Math.cos((Hbarp - 30) * deg2rad) +
    0.24 * Math.cos(2 * Hbarp * deg2rad) +
    0.32 * Math.cos((3 * Hbarp + 6) * deg2rad) -
    0.20 * Math.cos((4 * Hbarp - 63) * deg2rad);

  const dTheta = 30 * Math.exp(-Math.pow((Hbarp - 275) / 25, 2));
  const Cbarp7 = Math.pow(Cbarp, 7);
  const Rc = 2 * Math.sqrt(Cbarp7 / (Cbarp7 + Math.pow(25, 7)));

  const Lbarp50Sq = Math.pow(Lbarp - 50, 2);
  const SL = 1 + (0.015 * Lbarp50Sq) / Math.sqrt(20 + Lbarp50Sq);
  const SC = 1 + 0.045 * Cbarp;
  const SH = 1 + 0.015 * Cbarp * T;
  const RT = -Math.sin(2 * dTheta * deg2rad) * Rc;

  const termL = dLp / SL;
  const termC = dCp / SC;
  const termH = dHp / SH;

  return Math.sqrt(termL * termL + termC * termC + termH * termH + RT * termC * termH);
}

/**
 * Evaluates all C(n, 2) pairwise CIEDE2000 distances for a palette.
 */
export function verifyPaletteSeparation(hexColors: readonly string[]): {
  count: number;
  pairCount: number;
  minDeltaE00: number;
  maxDeltaE00: number;
  meanDeltaE00: number;
  minPair: [number, number];
  passesThreshold5: boolean;
} {
  const labs = hexColors.map(hexToLab);
  let minDE = Infinity;
  let maxDE = 0;
  let sumDE = 0;
  let pairCount = 0;
  let minPair: [number, number] = [0, 1];

  for (let i = 0; i < labs.length; i++) {
    for (let j = i + 1; j < labs.length; j++) {
      const de = deltaE2000(labs[i], labs[j]);
      if (de < minDE) {
        minDE = de;
        minPair = [i, j];
      }
      if (de > maxDE) maxDE = de;
      sumDE += de;
      pairCount++;
    }
  }

  return {
    count: labs.length,
    pairCount,
    minDeltaE00: minDE,
    maxDeltaE00: maxDE,
    meanDeltaE00: pairCount > 0 ? sumDE / pairCount : 0,
    minPair,
    passesThreshold5: minDE >= 5.0
  };
}
