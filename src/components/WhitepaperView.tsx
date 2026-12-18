import React, { useState } from 'react';
import { Download, Copy, Check, Award, BookOpen } from 'lucide-react';

export const WhitepaperView: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const whitepaperMarkdown = `# AETHER-DSL: ARQUITECTURA DE LENGUAJE DSL DETERMINISTA Y PUENTE C-ABI EN C11 / TYPESCRIPT

**Especificación Técnica y Documento de Arquitectura (Preprint Reproducible)**  
**Versión:** 2026.2-AETHER-VERIFIED  
**Clasificación:** Ingeniería de Compiladores, FFI C-ABI y Auditoría Criptográfica SHA-256  

---

## 1. RESUMEN Y ALCANCE REAL DEL PROYECTO

**AETHER-DSL** es un prototipo funcional de lenguaje de dominio específico (DSL) basado en expresiones simbólicas (S-expressions) acompañado de:
1. **Frontend Analítico en TypeScript:** Analizador léxico (\`src/lib/qomega/lexer.ts\`), analizador sintáctico AST (\`src/lib/qomega/parser.ts\`) y motor de verificación (\`src/lib/qomega/vm.ts\`) con digest RFC 6234 SHA-256 síncrono.
2. **Micro-Kernel Nativo C11 (\`native/aether_kernel.c\`):** Biblioteca compartida (\`libaether.so\`) con interfaz C-ABI (\`AetherHeaderFrame\`), validador *fail-closed* de 5 campos, SHA-256 nativo, codec binario de 2 bits/estado (ratio exacto 4:1) y núcleos numéricos de prueba (interés compuesto e integración orbital 3D).
3. **Puente Python 3 \`ctypes\` (\`native/aether_bridge.py\`):** Enlace FFI real que invoca la biblioteca compartida C11 sin capa HTTP/JSON intermedia.

---

## 2. FRONTERA DE HONESTIDAD CIENTÍFICA

Para garantizar rigor académico e industrial, este documento separa estrictamente lo implementado y medido de las analogías conceptuales:

| Capacidad / Concepto | Estado Real en el Repositorio | Evidencia Verificable |
| :--- | :--- | :--- |
| **Lexer + Parser AST + Contrato 5-Tupla** | **IMPLEMENTADO Y PROBADO** | \`tests/run_tests.ts\` (6/6 pruebas pasan) |
| **Verificación SHA-256 (RFC 6234)** | **IMPLEMENTADO Y VERIFICADO** | Vector \`"abc"\` + paridad exacta TS ↔ C11 |
| **Puente Nativo C-ABI y Python \`ctypes\`** | **IMPLEMENTADO Y MEDIDO** | \`native/test_native.c\`, \`native/aether_bridge.py\` |
| **Empaquetado Bitwise 2-bit (4:1)** | **IMPLEMENTADO Y MEDIDO** | \`1024 B -> 256 B\` sin pérdida en C11 y TS |
| **Modelo Orbital de Pauli (10:1) y 432 Hz** | **ABSTRACCIÓN CONCEPTUAL / SIMULACIÓN** | No comprime 20 GB físicos ni usa reloj hardware 432 Hz |
| **ZK-SNARKs / Blockchain / DO-178C** | **TRABAJO FUTURO (NO IMPLEMENTADO)** | El libro actual es estado en memoria con SHA-256 |

---

## 3. CONTRATO OBLIGATORIO DE 5 CAMPOS (5-TUPLE HEADER)

Toda unidad de ejecución válida en AETHER-DSL requiere cinco declaraciones explícitas antes de emitir resultado válido:

1. **\`𝚯_Ctx\`** (alias \`Ω_O\`): Dominio o espacio de nombres lógico.
2. **\`𝚯_Auth\`** (alias \`Ω_A\`): Carga útil y firmante declarado.
3. **\`𝚯_Cost\`** (alias \`Ω_P\`): Presupuesto numérico de ciclos/unidades (> 0 en C-ABI).
4. **\`𝚯_Hash\`** (alias \`Ω_S\`): Sello hexadecimal declarado.
5. **\`𝚯_Sync\`** (alias \`Ω_T\`): Disparador lógico de sincronización.

Si falta cualquiera de los cinco campos o existen paréntesis desbalanceados, el parser marca \`sovereigntyValidated = false\` y el núcleo C11 retorna un código de error negativo determinista (\`-1\` a \`-6\`).

---

## 4. REPRODUCIBILIDAD EXPERIMENTAL

Cualquier revisor académico puede verificar de forma independiente todas las métricas ejecutando:

\`\`\`bash
npm install
npm test
npm run verify:native
npm run lint
npm run build
\`\`\`

---
*Documento técnico de código abierto. AETHER-DSL Workbench (2026).*
`;

  const handleCopy = () => {
    navigator.clipboard.writeText(whitepaperMarkdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([whitepaperMarkdown], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'AETHER_DSL_Technical_Whitepaper.md');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-cyan-500/30 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute -right-12 -bottom-12 p-8 opacity-10 pointer-events-none">
          <BookOpen className="w-80 h-80 text-cyan-400" />
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center space-x-2 text-cyan-400 text-xs font-bold uppercase tracking-widest mb-2">
              <Award className="w-4 h-4 text-emerald-400" />
              <span>Especificación Técnica Verificable y Frontera Científica</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
              Whitepaper Técnico AETHER-DSL
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm mt-2 max-w-3xl leading-relaxed">
              Documentación técnica alineada estrictamente con el código fuente real del repositorio: frontend TypeScript, núcleo C11 C-ABI, puente Python ctypes y separación explícita entre módulos medidos y modelos conceptuales.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={handleCopy}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-bold transition-all border border-slate-700"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? '¡COPIADO!' : 'COPIAR WHITEPAPER'}</span>
            </button>

            <button
              onClick={handleDownload}
              className="flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 text-xs font-extrabold transition-all shadow-lg shadow-cyan-500/20 active:scale-95"
            >
              <Download className="w-4 h-4" />
              <span>DESCARGAR MARKDOWN (.md)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Key Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 font-mono uppercase font-bold mb-1">ESPECIFICACIÓN</div>
          <div className="text-sm font-extrabold text-cyan-400 font-mono">AETHER-2026.2</div>
          <div className="text-[11px] text-slate-400 mt-1">Preprint Técnico Reproducible</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 font-mono uppercase font-bold mb-1">C-ABI NATIVO</div>
          <div className="text-sm font-extrabold text-emerald-400 font-mono">C11 + Python ctypes</div>
          <div className="text-[11px] text-slate-400 mt-1">Validación y SHA-256 sin HTTP</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 font-mono uppercase font-bold mb-1">CODEC REAL</div>
          <div className="text-sm font-extrabold text-purple-400 font-mono">4.00 : 1 (2-bit)</div>
          <div className="text-[11px] text-slate-400 mt-1">1024 B → 256 B sin pérdida</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 font-mono uppercase font-bold mb-1">CRIPTOGRAFÍA</div>
          <div className="text-sm font-extrabold text-amber-400 font-mono">RFC 6234 SHA-256</div>
          <div className="text-[11px] text-slate-400 mt-1">Paridad exacta TS ↔ C11</div>
        </div>
      </div>

      {/* Paper Content Display */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 sm:p-10 text-slate-300 font-mono text-xs sm:text-sm leading-relaxed whitespace-pre-wrap selection:bg-cyan-500/30">
        {whitepaperMarkdown}
      </div>
    </div>
  );
};
