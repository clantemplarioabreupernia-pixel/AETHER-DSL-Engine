import { GlyphDefinition } from '../../types';

export const SOVEREIGNTY_GLYPHS: GlyphDefinition[] = [
  {
    symbol: '𝚯_Ctx',
    letter: 'Context',
    name: 'Namespace & Runtime Domain',
    category: 'header',
    description: 'Instancia el espacio de nombres del sistema y el ámbito de ejecución para el kernel VORTEX.',
    quantumProperty: 'Domain Vector |Ψ_ctx⟩',
    codeSnippet: '(𝚯_Ctx "VORTEX.Core.Kernel")'
  },
  {
    symbol: '𝚯_Auth',
    letter: 'Author',
    name: 'Cryptographic Identity Signature',
    category: 'header',
    description: 'Inyecta la identidad criptográfica verificada por par de llaves asimétricas Ed25519.',
    quantumProperty: 'Signature Proof η(A)',
    codeSnippet: '(𝚯_Auth :payload "Vortex Core Kernel v5.0" :signer "Dev01")'
  },
  {
    symbol: '𝚯_Cost',
    letter: 'Compute',
    name: 'Nominal Compute & State Valuation',
    category: 'header',
    description: 'Fija el presupuesto computacional y el costo de estado inalterable en ciclos de reloj.',
    quantumProperty: 'State Energy Valuation Ê|ψ⟩',
    codeSnippet: '(𝚯_Cost :cycles 1000.00 :unit "ComputeCredits")'
  },
  {
    symbol: '𝚯_Hash',
    letter: 'HashSeal',
    name: 'Zero-Knowledge Cryptographic Hash',
    category: 'header',
    description: 'Sello ZK-Hash indeleble que valida la integridad del bytecode compilado.',
    quantumProperty: 'ZK-SNARK Proof Hash [0x7FEE26DB]',
    codeSnippet: '(𝚯_Hash "[0x7FEE26DBFF29]")'
  },
  {
    symbol: '𝚯_Sync',
    letter: 'Timestamp',
    name: 'Atomic Synchronization Trigger',
    category: 'header',
    description: 'Sincronizador temporal atómico que sella el bloque de estado en el libro inmutable.',
    quantumProperty: 'Temporal Operator U(t, t₀)',
    codeSnippet: '(𝚯_Sync :trigger "NOW")'
  }
];

export const PRIMORDIAL_GLYPHS_22: GlyphDefinition[] = [
  { symbol: '∇', letter: 'Grad', name: 'Vector Gradient Dispatch', category: 'operator', description: 'Direcciona el flujo de ejecución en paralelo a través de hilos de GPU.', quantumProperty: 'Gradient Field ∇f', codeSnippet: '(∇ :vector "SPIN_FIELD")' },
  { symbol: 'Δ', letter: 'Delta', name: 'State Mutation Delta', category: 'operator', description: 'Calcula y aplica la diferencia diferencial de estado en tiempo real.', quantumProperty: 'Delta Transition ΔS', codeSnippet: '(Δ :state "MUTATE")' },
  { symbol: 'Σ', letter: 'Sum', name: 'Parallel Tensor Summation', category: 'operator', description: 'Suma de tensores masivos con reducción por hardware CUDA/AVX-512.', quantumProperty: 'Tensor Sum Σ_i A_i', codeSnippet: '(Σ :tensor "ARRAY_A")' },
  { symbol: 'Π', letter: 'Prod', name: 'Quantum Tensor Product', category: 'operator', description: 'Producto tensorial directo para entrelazamiento de estados cuantizados.', quantumProperty: 'Kronecker Product A ⊗ B', codeSnippet: '(Π :a "STATE_A" :b "STATE_B")' },
  { symbol: '↑', symbolAlt: 'SPIN_UP', letter: 'SpinUp', name: 'Pauli Spin Up (+½)', category: 'operator', description: 'Carga de memoria en espín positivo (+½) para empaquetamiento 10:1.', quantumProperty: 'Quantum Spin |+½⟩', codeSnippet: '(↑ :orbital "1s")' },
  { symbol: '↓', symbolAlt: 'SPIN_DN', letter: 'SpinDown', name: 'Pauli Spin Down (-½)', category: 'operator', description: 'Carga de memoria en espín negativo (-½) en subnivel orbital.', quantumProperty: 'Quantum Spin |-½⟩', codeSnippet: '(↓ :orbital "1s")' },
  { symbol: '⊕', letter: 'Xor', name: 'Superposition XOR Gate', category: 'operator', description: 'Puerta lógica cuántica CNOT / XOR para manipulación de estados.', quantumProperty: 'Quantum CNOT Gate', codeSnippet: '(⊕ :target "QUBIT_0")' },
  { symbol: '⬡', letter: 'Block', name: 'Immutable State Block', category: 'operator', description: 'Ancla el registro en la Bóveda de Estado Criptográfico.', quantumProperty: 'Ledger Cell Seal', codeSnippet: '(⬡ :ledger "STATEDB")' },
  { symbol: '🛡', letter: 'Guard', name: 'Zero-Knowledge Guard', category: 'operator', description: 'Escudo de privacidad ZK que protege la confidencialidad de datos.', quantumProperty: 'ZK-SNARK Shield', codeSnippet: '(🛡 :privacy "MAXIMUM")' },
  { symbol: '⚡', letter: 'Fast', name: 'Ultra-low Latency Dispatch', category: 'operator', description: 'Ejecución prioritaria en Kernel Ultra-Short (0.4 ms).', quantumProperty: 'Sub-millisecond JIT', codeSnippet: '(⚡ :latency "0.4ms")' },
  { symbol: '⇄', letter: 'FFI', name: 'Foreign Function Interface', category: 'operator', description: 'Interoperabilidad nativa con Rust, C++, Python y OpenQASM.', quantumProperty: 'C-ABI Zero Overhead', codeSnippet: '(⇄ :target "RUST")' },
  { symbol: 'λ', letter: 'Lambda', name: 'Pure Functional State', category: 'operator', description: 'Definición de función pura sin efectos secundarios.', quantumProperty: 'Stateless Pure Lambda', codeSnippet: '(λ :input "X" :expr "X*2")' }
];

export const ACTION_PRIMITIVES: GlyphDefinition[] = [
  {
    symbol: 'DISPATCH',
    letter: 'VERB',
    name: 'Kernel Dispatch',
    category: 'action',
    description: 'Envía el lote de instrucciones al compilador JIT nativo VORTEX.',
    quantumProperty: 'Kernel Invocation JIT (0.4ms)',
    codeSnippet: '(DISPATCH :kernel "VORTEX_CORE" :mode "NATIVE")'
  },
  {
    symbol: 'COMPRESS',
    letter: 'VERB',
    name: 'Pauli Density Compression',
    category: 'action',
    description: 'Aplica el Principio de Exclusión de Pauli para comprimir vectores en memoria (ratio 10:1).',
    quantumProperty: 'Spinor Orbital Density Packing',
    codeSnippet: '(COMPRESS :method "PAULI_SPIN" :target "TENSOR_BUFFER")'
  },
  {
    symbol: 'SYNCHRONIZE',
    letter: 'VERB',
    name: 'Clock Sintonization (432Hz)',
    category: 'action',
    description: 'Establece la frecuencia de sincronización armónica del procesador.',
    quantumProperty: 'Harmonic Clock Sync 432 Hz',
    codeSnippet: '(SYNCHRONIZE :clock "432Hz" :harmonic true)'
  },
  {
    symbol: 'ANCHOR',
    letter: 'VERB',
    name: 'Ledger State Anchor',
    category: 'action',
    description: 'Escribe el bloque compilado de forma inmutable en el registro de estados ZK.',
    quantumProperty: 'Cryptographic State Write',
    codeSnippet: '(ANCHOR :ledger "STATE_LEDGER" :immutable true)'
  },
  {
    symbol: 'COLLAPSE',
    letter: 'VERB',
    name: 'Quantum Measurement Collapse',
    category: 'action',
    description: 'Colapsa la función de onda de superposición en un resultado determinista.',
    quantumProperty: 'Measurement Operation |ψ⟩ → |x⟩',
    codeSnippet: '(COLLAPSE :target "SUPERPOSITION_STATE")'
  }
];

export const SAMPLE_SCRIPTS = [
  {
    id: 'aether-microkernel-init',
    title: 'AETHER-DSL Micro-Kernel Initialization (0.4ms)',
    description: 'Pipeline de ejecución en micro-kernel AETHER-DSL con despacho de baja latencia e integridad Quad-Header.',
    code: `;; AETHER-DSL MICRO-KERNEL DISPATCH
(DISPATCH :kernel "AETHER_MICRO_KERNEL" :latency "0.4ms")

(𝚯_Ctx "AETHER.MicroKernel.Core")
(𝚯_Auth :payload "Low Latency FFI Engine" :signer "Aether_Architect")
(𝚯_Cost :cycles 500.00 :unit "MicroKernelOps")
(𝚯_Hash "[0x7FEE26DBFF29]")
(𝚯_Sync :trigger "NOW")

(SYNCHRONIZE :clock "432Hz" :harmonic true)
(DISPATCH :interface "IPC_PIPE" :mode "ZERO_COPY")
(ANCHOR :ledger "IMMUTABLE_PROOF_LEDGER" :immutable true)`
  },
  {
    id: 'aether-ffi-rust-ipc',
    title: 'AETHER FFI Bridge (Rust / C++ / Python)',
    description: 'Comunicación IPC sin copia a través de bindings nativos C-ABI con bibliotecas Rust, C++20 y Python PyO3.',
    code: `;; AETHER-DSL FOREIGN FUNCTION INTERFACE (FFI & IPC)
(DISPATCH :kernel "AETHER_FFI_IPC_BRIDGE")

(𝚯_Ctx "AETHER.FFI.RustCPlusPlusPipe")
(𝚯_Auth :payload "C-ABI Zero-Copy Channel" :signer "Systems_Engineer")
(𝚯_Cost :cycles 300.00 :unit "IPC_Tokens")
(𝚯_Hash "[0xC432A789FF00]")
(𝚯_Sync :trigger "NOW")

(SYNCHRONIZE :clock "432Hz" :mode "FFI_LOCK")
(ANCHOR :ledger "IMMUTABLE_PROOF_LEDGER")`
  },
  {
    id: 'pauli-spinor-compression',
    title: 'AETHER Pauli Spin Density (10:1 Ratio)',
    description: 'Compresión por espín de datos en la memoria del micro-kernel para transferencia ultrarrápida.',
    code: `;; AETHER-DSL PAULI MEMORY DENSITY PACKING
(DISPATCH :module "AETHER_SPIN_COMPRESSOR")

(𝚯_Ctx "AETHER.Memory.SpinDensity")
(𝚯_Auth :payload "Micro-Kernel Payload Compression" :signer "Kernel_Dev")
(𝚯_Cost :cycles 1200.00 :unit "MemoryUnits")
(𝚯_Hash "[0xA91C2204F98E]")
(𝚯_Sync :trigger "IMMEDIATE")

(COMPRESS :method "PAULI_EXCLUSION" :uncompressed "20.0 GB" :compressed "2.0 GB")
(ANCHOR :ledger "IMMUTABLE_PROOF_LEDGER")`
  }
];

