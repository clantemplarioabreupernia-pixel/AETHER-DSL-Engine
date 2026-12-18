import React, { useState } from 'react';
import { SOVEREIGNTY_GLYPHS, PRIMORDIAL_GLYPHS_22, ACTION_PRIMITIVES } from '../lib/qomega/glyphs';
import { GlyphDefinition } from '../types';
import { BookOpen, Search, Copy, Check, Sparkles, Sliders } from 'lucide-react';

interface GlyphsViewProps {
  onInsertCode: (snippet: string) => void;
}

export const GlyphsView: React.FC<GlyphsViewProps> = ({ onInsertCode }) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'header' | 'operator' | 'action'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeGlyph, setActiveGlyph] = useState<GlyphDefinition>(SOVEREIGNTY_GLYPHS[0]);
  const [copiedSymbol, setCopiedSymbol] = useState<string | null>(null);

  // Quantum State Superposition simulator
  const [alphaAmplitude, setAlphaAmplitude] = useState<number>(0.7071);
  const betaAmplitude = Math.sqrt(Math.max(0, 1 - alphaAmplitude * alphaAmplitude));

  const allGlyphs: GlyphDefinition[] = [
    ...SOVEREIGNTY_GLYPHS,
    ...PRIMORDIAL_GLYPHS_22,
    ...ACTION_PRIMITIVES
  ];

  const filteredGlyphs = allGlyphs.filter((g) => {
    const matchesCat = selectedCategory === 'all' || g.category === selectedCategory;
    const matchesSearch =
      g.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleCopy = (snippet: string, symbol: string) => {
    navigator.clipboard.writeText(snippet);
    setCopiedSymbol(symbol);
    setTimeout(() => setCopiedSymbol(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6 font-mono text-slate-100">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-cyan-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-cyan-400 text-xs font-bold uppercase tracking-widest mb-1">
              <BookOpen className="w-4 h-4" />
              <span>Glifos y Operadores Primitivos VORTEX-5G</span>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">
              Glifos de Estado, Quad-Headers y Operadores Tensoriales
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-2xl">
              Las primitivas de VORTEX-5G representan operadores cuánticos deterministas, firmas de encabezado y vectores de espín para ejecución C-nativa en 0.4ms.
            </p>
          </div>

          <div className="flex items-center space-x-2 bg-slate-950 p-2 rounded-xl border border-slate-800">
            <span className="text-xs text-slate-400 font-bold px-2">Categoría:</span>
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1 rounded text-xs transition-colors ${
                selectedCategory === 'all' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Todos ({allGlyphs.length})
            </button>
            <button
              onClick={() => setSelectedCategory('header')}
              className={`px-3 py-1 rounded text-xs transition-colors ${
                selectedCategory === 'header' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Encabezados [𝚯]
            </button>
            <button
              onClick={() => setSelectedCategory('operator')}
              className={`px-3 py-1 rounded text-xs transition-colors ${
                selectedCategory === 'operator' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Operadores (∇,Δ,Σ,↑,↓)
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid & Inspector Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Search & Glyph Grid */}
        <div className="lg:col-span-2 space-y-4">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por símbolo de glifo, nombre o propiedad cuántica..."
              className="w-full bg-slate-900 border border-slate-800 text-slate-200 pl-10 pr-4 py-2.5 rounded-xl text-xs focus:outline-none focus:border-cyan-500 font-mono"
            />
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-[600px] overflow-y-auto pr-1">
            {filteredGlyphs.map((glyph) => {
              const isSelected = activeGlyph.symbol === glyph.symbol && activeGlyph.category === glyph.category;

              return (
                <div
                  key={`${glyph.category}-${glyph.symbol}`}
                  onClick={() => setActiveGlyph(glyph)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-cyan-950/40 border-cyan-400 shadow-lg shadow-cyan-500/10'
                      : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xl font-black text-cyan-400">{glyph.symbol}</span>
                    <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400 font-bold">
                      {glyph.letter}
                    </span>
                  </div>

                  <div className="font-bold text-xs text-slate-200 truncate">{glyph.name}</div>
                  <div className="text-[10px] text-slate-500 truncate mt-0.5">{glyph.quantumProperty}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Col: Active Glyph Inspector & Superposition Sandbox */}
        <div className="space-y-4">
          {/* Glyph Card Inspector */}
          <div className="bg-slate-900 border border-cyan-500/30 rounded-xl p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] text-cyan-400 uppercase font-bold tracking-wider">
                  Primitiva Seleccionada
                </span>
                <h3 className="text-2xl font-black text-cyan-300 mt-0.5">{activeGlyph.symbol}</h3>
              </div>
              <div className="text-right">
                <span className="text-xs bg-slate-800 text-slate-300 px-2 py-1 rounded font-bold border border-slate-700">
                  {activeGlyph.letter}
                </span>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-sm text-slate-100">{activeGlyph.name}</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">{activeGlyph.description}</p>
            </div>

            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Propiedad Cuántica</span>
              <div className="text-xs text-cyan-300 font-bold mt-0.5">{activeGlyph.quantumProperty}</div>
            </div>

            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-2">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Snippet .vtx</span>
              <code className="block text-xs text-cyan-300 font-mono break-all">{activeGlyph.codeSnippet}</code>
            </div>

            <div className="flex space-x-2 pt-2">
              <button
                onClick={() => onInsertCode(activeGlyph.codeSnippet + '\n')}
                className="flex-1 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold py-2 rounded-lg text-xs transition-colors flex items-center justify-center space-x-1"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Insertar en Editor</span>
              </button>

              <button
                onClick={() => handleCopy(activeGlyph.codeSnippet, activeGlyph.symbol)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-2 rounded-lg text-xs transition-colors"
                title="Copiar Snippet"
              >
                {copiedSymbol === activeGlyph.symbol ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Superposition Simulator */}
          <div className="bg-slate-900 border border-emerald-500/30 rounded-xl p-5 space-y-3">
            <div className="flex items-center space-x-2 text-emerald-400">
              <Sliders className="w-4 h-4" />
              <h4 className="font-bold text-xs uppercase tracking-wider">Simulador de Estado de Superposición</h4>
            </div>

            <p className="text-xs text-slate-400">
              Vector de Estado: <strong className="text-slate-200">|Ψ⟩ = α|0⟩ + β|1⟩</strong>
            </p>

            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-300">
                <span>Amplitud α (|0⟩): <strong className="text-cyan-300">{alphaAmplitude.toFixed(4)}</strong></span>
                <span>Amplitud β (|1⟩): <strong className="text-emerald-300">{betaAmplitude.toFixed(4)}</strong></span>
              </div>

              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={alphaAmplitude}
                onChange={(e) => setAlphaAmplitude(parseFloat(e.target.value))}
                className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] text-center pt-1">
              <div className="bg-slate-950 p-2 rounded border border-cyan-500/30">
                <span className="text-slate-500 text-[10px]">Probabilidad |0⟩</span>
                <div className="font-bold text-cyan-400">{Math.round(alphaAmplitude * alphaAmplitude * 100)}%</div>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-emerald-500/30">
                <span className="text-slate-500 text-[10px]">Probabilidad |1⟩</span>
                <div className="font-bold text-emerald-400">{Math.round(betaAmplitude * betaAmplitude * 100)}%</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

