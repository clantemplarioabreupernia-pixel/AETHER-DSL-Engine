# HELIX-02-33 — Kernel Híbrido AETHER-DSL / C-ABI y Celdas Autoverificables CRC-5

> **Cátedra 3 de 33 — Tomo I: Núcleo Soberano y Lenguaje Madre**  
> **Repositorio de Origen:** `2026.2.0-AETHER` / `AETHER-DSL` *(transcrito y unificado a **HELIX PRIME 3333**)*

[![Build Status](https://img.shields.io/badge/Build-Passing-brightgreen.svg)]()
[![Node Tests](https://img.shields.io/badge/Node%20Tests-11%2F11%20Passing-emerald.svg)]()
[![Native C11](https://img.shields.io/badge/Native%20C11-Verified%20GCC%2012.2-cyan.svg)]()
[![Python Bridge](https://img.shields.io/badge/Python%203.11-ctypes%20C--ABI-blue.svg)]()
[![HELIX Standard](https://img.shields.io/badge/Standard-HELIX%20PRIME%203333-indigo.svg)]()

---

## Arquitectura Verificada (HELIX PRIME 3333)

1. **Núcleo HELIX PRIME 3333 (`src/lib/helix/`):**
   - `helixPrime33.ts`: Base prima $P_{33}$ (`2..137`, $\sum = 1988$), isomorfismo biyectivo de 5 vías $\Phi_{33}$ (Primos $\leftrightarrow$ Colores CIELAB $\Delta E_{00} \ge 5.0$ $\leftrightarrow$ Notas `C3..G#5` $\leftrightarrow$ Frecuencias `A4=432 Hz` en mHz y `Q16.16` $\leftrightarrow$ 33 Glifos), celda atómica de 33 bits `HelixCell33` con **CRC-5 ITU-T G.704 (`0x05`)** (detección exhaustiva `33/33` de errores de 1 bit), empaquetado compacto (`33` celdas $\to$ `137 B`, razón `1.927:1` real / `1.939:1` asintótica) y `CRT_MODULI_10` ($M_{10} = 6\,469\,693\,230 > 2^{32}$).
   - `cielab.ts`: Conversión exacta sRGB $\to$ CIE XYZ (D65) $\to$ CIELAB y métrica **CIEDE2000** ($\min \Delta E_{00} = 17.0952$, $\max = 111.8934$, media $= 47.3246$ en $528$ pares).
   - `fixedPoint.ts`: Aritmética entera determinista `Q16.16` y `DecimalExact` (`BigInt` a $10^{18}$, cero deriva IEEE-754).

2. **Frontend AST Determinista (`src/lib/qomega/`):**
   - `lexer.ts` y `parser.ts`: Tokenización y validación de contrato de 5 campos (`𝚯_Ctx`, `𝚯_Auth`, `𝚯_Cost`, `𝚯_Hash`, `𝚯_Sync` + alias legacy `Ω_*`).
   - `vm.ts`: SHA-256 RFC 6234 puro sincrónico y pipeline `compileAndRun` con emisión de `HelixCell33` y digests deterministas.
   - `pauliMemory.ts`: Códec real de 2 bits sin pérdida (`4.00:1`) separado explícitamente del modelo orbital conceptual (`10:1`).

3. **Kernel Nativo C11 C-ABI y Puente Python 3 (`native/`):**
   - `aether_kernel.h` / `aether_kernel.c`: Despacho *fail-closed* `AetherHeaderFrame`, SHA-256, `HelixCell33` + CRC-5, `Q16.16`, interés compuesto `unsigned __int128` (`10^18`, cero floats) y kernel `TRAJ3D`.
   - `test_native.c`: Suite de 11 comprobaciones y benchmarks C11 (`1.269 µs/dispatch` SHA-256; `87.3 ns/celda` `HelixCell33`).
   - `aether_bridge.py`: Verificación cruzada Python 3 `ctypes` + `decimal.Decimal` (`prec=50`).

---

## Hashes SHA-256 de Paridad Determinista

| Vector | SHA-256 |
|---|---|
| RFC 6234 (`"abc"`) | `ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad` |
| Tabla canónica $\Phi_{33}$ | `8be815f481393ee0a638cfab6b7a75f598cb0e92adeca9942cd2130145aaacfd` |
| Marco canónico (`aether-microkernel-init`) | `6cd73e4d5b08e62111fd65a0bd5ba56a433d7b9614dc7047a6aad84357ff6daf` |

---

## Verificación Reproducible

```bash
npm install
npm test
npm run lint
npm run verify:native
npm run build
```

---

## Alcance Científico

- **Verificado y Medido:** Lexer/parser 5-tupla, paridad SHA-256 TS/C11/Python, `P_33` ($\sum = 1988$), $\Delta E_{00} \ge 17.0952$, `HelixCell33` CRC-5 (`33/33` flips detectados), empaquetado 2-bit (`4.00:1`) y 33-bit (`1.927:1` en $N=33$), y paridad exacta `Q16.16` / `DecimalExact`.
- **Modelos Conceptuales / Simulados:** El modelo orbital de 10 orbitales (`10:1`) y la etiqueta de reloj `432 Hz` son representaciones conceptuales y no ejecutan en hardware cuántico.
