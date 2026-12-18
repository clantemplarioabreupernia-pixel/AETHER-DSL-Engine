import React, { useState } from 'react';
import { Sparkles, Send, Code, Zap, ArrowRight, Copy, Check, MessageSquare } from 'lucide-react';

interface AiAssistantViewProps {
  currentCode: string;
  onInsertGeneratedCode: (code: string) => void;
}

export const AiAssistantView: React.FC<AiAssistantViewProps> = ({
  currentCode,
  onInsertGeneratedCode
}) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [responseReply, setResponseReply] = useState<string | null>(null);
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSend = async (actionType: 'generate' | 'explain' | 'optimize') => {
    if (!prompt.trim() && actionType === 'generate') return;
    setIsLoading(true);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          currentCode,
          action: actionType
        })
      });

      const data = await res.json();
      if (data.error) {
        setResponseReply(`Error: ${data.error}`);
        setGeneratedCode(null);
      } else {
        setResponseReply(data.reply);
        if (data.generatedCode) {
          setGeneratedCode(data.generatedCode);
        }
      }
    } catch (err: any) {
      setResponseReply(`Error conectando con el servidor: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyCode = () => {
    if (generatedCode) {
      navigator.clipboard.writeText(generatedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6 font-mono text-slate-100">
      {/* Banner */}
      <div className="bg-slate-900 border border-purple-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-purple-400 text-xs font-bold uppercase tracking-widest mb-1">
              <Sparkles className="w-4 h-4" />
              <span>Simbiosis Humano-IA — Maestro Gemini Q-Omega</span>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">
              Asistente de Desarrollo y Sintaxis Hermética
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-2xl">
              Genera código .omega optimizado desde lenguaje natural, diagnostica coherencia cuántica y aplica compresión de Pauli.
            </p>
          </div>
        </div>
      </div>

      {/* Main Form & Suggestions */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        {/* Quick Suggestion Chips */}
        <div>
          <span className="text-xs text-slate-400 font-bold mb-2 block">Sugerencias Rápidas:</span>
          <div className="flex flex-wrap gap-2 text-xs">
            <button
              onClick={() => setPrompt('Escribe un script .omega para registrar un algoritmo de IA soberana con sello [7FEE26DBFF29].')}
              className="bg-slate-800 hover:bg-purple-500/20 text-purple-300 border border-slate-700 px-3 py-1.5 rounded-lg transition-colors"
            >
              "Registrar algoritmo de IA soberana"
            </button>
            <button
              onClick={() => setPrompt('Genera un script de compresión de Pauli para empaquetar un dataset de 50GB en 5GB.')}
              className="bg-slate-800 hover:bg-cyan-500/20 text-cyan-300 border border-slate-700 px-3 py-1.5 rounded-lg transition-colors"
            >
              "Compresión de Pauli para 50GB"
            </button>
            <button
              onClick={() => setPrompt('Crea un protocolo de sintonía hermética a 432Hz con la red de mérito.')}
              className="bg-slate-800 hover:bg-amber-500/20 text-amber-300 border border-slate-700 px-3 py-1.5 rounded-lg transition-colors"
            >
              "Protocolo de sintonía hermética 432Hz"
            </button>
          </div>
        </div>

        {/* Text Input */}
        <div className="relative">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            placeholder="Describe lo que deseas construir en Lenguaje Q-Omega..."
            className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-3.5 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-purple-500 font-mono resize-none"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex space-x-2">
            <button
              onClick={() => handleSend('explain')}
              disabled={isLoading}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs px-3 py-2 rounded-lg font-bold border border-slate-700 transition-colors"
            >
              Explicar Código Actual
            </button>
            <button
              onClick={() => handleSend('optimize')}
              disabled={isLoading}
              className="bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs px-3 py-2 rounded-lg font-bold border border-slate-700 transition-colors"
            >
              Optimizar Compresión
            </button>
          </div>

          <button
            onClick={() => handleSend('generate')}
            disabled={isLoading || !prompt.trim()}
            className="bg-gradient-to-r from-purple-500 to-amber-500 hover:from-purple-400 hover:to-amber-400 text-slate-950 font-bold px-5 py-2 rounded-lg text-xs transition-all flex items-center space-x-2 shadow-lg shadow-purple-500/20"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isLoading ? 'Generando Script Q-Omega...' : 'Generar Script .omega'}</span>
          </button>
        </div>
      </div>

      {/* Response Display */}
      {responseReply && (
        <div className="bg-slate-900 border border-purple-500/30 rounded-xl p-5 space-y-4 shadow-2xl">
          <div className="flex items-center space-x-2 text-purple-400 text-xs font-bold border-b border-slate-800 pb-2">
            <MessageSquare className="w-4 h-4" />
            <span>Respuesta del Maestro Gemini Q-Omega</span>
          </div>

          <div className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-wrap font-sans">
            {responseReply}
          </div>

          {/* Generated Code Block */}
          {generatedCode && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs text-amber-300 font-bold font-mono">Código .omega Generado</span>
                <div className="flex space-x-2">
                  <button
                    onClick={handleCopyCode}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded text-xs flex items-center space-x-1"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copiado' : 'Copiar'}</span>
                  </button>

                  <button
                    onClick={() => onInsertGeneratedCode(generatedCode)}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-3 py-1 rounded text-xs font-bold flex items-center space-x-1"
                  >
                    <Code className="w-3.5 h-3.5" />
                    <span>Cargar en IDE</span>
                  </button>
                </div>
              </div>

              <pre className="text-xs text-amber-200 font-mono overflow-x-auto p-2 bg-slate-900 rounded">
                {generatedCode}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
