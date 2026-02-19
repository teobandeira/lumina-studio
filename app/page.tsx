
'use client';

import React, { useState, useRef } from 'react';
import { Sparkles, Image as ImageIcon, Trash2, History, Wand2, Download, RefreshCw, UploadCloud } from 'lucide-react';
import { Button } from '../components/Button';
import { editImage } from '../lib/gemini';
import { EditHistoryItem, EditPreset, ProcessingState } from '../types';

export default function Home() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [history, setHistory] = useState<EditHistoryItem[]>([]);
  const [processing, setProcessing] = useState<ProcessingState>({ isProcessing: false, message: '' });
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setOriginalImage(result);
        setEditedImage(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const processEdit = async (customPrompt?: string) => {
    const activePrompt = customPrompt || prompt;
    if (!originalImage || !activePrompt.trim()) return;

    setProcessing({ isProcessing: true, message: 'Reimaginando sua foto...' });
    setError(null);

    try {
      const result = await editImage(originalImage, activePrompt);
      setEditedImage(result);
      
      const newHistoryItem: EditHistoryItem = {
        id: Date.now().toString(),
        originalUrl: originalImage,
        editedUrl: result,
        prompt: activePrompt,
        timestamp: Date.now()
      };
      setHistory(prev => [newHistoryItem, ...prev].slice(0, 10));
    } catch (err: any) {
      setError(err.message || 'Ocorreu um erro durante a edição. Verifique sua chave de API.');
    } finally {
      setProcessing({ isProcessing: false, message: '' });
    }
  };

  const handleDownload = () => {
    if (!editedImage) return;
    const link = document.createElement('a');
    link.href = editedImage;
    link.download = `lumina-ai-edit-${Date.now()}.png`;
    link.click();
  };

  const reset = () => {
    setOriginalImage(null);
    setEditedImage(null);
    setPrompt('');
    setError(null);
  };

  return (
    <>
      <header className="sticky top-0 z-50 glass border-b border-white/5 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-600/20">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold gradient-text tracking-tight">Lumina Studio</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            {originalImage && (
              <Button variant="ghost" onClick={reset} icon={<Trash2 className="w-4 h-4" />}>
                Recomeçar
              </Button>
            )}
            <div className="h-6 w-px bg-white/10 mx-2" />
            <span className="text-xs font-medium text-slate-500 bg-slate-800/50 px-3 py-1 rounded-full border border-white/5">
              Powered by Gemini
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 flex flex-col space-y-6">
          {!originalImage ? (
            <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-700 rounded-2xl p-12 bg-slate-800/10 transition-all hover:border-blue-500/50 hover:bg-slate-800/20 group">
              <div className="bg-blue-500/10 p-6 rounded-full mb-6 group-hover:scale-110 transition-transform duration-300">
                <UploadCloud className="w-16 h-16 text-blue-500" />
              </div>
              <h2 className="text-2xl font-semibold mb-2">Faça Upload de uma Foto</h2>
              <p className="text-slate-400 mb-8 text-center max-w-sm">
                Arraste sua imagem ou clique para navegar. Deixe o Lumina AI transformar sua visão em realidade.
              </p>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleFileUpload}
              />
              <Button onClick={() => fileInputRef.current?.click()} className="px-10 h-12 text-lg">
                Escolher Imagem
              </Button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col space-y-4">
              <div className="relative group rounded-2xl overflow-hidden bg-slate-900 border border-white/5 shadow-2xl min-h-[500px] flex items-center justify-center">
                {processing.isProcessing && (
                  <div className="absolute inset-0 z-20 glass flex flex-col items-center justify-center space-y-4 animate-in fade-in duration-300">
                    <div className="relative">
                      <div className="w-20 h-20 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
                      <Wand2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-blue-400" />
                    </div>
                    <p className="text-lg font-medium animate-pulse">{processing.message}</p>
                  </div>
                )}
                
                <img 
                  src={editedImage || originalImage} 
                  alt="Workspace" 
                  className="max-w-full max-h-[75vh] object-contain transition-all duration-700 ease-in-out"
                />

                {editedImage && !processing.isProcessing && (
                  <div className="absolute top-4 left-4 bg-blue-600/80 backdrop-blur-md text-[10px] uppercase tracking-widest font-bold text-white px-3 py-1.5 rounded-full border border-white/20 shadow-lg">
                    Editado com AI
                  </div>
                )}
              </div>

              {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm flex items-start space-x-3">
                  <div className="p-1 bg-red-500/20 rounded font-bold">!</div>
                  <div className="flex-1">
                    <p className="font-bold">Ops! Algo deu errado</p>
                    <p className="opacity-80">{error}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between">
                <Button 
                  variant="outline" 
                  onClick={() => setEditedImage(null)}
                  disabled={!editedImage || processing.isProcessing}
                >
                  Ver Original
                </Button>
                {editedImage && (
                  <Button 
                    variant="primary" 
                    icon={<Download className="w-4 h-4" />}
                    onClick={handleDownload}
                    className="bg-green-600 hover:bg-green-700 shadow-green-500/20"
                  >
                    Baixar Resultado
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 flex flex-col space-y-6">
          <div className="glass rounded-2xl p-6 space-y-6 shadow-xl border border-white/5">
            <div className="flex items-center space-x-2">
              <Wand2 className="w-5 h-5 text-blue-400" />
              <h3 className="text-lg font-semibold">Painel AI</h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Comando</label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Ex: 'Adicione uma aura neon azul ao redor' ou 'Transforme o fundo em uma floresta mágica'"
                  className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all min-h-[120px] resize-none placeholder:text-slate-600 text-white"
                  disabled={!originalImage || processing.isProcessing}
                />
              </div>

              <Button 
                className="w-full h-12 shadow-blue-600/40"
                onClick={() => processEdit()}
                isLoading={processing.isProcessing}
                disabled={!originalImage || !prompt.trim()}
              >
                Aplicar Edição
              </Button>
            </div>

            <div className="pt-6 border-t border-white/5">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Estilos Rápidos</label>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(EditPreset).map(([key, value]) => (
                  <button
                    key={key}
                    onClick={() => processEdit(value)}
                    disabled={!originalImage || processing.isProcessing}
                    className="text-[11px] text-left px-3 py-2.5 bg-slate-800/40 hover:bg-slate-700 border border-slate-700/50 rounded-lg transition-all disabled:opacity-30 hover:border-blue-500/30 text-slate-300"
                  >
                    {key.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="glass rounded-2xl p-6 flex-1 shadow-xl border border-white/5 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <History className="w-5 h-5 text-purple-400" />
                <h3 className="text-lg font-semibold">Histórico</h3>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
              {history.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-600 py-12 opacity-50">
                  <ImageIcon className="w-10 h-10 mb-3" />
                  <p className="text-xs">Nenhuma edição recente</p>
                </div>
              ) : (
                history.map((item) => (
                  <div 
                    key={item.id}
                    className="group relative flex items-center space-x-3 p-2.5 bg-slate-800/20 hover:bg-slate-800/50 rounded-xl border border-white/5 transition-all cursor-pointer overflow-hidden"
                    onClick={() => {
                      setOriginalImage(item.originalUrl);
                      setEditedImage(item.editedUrl);
                    }}
                  >
                    <img src={item.editedUrl} className="w-12 h-12 rounded-lg object-cover ring-1 ring-white/10" alt="Histórico" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-slate-300 truncate font-medium">{item.prompt}</p>
                      <p className="text-[10px] text-slate-500 mt-1">
                        {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <div className="absolute right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <RefreshCw className="w-4 h-4 text-blue-400" />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="py-8 border-t border-white/5 mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center text-slate-500 text-xs space-y-4 md:space-y-0">
          <div className="flex flex-col md:items-start space-y-1">
            <p className="font-semibold text-slate-400">Lumina AI Studio — Next.js Edition</p>
            <p>© 2024 Todos os direitos reservados.</p>
          </div>
          <div className="flex items-center space-x-8">
            <a href="#" className="hover:text-blue-400 transition-colors">Privacidade</a>
            <a href="#" className="hover:text-blue-400 transition-colors">Termos</a>
            <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="hover:text-blue-400 transition-colors">Cobrança Gemini</a>
          </div>
        </div>
      </footer>
    </>
  );
}
