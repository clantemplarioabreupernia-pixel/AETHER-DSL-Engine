import test from 'node:test';
import assert from 'node:assert/strict';
import { tokenize } from '../src/lib/qomega/lexer';
import { parse } from '../src/lib/qomega/parser';
import { compileAndRun, sha256Hex } from '../src/lib/qomega/vm';
import { packSpinStates, unpackSpinStates, calculatePauliMemoryMetrics } from '../src/lib/qomega/pauliMemory';
import { SAMPLE_SCRIPTS } from '../src/lib/qomega/glyphs';
import {
  P_33,
  HELIX_MODALITIES_33,
  CRT_MODULI_10,
  CRT_PRODUCT_10,
  crtEncode32,
  crtDecode32,
  encodeHelixCell33,
  decodeHelixCell33,
  packHelixCells33,
  unpackHelixCells33,
  lookupByPrime,
  lookupByColor,
  lookupByNote,
  lookupByFreqMilliHz,
  lookupByGlyph,
  verifyHelixIsomorphism33
} from '../src/lib/helix/helixPrime33';
import {
  q16FromInt,
  q16FromRatio,
  q16Mul,
  q16Div,
  q16ToDecimalString,
  decCompoundInterestExact,
  decSqrt,
  decFromString,
  decToString
} from '../src/lib/helix/fixedPoint';

test('SHA-256 implementation matches RFC 6234 test vector ("abc")', () => {
  assert.equal(
    sha256Hex('abc'),
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
  );
});

test('Lexer tokenizes 5-tuple headers, operators, primitives, comments, and hash seals deterministically', () => {
  const sample = `
    ;; Comment line
    (𝚯_Ctx "AETHER.Test")
    (𝚯_Auth :payload "Payload" :signer "Reviewer")
    (𝚯_Cost :cycles 100.5 :unit "Ops")
    (𝚯_Hash "[0x7FEE26DBFF29]")
    (𝚯_Sync :trigger "NOW")
    (DISPATCH :mode "NATIVE")
  `;
  const tokens = tokenize(sample);
  const types = tokens.map((t) => t.type);
  assert.ok(types.includes('COMMENT'));
  assert.ok(types.includes('GLYPH_CTX'));
  assert.ok(types.includes('GLYPH_AUTH'));
  assert.ok(types.includes('GLYPH_COST'));
  assert.ok(types.includes('GLYPH_HASH'));
  assert.ok(types.includes('GLYPH_SYNC'));
  assert.ok(types.includes('PRIMITIVE'));
  assert.ok(types.includes('HASH_SEAL'));
});

test('Parser enforces 5-tuple header contract and detects missing headers & unbalanced parentheses', () => {
  const validTokens = tokenize(SAMPLE_SCRIPTS[0].code);
  const validAst = parse(validTokens);
  assert.equal(validAst.sovereigntyValidated, true);
  assert.equal(validAst.missingSovereigntyGlyphs.length, 0);
  assert.equal(validAst.unbalancedParens, 0);
  assert.equal(validAst.origen, 'AETHER.MicroKernel.Core');
  assert.equal(validAst.autor, 'Aether_Architect');

  const incomplete = parse(tokenize('(𝚯_Ctx "OnlyContext") (DISPATCH :mode "TEST")'));
  assert.equal(incomplete.sovereigntyValidated, false);
  assert.equal(incomplete.missingSovereigntyGlyphs.length, 4);

  const unbalanced = parse(tokenize('(𝚯_Ctx "Unclosed"'));
  assert.equal(unbalanced.sovereigntyValidated, false);
  assert.ok(unbalanced.unbalancedParens > 0);
});

test('Legacy Ω_ aliases remain backwards-compatible in lexer and parser', () => {
  const legacy = `
    (Ω_O "Legacy.Domain")
    (Ω_A :contenido "Data" :autor "Author")
    (Ω_P :valor "10.00" :tipo "Units")
    (Ω_S "[0xAABBCCDD1122]")
    (Ω_T :disparador "NOW")
  `;
  const res = compileAndRun(legacy);
  assert.equal(res.sovereigntyValidated, true);
  assert.equal(res.ast?.ctx, 'Legacy.Domain');
  assert.equal(res.ast?.auth?.autor, 'Author');
});

test('All built-in SAMPLE_SCRIPTS compile cleanly with valid headers and deterministic SHA-256 digests', () => {
  for (const script of SAMPLE_SCRIPTS) {
    const r1 = compileAndRun(script.code);
    const r2 = compileAndRun(script.code);
    assert.equal(r1.success, true, `Script ${script.id} failed`);
    assert.equal(r1.sovereigntyValidated, true, `Script ${script.id} failed header check`);
    assert.equal(r1.sha256Digest, r2.sha256Digest, `Script ${script.id} non-deterministic SHA-256`);
    assert.equal(r1.helixCellsSha256, r2.helixCellsSha256, `Script ${script.id} non-deterministic HELIX cells SHA-256`);
    assert.ok((r1.helixCellCount ?? 0) > 0, `Script ${script.id} must emit HelixCell33 cells`);
    assert.ok(r1.executionTimeMs > 0, 'Measured latency must be positive');
  }
  const canonicalRes = compileAndRun(SAMPLE_SCRIPTS[0].code);
  assert.equal(
    canonicalRes.sha256Digest,
    '6cd73e4d5b08e62111fd65a0bd5ba56a433d7b9614dc7047a6aad84357ff6daf'
  );
});

test('Spin-state 2-bit packer achieves lossless 4:1 round-trip compression on arbitrary buffers', () => {
  const raw = new Uint8Array(1024);
  for (let i = 0; i < raw.length; i++) raw[i] = i % 4;
  const packed = packSpinStates(raw);
  assert.equal(packed.byteLength, 256);
  const unpacked = unpackSpinStates(packed, raw.length);
  assert.deepEqual(unpacked, raw);

  const metrics = calculatePauliMemoryMetrics(512);
  assert.equal(metrics.realCodecRatio, 4.0);
  assert.equal(metrics.orbitals.length, 10);
});

test('TypeScript SHA-256 canonical frame digest matches native C11 and Python ctypes exactly', () => {
  const canonical = 'AETHER.MicroKernel.Core|Aether_Architect|500.000000|[0x7FEE26DBFF29]|NOW';
  assert.equal(
    sha256Hex(canonical),
    '6cd73e4d5b08e62111fd65a0bd5ba56a433d7b9614dc7047a6aad84357ff6daf'
  );
});

test('HELIX PRIME 3333: P_33 basis and 5-way multimodal isomorphism Φ_33 pass CIEDE2000 ΔE00 >= 5.0', () => {
  const report = verifyHelixIsomorphism33();
  assert.equal(P_33.length, 33);
  assert.equal(report.allPrimesValid, true);
  assert.equal(report.primeSum, 1988);
  assert.equal(report.isBijective, true);
  assert.equal(report.strictlyMonotonicFreqs, true);
  assert.equal(report.colorCheck.passesThreshold5, true);
  assert.ok(report.colorCheck.minDeltaE00 >= 5.0, `Expected ΔE00 >= 5.0, got ${report.colorCheck.minDeltaE00}`);

  // Inverse bijection round-trip for every index 0..32
  for (const m of HELIX_MODALITIES_33) {
    assert.equal(lookupByPrime(m.prime)?.index, m.index);
    assert.equal(lookupByColor(m.hexColor)?.index, m.index);
    assert.equal(lookupByNote(m.note)?.index, m.index);
    assert.equal(lookupByFreqMilliHz(m.freqMilliHz)?.index, m.index);
    assert.equal(lookupByGlyph(m.glyph)?.index, m.index);
  }
});

test('HELIX PRIME 3333: HelixCell33 detects 33/33 single-bit flips via CRC-5 and packs losslessly (33 cells -> 137 B)', () => {
  const sample = encodeHelixCell33(17, 0x3333, 3);
  const decoded = decodeHelixCell33(sample);
  assert.equal(decoded.valid, true);
  assert.equal(decoded.modalityIndex, 17);
  assert.equal(decoded.prime, P_33[17]);
  assert.equal(decoded.payload, 0x3333);
  assert.equal(decoded.tag, 3);

  // Exhaustive single-bit flip check across all 33 bit positions
  for (let bit = 0; bit < 33; bit++) {
    const corrupted = sample ^ (1n << BigInt(bit));
    assert.equal(decodeHelixCell33(corrupted).valid, false, `CRC-5 missed flip at bit ${bit}`);
  }

  // Tight 33-bit bitstream packing round-trip
  const cells = Array.from({ length: 33 }, (_, i) => encodeHelixCell33(i, (i * 1997) & 0xffff, (i % 4) + 1));
  const packed = packHelixCells33(cells);
  assert.equal(packed.byteLength, 137);
  const unpacked = unpackHelixCells33(packed, cells.length);
  assert.deepEqual(unpacked, cells);
});

test('HELIX PRIME 3333: CRT_MODULI_10 yields exact bijection for full uint32 domain', () => {
  assert.equal(CRT_MODULI_10.length, 10);
  assert.equal(CRT_PRODUCT_10, 6469693230n);
  for (const val of [0n, 1n, 333333333n, 2147483647n, 4294967295n]) {
    const residues = crtEncode32(val);
    assert.equal(crtDecode32(residues), val);
  }
});

test('HELIX PRIME 3333: Q16.16 and DecimalExact match C11/Python fixed-point vectors with zero IEEE-754 drift', () => {
  const f432 = q16FromInt(432);
  const ratio = q16FromRatio(6, 5); // exact 1.2
  const mul = q16Mul(f432, ratio);
  const div = q16Div(mul, ratio);
  assert.equal(ratio, 78643);
  assert.equal(mul, 33973776);
  assert.equal(div, 28311552);
  assert.equal(q16ToDecimalString(mul, 4), '518.3987');
  assert.equal(q16ToDecimalString(div, 4), '432.0000');

  const ci = decCompoundInterestExact(500000000n, 525, 30);
  assert.equal(ci.formatted2, '23207755.46');
  assert.equal(ci.formatted6, '23207755.455041');

  const sqrt2 = decSqrt(decFromString('2'));
  assert.equal(decToString(sqrt2, 12), '1.414213562373');
});
