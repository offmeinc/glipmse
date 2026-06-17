import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory/filesystem databases folder
const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const USERS_FILE = path.join(DATA_DIR, "users.json");
const POSTS_FILE = path.join(DATA_DIR, "posts.json");
const COMMENTS_FILE = path.join(DATA_DIR, "comments.json");

// Helper functions for storage persistence
function readJSON(file: string, defaultValue: any) {
  try {
    if (fs.existsSync(file)) {
      const content = fs.readFileSync(file, "utf-8");
      return JSON.parse(content);
    }
  } catch (err) {
    console.error(`Error reading ${file}:`, err);
  }
  return defaultValue;
}

function writeJSON(file: string, data: any) {
  try {
    fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error(`Error writing ${file}:`, err);
  }
}

// Initial Data Seed
const DEFAULT_USERS = [
  {
    id: "user_1",
    email: "clara@glimpse.com",
    username: "clara_traveler",
    password: "password123", // For development simulation
    fullName: "Clara Mendes",
    bio: "Amante da fotografia analógica e de cafés escondidos pelo mundo ☕🌱",
    website: "claramendes.photo",
    avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    followersCount: 1240,
    followingCount: 382,
    postsCount: 3
  },
  {
    id: "user_2",
    email: "marcos@glimpse.com",
    username: "marcos_sky",
    password: "password123",
    fullName: "Marcos Lima",
    bio: "Explorando os topos das montanhas. O horizonte é o limite 🏔️✈️",
    website: "horizonte.com",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    followersCount: 890,
    followingCount: 450,
    postsCount: 1
  }
];

const DEFAULT_POSTS = [
  {
    id: "post_1",
    userId: "user_1",
    username: "clara_traveler",
    userAvatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    imageUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80",
    caption: "Uma tarde mágica no vale de Yosemite. A natureza realmente cura a alma. Sentimento indescritível estar aqui! ✨🌲 #travel #natureza #yosemite",
    likes: ["user_2"],
    commentsCount: 2,
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString() // 4 hours ago
  },
  {
    id: "post_2",
    userId: "user_2",
    username: "marcos_sky",
    userAvatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    imageUrl: "https://images.unsplash.com/photo-1501555088652-021faa106b9b?w=800&auto=format&fit=crop&q=80",
    caption: "Onde o asfalto termina e a aventura real começa. Quem mais ama uma boa trilha no fim de semana? 🧗‍♂️🎒",
    likes: ["user_1"],
    commentsCount: 1,
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString() // 12 hours ago
  },
  {
    id: "post_3",
    userId: "user_1",
    username: "clara_traveler",
    userAvatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    imageUrl: "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=800&auto=format&fit=crop&q=80",
    caption: "Café da manhã dos campeões: pão fresco, espresso perfeito e um bom livro para ler. Começando a semana com calma 🍳📖☕",
    likes: ["user_1", "user_2"],
    commentsCount: 0,
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString() // 24 hours ago
  }
];

const DEFAULT_COMMENTS = [
  {
    id: "comment_1",
    postId: "post_1",
    username: "marcos_sky",
    userAvatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    text: "Uau, que foto sensacional! Esse lugar está no topo do meu mapa de destinos 🤩",
    createdAt: new Date(Date.now() - 3600000 * 3).toISOString()
  },
  {
    id: "comment_2",
    postId: "post_1",
    username: "clara_traveler",
    userAvatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    text: "Obrigada Marcos! Você vai amar cada segundo lá, sério!",
    createdAt: new Date(Date.now() - 3600000 * 2.8).toISOString()
  },
  {
    id: "comment_3",
    postId: "post_2",
    username: "clara_traveler",
    userAvatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    text: "Eita! Essa trilha parece incrível de verdade Marcos!! 🗺️",
    createdAt: new Date(Date.now() - 3600000 * 10).toISOString()
  }
];

// Load databases
let usersDB = readJSON(USERS_FILE, DEFAULT_USERS);
let postsDB = readJSON(POSTS_FILE, DEFAULT_POSTS);
let commentsDB = readJSON(COMMENTS_FILE, DEFAULT_COMMENTS);

// Save initial setup if files are brand new
if (!fs.existsSync(USERS_FILE)) writeJSON(USERS_FILE, usersDB);
if (!fs.existsSync(POSTS_FILE)) writeJSON(POSTS_FILE, postsDB);
if (!fs.existsSync(COMMENTS_FILE)) writeJSON(COMMENTS_FILE, commentsDB);

// Auth Middleware helpers
function getUserFromToken(req: any) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.substring(7);
  // Simulating token decryption. In development, the token is simply the user_id.
  return usersDB.find((u: any) => u.id === token) || null;
}

// REST APIs
// 1. Auth: Sign Up / Register
app.post("/api/auth/register", (req, res) => {
  const { email, phone, fullName, username, password } = req.body;

  if (!fullName || !username || !password || (!email && !phone)) {
    return res.status(400).json({ error: "Preencha todos os campos obrigatórios." });
  }

  // Check username format
  const validUserRegex = /^[a-zA-Z0-9_\.]+$/;
  if (!validUserRegex.test(username)) {
    return res.status(400).json({ error: "O nome de usuário só pode conter letras, números, sublinhados (_) e pontos (.)." });
  }

  // Check unique username
  const takenUsername = usersDB.find((u: any) => u.username.toLowerCase() === username.toLowerCase());
  if (takenUsername) {
    return res.status(400).json({ error: "Este nome de usuário não está disponível." });
  }

  // Check unique email
  if (email) {
    const takenEmail = usersDB.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
    if (takenEmail) {
      return res.status(400).json({ error: "Este e-mail já está cadastrado em outra conta." });
    }
  }

  const newUser = {
    id: `user_${Date.now()}`,
    email: email || `${username}@glimpse.com`,
    phone: phone || "",
    username: username.toLowerCase().trim(),
    fullName: fullName.trim(),
    password: password, // Simulated plaintext persistence for mock
    bio: "",
    website: "",
    avatarUrl: `https://api.dicebear.com/7.x/pixel-art/svg?seed=${username}`, // placeholder avatar
    followersCount: 0,
    followingCount: 0,
    postsCount: 0
  };

  usersDB.push(newUser);
  writeJSON(USERS_FILE, usersDB);

  // Return user without password
  const { password: _, ...userSafe } = newUser;
  res.status(201).json({
    user: userSafe,
    token: newUser.id
  });
});

// 2. Auth: Login
app.post("/api/auth/login", (req, res) => {
  const { identifier, password } = req.body;

  if (!identifier || !password) {
    return res.status(400).json({ error: "Insera o nome de usuário ou e-mail e a senha." });
  }

  const user = usersDB.find(
    (u: any) =>
      (u.username.toLowerCase() === identifier.toLowerCase() || u.email.toLowerCase() === identifier.toLowerCase()) &&
      u.password === password
  );

  if (!user) {
    return res.status(401).json({ error: "Senha incorreta ou nome de usuário inexistente. Verifique os dados e tente novamente." });
  }

  const { password: _, ...userSafe } = user;
  res.json({
    user: userSafe,
    token: user.id
  });
});

// 3. Auth: Current User Info (Me)
app.get("/api/auth/me", (req, res) => {
  const currentUser = getUserFromToken(req);
  if (!currentUser) {
    return res.status(401).json({ error: "Sessão expirada. Faça login novamente." });
  }
  const { password: _, ...userSafe } = currentUser;
  res.json({ user: userSafe });
});

// 4. Update Profile
app.post("/api/profile/update", (req, res) => {
  const currentUser = getUserFromToken(req);
  if (!currentUser) return res.status(401).json({ error: "Não autorizado." });

  const { fullName, bio, website, avatarUrl } = req.body;

  usersDB = usersDB.map((u: any) => {
    if (u.id === currentUser.id) {
      return {
        ...u,
        fullName: fullName !== undefined ? fullName : u.fullName,
        bio: bio !== undefined ? bio : u.bio,
        website: website !== undefined ? website : u.website,
        avatarUrl: avatarUrl !== undefined ? avatarUrl : u.avatarUrl
      };
    }
    return u;
  });

  writeJSON(USERS_FILE, usersDB);
  const updatedUser = usersDB.find((u: any) => u.id === currentUser.id);
  const { password: _, ...userSafe } = updatedUser;
  res.json({ user: userSafe });
});

// 5. Posts: List all
app.get("/api/posts", (req, res) => {
  res.json(postsDB);
});

// 6. Posts: Create post
app.post("/api/posts", (req, res) => {
  const currentUser = getUserFromToken(req);
  if (!currentUser) return res.status(401).json({ error: "Não autorizado." });

  const { imageUrl, caption } = req.body;
  if (!imageUrl) {
    return res.status(400).json({ error: "Uma imagem é necessária para criar uma publicação." });
  }

  const newPost = {
    id: `post_${Date.now()}`,
    userId: currentUser.id,
    username: currentUser.username,
    userAvatarUrl: currentUser.avatarUrl,
    imageUrl,
    caption: caption || "",
    likes: [],
    commentsCount: 0,
    createdAt: new Date().toISOString()
  };

  postsDB.unshift(newPost); // Most recent first
  writeJSON(POSTS_FILE, postsDB);

  // Update post counts for user
  usersDB = usersDB.map((u: any) => {
    if (u.id === currentUser.id) {
      return { ...u, postsCount: u.postsCount + 1 };
    }
    return u;
  });
  writeJSON(USERS_FILE, usersDB);

  res.status(201).json(newPost);
});

// 7. Posts: Toggle Like
app.post("/api/posts/:id/like", (req, res) => {
  const currentUser = getUserFromToken(req);
  if (!currentUser) return res.status(401).json({ error: "Não autorizado." });

  const { id } = req.params;
  let updatedPost = null;

  postsDB = postsDB.map((post: any) => {
    if (post.id === id) {
      const isLiked = post.likes.includes(currentUser.id);
      const likes = isLiked
        ? post.likes.filter((uid: string) => uid !== currentUser.id)
        : [...post.likes, currentUser.id];
      updatedPost = { ...post, likes };
      return updatedPost;
    }
    return post;
  });

  if (!updatedPost) {
    return res.status(404).json({ error: "Publicação não encontrada." });
  }

  writeJSON(POSTS_FILE, postsDB);
  res.json(updatedPost);
});

// 8. Comments: List for a post
app.get("/api/posts/:postId/comments", (req, res) => {
  const { postId } = req.params;
  const postComments = commentsDB.filter((c: any) => c.postId === postId);
  res.json(postComments);
});

// 9. Comments: Post comment
app.post("/api/posts/:postId/comments", (req, res) => {
  const currentUser = getUserFromToken(req);
  if (!currentUser) return res.status(401).json({ error: "Não autorizado." });

  const { postId } = req.params;
  const { text } = req.body;

  if (!text) {
    return res.status(400).json({ error: "O comentário não pode ser vazio." });
  }

  const newComment = {
    id: `comment_${Date.now()}`,
    postId,
    username: currentUser.username,
    userAvatarUrl: currentUser.avatarUrl,
    text,
    createdAt: new Date().toISOString()
  };

  commentsDB.push(newComment);
  writeJSON(COMMENTS_FILE, commentsDB);

  // Update comment counter in post
  postsDB = postsDB.map((post: any) => {
    if (post.id === postId) {
      return { ...post, commentsCount: (post.commentsCount || 0) + 1 };
    }
    return post;
  });
  writeJSON(POSTS_FILE, postsDB);

  res.status(201).json(newComment);
});

// 10. Comments: Delete comment
app.delete("/api/comments/:id", (req, res) => {
  const currentUser = getUserFromToken(req);
  if (!currentUser) return res.status(401).json({ error: "Não autorizado." });

  const { id } = req.params;
  const comment = commentsDB.find((c: any) => c.id === id);

  if (!comment) {
    return res.status(404).json({ error: "Comentário não encontrado." });
  }

  // Only the author of the comment or the post owner should delete, but we'll permit the user who commented
  if (comment.username !== currentUser.username) {
    return res.status(403).json({ error: "Não autorizado a deletar este comentário." });
  }

  commentsDB = commentsDB.filter((c: any) => c.id !== id);
  writeJSON(COMMENTS_FILE, commentsDB);

  // Update comments count in post
  postsDB = postsDB.map((post: any) => {
    if (post.id === comment.postId) {
      return { ...post, commentsCount: Math.max(0, (post.commentsCount || 1) - 1) };
    }
    return post;
  });
  writeJSON(POSTS_FILE, postsDB);

  res.json({ success: true, message: "Comentário deletado." });
});

// Vite middleware for development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
