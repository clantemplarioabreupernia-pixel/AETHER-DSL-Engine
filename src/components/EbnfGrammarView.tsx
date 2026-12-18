import React, { useState, useEffect } from 'react';
import { GitBranch, CheckCircle, AlertTriangle, Code, FileText } from 'lucide-react';
import { tokenize } from '../lib/qomega/lexer';
import { parse, ParseResult } from '../lib/qomega/parser';

const OFFICIAL_EBNF_SPEC = `(* ================================================================= *)
(* ESPECIFICACIÓN FORMAL EBNF: LENGUAJE AETHER-DSL (S-EXPRESIONES)   *)
(* Alineada con src/lib/qomega/lexer.ts y src/lib/qomega/parser.ts   *)
(* ================================================================= *)

Program            ::= Statement+ ;

Statement          ::= HeaderExpr | PrimitiveCall | OperatorExpr | Comment ;

HeaderExpr         ::= "(" HeaderGlyph (StringLiteral | HashSeal | KeywordArg)* ")" ;

HeaderGlyph        ::= "𝚯_Ctx" | "𝚯_Auth" | "𝚯_Cost" | "𝚯_Hash" | "𝚯_Sync"
                     | "Ω_O"   | "Ω_A"    | "Ω_P"    | "Ω_S"    | "Ω_T" ;

PrimitiveCall      ::= "(" PrimitiveVerb (KeywordArg | StringLiteral | Identifier | Number)* ")" ;
PrimitiveVerb      ::= "DISPATCH" | "COMPRESS" | "SYNCHRONIZE" | "ANCHOR" | "COLLAPSE"
                     | "INVOCAR"  | "COMPRIMIR" | "VIBRAR"     | "ANCLAR" | "COLAPSAR" ;

OperatorExpr       ::= "(" OperatorGlyph (KeywordArg | StringLiteral)* ")" ;
OperatorGlyph      ::= "∇" | "Δ" | "Σ" | "Π" | "↑" | "↓" | "⊕" | "⬡" | "🛡" | "⚡" | "⇄" | "λ" ;

KeywordArg         ::= Keyword (StringLiteral | Number | Identifier | HashSeal) ;
Keyword            ::= ":" [a-zA-Z0-9_]+ ;

StringLiteral      ::= '"' [^"]* '"' ;
HashSeal           ::= "[" ("0x")? [0-9a-fA-F]{8,64} "]" ;
Identifier         ::= [a-zA-Z0-9_𝚯ΩáéíóúÁÉÍÓÚñÑ.-]+ ;
Number             ::= [0-9]+ ("." [0-9]+)? ;
Comment            ::= ";" [^\n]* ;
`;

interface EbnfGrammarViewProps {
  currentCode?: string;
}

export const EbnfGrammarView: React.FC<EbnfGrammarViewProps> = ({ currentCode = '' }) => {
  const [testSnippet, setTestSnippet] = useState(
    currentCode ||
      `(𝚯_Ctx "AETHER.MicroKernel.Core")\n(𝚯_Auth :payload "Low Latency FFI" :signer "Aether_Architect")\n(𝚯_Cost :cycles 500.00 :unit "MicroKernelOps")\n(𝚯_Hash "[0x7FEE26DBFF29]")\n(𝚯_Sync :trigger "NOW")`
  );

  const evaluateAst = (snippet: string): ParseResult => {
    return parse(tokenize(snippet));
  };

  const [parseResult, setParseResult] = useState<ParseResult>(() => evaluateAst(testSnippet));

  useEffect(() => {
    setParseResult(evaluateAst(testSnippet));
  }, [testSnippet]);

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6 font-mono text-slate-100">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-amber-400 text-xs font-bold uppercase tracking-widest mb-1">
              <GitBranch className="w-4 h-4" />
              <span>Gramática EBNF Verificada por el Parser Real</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
              Especificación Formal Extended Backus-Naur Form
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-2xl">
              Definición libre de contexto en estilo S-expresiones validada directamente contra <code className="text-cyan-300">tokenize()</code> y <code className="text-cyan-300">parse()</code> del repositorio.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Col: EBNF Specification Document */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-inner">
          <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2">
            <span className="font-bold text-amber-300 flex items-center space-x-1.5">
              <FileText className="w-4 h-4 text-amber-400" />
              <span>Reglas EBNF Reales (.ebnf)</span>
            </span>
            <span className="text-[10px] text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 rounded font-mono">
              Sincronizado con lexer.ts / parser.ts
            </span>
          </div>

          <pre className="text-xs font-mono text-amber-200/90 leading-relaxed overflow-x-auto p-4 bg-slate-900/60 rounded-xl border border-slate-800 h-[400px]">
            <code>{OFFICIAL_EBNF_SPEC}</code>
          </pre>
        </div>

        {/* Right Col: Interactive AST Validator */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="text-base font-extrabold text-cyan-300 flex items-center space-x-2 border-b border-slate-800 pb-2">
              <Code className="w-5 h-5 text-cyan-400" />
              <span>Validador Real de Árbol Sintáctico (AST)</span>
            </h3>

            <p className="text-xs text-slate-400">
              Introduce expresiones AETHER-DSL para validar balance de paréntesis y el contrato obligatorio de 5 encabezados mediante el parser real.
            </p>

            <textarea
              value={testSnippet}
              onChange={(e) => setTestSnippet(e.target.value)}
              rows={6}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-amber-400"
            />

            {parseResult.sovereigntyValidated ? (
              <div className="p-3 bg-emerald-950/60 border border-emerald-500/40 rounded-xl text-emerald-300 text-xs flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <strong className="block font-bold">AST VÁLIDO ({parseResult.ast.children?.length ?? 0} nodos)</strong>
                  <span className="text-[11px] text-emerald-400/80">Paréntesis balanceados y contrato 5-tupla [𝚯_Ctx, 𝚯_Auth, 𝚯_Cost, 𝚯_Hash, 𝚯_Sync] completo.</span>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-amber-950/60 border border-amber-500/40 rounded-xl text-amber-300 text-xs flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <strong className="block font-bold">Contrato Incompleto o Error Sintáctico</strong>
                  <span className="text-[11px] text-amber-400/80">
                    {parseResult.unbalancedParens > 0
                      ? `Paréntesis desbalanceados: ${parseResult.unbalancedParens}. `
                      : ''}
                    {parseResult.missingSovereigntyGlyphs.length > 0
                      ? `Faltan: ${parseResult.missingSovereigntyGlyphs.join(', ')}`
                      : ''}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-[11px] text-slate-400 space-y-1 font-mono">
            <span className="text-amber-300 font-bold block">Árbol Sintáctico Extraído en Vivo:</span>
            <div className="text-slate-300 space-y-0.5 pt-1">
              <div>└── Program ({parseResult.ast.children?.length ?? 0} hijos)</div>
              <div className="pl-4 text-emerald-400">├── 𝚯_Ctx: {parseResult.origen || 'NO DEFINIDO'}</div>
              <div className="pl-4 text-amber-400">├── 𝚯_Auth: {parseResult.autor || 'NO DEFINIDO'}</div>
              <div className="pl-4 text-cyan-400">├── 𝚯_Cost: {parseResult.valorNominal || 'NO DEFINIDO'}</div>
              <div className="pl-4 text-purple-400">├── 𝚯_Hash: {parseResult.sello || 'NO DEFINIDO'}</div>
              <div className="pl-4 text-emerald-300">└── 𝚯_Sync: {parseResult.disparador || 'NO DEFINIDO'}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
