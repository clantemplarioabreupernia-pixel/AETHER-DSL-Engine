import React from 'react';
import { Cpu, Zap, Activity, ShieldCheck, Play, Sparkles, Code, Atom, BookOpen, FileText, Package, GitBranch, Terminal } from 'lucide-react';
import { SAMPLE_SCRIPTS } from '../lib/qomega/glyphs';

interface HeaderProps {
  activeTab: 'ide' | 'pauli' | 'glyphs' | 'vault' | 'ai' | 'spec' | 'qpm' | 'ffi' | 'ebnf' | 'demo' | 'paper';
  setActiveTab: (tab: 'ide' | 'pauli' | 'glyphs' | 'vault' | 'ai' | 'spec' | 'qpm' | 'ffi' | 'ebnf' | 'demo' | 'paper') => void;
  onExecute: () => void;
  onSelectPreset: (code: string) => void;
  isExecuting: boolean;
  sovereigntyValid: boolean;
  measuredLatencyMs: number | null;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onExecute,
  onSelectPreset,
  isExecuting,
  sovereigntyValid,
  measuredLatencyMs
}) => {
  return (
    <header className="bg-slate-900 border-b border-cyan-500/20 text-slate-100 sticky top-0 z-50 shadow-xl backdrop-blur-md bg-opacity-95">
      {/* Top Banner */}
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-4">
        {/* Logo & Title */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-500 to-emerald-400 p-0.5 shadow-lg shadow-cyan-500/10">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center font-black text-cyan-400 text-xl tracking-wider">
              𝚯
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="font-extrabold text-base sm:text-lg text-slate-100 tracking-tight">
                HELIX-02-33 <span className="text-cyan-400 text-[11px] px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/30 font-mono">AETHER-DSL / C-ABI · CRC-5</span>
              </h1>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Cátedra 3 de 33 — Tomo I · Kernel Híbrido y Celdas Autoverificables CRC-5 (HELIX PRIME 3333)
            </p>
          </div>
        </div>

        {/* Live Metrics Pills */}
        <div className="hidden lg:flex items-center space-x-3 text-xs font-mono">
          <div className="flex items-center space-x-1.5 bg-slate-800/80 px-2.5 py-1 rounded-md border border-slate-700/60 text-emerald-400">
            <Zap className="w-3.5 h-3.5" />
            <span>Parse/VM: <strong className="text-emerald-300">{measuredLatencyMs !== null ? `${measuredLatencyMs} ms` : '---'}</strong></span>
          </div>
          <div className="flex items-center space-x-1.5 bg-slate-800/80 px-2.5 py-1 rounded-md border border-slate-700/60 text-cyan-400">
            <Activity className="w-3.5 h-3.5" />
            <span>Modelo Reloj: <strong className="text-cyan-300">432 Hz (Sim)</strong></span>
          </div>
          <div className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-md border text-xs font-mono transition-colors ${
            sovereigntyValid 
              ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300' 
              : 'bg-amber-950/40 border-amber-500/30 text-amber-300'
          }`}>
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Contrato 5-Tupla: <strong>{sovereigntyValid ? 'VALIDADO [𝚯]' : 'INCOMPLETO'}</strong></span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-3">
          {/* Preset Selector */}
          <select
            onChange={(e) => {
              const selected = SAMPLE_SCRIPTS.find(s => s.id === e.target.value);
              if (selected) onSelectPreset(selected.code);
            }}
            className="bg-slate-800 text-xs text-slate-200 border border-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-cyan-500 font-mono"
            defaultValue={SAMPLE_SCRIPTS[0].id}
          >
            <option value="" disabled>Cargar Pipeline Predefinido...</option>
            {SAMPLE_SCRIPTS.map((script) => (
              <option key={script.id} value={script.id}>
                {script.title}
              </option>
            ))}
          </select>

          {/* Execute Button */}
          <button
            onClick={onExecute}
            disabled={isExecuting}
            className={`flex items-center space-x-2 px-4 py-1.5 rounded-lg font-semibold text-xs transition-all shadow-lg ${
              isExecuting
                ? 'bg-cyan-700/50 text-cyan-200 cursor-not-allowed'
                : 'bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 shadow-cyan-500/20 active:scale-95'
            }`}
          >
            <Play className={`w-3.5 h-3.5 fill-current ${isExecuting ? 'animate-spin' : ''}`} />
            <span>{isExecuting ? 'COMPILANDO...' : 'EJECUTAR AST'}</span>
          </button>
        </div>
      </div>

      {/* Primary Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 flex space-x-1 border-t border-slate-800/80 overflow-x-auto text-xs font-medium">
        <button
          onClick={() => setActiveTab('ide')}
          className={`flex items-center space-x-2 px-3.5 py-2.5 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'ide'
              ? 'border-cyan-400 text-cyan-400 bg-slate-800/50'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
          }`}
        >
          <Code className="w-4 h-4" />
          <span>IDE y Compilador (.aether)</span>
        </button>

        <button
          onClick={() => setActiveTab('demo')}
          className={`flex items-center space-x-2 px-3.5 py-2.5 border-b-2 transition-colors whitespace-nowrap font-bold ${
            activeTab === 'demo'
              ? 'border-emerald-400 text-emerald-300 bg-emerald-950/40'
              : 'border-transparent text-emerald-400/80 hover:text-emerald-200 hover:bg-slate-800/30'
          }`}
        >
          <Terminal className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span>Prueba en Vivo (Legacy Bridge)</span>
        </button>

        <button
          onClick={() => setActiveTab('paper')}
          className={`flex items-center space-x-2 px-3.5 py-2.5 border-b-2 transition-colors whitespace-nowrap font-bold ${
            activeTab === 'paper'
              ? 'border-purple-400 text-purple-300 bg-purple-950/40'
              : 'border-transparent text-purple-400/80 hover:text-purple-200 hover:bg-slate-800/30'
          }`}
        >
          <BookOpen className="w-4 h-4 text-purple-400" />
          <span>Whitepaper Científico (Paper)</span>
        </button>

        <button
          onClick={() => setActiveTab('pauli')}
          className={`flex items-center space-x-2 px-3.5 py-2.5 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'pauli'
              ? 'border-cyan-400 text-cyan-400 bg-slate-800/50'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
          }`}
        >
          <Atom className="w-4 h-4" />
          <span>Memoria Espinorial (Pauli 10:1)</span>
        </button>

        <button
          onClick={() => setActiveTab('glyphs')}
          className={`flex items-center space-x-2 px-3.5 py-2.5 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'glyphs'
              ? 'border-cyan-400 text-cyan-400 bg-slate-800/50'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Matriz de Glifos (𝚯 y Operadores)</span>
        </button>

        <button
          onClick={() => setActiveTab('vault')}
          className={`flex items-center space-x-2 px-3.5 py-2.5 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'vault'
              ? 'border-emerald-400 text-emerald-400 bg-slate-800/50'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Libro de Pruebas Inmutable</span>
        </button>

        <button
          onClick={() => setActiveTab('ai')}
          className={`flex items-center space-x-2 px-3.5 py-2.5 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'ai'
              ? 'border-purple-400 text-purple-400 bg-slate-800/50'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Copiloto IA (Gemini)</span>
        </button>

        <button
          onClick={() => setActiveTab('spec')}
          className={`flex items-center space-x-2 px-3.5 py-2.5 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'spec'
              ? 'border-cyan-400 text-cyan-400 bg-slate-800/50'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Especificación Técnica</span>
        </button>

        <button
          onClick={() => setActiveTab('qpm')}
          className={`flex items-center space-x-2 px-3.5 py-2.5 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'qpm'
              ? 'border-emerald-400 text-emerald-400 bg-slate-800/50'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Gestor de Paquetes VPM</span>
        </button>

        <button
          onClick={() => setActiveTab('ffi')}
          className={`flex items-center space-x-2 px-3.5 py-2.5 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'ffi'
              ? 'border-cyan-400 text-cyan-400 bg-slate-800/50'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
          }`}
        >
          <Cpu className="w-4 h-4" />
          <span>Puente FFI (Rust/C++/Py)</span>
        </button>

        <button
          onClick={() => setActiveTab('ebnf')}
          className={`flex items-center space-x-2 px-3.5 py-2.5 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'ebnf'
              ? 'border-cyan-400 text-cyan-400 bg-slate-800/50'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
          }`}
        >
          <GitBranch className="w-4 h-4" />
          <span>Gramática EBNF</span>
        </button>
      </div>
    </header>
  );
};

