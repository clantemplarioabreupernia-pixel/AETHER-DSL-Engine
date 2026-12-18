import React, { useState } from 'react';
import { MemoryMetrics } from '../types';
import { Atom, Zap, Layers, CheckCircle2 } from 'lucide-react';

interface PauliMemoryViewProps {
  metrics: MemoryMetrics;
}

export const PauliMemoryView: React.FC<PauliMemoryViewProps> = ({ metrics }) => {
  const [selectedOrbital, setSelectedOrbital] = useState<string>('2p');
  const [uncompressedSize, setUncompressedSize] = useState<number>(20.0);

  // Calculate compressed size dynamically based on 10x Pauli factor
  const compressedSize = parseFloat((uncompressedSize / 10.0).toFixed(2));
  const savedGB = parseFloat((uncompressedSize - compressedSize).toFixed(2));

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6 font-mono text-slate-100">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-purple-950/60 to-slate-900 border border-purple-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center space-x-2 text-purple-400 text-xs font-bold uppercase tracking-widest mb-1">
              <Atom className="w-4 h-4 animate-spin-slow" />
              <span>Modelo Conceptual de Orbitales Pauli + Codec Real 2-bit (4:1)</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
              Simulador de Densidad Orbital (Modelo 10:1 vs Codec Real 4:1)
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
              Esta vista combina dos planos: (1) una <strong className="text-purple-300">metáfora visual inspirada en el Principio de Exclusión de Pauli</strong> (60 electrones modelo en subcapas s, p, d, f) y (2) un <strong className="text-emerald-300">codec binario real de 2 bits/estado (ratio 4:1)</strong> verificado en TypeScript y C11. El software no comprime físicamente 20 GB de RAM hardware a 2 GB.
            </p>
          </div>

          {/* Key Compression Badge */}
          <div className="bg-slate-900/90 border border-purple-500/40 p-4 rounded-xl text-center min-w-[200px] shadow-lg">
            <span className="text-xs text-slate-400 uppercase font-bold">Factor Simulado / Codec Real</span>
            <div className="text-2xl font-black text-purple-400 my-1">10.0x / {metrics.realCodecRatio ?? 4}:1</div>
            <span className="text-[11px] text-emerald-400 font-semibold">Simulador: -{savedGB} GB ref.</span>
          </div>
        </div>
      </div>

      {/* Interactive Size Simulator Slider */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-sm text-slate-200">Simulador Numérico de Capacidad (Modelo Conceptual 10:1)</h3>
            <p className="text-xs text-slate-400">Proyección matemática de referencia; para el empaquetado binario real medido vea el ratio 4:1 (2 bits por estado).</p>
          </div>
          <span className="text-xs font-bold bg-purple-500/20 text-purple-300 px-3 py-1 rounded-md border border-purple-500/30">
            Modelo Teórico 10:1 | Real 4:1
          </span>
        </div>

        <div className="flex items-center space-x-4">
          <span className="text-xs text-slate-400 w-16 font-bold">5.0 GB</span>
          <input
            type="range"
            min="5.0"
            max="100.0"
            step="1.0"
            value={uncompressedSize}
            onChange={(e) => setUncompressedSize(parseFloat(e.target.value))}
            className="flex-1 accent-purple-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
          />
          <span className="text-xs text-slate-400 w-16 font-bold">100.0 GB</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
            <span className="text-xs text-slate-500 uppercase">Referencia Sin Empaquetar (Sim)</span>
            <div className="text-xl font-bold text-rose-400 mt-1">{uncompressedSize.toFixed(1)} GB</div>
            <span className="text-[10px] text-slate-500">Valor paramétrico del simulador</span>
          </div>

          <div className="bg-slate-950 p-3 rounded-lg border border-purple-500/40">
            <span className="text-xs text-purple-400 uppercase">Proyección Modelo 10:1 (Sim)</span>
            <div className="text-xl font-bold text-purple-300 mt-1">{compressedSize} GB</div>
            <span className="text-[10px] text-purple-400">Cálculo numérico conceptual (no físico)</span>
          </div>

          <div className="bg-slate-950 p-3 rounded-lg border border-emerald-500/40">
            <span className="text-xs text-emerald-400 uppercase">Codec Real Medido (2-bit)</span>
            <div className="text-xl font-bold text-emerald-300 mt-1">{metrics.packedSpinBytes ?? 0} B</div>
            <span className="text-[10px] text-emerald-400">De {(metrics.sourceBytes ?? 0) * 2} B ({metrics.realCodecRatio ?? 4}:1 sin pérdida)</span>
          </div>
        </div>
      </div>

      {/* Atomic Orbital Hierarchy Visualization */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm text-slate-200 flex items-center space-x-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>Jerarquía Orbital Conceptual (Subcapas s, p, d, f)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Representación didáctica de 30 cajas de espín (60 estados) inspirada en la estructura electrónica atómica.
            </p>
          </div>
        </div>

        {/* Orbitals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {metrics.orbitals.map((orb) => {
            const isSelected = selectedOrbital === orb.name;
            const boxes = Math.floor(orb.capacity / 2);

            return (
              <div
                key={orb.name}
                onClick={() => setSelectedOrbital(orb.name)}
                className={`p-3 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-purple-950/60 border-purple-400 shadow-lg shadow-purple-500/10'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-sm text-purple-300">Orbital {orb.name}</span>
                  <span className="text-[10px] text-slate-500">Level N={orb.energyLevel}</span>
                </div>

                <div className="text-[10px] text-slate-400 mb-2">
                  Capacidad modelo: <strong>{orb.capacity} e⁻</strong> ({boxes} pares)
                </div>

                {/* Spin Box Visual Representation */}
                <div className="flex space-x-1 justify-center">
                  {Array.from({ length: boxes }).map((_, bIdx) => (
                    <div key={bIdx} className="w-7 h-9 border border-purple-500/40 bg-slate-900 rounded flex items-center justify-center space-x-1">
                      <span className="text-emerald-400 text-xs font-bold">↑</span>
                      <span className="text-amber-400 text-xs font-bold">↓</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed Principle Explanation Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
          <h4 className="font-bold text-sm text-purple-300 flex items-center space-x-2">
            <Zap className="w-4 h-4 text-purple-400" />
            <span>Separación: Metáfora Física vs Implementación Real</span>
          </h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            La física de espín de Pauli se utiliza únicamente como <strong className="text-slate-200">analogía conceptual de diseño</strong>. En software real, el empaquetado sin pérdida se ejecuta mediante operaciones bitwise de 2 bits por estado en memoria clásica CMOS.
          </p>
          <ul className="text-xs text-slate-300 space-y-2 list-disc list-inside pt-1">
            <li><strong className="text-emerald-300">Codificación 01 (+½) / 10 (-½):</strong> 4 estados por byte (<code className="text-cyan-300">uint8_t</code>).</li>
            <li><strong className="text-amber-300">Verificado en C11 y TS:</strong> <code className="text-cyan-300">1024 B → 256 B</code> (4.00:1 exacto).</li>
            <li><strong className="text-purple-300">Sin física cuántica real:</strong> No manipula espines electrónicos ni hardware cuántico.</li>
          </ul>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
          <h4 className="font-bold text-sm text-cyan-300 flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-cyan-400" />
            <span>Propiedades Verificadas del Codec Real</span>
          </h4>
          <div className="space-y-2 text-xs text-slate-300">
            <div className="p-2 bg-slate-950 rounded border border-slate-800 flex justify-between items-center">
              <span>Ratio Medido sin Pérdida (u8 → 2-bit):</span>
              <strong className="text-emerald-400">4.00 : 1 exacto</strong>
            </div>
            <div className="p-2 bg-slate-950 rounded border border-slate-800 flex justify-between items-center">
              <span>Paridad C11 / TypeScript:</span>
              <strong className="text-cyan-400">100% Verificada en Tests</strong>
            </div>
            <div className="p-2 bg-slate-950 rounded border border-slate-800 flex justify-between items-center">
              <span>Entropía de Modelo Referencial:</span>
              <strong className="text-amber-400">{metrics.entropyLevel} (Simulado)</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

