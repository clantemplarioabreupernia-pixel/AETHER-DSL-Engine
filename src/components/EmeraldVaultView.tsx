import React, { useState } from 'react';
import { EmeraldVaultBlock } from '../types';
import { Lock, CheckCircle2, FileKey, Copy, Check } from 'lucide-react';

interface EmeraldVaultViewProps {
  blocks: EmeraldVaultBlock[];
}

export const EmeraldVaultView: React.FC<EmeraldVaultViewProps> = ({ blocks }) => {
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  const handleCopy = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6 font-mono text-slate-100">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950/60 to-slate-900 border border-emerald-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-emerald-400 text-xs font-bold uppercase tracking-widest mb-1">
              <Lock className="w-4 h-4" />
              <span>Registro de Sesión AETHER — Sellado Determinista SHA-256</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
              Libro de Ejecución Criptográfica (SHA-256)
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
              Cada programa con contrato de 5 encabezados validado genera un digest RFC 6234 SHA-256 canónico almacenado en el estado en memoria de la sesión (no utiliza ZK-SNARKs ni blockchain distribuida).
            </p>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-emerald-500/40 text-center min-w-[200px]">
            <span className="text-xs text-slate-400 uppercase font-bold">Bloques Registrados</span>
            <div className="text-3xl font-black text-emerald-400 my-1">{blocks.length}</div>
            <span className="text-[11px] text-emerald-300 font-semibold flex items-center justify-center space-x-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>SHA-256 Determinista</span>
            </span>
          </div>
        </div>
      </div>

      {/* Ledger Cards Grid */}
      <div className="space-y-4">
        {blocks.map((block) => (
          <div
            key={block.blockNumber}
            className="bg-slate-900 border border-emerald-500/30 hover:border-emerald-500/60 rounded-xl p-5 shadow-xl transition-all relative overflow-hidden"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 bg-emerald-500/20 border border-emerald-500/40 rounded-lg flex items-center justify-center font-bold text-emerald-400 text-sm">
                  #{block.blockNumber}
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-100">{block.origen}</h3>
                  <div className="text-xs text-slate-400">
                    Auth: <strong className="text-cyan-300">{block.autor}</strong> | Timestamp: {block.timestamp}
                  </div>
                </div>
              </div>

              {/* Hash Badge */}
              <div className="flex items-center space-x-2">
                <div className="bg-slate-950 px-3 py-1.5 rounded-lg border border-cyan-500/40 text-xs text-cyan-300 font-bold flex items-center space-x-2">
                  <FileKey className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{block.sello}</span>
                </div>
                <button
                  onClick={() => handleCopy(block.sello)}
                  className="bg-slate-800 hover:bg-slate-700 p-1.5 rounded-lg text-slate-300 transition-colors"
                  title="Copy Hash Seal"
                >
                  {copiedHash === block.sello ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Block Body Content */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
              <div className="md:col-span-2 space-y-2">
                <span className="text-[10px] text-slate-500 uppercase font-bold">Payload Content (𝚯_Auth)</span>
                <p className="text-xs text-slate-200 bg-slate-950 p-3 rounded-lg border border-slate-800 leading-relaxed">
                  "{block.contenido}"
                </p>
              </div>

              <div className="space-y-3">
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-500 uppercase font-bold">Gas / Cost Allocation (𝚯_Cost)</span>
                  <div className="text-sm font-bold text-emerald-400 mt-0.5">{block.valorNominal}</div>
                </div>

                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-bold">Pauli Spin Compression</span>
                    <div className="text-xs font-bold text-purple-300 mt-0.5">{block.densityRatio}</div>
                  </div>
                  <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-bold border border-emerald-500/30">
                    IMMUTABLE
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

