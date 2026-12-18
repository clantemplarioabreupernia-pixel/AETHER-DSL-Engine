import React, { useRef } from 'react';
import { SOVEREIGNTY_GLYPHS, ACTION_PRIMITIVES } from '../lib/qomega/glyphs';
import { ShieldAlert, ShieldCheck, FileCode, Copy, Check } from 'lucide-react';

interface EditorComponentProps {
  code: string;
  setCode: (code: string) => void;
  sovereigntyValid: boolean;
  missingGlyphs: string[];
}

export const EditorComponent: React.FC<EditorComponentProps> = ({
  code,
  setCode,
  sovereigntyValid,
  missingGlyphs
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [copied, setCopied] = React.useState(false);

  const insertTextAtCursor = (textToInsert: string) => {
    if (!textareaRef.current) return;
    const el = textareaRef.current;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const newCode = code.substring(0, start) + textToInsert + code.substring(end);
    setCode(newCode);

    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + textToInsert.length, start + textToInsert.length);
    }, 10);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = code.split('\n');

  return (
    <div className="flex flex-col h-full bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
      {/* File Tab & Quick Glyph Toolbar */}
      <div className="bg-slate-900 border-b border-slate-800 p-2 flex flex-wrap items-center justify-between gap-2">
        {/* Active File Tab */}
        <div className="flex items-center space-x-1.5">
          <div className="flex items-center space-x-2 bg-slate-950 border border-cyan-500/30 text-cyan-300 px-3 py-1 rounded-md text-xs font-mono font-semibold">
            <FileCode className="w-3.5 h-3.5 text-cyan-400" />
            <span>pipeline_aether.aether</span>
          </div>
          <span className="text-slate-600 text-xs font-mono px-2">|</span>
          <span className="text-slate-400 text-xs font-mono">Sintaxis: AETHER-DSL / Micro-Kernel &amp; FFI</span>
        </div>

        {/* Copy Button */}
        <button
          onClick={handleCopy}
          className="flex items-center space-x-1 text-slate-400 hover:text-slate-200 bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded text-xs transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copiado' : 'Copiar Código'}</span>
        </button>
      </div>

      {/* Quick Insert Toolbar */}
      <div className="bg-slate-900/90 border-b border-slate-800/80 px-3 py-1.5 flex items-center space-x-2 overflow-x-auto text-xs font-mono">
        <span className="text-slate-500 font-semibold text-[10px] uppercase tracking-wider whitespace-nowrap">
          Insertar Glifo:
        </span>
        <div className="flex items-center space-x-1.5">
          {SOVEREIGNTY_GLYPHS.map((g) => (
            <button
              key={`${g.category}-${g.symbol}`}
              onClick={() => insertTextAtCursor(g.codeSnippet + '\n')}
              title={g.name}
              className="bg-slate-800 hover:bg-cyan-500/20 hover:border-cyan-500/50 border border-slate-700 text-cyan-300 px-2 py-0.5 rounded text-[11px] font-bold transition-all whitespace-nowrap"
            >
              {g.symbol}
            </button>
          ))}
          <span className="text-slate-700">|</span>
          {ACTION_PRIMITIVES.map((act) => (
            <button
              key={`${act.category}-${act.symbol}`}
              onClick={() => insertTextAtCursor(act.codeSnippet + '\n')}
              title={act.name}
              className="bg-slate-800 hover:bg-emerald-500/20 hover:border-emerald-500/50 border border-slate-700 text-emerald-300 px-2 py-0.5 rounded text-[11px] font-semibold transition-all whitespace-nowrap"
            >
              ({act.symbol})
            </button>
          ))}
        </div>
      </div>

      {/* Main Textarea with Line Numbers */}
      <div className="flex-1 relative flex overflow-hidden font-mono text-sm bg-slate-950">
        {/* Line Numbers */}
        <div className="py-3 px-3 text-right bg-slate-900/40 border-r border-slate-800/60 select-none text-slate-600 text-xs leading-6 font-mono min-w-[2.5rem]">
          {lines.map((_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>

        {/* Textarea Input */}
        <textarea
          ref={textareaRef}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          spellCheck={false}
          className="flex-1 bg-transparent text-slate-100 p-3 leading-6 outline-none resize-none font-mono font-medium text-xs sm:text-sm selection:bg-cyan-500/30 selection:text-cyan-200"
          placeholder="Escriba código VORTEX-5G (.vtx)..."
        />
      </div>

      {/* Quad-Header Proof Status Bar */}
      <div className={`border-t px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-mono transition-colors ${
        sovereigntyValid
          ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
          : 'bg-amber-950/30 border-amber-500/30 text-amber-300'
      }`}>
        <div className="flex items-center space-x-2">
          {sovereigntyValid ? (
            <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          ) : (
            <ShieldAlert className="w-4 h-4 text-amber-400 flex-shrink-0" />
          )}
          <span>
            Prueba Quad-Header: <strong className="font-bold">[𝚯_Ctx + 𝚯_Auth + 𝚯_Cost + 𝚯_Hash + 𝚯_Sync]</strong>
          </span>
        </div>

        {/* Missing glyph badges */}
        <div className="flex items-center space-x-2">
          {sovereigntyValid ? (
            <span className="bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30 font-semibold text-[11px]">
              Prueba Validada Correctamente
            </span>
          ) : (
            <div className="flex items-center space-x-1">
              <span className="text-slate-400 text-[11px]">Faltan:</span>
              {missingGlyphs.map((g, idx) => (
                <span key={`${g}-${idx}`} className="bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded border border-amber-500/40 font-mono text-[10px]">
                  {g.split(' ')[0]}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

