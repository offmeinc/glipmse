import React, { useState, useEffect } from "react";
import { User, Post, Comment } from "../types";
import { 
  Heart, 
  MessageCircle, 
  Send, 
  Bookmark, 
  MoreHorizontal, 
  Smile, 
  Volume2, 
  Compass, 
  Grid, 
  X,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface MainFeedProps {
  currentUser: User;
  token: string;
  posts: Post[];
  setPosts: React.Dispatch<React.SetStateAction<Post[]>>;
  openProfile: (username: string) => void;
  openCreateModal: () => void;
}

const STORIES = [
  { id: "s1", username: "clara_traveler", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80", status: "outdoor" },
  { id: "s2", username: "marcos_sky", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80", status: "hiking" },
  { id: "s3", username: "nature_lens", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80", status: "macro" },
  { id: "s4", username: "vintage_vibes", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&auto=format&fit=crop&q=80", status: "vintage" },
  { id: "s5", username: "coffee_guru", avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=120&auto=format&fit=crop&q=80", status: "cozy" }
];

const SUGGESTIONS = [
  { id: "sug1", name: "Gabriel Souza", username: "gabriel_scenery", avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&auto=format&fit=crop&q=80", subtitle: "Seguido por clara_traveler" },
  { id: "sug2", name: "Beatriz M.", username: "bia.clicks", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80", subtitle: "Sugestão para você" },
  { id: "sug3", name: "Estúdio Minimal", username: "minimal.decor", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80", subtitle: "Novo no Glimpse" }
];

export default function MainFeed({ currentUser, token, posts, setPosts, openProfile, openCreateModal }: MainFeedProps) {
  // Navigation active and state
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [detailComments, setDetailComments] = useState<Comment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [inlineCommentsTexts, setInlineCommentsTexts] = useState<{ [postId: string]: string }>({});
  
  // Follow/Unfollow simulation for suggestions
  const [followedSugs, setFollowedSugs] = useState<string[]>([]);
  
  // Hearts popping animation states
  const [likePops, setLikePops] = useState<{ [postId: string]: boolean }>({});

  const toggleFollow = (sugId: string) => {
    if (followedSugs.includes(sugId)) {
      setFollowedSugs(prev => prev.filter(id => id !== sugId));
    } else {
      setFollowedSugs(prev => [...prev, sugId]);
    }
  };

  const handleLike = async (postId: string) => {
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

  const handleDoubleTap = (postId: string) => {
    // Show big floating heart animation
    setLikePops(prev => ({ ...prev, [postId]: true }));
    setTimeout(() => {
      setLikePops(prev => ({ ...prev, [postId]: false }));
    }, 850);

    // If already liked, don't unlike on double tap. If not liked, perform like.
    const post = posts.find(p => p.id === postId);
    if (post && !post.likes.includes(currentUser.id)) {
      handleLike(postId);
    }
  };

  const savePostToggle = (postId: string) => {
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return { ...p, isSaved: !p.isSaved };
      }
      return p;
    }));
    if (selectedPost && selectedPost.id === postId) {
      setSelectedPost(prev => prev ? { ...prev, isSaved: !prev.isSaved } : null);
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

  const openPostDetails = (post: Post) => {
    setSelectedPost(post);
    fetchComments(post.id);
  };

  const submitComment = async (postId: string, text: string, isInline = false) => {
    if (!text.trim()) return;
    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ text })
      });
      if (res.ok) {
        const newComment = await res.json();
        
        // Update local comments list if looking at details
        if (selectedPost && selectedPost.id === postId) {
          setDetailComments(prev => [...prev, newComment]);
        }

        // Update posts state comment counter
        setPosts(prev => prev.map(p => {
          if (p.id === postId) {
            return { ...p, commentsCount: p.commentsCount + 1 };
          }
          return p;
        }));

        // Reset inputs
        if (isInline) {
          setInlineCommentsTexts(prev => ({ ...prev, [postId]: "" }));
        } else {
          setCommentText("");
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Convert dates to human readable string
  const formatTimeAgo = (isoString: string) => {
    const diff = Date.now() - new Date(isoString).getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(mins / 60);
    const days = Math.floor(hours / 24);

    if (mins < 1) return "Agora mesmo";
    if (mins < 60) return `Há ${mins} min`;
    if (hours < 24) return `Há ${hours} h`;
    return `Há ${days} d`;
  };

  return (
    <div id="feed-root-grid" className="w-full max-w-[935px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4 pb-16 px-2">
      
      {/* Left Columns: Stories Tray + Posts list */}
      <div className="lg:col-span-8 flex flex-col gap-6">
        
        {/* Stories Tray */}
        <div className="bg-white/60 backdrop-blur-md border border-white/40 rounded-2xl p-4 flex gap-4 overflow-x-auto select-none shadow-sm">
          {/* Current User Story */}
          <div className="flex flex-col items-center shrink-0 cursor-pointer">
            <div className="relative w-14 h-14 rounded-full bg-slate-100 p-[1.5px] mb-1">
              <img 
                src={currentUser.avatarUrl || "https://api.dicebear.com/7.x/pixel-art/svg?seed=user"} 
                className="w-full h-full rounded-full object-cover border border-white"
                alt="Meu story"
              />
              <div className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-[var(--color-brand)] border-2 border-white flex items-center justify-center text-white text-[10px] font-bold">+</div>
            </div>
            <span className="text-[10px] text-gray-500 max-w-[64px] truncate">Seu story</span>
          </div>

          {/* Seeded stories */}
          {STORIES.map((s) => (
            <div 
              key={s.id} 
              className="flex flex-col items-center shrink-0 cursor-pointer"
              onClick={() => alert(`Visualizando story de ${s.username}: "Tarde maravilhosa fazendo trilha (#${s.status})!"`)}
            >
              <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 p-[2px] mb-1 hover:scale-105 transition-all">
                <img 
                  src={s.avatar} 
                  className="w-full h-full rounded-full object-cover border-2 border-white" 
                  alt={s.username} 
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="text-[10px] text-gray-700 max-w-[64px] truncate">{s.username}</span>
            </div>
          ))}
        </div>

        {/* Create post trigger wrapper for empty post feeds */}
        {posts.length === 0 && (
          <div className="bg-white/60 backdrop-blur-md border border-white/35 rounded-2xl p-10 text-center flex flex-col items-center gap-4 shadow-sm">
            <Sparkles className="w-12 h-12 text-slate-400 animate-pulse" />
            <div>
              <p className="font-bold text-gray-850">Nenhuma publicação por aqui ainda</p>
              <p className="text-xs text-gray-450 mt-1">Seja o primeiro a compartilhar uma bela foto no Glimpse!</p>
            </div>
            <button
              onClick={openCreateModal}
              className="px-4 py-2 bg-[var(--color-brand)] hover:bg-[var(--color-brand-hover)] text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-sky-500/10 cursor-pointer"
            >
              Criar Publicação
            </button>
          </div>
        )}

        {/* Posts Feed */}
        <div className="flex flex-col gap-6">
          {posts.map((post) => {
            const isLiked = post.likes.includes(currentUser.id);
            const inlineText = inlineCommentsTexts[post.id] || "";

            return (
              <article 
                id={`post-card-${post.id}`} 
                key={post.id} 
                className="bg-white/60 backdrop-blur-md border border-white/35 rounded-2xl flex flex-col overflow-hidden shadow-sm"
              >
                {/* Post Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100/50">
                  <div className="flex items-center gap-3">
                    <img 
                      src={post.userAvatarUrl || "https://api.dicebear.com/7.x/pixel-art/svg?seed=user"} 
                      className="w-8 h-8 rounded-full object-cover cursor-pointer hover:opacity-90 border border-gray-100"
                      alt={post.username}
                      onClick={() => openProfile(post.username)}
                    />
                    <div className="flex flex-col">
                      <span 
                        className="text-xs font-bold text-gray-850 cursor-pointer hover:underline"
                        onClick={() => openProfile(post.username)}
                      >
                        {post.username}
                      </span>
                      <span className="text-[9px] text-gray-400 font-medium">Original Post</span>
                    </div>
                  </div>
                  <button className="text-gray-500 hover:text-black transition-all">
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </div>

                {/* Media Image Area (with Double Tap animation) */}
                <div 
                  className="relative w-full aspect-square bg-[#fafafa] flex items-center justify-center overflow-hidden cursor-pointer select-none"
                  onDoubleClick={() => handleDoubleTap(post.id)}
                >
                  <img 
                    src={post.imageUrl} 
                    className="w-full h-full object-cover" 
                    alt="Publicação" 
                    referrerPolicy="no-referrer"
                  />

                  {/* Popping Heart Overlay */}
                  <AnimatePresence>
                    {likePops[post.id] && (
                      <motion.div 
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: [1, 1.3, 0.9, 1], opacity: [0.8, 1, 0.9, 0] }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ duration: 0.82, ease: "easeOut" }}
                        className="absolute inset-0 m-auto w-24 h-24 flex items-center justify-center pointer-events-none z-10"
                      >
                        <Heart className="w-24 h-24 text-white fill-white filter drop-shadow-[0_8px_16px_rgba(0,0,0,0.3)]" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Action Tray */}
                <div className="px-4 pt-3 flex items-center justify-between">
                  <div className="flex gap-4">
                    <button 
                      onClick={() => handleLike(post.id)}
                      className={`transition-all hover:scale-110 active:scale-95 ${isLiked ? "text-rose-500" : "text-gray-700 hover:text-rose-400"}`}
                    >
                      <Heart className={`w-6 h-6 ${isLiked ? "fill-current" : ""}`} />
                    </button>
                    <button 
                      onClick={() => openPostDetails(post)}
                      className="text-gray-700 hover:text-black transition-all hover:scale-110"
                    >
                      <MessageCircle className="w-6 h-6" />
                    </button>
                    <button 
                      onClick={() => alert("Simulação: Enviar post por mensagem direta!")}
                      className="text-gray-700 hover:text-black transition-all hover:scale-110"
                    >
                      <Send className="w-5 h-5 scroll-mt-2" />
                    </button>
                  </div>
                  <button 
                    onClick={() => savePostToggle(post.id)}
                    className={`transition-all hover:scale-110 ${post.isSaved ? "text-slate-800" : "text-gray-700 hover:text-black"}`}
                  >
                    <Bookmark className={`w-6 h-6 ${post.isSaved ? "fill-current" : ""}`} />
                  </button>
                </div>

                {/* Info block */}
                <div className="px-4 py-2.5 flex flex-col gap-1 leading-normal select-none">
                  {/* Likes counter */}
                  <span className="text-xs font-bold text-gray-850">
                    {post.likes.length === 0 ? (
                      "Seja o primeiro a curtir"
                    ) : post.likes.length === 1 ? (
                      "1 curtida"
                    ) : (
                      `${post.likes.length} curtidas`
                    )}
                  </span>

                  {/* Caption */}
                  {post.caption && (
                    <p className="text-xs text-gray-800 leading-relaxed">
                      <span className="font-bold text-gray-900 mr-2 hover:underline cursor-pointer" onClick={() => openProfile(post.username)}>
                        {post.username}
                      </span>
                      {post.caption.split(" ").map((word, i) => {
                        if (word.startsWith("#")) {
                          return <span key={i} className="text-[#00376b] font-medium mr-1 hover:underline cursor-pointer">{word} </span>;
                        }
                        return word + " ";
                      })}
                    </p>
                  )}

                  {/* Comments counter trigger details */}
                  {post.commentsCount > 0 && (
                    <button 
                      onClick={() => openPostDetails(post)}
                      className="text-xs text-gray-400 text-left font-medium mt-1 hover:text-gray-600 transition-all cursor-pointer"
                    >
                      Ver todos os {post.commentsCount} comentários
                    </button>
                  )}

                  {/* Timestamp */}
                  <span className="text-[9px] text-gray-400 font-semibold tracking-wider uppercase mt-1">
                    {formatTimeAgo(post.createdAt)}
                  </span>
                </div>

                {/* Quick Add Comment Form */}
                <div className="border-t border-gray-100 p-3 hidden sm:flex items-center justify-between gap-2.5">
                  <Smile className="w-5 h-5 text-gray-400 hover:text-gray-600 cursor-pointer" />
                  <input
                    type="text"
                    placeholder="Adicione um comentário..."
                    value={inlineText}
                    onChange={(e) => setInlineCommentsTexts(prev => ({ ...prev, [post.id]: e.target.value }))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        submitComment(post.id, inlineText, true);
                      }
                    }}
                    className="flex-1 text-xs outline-none bg-transparent placeholder-gray-400"
                  />
                  <button
                    disabled={!inlineText.trim()}
                    onClick={() => submitComment(post.id, inlineText, true)}
                    className="text-[var(--color-brand)] hover:text-[var(--color-brand-hover)] disabled:text-sky-200 font-bold text-xs shrink-0 transition-all cursor-pointer"
                  >
                    Publicar
                  </button>
                </div>

              </article>
            );
          })}
        </div>

      </div>

      {/* Right Column: Desktop Side Suggestions bar / Details panel */}
      <div className="lg:col-span-4 hidden lg:flex flex-col gap-5 sticky top-24 h-fit">
        
        {/* Active Profile Info Card */}
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            <img 
              src={currentUser.avatarUrl || "https://api.dicebear.com/7.x/pixel-art/svg?seed=user"} 
              className="w-12 h-12 rounded-full object-cover border border-gray-150 cursor-pointer"
              alt="Meu Perfil"
              onClick={() => openProfile(currentUser.username)}
            />
            <div className="flex flex-col">
              <span className="text-xs font-bold text-gray-850 hover:underline cursor-pointer" onClick={() => openProfile(currentUser.username)}>
                {currentUser.username}
              </span>
              <span className="text-xs text-gray-400">{currentUser.fullName}</span>
            </div>
          </div>
          <button 
            type="button"
            onClick={() => openProfile(currentUser.username)}
            className="text-[var(--color-brand)] text-xs font-bold hover:text-[var(--color-brand-hover)]"
          >
            Mudar
          </button>
        </div>

        {/* Suggestions list card */}
        <div className="flex flex-col gap-3.5 bg-white/60 backdrop-blur-md border border-white/40 rounded-2xl p-4 shadow-sm">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Sugestões para você</span>
            <button className="text-[11px] font-bold text-gray-800 hover:text-gray-500">Ver tudo</button>
          </div>

          <div className="flex flex-col gap-3 mt-1.5">
            {SUGGESTIONS.map((sug) => {
              const isFollowing = followedSugs.includes(sug.id);

              return (
                <div key={sug.id} className="flex justify-between items-center w-full">
                  <div className="flex items-center gap-3">
                    <img 
                      src={sug.avatar} 
                      className="w-9 h-9 rounded-full object-cover" 
                      alt="" 
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-gray-800 hover:underline cursor-pointer" onClick={() => alert(`Atalho: Perfil de @${sug.username}!`)}>
                        {sug.username}
                      </span>
                      <span className="text-[9px] text-gray-400 truncate max-w-[130px]">{sug.subtitle}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => toggleFollow(sug.id)}
                    className={`text-xs font-bold ${isFollowing ? "text-gray-400" : "text-[var(--color-brand)] hover:text-[var(--color-brand-hover)]"}`}
                  >
                    {isFollowing ? "Seguindo" : "Seguir"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Brand Copyright footer details */}
        <div className="text-[10px] text-gray-300 leading-normal pl-2 font-medium">
          <p className="flex flex-wrap gap-1">
            <span>Sobre</span>•<span>Ajuda</span>•<span>Imprensa</span>•<span>API</span>•<span>Carreiras</span>•<span>Privacidade</span>•<span>Termos</span>
          </p>
          <p className="mt-3">© 2026 GLIMPSE FROM GOOGLE AI STUDIO</p>
        </div>

      </div>

      {/* --- SPLIT-SCREEN PHOTO DETAILS OVERLAY MODAL --- */}
      <AnimatePresence>
        {selectedPost && (
          <div id="photo-details-modal" className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 sm:p-10 backdrop-blur-sm">
            
            {/* Close trigger button */}
            <button 
              onClick={() => setSelectedPost(null)}
              className="absolute top-4 right-4 p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full z-50 cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Split Card */}
            <div className="bg-white/75 backdrop-blur-lg rounded-2xl border border-white/45 shadow-2xld w-full max-w-[850px] aspect-none md:aspect-[12/8] h-auto max-h-[85vh] grid grid-cols-1 md:grid-cols-12 overflow-hidden animate-scaleIn">
              
              {/* Left Column: Post image (8 cols on desktop) */}
              <div className="aspect-square md:aspect-auto md:col-span-7 bg-black/90 flex items-center justify-center relative">
                <img 
                  src={selectedPost.imageUrl} 
                  className="w-full h-full object-contain" 
                  alt="" 
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Right Column: Profile, Comments panel (5 cols on desktop) */}
              <div className="md:col-span-5 flex flex-col h-full bg-white/40 max-h-[40vh] md:max-h-full border-t md:border-t-0 md:border-l border-white/35">
                
                {/* Header Profile details */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/35">
                  <div className="flex items-center gap-3">
                    <img 
                      src={selectedPost.userAvatarUrl || "https://api.dicebear.com/7.x/pixel-art/svg?seed=user"} 
                      className="w-8 h-8 rounded-full object-cover" 
                      alt=""
                    />
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-gray-850 hover:underline cursor-pointer" onClick={() => { setSelectedPost(null); openProfile(selectedPost.username); }}>
                        {selectedPost.username}
                      </span>
                      <span className="text-[10px] text-gray-400 font-medium leading-none">Publicado {formatTimeAgo(selectedPost.createdAt)}</span>
                    </div>
                  </div>
                  <MoreHorizontal className="w-5 h-5 text-gray-500 hover:text-black cursor-pointer" />
                </div>

                {/* Scrollable comments list */}
                <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
                  {/* Caption as first comment */}
                  {selectedPost.caption && (
                    <div className="flex gap-3 items-start pb-2 border-b border-white/30">
                      <img 
                        src={selectedPost.userAvatarUrl || "https://api.dicebear.com/7.x/pixel-art/svg?seed=user"} 
                        className="w-8 h-8 rounded-full object-cover shrink-0" 
                        alt=""
                      />
                      <p className="text-xs text-gray-800 leading-normal">
                        <strong className="text-gray-900 mr-2 hover:underline cursor-pointer" onClick={() => { setSelectedPost(null); openProfile(selectedPost.username); }}>
                          {selectedPost.username}
                        </strong>
                        {selectedPost.caption}
                      </p>
                    </div>
                  )}

                  {/* Loaded Comments */}
                  {loadingComments ? (
                    <div className="flex flex-col items-center justify-center py-10 gap-2">
                      <div className="w-5 h-5 rounded-full border-2 border-slate-300 border-t-[var(--color-brand)] animate-spin" />
                      <span className="text-[10px] text-gray-400">Carregando comentários...</span>
                    </div>
                  ) : detailComments.length === 0 ? (
                    <p className="text-center text-xs text-gray-450 my-10 font-medium">Ainda não há comentários. Escreva o primeiro!</p>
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
                            <strong className="text-gray-950 mr-2 hover:underline cursor-pointer" onClick={() => { setSelectedPost(null); openProfile(c.username); }}>
                              {c.username}
                            </strong>
                            {c.text}
                          </p>
                          <span className="text-[9px] text-gray-400">{formatTimeAgo(c.createdAt)}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Detail Action box with Frosted bg */}
                <div className="border-t border-white/35 p-3 bg-white/35 flex flex-col gap-1 select-none">
                  <div className="flex justify-between items-center py-1.5">
                    <div className="flex gap-3.5">
                      <Heart 
                        onClick={() => handleLike(selectedPost.id)}
                        className={`w-5 h-5 cursor-pointer hover:scale-110 transition-all ${
                          selectedPost.likes.includes(currentUser.id) ? "text-rose-500 fill-rose-500" : "text-gray-700 hover:text-black"
                        }`} 
                      />
                      <MessageCircle className="w-5 h-5 cursor-pointer text-gray-700" />
                    </div>
                    <Bookmark 
                      onClick={() => savePostToggle(selectedPost.id)}
                      className={`w-5 h-5 cursor-pointer hover:scale-110 transition-all ${
                        selectedPost.isSaved ? "text-black fill-black" : "text-gray-700 hover:text-black"
                      }`} 
                    />
                  </div>
                  <span className="text-xs font-bold text-gray-900 leading-none">
                    {selectedPost.likes.length === 0 ? "Seja o primeiro a curtir" : `${selectedPost.likes.length} curtidas`}
                  </span>
                </div>

                {/* Detail Footer add comment */}
                <div className="border-t border-white/35 p-3 bg-white/50 flex items-center justify-between gap-2">
                  <input
                    type="text"
                    placeholder="Adicione um comentário..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        submitComment(selectedPost.id, commentText);
                      }
                    }}
                    className="flex-1 text-xs outline-none bg-transparent placeholder-gray-400"
                  />
                  <button
                    disabled={!commentText.trim()}
                    onClick={() => submitComment(selectedPost.id, commentText)}
                    className="text-[var(--color-brand)] hover:text-[var(--color-brand-hover)] disabled:text-sky-200 font-bold text-xs transition-all cursor-pointer"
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
