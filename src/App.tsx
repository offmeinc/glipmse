import { useState, useEffect } from "react";
import { User, Post } from "./types";
import AuthScreen from "./components/AuthScreen";
import MainFeed from "./components/MainFeed";
import ProfilePage from "./components/ProfilePage";
import CreatePostModal from "./components/CreatePostModal";
import { 
  Home, 
  Compass, 
  PlusSquare, 
  User as UserIcon, 
  LogOut, 
  Camera, 
  Search, 
  Heart, 
  Grid, 
  MessageCircle, 
  Sparkles,
  ChevronRight,
  RefreshCw,
  Loader2
} from "lucide-react";

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  
  // Navigation: "FEED" | "PROFILE" | "EXPLORE"
  const [view, setView] = useState<"FEED" | "PROFILE" | "EXPLORE">("FEED");
  const [targetUsername, setTargetUsername] = useState<string>("");
  
  const [posts, setPosts] = useState<Post[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [appReady, setAppReady] = useState(false);

  // Load user session and posts from backend
  useEffect(() => {
    const storedUser = localStorage.getItem("glimpse_user");
    const storedToken = localStorage.getItem("glimpse_token");

    const initAuth = async () => {
      if (storedUser && storedToken) {
        try {
          // Validate existing session from Express
          const res = await fetch("/api/auth/me", {
            headers: { "Authorization": `Bearer ${storedToken}` }
          });
          if (res.ok) {
            const data = await res.json();
            setCurrentUser(data.user);
            setToken(storedToken);
          } else {
            // Clean expired token
            localStorage.removeItem("glimpse_user");
            localStorage.removeItem("glimpse_token");
          }
        } catch (e) {
          console.error("Failed to reauth", e);
        }
      }
      setAppReady(true);
    };

    initAuth();
  }, []);

  const fetchPosts = async () => {
    setLoadingPosts(true);
    try {
      const res = await fetch("/api/posts");
      if (res.ok) {
        const data = await res.json();
        setPosts(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingPosts(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchPosts();
    }
  }, [currentUser]);

  const handleAuthSuccess = (user: User, userToken: string) => {
    setCurrentUser(user);
    setToken(userToken);
    localStorage.setItem("glimpse_user", JSON.stringify(user));
    localStorage.setItem("glimpse_token", userToken);
    setView("FEED");
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setToken(null);
    localStorage.removeItem("glimpse_user");
    localStorage.removeItem("glimpse_token");
    setView("FEED");
  };

  const openProfileView = (username: string) => {
    setTargetUsername(username);
    setView("PROFILE");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePostCreated = (newPost: Post) => {
    setPosts(prev => [newPost, ...prev]);
    // update postsCount locally for currentUser
    if (currentUser) {
      const updated = { ...currentUser, postsCount: currentUser.postsCount + 1 };
      setCurrentUser(updated);
      localStorage.setItem("glimpse_user", JSON.stringify(updated));
    }
    setView("FEED");
  };

  if (!appReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-2">
        <Loader2 className="w-8 h-8 text-[var(--color-brand)] animate-spin" />
        <span className="text-xs text-gray-400 font-medium tracking-wide">Carregando Glimpse...</span>
      </div>
    );
  }

  if (!currentUser || !token) {
    return <AuthScreen onAuthSuccess={handleAuthSuccess} />;
  }

  // Determine user to render for profile page:
  // If viewing my own profile, always render latest currentUser state
  // If targetUsername points to another preseeded profile, simulate mock statistics
  let targetUserProfile: User = currentUser;
  if (targetUsername && targetUsername !== currentUser.username) {
    if (targetUsername === "clara_traveler") {
      targetUserProfile = {
        id: "user_1",
        email: "clara@glimpse.com",
        username: "clara_traveler",
        fullName: "Clara Mendes",
        bio: "Amante da fotografia analógica e de cafés escondidos pelo mundo ☕🌱",
        website: "claramendes.photo",
        avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
        followersCount: 1240,
        followingCount: 382,
        postsCount: posts.filter(p => p.userId === "user_1").length
      };
    } else if (targetUsername === "marcos_sky") {
      targetUserProfile = {
        id: "user_2",
        email: "marcos@glimpse.com",
        username: "marcos_sky",
        fullName: "Marcos Lima",
        bio: "Explorando os topos das montanhas. O horizonte é o limite 🏔️✈️",
        website: "horizonte.com",
        avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
        followersCount: 890,
        followingCount: 450,
        postsCount: posts.filter(p => p.userId === "user_2").length
      };
    } else {
      // Fallback for custom registered profiles
      targetUserProfile = {
        id: "generic",
        email: "info@glimpse.com",
        username: targetUsername,
        fullName: targetUsername.charAt(0).toUpperCase() + targetUsername.slice(1),
        bio: "Olá! Acabei de entrar no Glimpse e amei o app! ✨📷",
        website: "",
        avatarUrl: `https://api.dicebear.com/7.x/pixel-art/svg?seed=${targetUsername}`,
        followersCount: 3,
        followingCount: 12,
        postsCount: posts.filter(p => p.username === targetUsername).length
      };
    }
  }

  return (
    <div className="min-h-screen bg-transparent flex flex-col md:flex-row relative">
      
      {/* Frosted Glass Background blur blobs */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#fafafa]">
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-orange-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>
        <div className="absolute top-[20%] left-[15%] w-[300px] h-[300px] bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
      </div>

      {/* LEFT NAVIGATION PANEL (Desktop sidebar) */}
      <nav id="desktop-sidebar-nav" className="relative z-10 w-[245px] border-r border-white/30 h-screen sticky top-0 hidden md:flex flex-col justify-between py-8 px-6 bg-white/60 backdrop-blur-md shrink-0 select-none shadow-sm">
        
        <div className="flex flex-col gap-6">
          {/* Logo Branding */}
          <div 
            onClick={() => { setView("FEED"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            className="flex items-center gap-2 pl-2 mb-4 select-none cursor-pointer"
          >
            <Camera className="w-7 h-7 text-slate-800 animate-pulse" strokeWidth={2} />
            <span className="font-logo text-3xl font-bold tracking-wide text-gray-850">Glimpse</span>
          </div>

          {/* Nav list links */}
          <div className="flex flex-col gap-2.5">
            <button
              onClick={() => { setView("FEED"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              className={`flex items-center gap-4 w-full p-3 rounded-xl text-sm font-semibold transition-all hover:bg-white/40 cursor-pointer ${
                view === "FEED" ? "text-black bg-white/50 border border-white/50 shadow-sm" : "text-gray-700 font-medium"
              }`}
            >
              <Home className={`w-6 h-6 ${view === "FEED" ? "fill-current" : ""}`} />
              <span>Página Inicial</span>
            </button>

            <button
              onClick={() => { setView("EXPLORE"); }}
              className={`flex items-center gap-4 w-full p-3 rounded-xl text-sm font-semibold transition-all hover:bg-white/40 cursor-pointer ${
                view === "EXPLORE" ? "text-black bg-white/50 border border-white/50 shadow-sm" : "text-gray-700 font-medium"
              }`}
            >
              <Compass className={`w-6 h-6 ${view === "EXPLORE" ? "fill-current" : ""}`} />
              <span>Explorar</span>
            </button>

            <button
              onClick={() => setIsCreateOpen(true)}
              className="flex items-center gap-4 w-full p-3 rounded-xl text-sm font-semibold transition-all hover:bg-white/40 text-gray-700 hover:text-black cursor-pointer"
            >
              <PlusSquare className="w-6 h-6" />
              <span>Criar</span>
            </button>

            <button
              onClick={() => openProfileView(currentUser.username)}
              className={`flex items-center gap-4 w-full p-3 rounded-xl text-sm font-semibold transition-all hover:bg-white/40 cursor-pointer ${
                view === "PROFILE" && targetUsername === currentUser.username ? "text-black bg-white/50 border border-white/50 shadow-sm" : "text-gray-700 font-medium"
              }`}
            >
              <img 
                src={currentUser.avatarUrl || "https://api.dicebear.com/7.x/pixel-art/svg?seed=user"} 
                className="w-6 h-6 rounded-full object-cover border border-gray-300 shrink-0" 
                alt=""
              />
              <span>Perfil</span>
            </button>
          </div>
        </div>

        {/* Logout at bottom */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-4 w-full p-3 rounded-xl text-sm font-semibold transition-all hover:bg-rose-50/50 text-rose-500 cursor-pointer mt-auto"
        >
          <LogOut className="w-6 h-6" />
          <span>Sair</span>
        </button>

      </nav>

      {/* MOBILE HEADER (Top banner) */}
      <header id="mobile-top-header" className="relative z-40 w-full border-b border-white/30 bg-white/60 backdrop-blur-md sticky top-0 flex justify-between items-center px-4 py-3 md:hidden">
        <div 
          onClick={() => { setView("FEED"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
          className="flex items-center gap-1.5 select-none"
        >
          <Camera className="w-6 h-6 text-slate-800" strokeWidth={2} />
          <span className="font-logo text-2.5xl font-bold text-gray-850">Glimpse</span>
        </div>
        
        <div className="flex items-center gap-4">
          <button onClick={() => setIsCreateOpen(true)} className="text-gray-700 active:scale-90 transition-all">
            <PlusSquare className="w-6 h-6" />
          </button>
          <button onClick={handleLogout} className="text-rose-500 active:scale-95 transition-all" title="Sair da conta">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* MAIN SCREEN AREA */}
      <main id="app-main-viewport" className="relative z-10 flex-1 min-h-[calc(100vh-60px)] md:min-h-screen flex flex-col">
        
        {loadingPosts ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 py-16">
            <RefreshCw className="w-8 h-8 text-[var(--color-brand)] animate-spin" />
            <span className="text-xs text-gray-400 font-semibold">Atualizando publicações...</span>
          </div>
        ) : (
          /* Dynamic layout router */
          <>
            {view === "FEED" && (
              <MainFeed 
                currentUser={currentUser} 
                token={token}
                posts={posts} 
                setPosts={setPosts}
                openProfile={openProfileView}
                openCreateModal={() => setIsCreateOpen(true)}
              />
            )}

            {view === "EXPLORE" && (
              <div className="w-full max-w-[935px] mx-auto pt-8 pb-20 px-4">
                <div className="flex items-center gap-2 mb-6">
                  <Sparkles className="text-amber-500 w-5 h-5 fill-amber-500 animate-pulse" />
                  <h2 className="text-lg font-bold text-gray-800">Descobrir Tendências</h2>
                </div>
                
                {/* Visual grid layout with Frosted Glass cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-6">
                  {posts.map((post) => (
                    <div 
                      key={post.id}
                      onClick={() => openProfileView(post.username)}
                      className="relative aspect-square bg-white/55 backdrop-blur-sm border border-white/40 rounded-xl overflow-hidden group cursor-pointer shadow-sm hover:shadow-md transition-all duration-300"
                    >
                      <img src={post.imageUrl} alt="" className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110" referrerPolicy="no-referrer" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex flex-col justify-end p-4 text-white transition-opacity duration-300">
                        <span className="text-xs font-bold truncate">@{post.username}</span>
                        <p className="text-[10px] text-gray-200 truncate mt-0.5">{post.caption}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {view === "PROFILE" && (
              <ProfilePage 
                currentUser={currentUser}
                targetUser={targetUserProfile}
                token={token}
                posts={posts}
                setPosts={setPosts}
                setCurrentUser={setCurrentUser}
                onLogout={handleLogout}
              />
            )}
          </>
        )}

      </main>

      {/* MOBILE BOTTOM TABS with Frosted Glass effect */}
      <footer id="mobile-bottom-tabs" className="w-full border-t border-white/30 bg-white/60 backdrop-blur-md fixed bottom-0 left-0 z-40 flex justify-around py-2.5 md:hidden select-none shadow-[0_-2px_10px_rgba(0,0,0,0.03)]">
        <button 
          onClick={() => { setView("FEED"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
          className={`p-1.5 rounded-lg transition-all ${view === "FEED" ? "text-black bg-white/50 border border-white/50 shadow-xs" : "text-gray-400"}`}
        >
          <Home className="w-5.5 h-5.5" />
        </button>

        <button 
          onClick={() => setView("EXPLORE")}
          className={`p-1.5 rounded-lg transition-all ${view === "EXPLORE" ? "text-black bg-white/50 border border-white/50 shadow-xs" : "text-gray-400"}`}
        >
          <Compass className="w-5.5 h-5.5" />
        </button>

        <button 
          onClick={() => openProfileView(currentUser.username)}
          className={`p-0.5 rounded-full border transition-all ${view === "PROFILE" && targetUsername === currentUser.username ? "border-slate-800 scale-105" : "border-transparent"}`}
        >
          <img 
            src={currentUser.avatarUrl || "https://api.dicebear.com/7.x/pixel-art/svg?seed=user"} 
            className="w-5.5 h-5.5 rounded-full object-cover" 
            alt="My Profile"
          />
        </button>
      </footer>

      {/* MODAL: CREATE NEW POST */}
      {isCreateOpen && (
        <CreatePostModal 
          onClose={() => setIsCreateOpen(false)}
          onPostCreated={handlePostCreated}
          token={token}
        />
      )}

    </div>
  );
}
