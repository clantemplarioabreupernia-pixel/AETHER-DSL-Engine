import React, { useState } from 'react';
import { CompilationResult, ASTNode, LogMessage } from '../types';
import { Terminal, Network, Activity, Clock } from 'lucide-react';

interface ConsoleComponentProps {
  result: CompilationResult | null;
}

export const ConsoleComponent: React.FC<ConsoleComponentProps> = ({ result }) => {
  const [activeSubTab, setActiveSubTab] = useState<'logs' | 'ast' | 'telemetry'>('logs');

  if (!result) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-slate-950 border border-slate-800 rounded-xl p-8 text-center text-slate-500 font-mono text-xs">
        <Terminal className="w-8 h-8 text-slate-700 mb-2 animate-pulse" />
        <p>Haga clic en "EJECUTAR (0.4ms)" para procesar el pipeline VORTEX-5G.</p>
      </div>
    );
  }

  const getLogBadgeStyle = (level: LogMessage['level']) => {
    switch (level) {
      case 'sovereignty':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      case 'quantum':
        return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30';
      case 'pauli':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      case 'warning':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'error':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-2xl font-mono text-xs">
      {/* Console Sub-header */}
      <div className="bg-slate-900 border-b border-slate-800 p-2 flex items-center justify-between gap-2">
        <div className="flex space-x-1">
          <button
            onClick={() => setActiveSubTab('logs')}
            className={`flex items-center space-x-1.5 px-3 py-1 rounded text-xs transition-colors ${
              activeSubTab === 'logs'
                ? 'bg-slate-800 text-cyan-300 font-semibold border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Consola ({result.logs.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('ast')}
            className={`flex items-center space-x-1.5 px-3 py-1 rounded text-xs transition-colors ${
              activeSubTab === 'ast'
                ? 'bg-slate-800 text-cyan-300 font-semibold border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Network className="w-3.5 h-3.5" />
            <span>Árbol AST</span>
          </button>

          <button
            onClick={() => setActiveSubTab('telemetry')}
            className={`flex items-center space-x-1.5 px-3 py-1 rounded text-xs transition-colors ${
              activeSubTab === 'telemetry'
                ? 'bg-slate-800 text-emerald-300 font-semibold border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Telemetría</span>
          </button>
        </div>

        <div className="flex items-center space-x-2 text-slate-400 text-[11px]">
          <Clock className="w-3 h-3 text-cyan-400" />
          <span>Tiempo de Ejecución: <strong className="text-cyan-300">{result.executionTimeMs} ms</strong></span>
        </div>
      </div>

      {/* Sub-tab 1: Logs Output */}
      {activeSubTab === 'logs' && (
        <div className="flex-1 p-3 overflow-y-auto space-y-2 bg-slate-950 text-slate-200 leading-relaxed font-mono">
          {result.logs.map((log, idx) => (
            <div key={idx} className="flex items-start space-x-2 border-b border-slate-900 pb-1.5">
              <span className="text-slate-600 text-[10px] select-none">{log.timestamp}</span>
              <span className={`px-1.5 py-0.2 rounded text-[10px] uppercase border font-semibold ${getLogBadgeStyle(log.level)}`}>
                {log.level}
              </span>
              <span className="flex-1 text-slate-300 text-[11px] break-words">{log.message}</span>
            </div>
          ))}
        </div>
      )}

      {/* Sub-tab 2: AST Tree View */}
      {activeSubTab === 'ast' && result.ast && (
        <div className="flex-1 p-3 overflow-y-auto bg-slate-950 font-mono text-xs">
          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 mb-3">
            <div className="flex items-center justify-between text-cyan-300 font-bold mb-1">
              <span>{result.ast.type}</span>
              <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
                Quad-Header: {result.sovereigntyValidated ? 'VALIDADO' : 'INCOMPLETO'}
              </span>
            </div>
            <div className="text-slate-400 text-[11px]">
              Contexto: <span className="text-emerald-300">{result.ast.ctx || result.ast.origen || 'Nativo'}</span> | Hash Prueba: <span className="text-cyan-300 font-bold">{result.hashSeal}</span>
            </div>
          </div>

          <div className="space-y-2 pl-2 border-l-2 border-slate-800">
            {result.ast.children?.map((child: ASTNode, i: number) => {
              const contextVal = child.ctx || child.origen;
              const authVal = child.auth || child.alma;
              const costVal = child.cost || child.poder;
              const hashVal = child.hash || child.sello;
              const syncVal = child.sync || child.tiempo;

              return (
                <div key={i} className="bg-slate-900/80 p-2.5 rounded border border-slate-800 text-slate-200">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-cyan-400">{child.name || child.type}</span>
                    <span className="text-[10px] text-slate-500">Línea {child.line}</span>
                  </div>
                  {contextVal && <div className="text-slate-300 text-[11px]">Contexto: "{contextVal}"</div>}
                  {authVal && (
                    <div className="text-slate-300 text-[11px]">
                      Carga Útil: "{authVal.contenido}" | Autor: "{authVal.autor}"
                    </div>
                  )}
                  {costVal && (
                    <div className="text-slate-300 text-[11px]">
                      Presupuesto Gas/Costo: <strong className="text-emerald-300">{costVal.valor}</strong>
                    </div>
                  )}
                  {hashVal && (
                    <div className="text-slate-300 text-[11px]">
                      Prueba Hash: <strong className="text-cyan-300">{hashVal}</strong>
                    </div>
                  )}
                  {syncVal && (
                    <div className="text-slate-300 text-[11px]">
                      Frecuencia Sinc: "{syncVal.disparador}"
                    </div>
                  )}
                  {child.action && (
                    <div className="text-cyan-300 text-[11px]">
                      Primitiva de Acción: <strong className="text-cyan-400">({child.action})</strong> {JSON.stringify(child.args)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* Sub-tab 3: Telemetry View */}
      {activeSubTab === 'telemetry' && (
        <div className="flex-1 p-4 overflow-y-auto bg-slate-950 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
              <span className="text-slate-400 text-[10px] uppercase font-bold">Latencia Medida (Frontend AST)</span>
              <div className="text-2xl font-extrabold text-emerald-400 mt-1">{result.executionTimeMs} ms</div>
              <p className="text-[10px] text-slate-500 mt-1">Medición real con performance.now()</p>
            </div>

            <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
              <span className="text-slate-400 text-[10px] uppercase font-bold">Digest SHA-256 Canónico</span>
              <div className="text-xs font-bold text-cyan-300 mt-1 font-mono break-all">{result.sha256Digest.slice(0, 24)}...</div>
              <p className="text-[10px] text-slate-500 mt-1">Sello declarado: {result.hashSeal}</p>
            </div>

            <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
              <span className="text-slate-400 text-[10px] uppercase font-bold">Empaquetado 2-bit Real (Codec)</span>
              <div className="text-xl font-bold text-purple-400 mt-1">{result.memoryMetrics.packedSpinBytes ?? 0} B</div>
              <p className="text-[10px] text-slate-500 mt-1">
                De {(result.memoryMetrics.sourceBytes ?? 0) * 2} B ({result.memoryMetrics.realCodecRatio ?? 4}:1) | Ref. Sim: {result.memoryMetrics.compressedSizeGB}/{result.memoryMetrics.uncompressedSizeGB} GB
              </p>
            </div>

            <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
              <span className="text-slate-400 text-[10px] uppercase font-bold">Coherencia de Contrato (Modelo)</span>
              <div className="text-xl font-bold text-cyan-400 mt-1">{result.quantumState.coherencePercent}%</div>
              <p className="text-[10px] text-slate-500 mt-1">Referencia conceptual: {result.quantumState.resonanceFrequencyHz} Hz</p>
            </div>

            <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
              <span className="text-slate-400 text-[10px] uppercase font-bold">Celdas Atómicas HelixCell33</span>
              <div className="text-xl font-bold text-emerald-300 mt-1">{result.helixCellCount ?? 0} celdas → {result.helixPackedBytes ?? 0} B</div>
              <p className="text-[10px] text-slate-500 mt-1">CRC-5 (ITU-T G.704, 0x05) · Empaquetado 33 bits</p>
            </div>

            <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
              <span className="text-slate-400 text-[10px] uppercase font-bold">SHA-256 Celdas HELIX-33</span>
              <div className="text-xs font-bold text-cyan-300 mt-1 font-mono break-all">
                {(result.helixCellsSha256 || '').slice(0, 24)}...
              </div>
              <p className="text-[10px] text-slate-500 mt-1">
                Tabla Φ₃₃: {(result.helixTableSha256 || '').slice(0, 12)}...
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

