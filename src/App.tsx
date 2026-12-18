import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { EditorComponent } from './components/EditorComponent';
import { ConsoleComponent } from './components/ConsoleComponent';
import { PauliMemoryView } from './components/PauliMemoryView';
import { GlyphsView } from './components/GlyphsView';
import { EmeraldVaultView } from './components/EmeraldVaultView';
import { AiAssistantView } from './components/AiAssistantView';
import { LanguageSpecView } from './components/LanguageSpecView';
import { QpmRegistryView } from './components/QpmRegistryView';
import { FfiExportView } from './components/FfiExportView';
import { EbnfGrammarView } from './components/EbnfGrammarView';
import { LiveLegacyDemoView } from './components/LiveLegacyDemoView';
import { WhitepaperView } from './components/WhitepaperView';
import { SAMPLE_SCRIPTS } from './lib/qomega/glyphs';
import { compileAndRun } from './lib/qomega/vm';
import { CompilationResult, EmeraldVaultBlock } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'ide' | 'pauli' | 'glyphs' | 'vault' | 'ai' | 'spec' | 'qpm' | 'ffi' | 'ebnf' | 'demo' | 'paper'>('ide');
  const [code, setCode] = useState<string>(SAMPLE_SCRIPTS[0].code);
  const [compilationResult, setCompilationResult] = useState<CompilationResult | null>(null);
  const [isExecuting, setIsExecuting] = useState<boolean>(false);

  // Initial Emerald Vault blocks ledger (Genesis examples)
  const [emeraldVaultBlocks, setEmeraldVaultBlocks] = useState<EmeraldVaultBlock[]>([
    {
      blockNumber: 1,
      timestamp: '2026-08-07T12:00:00Z',
      origen: 'AETHER.MicroKernel.Core',
      autor: 'Aether_Architect',
      contenido: 'Genesis 5-Tuple Header Pipeline Initialization Block',
      valorNominal: '500.00 MicroKernelOps',
      sello: '[0x7FEE26DBFF29]',
      hashSignature: '6cd73e4d5b08e62111fd65a0bd5ba56a433d7b9614dc7047a6aad84357ff6daf',
      isEternal: true,
      densityRatio: 'Codec 4:1 (2-bit) | Sim 10:1'
    }
  ]);

  // Execute Compilation
  const handleExecute = () => {
    setIsExecuting(true);
    setTimeout(() => {
      const res = compileAndRun(code);
      setCompilationResult(res);
      setIsExecuting(false);

      // If 5-tuple header validated, append deterministic SHA-256 block to in-memory ledger
      if (res.sovereigntyValidated) {
        const newBlock: EmeraldVaultBlock = {
          blockNumber: emeraldVaultBlocks.length + 1,
          timestamp: new Date().toISOString(),
          origen: res.ast?.ctx || res.ast?.origen || 'AETHER.System.Core',
          autor: res.ast?.auth?.autor || res.ast?.alma?.autor || 'System_Architect',
          contenido: res.ast?.auth?.contenido || res.ast?.alma?.contenido || 'Dispatched AETHER-DSL Script',
          valorNominal: res.ast?.cost?.valor || res.ast?.poder?.valor || '0.00',
          sello: res.hashSeal,
          hashSignature: res.sha256Digest,
          isEternal: true,
          densityRatio: `${res.memoryMetrics.sourceBytes ?? 0}B -> ${res.memoryMetrics.packedSpinBytes ?? 0}B (${res.memoryMetrics.realCodecRatio ?? 4}:1)`
        };

        // Avoid adding duplicates of the same canonical SHA-256 signature
        setEmeraldVaultBlocks((prev) => {
          if (prev.some(b => b.hashSignature === newBlock.hashSignature)) return prev;
          return [newBlock, ...prev];
        });
      }
    }, 50);
  };


  // Run initial compilation once on mount
  useEffect(() => {
    const res = compileAndRun(code);
    setCompilationResult(res);
  }, []);

  // Instant re-compilation check when code changes for Header Contract status
  useEffect(() => {
    const res = compileAndRun(code);
    setCompilationResult(res);
  }, [code]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500/30 selection:text-amber-200">
      {/* Top Header Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onExecute={handleExecute}
        onSelectPreset={(presetCode) => {
          setCode(presetCode);
          setActiveTab('ide');
        }}
        isExecuting={isExecuting}
        sovereigntyValid={compilationResult?.sovereigntyValidated ?? false}
        measuredLatencyMs={compilationResult?.executionTimeMs ?? null}
      />

      {/* Main View Area */}
      <main className="flex-1 p-3 sm:p-6 overflow-x-hidden">
        {activeTab === 'ide' && (
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 h-[calc(100vh-140px)] min-h-[600px]">
            {/* Code Editor Left Col */}
            <div className="lg:col-span-7 h-full">
              <EditorComponent
                code={code}
                setCode={setCode}
                sovereigntyValid={compilationResult?.sovereigntyValidated ?? false}
                missingGlyphs={compilationResult?.missingSovereigntyGlyphs ?? []}
              />
            </div>

            {/* Console & Telemetry Right Col */}
            <div className="lg:col-span-5 h-full">
              <ConsoleComponent result={compilationResult} />
            </div>
          </div>
        )}

        {activeTab === 'pauli' && (
          <PauliMemoryView
            metrics={
              compilationResult?.memoryMetrics || {
                uncompressedSizeGB: 20.0,
                compressedSizeGB: 2.0,
                compressionRatio: 10.0,
                pauliSpinEfficiencyPercent: 98.6,
                orbitals: [],
                entropyLevel: 0.04
              }
            }
          />
        )}

        {activeTab === 'glyphs' && (
          <GlyphsView
            onInsertCode={(snippet) => {
              setCode((prev) => prev + '\n' + snippet);
              setActiveTab('ide');
            }}
          />
        )}

        {activeTab === 'vault' && (
          <EmeraldVaultView blocks={emeraldVaultBlocks} />
        )}

        {activeTab === 'ai' && (
          <AiAssistantView
            currentCode={code}
            onInsertGeneratedCode={(genCode) => {
              setCode(genCode);
              setActiveTab('ide');
            }}
          />
        )}

        {activeTab === 'spec' && (
          <LanguageSpecView />
        )}

        {activeTab === 'qpm' && (
          <QpmRegistryView
            onInjectCode={(codeSnippet) => {
              setCode((prev) => prev + '\n' + codeSnippet);
              setActiveTab('ide');
            }}
          />
        )}

        {activeTab === 'ffi' && (
          <FfiExportView currentCode={code} />
        )}

        {activeTab === 'ebnf' && (
          <EbnfGrammarView currentCode={code} />
        )}

        {activeTab === 'demo' && (
          <LiveLegacyDemoView />
        )}

        {activeTab === 'paper' && (
          <WhitepaperView />
        )}
      </main>
    </div>
  );
}
