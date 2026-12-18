import React, { useMemo, useState } from 'react';
import { Cpu, Copy, CheckCircle, Download, Terminal, Layers, Sparkles, Code, ArrowRight } from 'lucide-react';
import { tokenize } from '../lib/qomega/lexer';
import { parse } from '../lib/qomega/parser';

interface FfiExportViewProps {
  currentCode?: string;
}

export const FfiExportView: React.FC<FfiExportViewProps> = ({ currentCode = '' }) => {
  const [targetLang, setTargetLang] = useState<'rust' | 'cpp' | 'python' | 'fortran' | 'qiskit'>('rust');
  const [copied, setCopied] = useState(false);

  const parsedMeta = useMemo(() => {
    const res = parse(tokenize(currentCode));
    const numericCost = parseFloat(res.valorNominal);
    return {
      ctx: res.origen || 'AETHER.MicroKernel.Core',
      signer: res.autor || 'Aether_Architect',
      cost: Number.isFinite(numericCost) ? numericCost : 500.0,
      hash: res.sello || '[0x7FEE26DBFF29]',
      sync: res.disparador || 'NOW'
    };
  }, [currentCode]);

  const generateFfiCode = () => {
    if (targetLang === 'fortran') {
      return `! =================================================================
! INTERFAZ ISO_C_BINDING: FORTRAN 90 -> native/libaether.so
! Valores extraídos del AST actual del editor
! =================================================================

MODULE aether_fortran_bridge
  USE, INTRINSIC :: ISO_C_BINDING
  IMPLICIT NONE

  TYPE, BIND(C) :: AetherHeaderFrame
    TYPE(C_PTR)    :: ctx_domain
    TYPE(C_PTR)    :: auth_signer
    REAL(C_DOUBLE) :: cost_cycles
    TYPE(C_PTR)    :: hash_seal
    TYPE(C_PTR)    :: sync_trigger
  END TYPE AetherHeaderFrame

  INTERFACE
    ! Subrutina C nativa implementada en native/aether_kernel.c
    SUBROUTINE aether_orbital_step(state, dt, steps) BIND(C, NAME="aether_orbital_step")
      IMPORT :: C_PTR, C_DOUBLE, C_INT32_T
      TYPE(C_PTR), VALUE :: state
      REAL(C_DOUBLE), VALUE :: dt
      INTEGER(C_INT32_T), VALUE :: steps
    END SUBROUTINE aether_orbital_step
  END INTERFACE

END MODULE aether_fortran_bridge`;
    }

    if (targetLang === 'rust') {
      return `// =================================================================
// BINDINGS RUST C-ABI (#[repr(C)]) COMPATIBLES CON native/aether_kernel.h
// Metadatos inyectados desde el AST actual:
//   Ctx=${parsedMeta.ctx} | Auth=${parsedMeta.signer} | Cost=${parsedMeta.cost}
// =================================================================

use std::os::raw::{c_char, c_double};
use std::ffi::CString;

#[repr(C)]
pub struct AetherHeaderFrame {
    pub ctx_domain: *const c_char,
    pub auth_signer: *const c_char,
    pub cost_cycles: c_double,
    pub hash_seal: *const c_char,
    pub sync_trigger: *const c_char,
}

#[repr(C)]
pub struct AetherDispatchResult {
    pub status_code: i32,
    pub dispatch_ns: u64,
    pub sha256_hex: [u8; 65],
}

extern "C" {
    pub fn aether_validate_and_dispatch(frame: *const AetherHeaderFrame) -> AetherDispatchResult;
}

pub fn build_current_frame() -> (AetherHeaderFrame, Vec<CString>) {
    let c_ctx = CString::new("${parsedMeta.ctx}").unwrap();
    let c_auth = CString::new("${parsedMeta.signer}").unwrap();
    let c_hash = CString::new("${parsedMeta.hash}").unwrap();
    let c_sync = CString::new("${parsedMeta.sync}").unwrap();
    let frame = AetherHeaderFrame {
        ctx_domain: c_ctx.as_ptr(),
        auth_signer: c_auth.as_ptr(),
        cost_cycles: ${parsedMeta.cost.toFixed(2)},
        hash_seal: c_hash.as_ptr(),
        sync_trigger: c_sync.as_ptr(),
    };
    (frame, vec![c_ctx, c_auth, c_hash, c_sync])
}`;
    }

    if (targetLang === 'cpp') {
      return `// =================================================================
// ENLACE C++20 CONTRA native/libaether.so (native/aether_kernel.h)
// Compilar con: g++ -O2 -std=c++20 wrapper.cpp native/aether_kernel.c -lm
// =================================================================

#include <iostream>
#include "native/aether_kernel.h"

int main() {
    AetherHeaderFrame frame = {
        "${parsedMeta.ctx}",
        "${parsedMeta.signer}",
        ${parsedMeta.cost.toFixed(2)},
        "${parsedMeta.hash}",
        "${parsedMeta.sync}"
    };

    AetherDispatchResult res = aether_validate_and_dispatch(&frame);
    std::cout << "[C++20 AETHER-FFI] Status: " << res.status_code
              << " | SHA-256: " << res.sha256_hex
              << " | Tiempo interno (ns): " << res.dispatch_ns << std::endl;
    return res.status_code;
}`;
    }

    if (targetLang === 'python') {
      return `# =================================================================
# PYTHON 3 CTYPES BRIDGE CONTRA native/libaether.so
# Sincronizado con native/aether_bridge.py y el AST del editor
# =================================================================

import ctypes

class AetherHeaderFrame(ctypes.Structure):
    _fields_ = [
        ("ctx_domain", ctypes.c_char_p),
        ("auth_signer", ctypes.c_char_p),
        ("cost_cycles", ctypes.c_double),
        ("hash_seal", ctypes.c_char_p),
        ("sync_trigger", ctypes.c_char_p),
    ]

class AetherDispatchResult(ctypes.Structure):
    _fields_ = [
        ("status_code", ctypes.c_int32),
        ("dispatch_ns", ctypes.c_uint64),
        ("sha256_hex", ctypes.c_char * 65),
    ]

lib = ctypes.CDLL("./native/libaether.so")
lib.aether_validate_and_dispatch.argtypes = [ctypes.POINTER(AetherHeaderFrame)]
lib.aether_validate_and_dispatch.restype = AetherDispatchResult

frame = AetherHeaderFrame(
    ctx_domain=b"${parsedMeta.ctx}",
    auth_signer=b"${parsedMeta.signer}",
    cost_cycles=${parsedMeta.cost.toFixed(2)},
    hash_seal=b"${parsedMeta.hash}",
    sync_trigger=b"${parsedMeta.sync}",
)

res = lib.aether_validate_and_dispatch(ctypes.byref(frame))
print("Status:", res.status_code, "SHA-256:", res.sha256_hex.decode("ascii"))`;
    }

    // Qiskit / OpenQASM (conceptual circuit template)
    return `// =================================================================
// PLANTILLA CONCEPTUAL OPENQASM 3.0 (NO EJECUTADA EN QPU FÍSICA)
// Contexto AST: ${parsedMeta.ctx}
// =================================================================

OPENQASM 3.0;
include "stdgates.inc";

qubit[4] q;
bit[4] c;

h q[0];
h q[1];
cx q[0], q[1];

c[0] = measure q[0];
c[1] = measure q[1];`;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generateFfiCode());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const code = generateFfiCode();
    const extMap: Record<string, string> = { rust: 'rs', cpp: 'cpp', python: 'py', fortran: 'f90', qiskit: 'qasm' };
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `aether_ffi_wrapper.${extMap[targetLang]}`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6 font-mono text-slate-100">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-cyan-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-cyan-400 text-xs font-bold uppercase tracking-widest mb-1">
              <Cpu className="w-4 h-4" />
              <span>Generador FFI Basado en AST &amp; Structs C-ABI</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
              Interfaz de Funciones Foráneas (FFI)
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-2xl">
              Genera wrappers enlazables contra <code className="text-emerald-300">native/libaether.so</code> (<code className="text-cyan-300">AetherHeaderFrame</code>) inyectando los valores del AST actual del editor.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleCopy}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors flex items-center space-x-1.5"
            >
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span>{copied ? 'Copiado' : 'Copiar Código'}</span>
            </button>

            <button
              onClick={handleDownload}
              className="bg-gradient-to-r from-cyan-500 to-amber-500 hover:from-cyan-400 hover:to-amber-400 text-slate-950 font-extrabold px-4 py-2 rounded-xl text-xs transition-all flex items-center space-x-2 shadow-lg shadow-cyan-500/20"
            >
              <Download className="w-4 h-4" />
              <span>Descargar Wrapper</span>
            </button>
          </div>
        </div>

        {/* Language Switcher Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 pt-2 border-t border-slate-800">
          <button
            onClick={() => setTargetLang('fortran')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center space-x-2 ${
              targetLang === 'fortran'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-750'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Fortran ISO_C_BINDING (.f90)</span>
          </button>

          <button
            onClick={() => setTargetLang('rust')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center space-x-2 ${
              targetLang === 'rust'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-750'
            }`}
          >
            <Code className="w-4 h-4" />
            <span>Rust #[repr(C)] (.rs)</span>
          </button>

          <button
            onClick={() => setTargetLang('cpp')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center space-x-2 ${
              targetLang === 'cpp'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-750'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>C++20 / C-ABI (.cpp)</span>
          </button>

          <button
            onClick={() => setTargetLang('python')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center space-x-2 ${
              targetLang === 'python'
                ? 'bg-purple-500 text-slate-950 shadow-md shadow-purple-500/20'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-750'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Python ctypes (.py)</span>
          </button>

          <button
            onClick={() => setTargetLang('qiskit')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center space-x-2 ${
              targetLang === 'qiskit'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-750'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>OpenQASM 3.0 (Plantilla)</span>
          </button>
        </div>
      </div>

      {/* Code Viewer Panel */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-inner">
        <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-2">
          <span className="font-bold text-amber-300 flex items-center space-x-1.5">
            <ArrowRight className="w-4 h-4 text-emerald-400" />
            <span>Wrapper Generado desde AST ({parsedMeta.ctx})</span>
          </span>
          <span className="text-[11px] font-mono bg-slate-900 px-2.5 py-0.5 rounded border border-slate-800">
            Target: {targetLang.toUpperCase()}
          </span>
        </div>

        <pre className="text-xs font-mono text-emerald-300/90 leading-relaxed overflow-x-auto p-4 bg-slate-900/60 rounded-xl border border-slate-800">
          <code>{generateFfiCode()}</code>
        </pre>
      </div>
    </div>
  );
};
