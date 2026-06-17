import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";

const SCREENS = [
  {
    id: 1,
    title: "Explore",
    bg: "bg-slate-50",
    content: (
      <div className="w-full h-full p-2 flex flex-col gap-2">
        {/* Mock top bar */}
        <div className="flex items-center justify-between border-b border-gray-150 pb-1.5">
          <div className="w-16 h-4 bg-gray-200 rounded animate-pulse" />
          <div className="w-4 h-4 rounded-full bg-gray-200" />
        </div>
        {/* Mock Explore Grid */}
        <div className="grid grid-cols-3 gap-1 grid-rows-4 h-full">
          <div className="bg-sky-100 rounded-sm overflow-hidden relative">
            <img src="https://images.unsplash.com/photo-1511920170033-f8396924c348?w=300&auto=format&fit=crop&q=80" className="w-full h-full object-cover" alt="" />
          </div>
          <div className="bg-rose-100 rounded-sm overflow-hidden relative">
            <img src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=300&auto=format&fit=crop&q=80" className="w-full h-full object-cover" alt="" />
          </div>
          <div className="bg-amber-100 col-span-1 row-span-2 rounded-sm overflow-hidden relative">
            <img src="https://images.unsplash.com/photo-1501555088652-021faa106b9b?w=300&auto=format&fit=crop&q=80" className="w-full h-full object-cover" alt="" />
          </div>
          <div className="bg-teal-100 col-span-2 rounded-sm overflow-hidden relative">
            <img src="https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=400&auto=format&fit=crop&q=80" className="w-full h-full object-cover" alt="" />
          </div>
          <div className="bg-purple-100 rounded-sm overflow-hidden">
            <div className="w-full h-full bg-gradient-to-tr from-purple-200 to-indigo-200 flex items-center justify-center text-[10px] text-white">✨</div>
          </div>
          <div className="bg-emerald-100 rounded-sm overflow-hidden relative">
            <img src="https://images.unsplash.com/photo-1472214222541-d510753a4707?w=300&auto=format&fit=crop&q=80" className="w-full h-full object-cover" alt="" />
          </div>
        </div>
      </div>
    )
  },
  {
    id: 2,
    title: "Feed",
    bg: "bg-white",
    content: (
      <div className="w-full h-full p-2 flex flex-col gap-2">
        {/* Mock Post Profile Header */}
        <div className="flex items-center gap-1.5 border-b border-gray-100 pb-1.5">
          <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=50&auto=format&fit=crop&q=80" className="w-6 h-6 rounded-full object-cover" alt="" />
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] font-semibold leading-none">clara_traveler</span>
            <span className="text-[7px] text-gray-400 leading-none">Yosemite Valley</span>
          </div>
        </div>
        {/* Mock Post Image */}
        <div className="w-full h-36 bg-gray-100 rounded-sm overflow-hidden relative">
          <img src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&auto=format&fit=crop&q=80" className="w-full h-full object-cover" alt="" />
        </div>
        {/* Mock Post Action Area */}
        <div className="flex gap-1.5 py-0.5">
          <span className="text-rose-500 text-[10px]">❤️</span>
          <span className="text-gray-500 text-[10px]">💬</span>
          <span className="text-gray-500 text-[10px]">✈️</span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-[9px] font-bold">124 curtidas</span>
          <p className="text-[8px] text-gray-600 line-clamp-2">
            <span className="font-bold text-gray-800 mr-1">clara_traveler</span>
            Uma tarde mágica neste vale incrível. ✨🌲
          </p>
        </div>
      </div>
    )
  },
  {
    id: 3,
    title: "Direct Messages",
    bg: "bg-white",
    content: (
      <div className="w-full h-full p-2 flex flex-col gap-2">
        <div className="flex items-center justify-between border-b border-gray-100 pb-1.5">
          <span className="text-[11px] font-bold">Mensagens</span>
          <span className="text-[9px] text-[var(--color-brand)] font-medium">Novo</span>
        </div>
        <div className="flex flex-col gap-2.5 mt-1">
          <div className="flex items-center gap-2">
            <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=50&auto=format&fit=crop&q=80" className="w-7 h-7 rounded-full object-cover" alt="" />
            <div className="flex flex-col">
              <span className="text-[9px] font-medium leading-tight">Clara Mendes</span>
              <span className="text-[7px] text-gray-400">Enviou uma foto • 2 min</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=50&auto=format&fit=crop&q=80" className="w-7 h-7 rounded-full object-cover" alt="" />
            <div className="flex flex-col">
              <span className="text-[9px] font-medium leading-tight">Marcos Lima</span>
              <span className="text-[7px] text-gray-500 font-semibold">Sim, a trilha foi demais! • 1h</span>
            </div>
            <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-brand)] ml-auto" />
          </div>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 flex items-center justify-center p-0.5">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-[10px]">🤖</div>
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] font-medium leading-tight">Glimpse AI Assistente</span>
              <span className="text-[7px] text-gray-400">Ativo agora</span>
            </div>
          </div>
        </div>
      </div>
    )
  },
  {
    id: 4,
    title: "Profile",
    bg: "bg-slate-50",
    content: (
      <div className="w-full h-full p-2 flex flex-col gap-2">
        {/* Header info */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-1.5">
          <span className="text-[10px] font-bold">clara_traveler ✨</span>
          <span className="text-[8px] text-gray-500">Configurações</span>
        </div>
        {/* Bio row */}
        <div className="flex gap-2.5 items-center mt-1">
          <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=50&auto=format&fit=crop&q=80" className="w-10 h-10 rounded-full object-cover ring-2 ring-[var(--color-brand)] p-0.5" alt="" />
          <div className="grid grid-cols-3 gap-2 flex-1 text-center">
            <div>
              <div className="text-[10px] font-bold">3</div>
              <div className="text-[6px] text-gray-400">posts</div>
            </div>
            <div>
              <div className="text-[10px] font-bold">1.2k</div>
              <div className="text-[6px] text-gray-400">seguidores</div>
            </div>
            <div>
              <div className="text-[10px] font-bold">382</div>
              <div className="text-[6px] text-gray-400">seguindo</div>
            </div>
          </div>
        </div>
        <div className="flex flex-col mt-0.5">
          <span className="text-[8px] font-semibold">Clara Mendes</span>
          <p className="text-[7px] text-gray-600 leading-normal">
            Fotografia analógica e cafés ☕🌱
          </p>
        </div>
        {/* Edit profile button */}
        <button className="w-full py-1 text-[7px] bg-gray-100 hover:bg-gray-200 border border-gray-200 rounded font-semibold text-center mt-1">
          Editar Perfil
        </button>
        {/* Photo Grid */}
        <div className="grid grid-cols-3 gap-0.5 mt-1">
          <div className="aspect-square bg-gray-100 overflow-hidden">
            <img src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=150&auto=format&fit=crop&q=80" className="w-full h-full object-cover" alt="" />
          </div>
          <div className="aspect-square bg-gray-100 overflow-hidden">
            <img src="https://images.unsplash.com/photo-1501555088652-021faa106b9b?w=150&auto=format&fit=crop&q=80" className="w-full h-full object-cover" alt="" />
          </div>
          <div className="aspect-square bg-gray-100 overflow-hidden">
            <img src="https://images.unsplash.com/photo-1511920170033-f8396924c348?w=150&auto=format&fit=crop&q=80" className="w-full h-full object-cover" alt="" />
          </div>
        </div>
      </div>
    )
  }
];

export default function PhoneSlider() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prevIndex) => (prevIndex + 1) % SCREENS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div id="phone-slider-container" className="relative w-[380px] h-[580px] hidden md:block">
      {/* Outer Case / Sleek Smartphone frame */}
      <div className="absolute inset-0 bg-slate-900 rounded-[50px] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] border-[10px] border-slate-800 flex items-center justify-center ring-4 ring-slate-950 p-[6px] overflow-hidden">
        {/* Phone Speaker & Camera Notch */}
        <div className="absolute top-[18px] left-1/2 -translate-x-1/2 w-28 h-6 bg-slate-950 rounded-full z-30 flex items-center justify-between px-3">
          <div className="w-3 h-3 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center">
            <div className="w-1 h-1 rounded-full bg-blue-900" />
          </div>
          <div className="w-10 h-1 bg-slate-800 rounded-full" />
          <div className="w-2 h-2 rounded-full bg-slate-900" />
        </div>

        {/* Dynamic Display */}
        <div className="w-full h-full bg-slate-950 rounded-[38px] overflow-hidden relative pt-6 pb-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={SCREENS[index].id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              className={`w-full h-full ${SCREENS[index].bg} overflow-hidden select-none`}
            >
              {SCREENS[index].content}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Glare and Reflection Effects */}
        <div className="absolute inset-0 pointer-events-none rounded-[50px] bg-gradient-to-tr from-transparent via-white/5 to-transparent z-40" />
        
        {/* Highlight Shadow Overlay */}
        <div className="absolute inset-[6px] pointer-events-none rounded-[38px] border border-white/10 z-30" />
      </div>
    </div>
  );
}
