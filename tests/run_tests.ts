import test from 'node:test';
import assert from 'node:assert/strict';
import { tokenize } from '../src/lib/qomega/lexer';
import { parse } from '../src/lib/qomega/parser';
import { compileAndRun, sha256Hex } from '../src/lib/qomega/vm';
import { packSpinStates, unpackSpinStates, calculatePauliMemoryMetrics } from '../src/lib/qomega/pauliMemory';
import { SAMPLE_SCRIPTS } from '../src/lib/qomega/glyphs';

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
    assert.ok(r1.executionTimeMs > 0, 'Measured latency must be positive');
  }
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
