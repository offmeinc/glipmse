import React, { useState } from "react";
import { User, Post, Comment } from "../types";
import { 
  Grid, 
  Bookmark, 
  UserSquare2, 
  MapPin, 
  Settings, 
  Heart, 
  MessageCircle,
  Link as LinkIcon,
  X,
  FileEdit,
  Save,
  LogOut,
  Camera
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ProfilePageProps {
  currentUser: User;
  targetUser: User;
  token: string;
  posts: Post[];
  setPosts: React.Dispatch<React.SetStateAction<Post[]>>;
  setCurrentUser: (user: User) => void;
  onLogout: () => void;
}

const AVATAR_OPTIONS = [
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
];

export default function ProfilePage({ currentUser, targetUser, token, posts, setPosts, setCurrentUser, onLogout }: ProfilePageProps) {
  const isMe = currentUser.id === targetUser.id;
  
  // Tab selector state
  const [activeTab, setActiveTab] = useState<"POSTS" | "SAVED">("POSTS");
  const [isEditing, setIsEditing] = useState(false);
  
  // Editing form states
  const [editFullName, setEditFullName] = useState(targetUser.fullName);
  const [editBio, setEditBio] = useState(targetUser.bio || "");
  const [editWebsite, setEditWebsite] = useState(targetUser.website || "");
  const [editAvatar, setEditAvatar] = useState(targetUser.avatarUrl || "");
  const [editError, setEditError] = useState<string | null>(null);
  const [editSuccess, setEditSuccess] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Detail Modal view identical to feed modal
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [detailComments, setDetailComments] = useState<Comment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentText, setCommentText] = useState("");

  const filteredPosts = posts.filter(p => p.userId === targetUser.id);
  const savedPosts = posts.filter(p => p.isSaved);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    setEditError(null);
    setEditSuccess(false);

    try {
      const res = await fetch("/api/profile/update", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          fullName: editFullName,
          bio: editBio,
          website: editWebsite,
          avatarUrl: editAvatar
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erro ao atualizar perfil.");
      }

      setCurrentUser(data.user);
      setEditSuccess(true);
      setTimeout(() => {
        setIsEditing(false);
        setEditSuccess(false);
      }, 1000);
    } catch (err: any) {
      setEditError(err.message || "Não foi possível atualizar.");
    } finally {
      setUpdating(false);
    }
  };

  const handleLikeInDetail = async (postId: string) => {
    try {
      const res = await fetch(`/api/posts/${postId}/like`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const updated = await res.json();
        setPosts(prev => prev.map(p => p.id === postId ? { ...p, likes: updated.likes } : p));
        if (selectedPost && selectedPost.id === postId) {
          setSelectedPost(prev => prev ? { ...prev, likes: updated.likes } : null);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchComments = async (postId: string) => {
    setLoadingComments(true);
    try {
      const res = await fetch(`/api/posts/${postId}/comments`);
      if (res.ok) {
        const data = await res.json();
        setDetailComments(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingComments(false);
    }
  };

  const handleCommentSubmit = async (postId: string) => {
    if (!commentText.trim()) return;
    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ text: commentText })
      });
      if (res.ok) {
        const newC = await res.json();
        setDetailComments(prev => [...prev, newC]);
        setPosts(prev => prev.map(p => p.id === postId ? { ...p, commentsCount: p.commentsCount + 1 } : p));
        setCommentText("");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const currentTabPosts = activeTab === "POSTS" ? filteredPosts : savedPosts;

  return (
    <div id="profile-container-root" className="w-full max-w-[935px] mx-auto pt-8 pb-20 px-4">
      
      {/* Profile Info Header Panel */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 pb-10 border-b border-gray-200">
        {/* Profile Avatar Left Column */}
        <div className="md:col-span-4 flex items-center justify-center md:justify-start">
          <div className="relative w-28 h-28 md:w-36 md:h-36 rounded-full overflow-hidden border border-gray-200 shadow-sm shrink-0">
            <img 
              src={targetUser.avatarUrl || "https://api.dicebear.com/7.x/pixel-art/svg?seed=user"} 
              className="w-full h-full object-cover" 
              alt={targetUser.username}
            />
          </div>
        </div>

        {/* Profile Stats & Bio Right Column */}
        <div className="md:col-span-8 flex flex-col gap-5">
          
          {/* Row 1: Username & Buttons */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <h2 className="text-xl font-light text-gray-800 tracking-wide select-all">{targetUser.username}</h2>
            
            <div className="flex items-center gap-2">
              {isMe ? (
                <>
                  <button
                    onClick={() => setIsEditing(!isEditing)}
                    className="px-4 py-1.5 bg-gray-100 hover:bg-gray-200 border border-gray-250 hover:border-gray-300 rounded font-semibold text-xs transition-all text-gray-850 flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileEdit className="w-3.5 h-3.5" />
                    <span>{isEditing ? "Cancelar Ajustes" : "Editar Perfil"}</span>
                  </button>
                  <button 
                    onClick={onLogout}
                    className="p-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 hover:border-rose-300 rounded text-rose-600 transition-all cursor-pointer"
                    title="Sair da Conta"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <button
                  onClick={() => alert(`Simulação: Você está seguindo @${targetUser.username}!`)}
                  className="px-6 py-1.5 bg-[var(--color-brand)] text-white font-bold rounded hover:bg-[var(--color-brand-hover)] text-xs transition-all cursor-pointer"
                >
                  Seguir
                </button>
              )}
              <button className="p-1.5 text-gray-500 hover:text-black hover:bg-gray-100 rounded transition-all">
                <Settings className="w-5 h-5 animate-pulse" />
              </button>
            </div>
          </div>

          {/* Row 2: Stats numbers */}
          <div className="flex gap-8 border-y md:border-y-0 border-gray-100 py-2.5 md:py-0">
            <span className="text-sm text-gray-700">
              <strong className="text-gray-900 font-bold">{filteredPosts.length}</strong> publicações
            </span>
            <span className="text-sm text-gray-700">
              <strong className="text-gray-900 font-bold">{targetUser.followersCount}</strong> seguidores
            </span>
            <span className="text-sm text-gray-700">
              <strong className="text-gray-900 font-bold">{targetUser.followingCount}</strong> seguindo
            </span>
          </div>

          {/* Row 3: Biographies details */}
          <div className="flex flex-col">
            <h1 className="text-sm font-semibold text-gray-850 leading-normal">{targetUser.fullName}</h1>
            
            {targetUser.bio ? (
              <p className="text-sm text-gray-600 mt-1 whitespace-pre-wrap leading-relaxed">
                {targetUser.bio}
              </p>
            ) : (
              <p className="text-xs text-gray-400 italic mt-0.5">Nenhuma biografia disponível.</p>
            )}

            {targetUser.website && (
              <a 
                href={`https://${targetUser.website}`} 
                target="_blank" 
                rel="noreferrer" 
                className="text-[#00376b] hover:underline text-sm font-semibold flex items-center gap-1.5 mt-2.5 w-fit"
              >
                <LinkIcon className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                <span>{targetUser.website}</span>
              </a>
            )}
          </div>

        </div>
      </div>

      {/* --- EDIT PROFILE FORM PORTAL --- */}
      <AnimatePresence>
        {isEditing && isMe && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden bg-white/65 backdrop-blur-md border border-white/40 rounded-2xl p-6 mt-4 shadow-md"
          >
            <form onSubmit={handleUpdateProfile} className="flex flex-col gap-4 max-w-lg mx-auto">
              <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider border-b border-gray-100 pb-2 flex items-center gap-2">
                <Settings className="w-4 h-4 text-slate-500" />
                <span>Editar Informações do Perfil</span>
              </h3>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-500">Nome de Exibição</label>
                <input 
                  type="text" 
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  required
                  placeholder="Seu nome real"
                  className="px-3 py-2 border border-gray-250 rounded text-xs focus:ring-1 focus:ring-[var(--color-brand)] focus:border-transparent outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-500">Biografia</label>
                <textarea 
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="Escreva sobre suas paixões..."
                  rows={3}
                  maxLength={150}
                  className="px-3 py-2 border border-gray-250 rounded text-xs focus:ring-1 focus:ring-[var(--color-brand)] focus:border-transparent outline-none resize-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-500">Website</label>
                <input 
                  type="text" 
                  value={editWebsite}
                  onChange={(e) => setEditWebsite(e.target.value)}
                  placeholder="meuportfólio.com"
                  className="px-3 py-2 border border-gray-250 rounded text-xs focus:ring-1 focus:ring-[var(--color-brand)] focus:border-transparent outline-none"
                />
              </div>

              {/* Avatar options picker */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-gray-500 flex items-center gap-1">
                  <Camera className="w-3.5 h-3.5 text-slate-400" />
                  <span>Selecione um Avatar Premium:</span>
                </label>
                <div className="flex gap-2.5 overflow-x-auto pb-1.5">
                  {AVATAR_OPTIONS.map((av, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setEditAvatar(av)}
                      className={`relative w-12 h-12 rounded-full overflow-hidden border-2 transition-all shrink-0 hover:scale-[1.05] ${
                        editAvatar === av ? "border-[var(--color-brand)] pointer-events-none scale-95" : "border-transparent"
                      }`}
                    >
                      <img src={av} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              {editError && (
                <p className="text-xs text-rose-500 bg-rose-50 p-2 border border-rose-100 rounded text-center font-medium">
                  {editError}
                </p>
              )}

              {editSuccess && (
                <p className="text-xs text-emerald-600 bg-emerald-50 p-2 border border-emerald-100 rounded text-center font-bold">
                  Perfil atualizado com sucesso! Salvando...
                </p>
              )}

              <button
                type="submit"
                disabled={updating}
                className="py-2 bg-[var(--color-brand)] hover:bg-[var(--color-brand-hover)] text-white text-xs font-bold rounded-lg transition-all active:scale-[0.98] disabled:bg-opacity-50 mt-2 cursor-pointer flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>Salvar Configurações</span>
              </button>

            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Profile grid navigation tabs */}
      <div className="flex justify-center border-t border-gray-200 mt-10 gap-16 select-none">
        <button
          onClick={() => setActiveTab("POSTS")}
          className={`flex items-center gap-2 py-3.5 border-t-2 text-xs font-semibold tracking-wider transition-all cursor-pointer ${
            activeTab === "POSTS" ? "border-slate-800 text-slate-800" : "border-transparent text-gray-400 hover:text-gray-600"
          }`}
        >
          <Grid className="w-3.5 h-3.5" />
          <span>PUBLICAÇÕES</span>
        </button>

        {isMe && (
          <button
            onClick={() => setActiveTab("SAVED")}
            className={`flex items-center gap-2 py-3.5 border-t-2 text-xs font-semibold tracking-wider transition-all cursor-pointer ${
              activeTab === "SAVED" ? "border-slate-800 text-slate-800" : "border-transparent text-gray-400 hover:text-gray-600"
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>SALVOS</span>
          </button>
        )}
      </div>

      {/* Grid Content list */}
      {currentTabPosts.length === 0 ? (
        <div className="text-center py-20 flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full border-2 border-gray-300 flex items-center justify-center text-gray-400 text-lg font-bold">!</div>
          <p className="font-bold text-gray-700">Ainda não há conteúdo</p>
          <p className="text-xs text-gray-450">As publicações criadas ou salvas aparecerão nesta aba.</p>
        </div>
      ) : (
        <div id="posts-grid-scaffold" className="grid grid-cols-3 gap-2 md:gap-7 mt-5">
          {currentTabPosts.map((post) => {
            return (
              <div 
                key={post.id} 
                onClick={() => { setSelectedPost(post); fetchComments(post.id); }}
                className="relative aspect-square bg-white/55 backdrop-blur-xs border border-white/45 rounded-xl overflow-hidden group cursor-pointer shadow-sm hover:shadow-md transition-all duration-300"
              >
                <img 
                  src={post.imageUrl} 
                  className="w-full h-full object-cover transition-all duration-500 group-hover:scale-105" 
                  alt="" 
                  referrerPolicy="no-referrer"
                />

                {/* Dark Overlays with stats (Likes and Comments) */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-4 sm:gap-6 text-white transition-all duration-300">
                  <span className="flex items-center gap-1.5 font-bold text-sm">
                    <Heart className="w-5 h-5 fill-white text-white" />
                    <span>{post.likes.length}</span>
                  </span>
                  <span className="flex items-center gap-1.5 font-bold text-sm">
                    <MessageCircle className="w-5 h-5 fill-white text-white" />
                    <span>{post.commentsCount}</span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* --- INTEGRATED PROFILE DETAILS POST MODAL TRANSITION --- */}
      <AnimatePresence>
        {selectedPost && (
          <div id="profile-detailed-overlay" className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 sm:p-10 backdrop-blur-sm">
            
            <button 
              onClick={() => setSelectedPost(null)}
              className="absolute top-4 right-4 p-2 text-white/85 hover:text-white hover:bg-white/10 rounded-full z-50 cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="bg-white/75 backdrop-blur-lg rounded-2xl border border-white/45 shadow-2xl w-full max-w-[850px] aspect-none md:aspect-[12/8] h-auto max-h-[85vh] grid grid-cols-1 md:grid-cols-12 overflow-hidden animate-scaleIn">
              
              <div className="aspect-square md:aspect-auto md:col-span-10 lg:col-span-7 bg-black/90 flex items-center justify-center relative">
                <img 
                  src={selectedPost.imageUrl} 
                  className="w-full h-full object-contain" 
                  alt="" 
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="md:col-span-2 lg:col-span-5 flex flex-col h-full bg-white/40 max-h-[350px] md:max-h-full border-t md:border-l border-white/35">
                
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/35">
                  <div className="flex items-center gap-3">
                    <img 
                      src={selectedPost.userAvatarUrl || "https://api.dicebear.com/7.x/pixel-art/svg?seed=user"} 
                      className="w-8 h-8 rounded-full object-cover" 
                      alt=""
                    />
                    <span className="text-xs font-bold text-gray-850 hover:underline cursor-pointer">
                      {selectedPost.username}
                    </span>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
                  {selectedPost.caption && (
                    <div className="flex gap-3 items-start pb-2 border-b border-white/30">
                      <img 
                        src={selectedPost.userAvatarUrl || "https://api.dicebear.com/7.x/pixel-art/svg?seed=user"} 
                        className="w-8 h-8 rounded-full object-cover shrink-0" 
                        alt=""
                      />
                      <p className="text-xs text-gray-800 leading-relaxed">
                        <strong className="text-gray-900 mr-2">{selectedPost.username}</strong>
                        {selectedPost.caption}
                      </p>
                    </div>
                  )}

                  {loadingComments ? (
                    <div className="flex flex-col items-center justify-center py-10 gap-2">
                      <div className="w-5 h-5 rounded-full border-2 border-gray-300 border-t-[var(--color-brand)] animate-spin" />
                      <span className="text-[10px] text-gray-400">Buscando respostas...</span>
                    </div>
                  ) : detailComments.length === 0 ? (
                    <p className="text-center text-xs text-gray-450 my-10 font-medium">Ainda não há comentários nesta foto.</p>
                  ) : (
                    detailComments.map((c) => (
                      <div key={c.id} className="flex gap-3 items-start animate-fadeIn">
                        <img 
                          src={c.userAvatarUrl || `https://api.dicebear.com/7.x/pixel-art/svg?seed=${c.username}`} 
                          className="w-8 h-8 rounded-full object-cover shrink-0 border border-white/40" 
                          alt="" 
                        />
                        <div className="flex flex-col gap-0.5">
                          <p className="text-xs text-gray-800 leading-normal">
                            <strong className="text-gray-950 mr-2">{c.username}</strong>
                            {c.text}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="border-t border-white/35 p-3 bg-white/35 flex flex-col gap-1 select-none">
                  <div className="flex justify-between items-center py-1">
                    <div className="flex gap-3">
                      <Heart 
                        onClick={() => handleLikeInDetail(selectedPost.id)}
                        className={`w-5 h-5 cursor-pointer hover:scale-110 transition-all ${
                          selectedPost.likes.includes(currentUser.id) ? "text-rose-500 fill-rose-500" : "text-gray-700 hover:text-black"
                        }`} 
                      />
                    </div>
                  </div>
                  <span className="text-xs font-bold text-gray-900 leading-none">
                    {selectedPost.likes.length === 0 ? "Seja o primeiro a curtir" : `${selectedPost.likes.length} curtidas`}
                  </span>
                </div>

                <div className="border-t border-white/35 p-3 bg-white/50 flex items-center justify-between gap-2">
                  <input
                    type="text"
                    placeholder="Adicione um comentário..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleCommentSubmit(selectedPost.id);
                      }
                    }}
                    className="flex-1 text-xs outline-none bg-transparent placeholder-gray-400"
                  />
                  <button
                    disabled={!commentText.trim()}
                    onClick={() => handleCommentSubmit(selectedPost.id)}
                    className="text-[var(--color-brand)] hover:text-[var(--color-brand-hover)] disabled:text-sky-200 font-bold text-xs cursor-pointer transition-all"
                  >
                    Publicar
                  </button>
                </div>

              </div>

            </div>

          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
