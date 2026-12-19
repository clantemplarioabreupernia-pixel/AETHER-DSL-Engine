/**
 * HELIX PRIME 3333 — Core Standard Module
 *
 * Implements:
 *   1. Subring basis P_33: the first 33 prime numbers (2 .. 137)
 *   2. Exact Bijective Multimodal Isomorphism Φ_33:
 *        33 Primes <-> 33 sRGB/CIELAB Colors (ΔE00 >= 5.0)
 *                  <-> 33 Musical Notes (C3 .. G#5, MIDI 48 .. 80)
 *                  <-> 33 Physical Frequencies (A4 = 432 Hz, milli-Hz & Q16.16)
 *                  <-> 33 Repository Glyphs / Numerals
 *   3. 33-bit Atomic Cell (`HelixCell33`) with ITU-T G.704 CRC-5 (poly 0x05)
 *      and lossless bitstream packing (64/33 = 1.939:1 vs naive uint64).
 */

import { hexToLab, LabColor, verifyPaletteSeparation } from './cielab';
import { q16FromRatio } from './fixedPoint';
import { ASTNode } from '../../types';

/** First 33 prime numbers (strictly verified). */
export const P_33: readonly number[] = [
  2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31,
  37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79,
  83, 89, 97, 101, 103, 107, 109, 113, 127, 131, 137
] as const;

export const HELIX_MODALITY_COUNT = 33;
export const HELIX_CELL_MASK = (1n << 33n) - 1n; // 0x1FFFFFFFFn
export const HELIX_BODY_MASK = (1n << 28n) - 1n; // 0x0FFFFFFFn

/**
 * 33 deterministic sRGB colors verified via exact CIEDE2000 (all 528 pairs).
 * Selected via farthest-point sampling inside sRGB gamut for maximum ΔE00 separation.
 */
export const HELIX_COLORS_33: readonly string[] = [
  '#000000', '#FFFF00', '#FF99FF', '#00CCFF', '#CC6600', '#0033FF',
  '#009933', '#990033', '#006666', '#00FFCC', '#FFFFFF', '#663300',
  '#999999', '#003300', '#666600', '#FF9999', '#996699', '#330033',
  '#6699FF', '#FFCC99', '#FF0033', '#33FF00', '#003366', '#999900',
  '#CCCCFF', '#666666', '#339999', '#CC00FF', '#FF3399', '#006699',
  '#330000', '#990099', '#996666'
] as const;

/** 33 consecutive 12-TET chromatic notes (MIDI 48 = C3 .. MIDI 80 = G#5). */
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;

export const HELIX_NOTES_33: readonly string[] = Array.from({ length: 33 }, (_, k) => {
  const midi = 48 + k;
  const name = NOTE_NAMES[midi % 12];
  const octave = Math.floor(midi / 12) - 1;
  return `${name}${octave}`;
});

/** Exact integer milli-Hz frequencies for MIDI 48..80 at A4 = 432 Hz reference. */
export const HELIX_FREQS_MILLIHZ_33: readonly number[] = Array.from({ length: 33 }, (_, k) => {
  const midi = 48 + k;
  return Math.round(432000 * Math.pow(2, (midi - 69) / 12));
});

/** 33 unique glyphs/symbols grounded in the AETHER-DSL / HELIX vocabulary. */
export const HELIX_GLYPHS_33: readonly string[] = [
  // 0..4: Mandatory 5-Tuple Header Glyphs
  '𝚯_Ctx', '𝚯_Auth', '𝚯_Cost', '𝚯_Hash', '𝚯_Sync',
  // 5..16: 12 Operator Glyphs
  '∇', 'Δ', 'Σ', 'Π', '↑', '↓', '⊕', '⬡', '🛡', '⚡', '⇄', 'λ',
  // 17..21: 5 Action Primitives
  'DISPATCH', 'COMPRESS', 'SYNCHRONIZE', 'ANCHOR', 'COLLAPSE',
  // 22..32: 11 Numeric / Structural Symbols
  '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'Ω_33'
] as const;

export interface HelixModality {
  index: number;          // 0 .. 32
  prime: number;          // P_33[index]
  hexColor: string;       // #RRGGBB
  lab: LabColor;          // CIE 1976 L*a*b* (D65)
  note: string;           // C3 .. G#5
  midi: number;           // 48 .. 80
  freqMilliHz: number;    // exact integer milli-Hz (A4 = 432 Hz)
  freqQ16: number;        // Q16.16 signed fixed-point Hz
  glyph: string;          // unique symbol
}

export const HELIX_MODALITIES_33: readonly HelixModality[] = P_33.map((prime, index) => {
  const hexColor = HELIX_COLORS_33[index];
  const freqMilliHz = HELIX_FREQS_MILLIHZ_33[index];
  return {
    index,
    prime,
    hexColor,
    lab: hexToLab(hexColor),
    note: HELIX_NOTES_33[index],
    midi: 48 + index,
    freqMilliHz,
    freqQ16: q16FromRatio(freqMilliHz, 1000),
    glyph: HELIX_GLYPHS_33[index]
  };
});

// Exact inverse bijective lookup maps
const BY_PRIME = new Map<number, HelixModality>(HELIX_MODALITIES_33.map((m) => [m.prime, m]));
const BY_COLOR = new Map<string, HelixModality>(HELIX_MODALITIES_33.map((m) => [m.hexColor, m]));
const BY_NOTE = new Map<string, HelixModality>(HELIX_MODALITIES_33.map((m) => [m.note, m]));
const BY_FREQ = new Map<number, HelixModality>(HELIX_MODALITIES_33.map((m) => [m.freqMilliHz, m]));
const BY_GLYPH = new Map<string, HelixModality>(HELIX_MODALITIES_33.map((m) => [m.glyph, m]));

export function lookupByPrime(p: number): HelixModality | undefined { return BY_PRIME.get(p); }
export function lookupByColor(hex: string): HelixModality | undefined { return BY_COLOR.get(hex.toUpperCase()); }
export function lookupByNote(note: string): HelixModality | undefined { return BY_NOTE.get(note); }
export function lookupByFreqMilliHz(mhz: number): HelixModality | undefined { return BY_FREQ.get(mhz); }
export function lookupByGlyph(glyph: string): HelixModality | undefined { return BY_GLYPH.get(glyph); }

export function isPrimeDeterministic(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let d = 3; d * d <= n; d += 2) {
    if (n % d === 0) return false;
  }
  return true;
}

/**
 * Computes exact ITU-T G.704 CRC-5 (polynomial x^5 + x^2 + 1 = 0x05)
 * over the lower 28 bits of the 33-bit HELIX Atomic Cell.
 */
export function crc5Helix28(body28: number): number {
  let reg = 0;
  for (let bit = 27; bit >= 0; bit--) {
    const b = (body28 >>> bit) & 1;
    const feedback = ((reg >>> 4) & 1) ^ b;
    reg = (reg << 1) & 0x1f;
    if (feedback) {
      reg ^= 0x05;
    }
  }
  return reg & 0x1f;
}

export interface HelixCell33Decoded {
  raw: bigint;
  modalityIndex: number; // 0 .. 32
  prime: number;         // P_33[modalityIndex]
  payload: number;       // 0 .. 65535 (16 bits)
  tag: number;           // 0 .. 63 (6 bits)
  crc5: number;          // 0 .. 31 (5 bits)
  valid: boolean;
}

/**
 * Bit layout of the 33-bit Atomic Cell (`HelixCell33`):
 *   bits  0.. 5  (6 bits): modalityIndex (0..32 -> P_33)
 *   bits  6..21 (16 bits): payload (0..65535)
 *   bits 22..27  (6 bits): tag (0..63; 1=Header, 2=Op, 3=Primitive, 4=Data)
 *   bits 28..32  (5 bits): CRC-5 over bits 0..27 (poly x^5 + x^2 + 1)
 */
export function encodeHelixCell33(modalityIndex: number, payload: number, tag: number): bigint {
  if (!Number.isInteger(modalityIndex) || modalityIndex < 0 || modalityIndex >= 33) {
    throw new RangeError(`HELIX_CELL_BAD_INDEX: ${modalityIndex}`);
  }
  if (!Number.isInteger(payload) || payload < 0 || payload > 0xffff) {
    throw new RangeError(`HELIX_CELL_BAD_PAYLOAD: ${payload}`);
  }
  if (!Number.isInteger(tag) || tag < 0 || tag > 0x3f) {
    throw new RangeError(`HELIX_CELL_BAD_TAG: ${tag}`);
  }
  const body28 = ((tag & 0x3f) << 22) | ((payload & 0xffff) << 6) | (modalityIndex & 0x3f);
  const crc = crc5Helix28(body28);
  return ((BigInt(crc) << 28n) | BigInt(body28 >>> 0)) & HELIX_CELL_MASK;
}

export function decodeHelixCell33(raw: bigint): HelixCell33Decoded {
  const validRange = raw >= 0n && raw <= HELIX_CELL_MASK;
  const masked = raw & HELIX_CELL_MASK;
  const body28 = Number(masked & HELIX_BODY_MASK);
  const modalityIndex = body28 & 0x3f;
  const payload = (body28 >>> 6) & 0xffff;
  const tag = (body28 >>> 22) & 0x3f;
  const crc5 = Number((masked >> 28n) & 0x1fn);
  const expectedCrc = crc5Helix28(body28);
  const valid = validRange && modalityIndex < 33 && crc5 === expectedCrc;
  return {
    raw: masked,
    modalityIndex,
    prime: modalityIndex < 33 ? P_33[modalityIndex] : 0,
    payload,
    tag,
    crc5,
    valid
  };
}

/**
 * Tightly packs N 33-bit cells into ceil(33*N/8) bytes (lossless 64/33 = 1.939:1 vs uint64).
 */
export function packHelixCells33(cells: readonly bigint[]): Uint8Array {
  const totalBits = cells.length * 33;
  const out = new Uint8Array(Math.ceil(totalBits / 8));
  let bitPos = 0;
  for (const cell of cells) {
    const val = cell & HELIX_CELL_MASK;
    for (let b = 0; b < 33; b++) {
      const bit = Number((val >> BigInt(b)) & 1n);
      if (bit) {
        out[bitPos >> 3] |= 1 << (bitPos & 7);
      }
      bitPos++;
    }
  }
  return out;
}

export function unpackHelixCells33(packed: Uint8Array, cellCount: number): bigint[] {
  const cells: bigint[] = [];
  let bitPos = 0;
  for (let i = 0; i < cellCount; i++) {
    let val = 0n;
    for (let b = 0; b < 33; b++) {
      const bit = (packed[bitPos >> 3] >>> (bitPos & 7)) & 1;
      if (bit) val |= 1n << BigInt(b);
      bitPos++;
    }
    cells.push(val);
  }
  return cells;
}

/**
 * Projects any integer into the first 10 primes of P_33 (CRT modulus = 6,469,693,230 > 2^32).
 */
export const CRT_MODULI_10: readonly number[] = P_33.slice(0, 10);
export const CRT_PRODUCT_10: bigint = CRT_MODULI_10.reduce((acc, p) => acc * BigInt(p), 1n);

function modPowBig(base: bigint, exp: bigint, mod: bigint): bigint {
  let result = 1n;
  let b = ((base % mod) + mod) % mod;
  let e = exp;
  while (e > 0n) {
    if (e & 1n) result = (result * b) % mod;
    e >>= 1n;
    if (e > 0n) b = (b * b) % mod;
  }
  return result;
}

export function crtEncode32(x: bigint): number[] {
  if (x < 0n || x >= CRT_PRODUCT_10) {
    throw new RangeError('HELIX_CRT_OUT_OF_RANGE');
  }
  return CRT_MODULI_10.map((p) => Number(x % BigInt(p)));
}

export function crtDecode32(residues: readonly number[]): bigint {
  if (residues.length !== CRT_MODULI_10.length) {
    throw new RangeError('HELIX_CRT_BAD_LENGTH');
  }
  let sum = 0n;
  for (let i = 0; i < CRT_MODULI_10.length; i++) {
    const mi = BigInt(CRT_MODULI_10[i]);
    const Mi = CRT_PRODUCT_10 / mi;
    const inv = modPowBig(Mi, mi - 2n, mi); // Fermat inverse (mi is prime)
    sum = (sum + BigInt(residues[i]) * Mi * inv) % CRT_PRODUCT_10;
  }
  return sum;
}

/**
 * Canonical serialization string of the 33-modality table for cross-language SHA-256 parity.
 */
export function serializeHelixTableCanonical(): string {
  return HELIX_MODALITIES_33.map(
    (m) => `${m.index}:${m.prime}:${m.hexColor}:${m.note}:${m.freqMilliHz}:${m.glyph}`
  ).join('\n');
}

/**
 * Encodes an ASTNode program into a deterministic stream of 33-bit Atomic Cells.
 */
export function encodeAstToHelixCells(ast: ASTNode | null): bigint[] {
  if (!ast || !ast.children) return [];
  const cells: bigint[] = [];
  for (const child of ast.children) {
    if (child.type === 'HeaderBlock') {
      const symbol = (child.name || '').split(' ')[0];
      const mod = lookupByGlyph(symbol) || HELIX_MODALITIES_33[0];
      const linePayload = (child.line || 0) & 0xffff;
      cells.push(encodeHelixCell33(mod.index, linePayload, 1));
    } else if (child.type === 'PrimitiveCall') {
      const action = (child.action || '').toUpperCase();
      const aliasMap: Record<string, string> = {
        INVOCAR: 'DISPATCH',
        COMPRIMIR: 'COMPRESS',
        VIBRAR: 'SYNCHRONIZE',
        ANCLAR: 'ANCHOR',
        COLAPSAR: 'COLLAPSE'
      };
      const canonical = aliasMap[action] || action;
      const mod = lookupByGlyph(canonical) || HELIX_MODALITIES_33[17];
      const linePayload = (child.line || 0) & 0xffff;
      const tag = mod.index >= 5 && mod.index <= 16 ? 2 : 3;
      cells.push(encodeHelixCell33(mod.index, linePayload, tag));
    }
  }
  return cells;
}

/**
 * Verifies palette ΔE00 separation and strict bijectivity of all 5 modalities.
 */
export function verifyHelixIsomorphism33() {
  const allPrimesValid = P_33.length === 33 && P_33.every(isPrimeDeterministic);
  const uniquePrimes = new Set(P_33).size === 33;
  const uniqueColors = new Set(HELIX_COLORS_33).size === 33;
  const uniqueNotes = new Set(HELIX_NOTES_33).size === 33;
  const uniqueFreqs = new Set(HELIX_FREQS_MILLIHZ_33).size === 33;
  const uniqueGlyphs = new Set(HELIX_GLYPHS_33).size === 33;
  const colorCheck = verifyPaletteSeparation(HELIX_COLORS_33);
  const strictlyMonotonicFreqs = HELIX_FREQS_MILLIHZ_33.every(
    (f, i) => i === 0 || f > HELIX_FREQS_MILLIHZ_33[i - 1]
  );

  return {
    allPrimesValid,
    isBijective: uniquePrimes && uniqueColors && uniqueNotes && uniqueFreqs && uniqueGlyphs,
    strictlyMonotonicFreqs,
    colorCheck,
    primeSum: P_33.reduce((a, b) => a + b, 0)
  };
}
