# AETHER-DSL Engine & C-ABI Micro-Kernel Workbench

[![Build Status](https://img.shields.io/badge/Build-Passing-brightgreen.svg)]()
[![Node Tests](https://img.shields.io/badge/Node%20Tests-6%2F6%20Passing-emerald.svg)]()
[![Native C11](https://img.shields.io/badge/Native%20C11-Verified%20GCC%2012-cyan.svg)]()
[![Python Bridge](https://img.shields.io/badge/Python%203-ctypes%20C--ABI-blue.svg)]()

> **AETHER-DSL** is a domain-specific language (DSL) workbench combining a deterministic TypeScript S-expression lexer/parser, an RFC 6234 SHA-256 frame verifier, a native **C11 C-ABI shared library** (`native/aether_kernel.c`), and a **Python 3 `ctypes` FFI bridge** (`native/aether_bridge.py`).

---

## Verified Architecture & Components

1. **Deterministic S-Expression Frontend (`src/lib/qomega/`):**
   - `lexer.ts`: Tokenizes 5-tuple header glyphs (`𝚯_Ctx`, `𝚯_Auth`, `𝚯_Cost`, `𝚯_Hash`, `𝚯_Sync` + legacy `Ω_*` aliases), operator glyphs, action primitives, keywords, strings, numbers, comments, and bracketed hash seals.
   - `parser.ts`: Builds the AST, tracks unbalanced parentheses, and enforces the mandatory 5-tuple header contract (`sovereigntyValidated`).
   - `vm.ts`: Executes the frontend pipeline, measures real wall-clock latency via `performance.now()`, and computes deterministic RFC 6234 SHA-256 digests.
   - `pauliMemory.ts`: Implements both a **real 2-bit lossless state packer** (`4.00:1` ratio on `Uint8Array`) and a **conceptual atomic orbital visualizer** (explicitly separated from physical RAM hardware claims).

2. **Native C11 C-ABI Micro-Kernel (`native/aether_kernel.h`, `native/aether_kernel.c`):**
   - Defines `AetherHeaderFrame` (`ctx_domain`, `auth_signer`, `cost_cycles`, `hash_seal`, `sync_trigger`) compatible with C, C++20, Rust `#[repr(C)]`, Fortran `ISO_C_BINDING`, and Python `ctypes`.
   - Implements RFC 6234 SHA-256 (verified against `"abc"` test vector), fail-closed header validation, 2-bit spin-state packing (`1024 B -> 256 B`), compound interest, and 3D orbital integration kernels.

3. **Python 3 `ctypes` Verification Bridge (`native/aether_bridge.py`):**
   - Loads `native/libaether.so` directly via `ctypes.CDLL`, marshals `AetherHeaderFrame` structs across the C-ABI boundary, and verifies SHA-256 parity with TypeScript.

---

## Quick Start & Reproducible Verification

### 1. Install Dependencies & Run TypeScript Tests
```bash
npm install
npm test
npm run lint
```

### 2. Compile Native C11 Kernel & Run C + Python Benchmarks
Requires `gcc` and `python3`:
```bash
npm run verify:native
```

### 3. Build & Start Web Workbench (Port 3000)
```bash
npm run build
npm start
```

---

## Scope & Scientific Honesty Boundary

- **Implemented & Measured:** S-expression lexer/parser, 5-tuple contract enforcement, RFC 6234 SHA-256 parity across TS and C11, C11 C-ABI struct dispatch, Python `ctypes` invocation, and lossless 2-bit state packing (`4:1`).
- **Conceptual / Simulated Models:** The 10:1 orbital subshell capacity model (`1s..4f`), the `432 Hz` conceptual clock tag, and the OpenQASM template represent conceptual metaphors/simulations and do not execute on quantum hardware or physically compress 20 GB of RAM.
- **Future Work:** Hardware HSM/TPM enclave signing, zero-knowledge SNARK circuits, multi-node distributed persistence, and automated COBOL/FORTRAN AST transcompilation.
