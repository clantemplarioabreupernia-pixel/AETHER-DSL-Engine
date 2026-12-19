/**
 * HELIX PRIME 3333 — Deterministic Fixed-Point Arithmetic Module
 * Eliminates IEEE-754 binary floating-point drift using:
 *   1. Q16.16 signed 32-bit fixed-point (scale = 2^16 = 65,536)
 *   2. DecimalExact signed BigInt fixed-decimal (scale = 10^18)
 *
 * Rounding rule: half-away-from-zero (exact parity with C11 int64_t/__int128
 * and Python 3 exact int/Decimal kernels).
 */

export const Q16_SHIFT = 16;
export const Q16_SCALE = 65536;
export const Q16_MIN = -2147483648;
export const Q16_MAX = 2147483647;

export const DEC_DIGITS = 18;
export const DEC_SCALE = 10n ** 18n;

const INT64_HALF_Q16 = 32768n;

/**
 * Signed integer division with half-away-from-zero rounding.
 */
export function divRoundHalfAway(num: bigint, den: bigint): bigint {
  if (den === 0n) {
    throw new RangeError('HELIX_ARITH_DIV_BY_ZERO');
  }
  const neg = (num < 0n) !== (den < 0n);
  const absNum = num < 0n ? -num : num;
  const absDen = den < 0n ? -den : den;
  const q = (absNum + absDen / 2n) / absDen;
  return neg ? -q : q;
}

function assertQ16Range(v: bigint): number {
  if (v < BigInt(Q16_MIN) || v > BigInt(Q16_MAX)) {
    throw new RangeError(`HELIX_Q16_OVERFLOW: ${v.toString()}`);
  }
  return Number(v);
}

/**
 * Converts an integer to Q16.16 fixed-point.
 */
export function q16FromInt(n: number): number {
  if (!Number.isInteger(n)) {
    throw new RangeError(`HELIX_Q16_NON_INTEGER: ${n}`);
  }
  return assertQ16Range(BigInt(n) * BigInt(Q16_SCALE));
}

/**
 * Converts an exact rational num/den to Q16.16 fixed-point (zero float).
 */
export function q16FromRatio(num: number | bigint, den: number | bigint): number {
  const scaled = BigInt(num) * BigInt(Q16_SCALE);
  return assertQ16Range(divRoundHalfAway(scaled, BigInt(den)));
}

/**
 * Exact Q16.16 addition with overflow check.
 */
export function q16Add(a: number, b: number): number {
  return assertQ16Range(BigInt(a | 0) + BigInt(b | 0));
}

/**
 * Exact Q16.16 subtraction with overflow check.
 */
export function q16Sub(a: number, b: number): number {
  return assertQ16Range(BigInt(a | 0) - BigInt(b | 0));
}

/**
 * Exact Q16.16 multiplication via 64-bit intermediate and half-away-from-zero rounding.
 */
export function q16Mul(a: number, b: number): number {
  const prod = BigInt(a | 0) * BigInt(b | 0);
  const rounded = prod >= 0n
    ? (prod + INT64_HALF_Q16) / BigInt(Q16_SCALE)
    : -((-prod + INT64_HALF_Q16) / BigInt(Q16_SCALE));
  return assertQ16Range(rounded);
}

/**
 * Exact Q16.16 division via 64-bit intermediate and half-away-from-zero rounding.
 */
export function q16Div(a: number, b: number): number {
  if ((b | 0) === 0) {
    throw new RangeError('HELIX_Q16_DIV_BY_ZERO');
  }
  const num = BigInt(a | 0) * BigInt(Q16_SCALE);
  return assertQ16Range(divRoundHalfAway(num, BigInt(b | 0)));
}

/**
 * Formats a Q16.16 signed integer as an exact base-10 decimal string without floats.
 */
export function q16ToDecimalString(v: number, decimals = 6): string {
  const raw = BigInt(v | 0);
  const neg = raw < 0n;
  const abs = neg ? -raw : raw;
  const scaleOut = 10n ** BigInt(decimals);
  const scaled = divRoundHalfAway(abs * scaleOut, BigInt(Q16_SCALE));
  const intPart = scaled / scaleOut;
  const fracPart = (scaled % scaleOut).toString().padStart(decimals, '0');
  return `${neg ? '-' : ''}${intPart.toString()}${decimals > 0 ? '.' + fracPart : ''}`;
}

/**
 * Parses a decimal string (e.g. "5000000.00" or "-0.0525") into DecimalExact (10^18).
 */
export function decFromString(input: string): bigint {
  const s = input.trim();
  const match = s.match(/^([+-])?(\d+)(?:\.(\d+))?$/);
  if (!match) {
    throw new SyntaxError(`HELIX_DEC_INVALID: "${input}"`);
  }
  const neg = match[1] === '-';
  const intStr = match[2];
  const fracStr = match[3] || '';
  const padded = fracStr.padEnd(DEC_DIGITS, '0');
  let val = BigInt(intStr) * DEC_SCALE + BigInt(padded.slice(0, DEC_DIGITS) || '0');
  if (padded.length > DEC_DIGITS && padded[DEC_DIGITS] >= '5') {
    val += 1n;
  }
  return neg ? -val : val;
}

export function decAdd(a: bigint, b: bigint): bigint {
  return a + b;
}

export function decSub(a: bigint, b: bigint): bigint {
  return a - b;
}

export function decMul(a: bigint, b: bigint): bigint {
  return divRoundHalfAway(a * b, DEC_SCALE);
}

export function decDiv(a: bigint, b: bigint): bigint {
  return divRoundHalfAway(a * DEC_SCALE, b);
}

/**
 * Binary exponentiation in DecimalExact (base^exp, exp >= 0).
 */
export function decPow(base: bigint, exp: number): bigint {
  if (exp < 0 || !Number.isInteger(exp)) {
    throw new RangeError(`HELIX_DEC_BAD_EXP: ${exp}`);
  }
  let result = DEC_SCALE;
  let b = base;
  let e = exp;
  while (e > 0) {
    if (e & 1) result = decMul(result, b);
    e >>= 1;
    if (e > 0) b = decMul(b, b);
  }
  return result;
}

/**
 * Deterministic integer Newton-Raphson square root in DecimalExact.
 */
export function decSqrt(x: bigint): bigint {
  if (x < 0n) {
    throw new RangeError('HELIX_DEC_NEG_SQRT');
  }
  if (x === 0n) return 0n;
  const target = x * DEC_SCALE;
  let guess = 1n << (BigInt(target.toString(2).length) / 2n + 1n);
  while (true) {
    const next = (guess + target / guess) >> 1n;
    if (next >= guess) return guess;
    guess = next;
  }
}

/**
 * Formats DecimalExact (10^18) with half-away-from-zero rounding to requested decimals.
 */
export function decToString(value: bigint, decimals = 2): string {
  const neg = value < 0n;
  const abs = neg ? -value : value;
  if (decimals >= DEC_DIGITS) {
    const intPart = abs / DEC_SCALE;
    const fracPart = (abs % DEC_SCALE).toString().padStart(DEC_DIGITS, '0');
    return `${neg ? '-' : ''}${intPart.toString()}.${fracPart.padEnd(decimals, '0')}`;
  }
  const drop = 10n ** BigInt(DEC_DIGITS - decimals);
  const rounded = divRoundHalfAway(abs, drop);
  const outScale = 10n ** BigInt(decimals);
  const intPart = rounded / outScale;
  const fracPart = (rounded % outScale).toString().padStart(decimals, '0');
  return `${neg ? '-' : ''}${intPart.toString()}${decimals > 0 ? '.' + fracPart : ''}`;
}

/**
 * Exact fixed-decimal compound interest (zero IEEE-754 drift).
 * Matches COBOL PIC 9(12)V99 semantics and C11 __int128 / Python Decimal.
 */
export function decCompoundInterestExact(
  principalCents: bigint,
  rateBp: number,
  years: number
): { rawExact18: bigint; formatted2: string; formatted6: string } {
  const principal = principalCents * (DEC_SCALE / 100n);
  const onePlusRate = DEC_SCALE + BigInt(rateBp) * (DEC_SCALE / 10000n);
  const factor = decPow(onePlusRate, years);
  const total = decMul(principal, factor);
  return {
    rawExact18: total,
    formatted2: decToString(total, 2),
    formatted6: decToString(total, 6)
  };
}
