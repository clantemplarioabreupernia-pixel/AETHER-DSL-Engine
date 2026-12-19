export type GlyphCategory = 'header' | 'operator' | 'action' | 'ffi';

export interface GlyphDefinition {
  symbol: string;
  symbolAlt?: string;
  letter: string;
  name: string;
  category: GlyphCategory;
  description: string;
  quantumProperty: string;
  codeSnippet: string;
}


export type TokenType =
  | 'GLYPH_CTX'
  | 'GLYPH_AUTH'
  | 'GLYPH_COST'
  | 'GLYPH_HASH'
  | 'GLYPH_SYNC'
  | 'GLYPH_OPERATOR'
  | 'PRIMITIVE'
  | 'KEYWORD'
  | 'STRING'
  | 'NUMBER'
  | 'IDENTIFIER'
  | 'LPAREN'
  | 'RPAREN'
  | 'HASH_SEAL'
  | 'COMMENT';

export interface Token {
  type: TokenType;
  value: string;
  line: number;
  col: number;
}

export interface ASTNode {
  type: 'Program' | 'HeaderBlock' | 'PrimitiveCall' | 'QuantumDeclaration' | 'VortexStatement';
  name?: string;
  ctx?: string;
  auth?: { contenido?: string; autor?: string };
  cost?: { valor?: string; tipo?: string };
  hash?: string;
  sync?: { disparador?: string };
  // Alias properties for backwards compatibility
  origen?: string;
  alma?: { contenido?: string; autor?: string };
  poder?: { valor?: string; tipo?: string };
  sello?: string;
  tiempo?: { disparador?: string };
  action?: string;
  args?: Record<string, any>;
  children?: ASTNode[];
  isValidSovereignty?: boolean;
  rawText?: string;
  line?: number;
}


export interface LogMessage {
  timestamp: string;
  level: 'info' | 'quantum' | 'sovereignty' | 'warning' | 'error' | 'pauli';
  message: string;
}

export interface OrbitalState {
  name: string; // 1s, 2s, 2p, 3s, 3p, 3d, 4s, 4p, 4d, 4f
  capacity: number;
  spinUpCount: number;
  spinDownCount: number;
  energyLevel: number;
}

export interface MemoryMetrics {
  uncompressedSizeGB: number;
  compressedSizeGB: number;
  compressionRatio: number; // Conceptual orbital model ratio
  pauliSpinEfficiencyPercent: number;
  orbitals: OrbitalState[];
  entropyLevel: number;
  sourceBytes?: number;
  packedSpinBytes?: number;
  realCodecRatio?: number;
}

export interface QuantumStateMetrics {
  coherencePercent: number; // 0 - 100%
  phaseAngleRad: number; // 0 to 2*PI
  superpositionAlpha: number; // |0> amplitude
  superpositionBeta: number;  // |1> amplitude
  entangledNodes: number;
  resonanceFrequencyHz: number; // Conceptual reference clock (432 Hz)
}

export interface CompilationResult {
  success: boolean;
  executionTimeMs: number; // Measured wall-clock latency
  ast: ASTNode | null;
  sovereigntyValidated: boolean;
  missingSovereigntyGlyphs: string[];
  unbalancedParens: number;
  hashSeal: string;
  sha256Digest: string;
  helixCellCount: number;
  helixPackedBytes: number;
  helixCellsSha256: string;
  helixTableSha256: string;
  logs: LogMessage[];
  memoryMetrics: MemoryMetrics;
  quantumState: QuantumStateMetrics;
}

export interface EmeraldVaultBlock {
  blockNumber: number;
  timestamp: string;
  origen: string;
  autor: string;
  contenido: string;
  valorNominal: string;
  sello: string;
  hashSignature: string;
  isEternal: boolean;
  densityRatio: string;
}

