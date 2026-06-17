import React, { useState } from "react";
import { X, Image as ImageIcon, Camera, Smile } from "lucide-react";

interface CreatePostModalProps {
  onClose: () => void;
  onPostCreated: (post: any) => void;
  token: string;
}

const PRESETS = [
  {
    id: "preset_1",
    name: "Golden Hour",
    url: "https://images.unsplash.com/photo-1472214222541-d510753a4707?w=800&auto=format&fit=crop&q=80"
  },
  {
    id: "preset_2",
    name: "Cozy Study",
    url: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&auto=format&fit=crop&q=80"
  },
  {
    id: "preset_3",
    name: "Neon Streets",
    url: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800&auto=format&fit=crop&q=80"
  },
  {
    id: "preset_4",
    name: "Minimal Desks",
    url: "https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?w=800&auto=format&fit=crop&q=80"
  },
  {
    id: "preset_5",
    name: "Ocean breeze",
    url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80"
  },
  {
    id: "preset_6",
    name: "Cute Pug",
    url: "https://images.unsplash.com/photo-1517849845537-4d257902454a?w=800&auto=format&fit=crop&q=80"
  }
];

export default function CreatePostModal({ onClose, onPostCreated, token }: CreatePostModalProps) {
  const [imageUrl, setImageUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalUrl = imageUrl.trim();

    if (!finalUrl) {
      setError("Por favor, selecione uma estética predefinida ou insira uma URL de imagem válida.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ imageUrl: finalUrl, caption })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erro ao publicar.");
      }

      onPostCreated(data);
      onClose();
    } catch (err: any) {
      setError(err.message || "Não foi possível criar a publicação.");
    } finally {
      setLoading(false);
    }
  };

  const selectPreset = (url: string, id: string) => {
    setSelectedPreset(id);
    setImageUrl(url);
  };

  return (
    <div id="create-post-overlay" className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
      {/* Container Card */}
      <div className="bg-white/75 backdrop-blur-lg w-full max-w-2xl rounded-2xl border border-white/45 shadow-2xl flex flex-col overflow-hidden max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/35 px-4 py-3 bg-white/20">
          <button onClick={onClose} className="p-1 px-2.5 text-gray-500 hover:text-black hover:bg-white/40 rounded-xl transition-all text-xs font-semibold cursor-pointer">
            Cancelar
          </button>
          <span className="font-bold text-sm text-gray-800">Nova Publicação</span>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="text-[var(--color-brand)] hover:text-[var(--color-brand-hover)] disabled:text-gray-300 font-bold text-xs transition-all cursor-pointer mr-1"
          >
            {loading ? "Compartilhando..." : "Compartilhar"}
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-2">
          
          {/* Left panel: Media Selector & Preview */}
          <div className="p-5 border-b md:border-b-0 md:border-r border-white/35 flex flex-col gap-4 bg-white/10">
            <span className="text-xs font-bold text-gray-600 block uppercase tracking-wider">Passo 1: Escolha a Arte</span>
            
            {imageUrl ? (
              <div className="w-full aspect-square bg-white/30 rounded-xl overflow-hidden border border-white/45 relative group">
                <img src={imageUrl} alt="Preview" className="w-full h-full object-cover transition-all duration-300 group-hover:scale-105" />
                <button
                  type="button"
                  onClick={() => {
                    setImageUrl("");
                    setSelectedPreset(null);
                  }}
                  className="absolute top-2 right-2 p-1.5 bg-black/70 rounded-full text-white hover:bg-black/90 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="w-full aspect-square bg-white/25 rounded-xl border-2 border-dashed border-white/60 flex flex-col items-center justify-center p-4 text-center">
                <div className="w-12 h-12 rounded-full bg-sky-50/50 flex items-center justify-center mb-2.5">
                  <ImageIcon className="w-6 h-6 text-sky-500 animate-bounce" />
                </div>
                <span className="text-xs font-semibold text-gray-700">Abuse dos Presets ou adicione o link</span>
                <span className="text-[10px] text-gray-400 mt-1">Selecione uma imagem de alta qualidade abaixo</span>
              </div>
            )}

            {/* Presets Grid */}
            <div className="flex flex-col gap-1.5 mt-2">
              <span className="text-[11px] font-bold text-gray-500">Presets Glimpse Decor/Fotos:</span>
              <div className="grid grid-cols-3 gap-1.5">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => selectPreset(p.url, p.id)}
                    className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all hover:opacity-95 active:scale-95 ${
                      selectedPreset === p.id ? "border-[var(--color-brand)] scale-[0.98]" : "border-transparent"
                    }`}
                  >
                    <img src={p.url} alt={p.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/25 flex items-end p-1">
                      <span className="text-[8px] text-white font-semibold truncate w-full">{p.name}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Manual URL Input */}
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-bold text-gray-400 uppercase">Ou cole qualquer link de imagem:</span>
              <input
                type="text"
                placeholder="https://exemplo.com/foto.jpg"
                value={imageUrl}
                onChange={(e) => {
                  setImageUrl(e.target.value);
                  setSelectedPreset(null);
                }}
                className="w-full px-2.5 py-1.5 bg-white/45 border border-white/60 rounded-xl text-xs focus:ring-1 focus:ring-[var(--color-brand)] focus:border-transparent outline-none"
              />
            </div>
          </div>

          {/* Right panel: Meta Info (Caption, presets tags) */}
          <div className="p-5 flex flex-col justify-between bg-white/20">
            <div className="flex flex-col gap-4">
              <span className="text-xs font-bold text-gray-600 block uppercase tracking-wider">Passo 2: Escreva a legenda</span>
              
              <div className="flex flex-col gap-2">
                <textarea
                  placeholder="Escreva uma legenda marcante..."
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  maxLength={500}
                  className="w-full h-32 bg-white/45 border border-white/60 rounded-xl p-3 text-xs focus:ring-1 focus:ring-[var(--color-brand)] focus:border-transparent outline-none resize-none"
                />
                <div className="flex items-center justify-between text-gray-450">
                  <Smile className="w-5 h-5 text-gray-400 hover:text-gray-600 cursor-pointer" />
                  <span className="text-[10px]">{caption.length}/500</span>
                </div>
              </div>

              {/* Tag suggestions */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] font-bold text-gray-400 uppercase">Tags em alta sugeridas:</span>
                <div className="flex flex-wrap gap-1">
                  {["#glimpse", "#aesthetic", "#fotografia", "#feedclean", "#design", "#coffee", "#explore"].map((hashtag) => (
                    <button
                      key={hashtag}
                      type="button"
                      onClick={() => {
                        if (caption.includes(hashtag)) return;
                        setCaption((prev) => (prev ? prev + " " + hashtag : hashtag));
                      }}
                      className="px-2 py-1 bg-white/40 border border-white/30 text-[10px] text-gray-600 rounded-lg hover:bg-white/60 cursor-pointer"
                    >
                      {hashtag}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {error && (
              <p className="text-[11px] text-rose-500 bg-rose-50/70 border border-rose-100/50 p-2 rounded-xl mt-3 text-center">
                {error}
              </p>
            )}

            <div className="mt-6 pt-4 border-t border-white/35">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="w-full py-2 bg-[var(--color-brand)] hover:bg-[var(--color-brand-hover)] text-white text-xs font-bold rounded-xl transition-all active:scale-[0.98] disabled:bg-opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Camera className="w-4 h-4 animate-pulse" />
                <span>Publicar no Feed</span>
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
