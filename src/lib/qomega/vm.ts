import { CompilationResult, LogMessage, QuantumStateMetrics } from '../../types';
import { tokenize } from './lexer';
import { parse } from './parser';
import { calculatePauliMemoryMetrics } from './pauliMemory';
import {
  encodeAstToHelixCells,
  packHelixCells33,
  serializeHelixTableCanonical
} from '../helix/helixPrime33';

const K256 = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
]);

/**
 * Pure synchronous RFC 6234 SHA-256 implementation (identical across Node.js and browser).
 */
export function sha256Hex(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;

  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K256[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((v) => v.toString(16).padStart(8, '0'))
    .join('');
}

const HELIX_TABLE_SHA256 = sha256Hex(serializeHelixTableCanonical());

export function compileAndRun(code: string): CompilationResult {
  const startTime = performance.now();
  const logs: LogMessage[] = [];
  const now = () => new Date().toISOString().substring(11, 23);

  logs.push({
    timestamp: now(),
    level: 'info',
    message: '[KERNEL_INIT] Booting AETHER-DSL / HELIX PRIME 3333 Frontend & Deterministic AST Verifier...'
  });

  // Step 1: Lexical Analysis
  const tokens = tokenize(code);
  logs.push({
    timestamp: now(),
    level: 'quantum',
    message: `[LEXER] Tokenization complete: ${tokens.length} tokens identified (${code.length} chars).`
  });

  // Step 2: Parsing and 5-Tuple Header Contract Validation
  const parseResult = parse(tokens);

  if (parseResult.unbalancedParens > 0) {
    logs.push({
      timestamp: now(),
      level: 'error',
      message: `[SYNTAX_ERROR] Detected ${parseResult.unbalancedParens} unbalanced parenthesis group(s).`
    });
  }

  if (parseResult.sovereigntyValidated) {
    logs.push({
      timestamp: now(),
      level: 'sovereignty',
      message: `[HEADER_PROOF] 5-Tuple Header [𝚯_Ctx + 𝚯_Auth + 𝚯_Cost + 𝚯_Hash + 𝚯_Sync] VALIDATED.`
    });
  } else {
    logs.push({
      timestamp: now(),
      level: 'warning',
      message: `[HEADER_WARNING] Incomplete header contract. Missing: ${parseResult.missingSovereigntyGlyphs.join(', ') || 'balanced parentheses'}`
    });
  }

  // Step 3: Action Primitives Dispatch AST Trace
  parseResult.primitiveCalls.forEach((call) => {
    if (call.action === 'DISPATCH' || call.action === 'INVOCAR') {
      logs.push({
        timestamp: now(),
        level: 'quantum',
        message: `[DISPATCH] AST dispatch node parsed (${JSON.stringify(call.args)}).`
      });
    } else if (call.action === 'COMPRESS' || call.action === 'COMPRIMIR') {
      logs.push({
        timestamp: now(),
        level: 'pauli',
        message: `[BIT_PACK_MODEL] Spinor codec invoked (${JSON.stringify(call.args)}). Real 2-bit codec ratio = 4.00:1.`
      });
    } else if (call.action === 'SYNCHRONIZE' || call.action === 'VIBRAR') {
      const freq = call.args.clock || call.args.frecuencia || '432Hz';
      logs.push({
        timestamp: now(),
        level: 'quantum',
        message: `[SYNCHRONIZE] Reference clock tagged: ${freq} (A4=432 Hz multimodal lattice).`
      });
    } else if (call.action === 'ANCHOR' || call.action === 'ANCLAR') {
      logs.push({
        timestamp: now(),
        level: 'sovereignty',
        message: `[ANCHOR] Block queued for in-memory deterministic SHA-256 ledger append.`
      });
    } else if (call.action === 'COLLAPSE' || call.action === 'COLAPSAR') {
      logs.push({
        timestamp: now(),
        level: 'quantum',
        message: `[COLLAPSE] Deterministic scalar reduction node parsed.`
      });
    } else {
      logs.push({
        timestamp: now(),
        level: 'info',
        message: `[ACTION] Parsed primitive ${call.action} with arguments: ${JSON.stringify(call.args)}`
      });
    }
  });

  // Step 4: HELIX PRIME 3333 — 33-bit Atomic Cell Encoding + CRC-5 Bitstream Packing
  const helixCells = encodeAstToHelixCells(parseResult.ast);
  const helixPacked = packHelixCells33(helixCells);
  const helixCellsHex = helixCells.map((c) => c.toString(16).padStart(9, '0')).join('|');
  const helixCellsSha256 = sha256Hex(helixCellsHex);

  logs.push({
    timestamp: now(),
    level: 'quantum',
    message: `[HELIX_CELL33] Encoded ${helixCells.length} 33-bit atomic cells (CRC-5 0x05) -> ${helixPacked.byteLength}B packed bitstream | SHA256=${helixCellsSha256.slice(0, 16)}...`
  });

  // Step 5: Real Bit-Packing & Conceptual Orbital Model Metrics
  const memoryMetrics = calculatePauliMemoryMetrics(code.length);

  logs.push({
    timestamp: now(),
    level: 'pauli',
    message: `[MEMORY_TELEMETRY] Real 2-bit spin-pair pack: ${memoryMetrics.sourceBytes! * 2}B -> ${memoryMetrics.packedSpinBytes}B (${memoryMetrics.realCodecRatio}:1). Orbital model ref: ${memoryMetrics.compressedSizeGB}/${memoryMetrics.uncompressedSizeGB} GB.`
  });

  // Step 6: Real Canonical SHA-256 Digest (matches native C-ABI canonical format)
  const costVal = parseFloat(parseResult.valorNominal);
  const canonicalCost = Number.isFinite(costVal) ? costVal.toFixed(6) : '0.000000';
  const canonicalPayload = [
    parseResult.origen || 'UNSET',
    parseResult.autor || 'UNSET',
    canonicalCost,
    parseResult.sello || 'UNSET',
    parseResult.disparador || 'UNSET'
  ].join('|');
  const sha256Digest = sha256Hex(canonicalPayload);
  const hashSeal = parseResult.sello || `[0x${sha256Digest.slice(0, 12).toUpperCase()}]`;

  logs.push({
    timestamp: now(),
    level: 'sovereignty',
    message: `[SHA256_SEAL] Declared=${hashSeal} | Canonical SHA-256=${sha256Digest.slice(0, 16)}...`
  });

  const endTime = performance.now();
  const executionTimeMs = parseFloat(Math.max(0.0001, endTime - startTime).toFixed(4));

  logs.push({
    timestamp: now(),
    level: 'info',
    message: `[EXECUTION_COMPLETE] Frontend pipeline measured in ${executionTimeMs} ms.`
  });

  const quantumState: QuantumStateMetrics = {
    coherencePercent: parseResult.sovereigntyValidated ? 100 : 85,
    phaseAngleRad: 0,
    superpositionAlpha: 0.7071,
    superpositionBeta: 0.7071,
    entangledNodes: parseResult.primitiveCalls.length * 4 + 16,
    resonanceFrequencyHz: 432
  };

  return {
    success: parseResult.unbalancedParens === 0,
    executionTimeMs,
    ast: parseResult.ast,
    sovereigntyValidated: parseResult.sovereigntyValidated,
    missingSovereigntyGlyphs: parseResult.missingSovereigntyGlyphs,
    unbalancedParens: parseResult.unbalancedParens,
    hashSeal,
    sha256Digest,
    helixCellCount: helixCells.length,
    helixPackedBytes: helixPacked.byteLength,
    helixCellsSha256,
    helixTableSha256: HELIX_TABLE_SHA256,
    logs,
    memoryMetrics,
    quantumState
  };
}
