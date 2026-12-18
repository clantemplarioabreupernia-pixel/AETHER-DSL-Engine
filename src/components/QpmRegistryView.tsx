import React, { useState } from 'react';
import { Package, Download, CheckCircle, Search, ShieldCheck, Cpu, ExternalLink, Sparkles, Terminal, Layers, Plus } from 'lucide-react';

interface QOmegaPackage {
  id: string;
  name: string;
  version: string;
  description: string;
  author: string;
  sovereigntyHash: string;
  downloads: number;
  tags: string[];
  codeSnippet: string;
}

const FEATURED_PACKAGES: QOmegaPackage[] = [
  {
    id: 'pauli-core',
    name: '@qomega/pauli-core',
    version: '1.4.0',
    description: 'Rutinas avanzadas de compresión espinorial (+½ / -½) para arreglos multidimensionales en subniveles s, p, d, f.',
    author: 'Hermes Trismegisto (0x7FEE)',
    sovereigntyHash: '0x7FEE26DBFF2901',
    downloads: 14200,
    tags: ['pauli', 'memory', 'quantum', 'compression'],
    codeSnippet: `[Ω_O: @qomega/pauli-core]
[Ω_A: Hermes]
[Ω_P: 1000.00]
[Ω_S: 0x7FEE26DBFF2901]
[Ω_T: NOW]`
  },
  {
    id: 'hermetic-crypto',
    name: '@qomega/hermetic-crypto',
    version: '2.1.0',
    description: 'Protocolo de Bóveda de Esmeralda con pruebas ZK (Zero-Knowledge) para validación de Soberanía Intelectual.',
    author: 'Sovereign Node 432',
    sovereigntyHash: '0x38AF291C8D220A',
    downloads: 9800,
    tags: ['crypto', 'zk-proofs', 'emerald-vault', 'sovereignty'],
    codeSnippet: `[Ω_O: @qomega/hermetic-crypto]
[Ω_A: SovereignNode432]
[Ω_P: 500.00]
[Ω_S: 0x38AF291C8D220A]
[Ω_T: NOW]`
  },
  {
    id: 'resonance-432hz',
    name: '@qomega/resonance-432hz',
    version: '1.0.8',
    description: 'Sintonizador armónico de frecuencia natural para alineación de relojes de CPU sin ruido estático.',
    author: 'Nikola T.',
    sovereigntyHash: '0x432HZ9990011AA',
    downloads: 21500,
    tags: ['audio', 'frequency', 'clock', '432hz'],
    codeSnippet: `[Ω_O: @qomega/resonance-432hz]
[Ω_A: NikolaT]
[Ω_P: 432.00]
[Ω_S: 0x432HZ9990011AA]
[Ω_T: NOW]`
  },
  {
    id: 'cuda-qiskit-bridge',
    name: '@qomega/cuda-qiskit-bridge',
    version: '3.0.1',
    description: 'Conector de baja latencia con aceleradores GPU CUDA y simulación de cúbits cuánticos en Qiskit.',
    author: 'Q-Omega Core Team',
    sovereigntyHash: '0x9900AABBCCDD11',
    downloads: 18400,
    tags: ['cuda', 'qiskit', 'gpu', 'ffi'],
    codeSnippet: `[Ω_O: @qomega/cuda-qiskit-bridge]
[Ω_A: CoreTeam]
[Ω_P: 2500.00]
[Ω_S: 0x9900AABBCCDD11]
[Ω_T: NOW]`
  }
];

interface QpmRegistryViewProps {
  onInjectCode?: (codeSnippet: string) => void;
}

export const QpmRegistryView: React.FC<QpmRegistryViewProps> = ({ onInjectCode }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [installed, setInstalled] = useState<Record<string, boolean>>({
    'pauli-core': true,
    'hermetic-crypto': true
  });
  const [publishModal, setPublishModal] = useState(false);
  const [newPkgName, setNewPkgName] = useState('@qomega/my-sovereign-lib');
  const [newPkgDesc, setNewPkgDesc] = useState('Librería de transmutación de datos en frecuencia 432Hz.');
  const [publishedSuccess, setPublishedSuccess] = useState(false);

  const filteredPackages = FEATURED_PACKAGES.filter(pkg => 
    pkg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pkg.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pkg.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const toggleInstall = (id: string) => {
    setInstalled(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    setPublishedSuccess(true);
    setTimeout(() => {
      setPublishedSuccess(false);
      setPublishModal(false);
    }, 2000);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6 font-mono text-slate-100">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-emerald-400 text-xs font-bold uppercase tracking-widest mb-1">
              <Package className="w-4 h-4" />
              <span>QPM - Q-Omega Package Manager v2026.1</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
              Ecosistema de Módulos Soberanos
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-2xl">
              Registro distribuido e inmutable de bibliotecas Q-Omega. Verificadas criptográficamente con Bóveda de Esmeralda y firma de Soberanía.
            </p>
          </div>

          <button
            onClick={() => setPublishModal(true)}
            className="bg-gradient-to-r from-emerald-500 to-amber-500 hover:from-emerald-400 hover:to-amber-400 text-slate-950 font-extrabold px-4 py-2.5 rounded-xl text-xs transition-all flex items-center space-x-2 shadow-lg shadow-emerald-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Publicar Paquete .omega</span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="mt-6 relative">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar paquetes por nombre, glifo o etiqueta (ej. pauli, crypto, cuda)..."
            className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-400"
          />
        </div>
      </div>

      {/* Package Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredPackages.map((pkg) => {
          const isInst = installed[pkg.id];
          return (
            <div
              key={pkg.id}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-5 space-y-4 flex flex-col justify-between transition-all shadow-md"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-extrabold text-emerald-300 flex items-center space-x-2">
                      <Layers className="w-4 h-4 text-emerald-400" />
                      <span>{pkg.name}</span>
                    </h3>
                    <span className="text-[11px] text-slate-400 font-mono">v{pkg.version} • Autor: {pkg.author}</span>
                  </div>
                  <span className="text-[10px] bg-slate-800 text-amber-300 px-2 py-0.5 rounded border border-amber-500/20 font-mono">
                    {pkg.downloads.toLocaleString()} descargas
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {pkg.description}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {pkg.tags.map((tag) => (
                    <span key={tag} className="bg-slate-950 text-slate-400 text-[10px] px-2 py-0.5 rounded border border-slate-800">
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[11px] text-amber-400/90 font-mono">
                  <div className="text-[10px] text-slate-500 mb-1 flex items-center justify-between">
                    <span>Sello de Soberanía Criptográfica:</span>
                    <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  </div>
                  <code>{pkg.sovereigntyHash}</code>
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-2 border-t border-slate-800/80">
                <button
                  onClick={() => toggleInstall(pkg.id)}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                    isInst
                      ? 'bg-slate-800 text-emerald-400 border border-emerald-500/30 hover:bg-slate-750'
                      : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-md shadow-emerald-500/10'
                  }`}
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>{isInst ? 'Instalado en Entorno' : 'Instalar en Proyecto'}</span>
                </button>

                {onInjectCode && (
                  <button
                    onClick={() => onInjectCode(pkg.codeSnippet)}
                    className="bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 px-3 py-2 rounded-lg text-xs font-bold transition-colors flex items-center space-x-1"
                    title="Inyectar importación en el editor"
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    <span>Inyectar</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Publish Package Modal */}
      {publishModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <h3 className="text-lg font-extrabold text-amber-400 flex items-center space-x-2 border-b border-slate-800 pb-2">
              <Package className="w-5 h-5" />
              <span>Publicar Nuevo Módulo QPM (.omega)</span>
            </h3>

            {publishedSuccess ? (
              <div className="p-4 bg-emerald-950/60 border border-emerald-500/40 rounded-xl text-emerald-300 text-xs flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-emerald-400" />
                <span>¡Módulo firmado criptográficamente e impreso en el registro soberano!</span>
              </div>
            ) : (
              <form onSubmit={handlePublish} className="space-y-3 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">Nombre del Módulo:</label>
                  <input
                    type="text"
                    value={newPkgName}
                    onChange={(e) => setNewPkgName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-400 font-mono"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Descripción Funcional:</label>
                  <textarea
                    value={newPkgDesc}
                    onChange={(e) => setNewPkgDesc(e.target.value)}
                    rows={3}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-400 font-mono"
                  />
                </div>

                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 text-[11px] text-slate-400 space-y-1">
                  <div className="flex items-center space-x-1.5 text-amber-300">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span className="font-bold">Sello de Inmutabilidad Automático:</span>
                  </div>
                  <p>Al publicar, el Kernel Q-Omega asociará tu par de claves [Ω_A] y [Ω_S] en la Bóveda de Esmeralda.</p>
                </div>

                <div className="flex items-center justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setPublishModal(false)}
                    className="px-3.5 py-2 bg-slate-800 text-slate-300 hover:bg-slate-700 rounded-lg font-bold"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-amber-500 text-slate-950 font-extrabold rounded-lg hover:from-emerald-400 hover:to-amber-400 shadow-lg shadow-emerald-500/20"
                  >
                    Publicar y Firmar
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
