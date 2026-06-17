import React, { useState } from "react";
import { User, AuthResponse } from "../types";
import PhoneSlider from "./PhoneSlider";
import { Camera, CircleAlert, Loader2 } from "lucide-react";

interface AuthScreenProps {
  onAuthSuccess: (user: User, token: string) => void;
}

export default function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Form states
  const [identifier, setIdentifier] = useState(""); // email/username
  const [password, setPassword] = useState("");
  
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [signUpPassword, setSignUpPassword] = useState("");

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier || !password) {
      setError("Por favor, preencha todos os campos.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Ocorreu um erro ao fazer login.");
      }

      const authData = data as AuthResponse;
      onAuthSuccess(authData.user, authData.token);
    } catch (err: any) {
      setError(err.message || "Senha incorreta ou nome de usuário inexistente.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailOrPhone || !fullName || !username || !signUpPassword) {
      setError("Por favor, preencha todos os campos.");
      return;
    }

    setError(null);
    setLoading(true);

    const isEmail = emailOrPhone.includes("@");
    const payload = {
      email: isEmail ? emailOrPhone : "",
      phone: !isEmail ? emailOrPhone : "",
      fullName,
      username,
      password: signUpPassword,
    };

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erro ao realizar cadastro.");
      }

      const authData = data as AuthResponse;
      onAuthSuccess(authData.user, authData.token);
    } catch (err: any) {
      setError(err.message || "Erro no cadastro.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="auth-main-container" className="min-h-screen w-full flex items-center justify-center bg-transparent py-8 px-4 md:px-8 relative z-10">
      <div className="flex items-center justify-center gap-8 max-w-4xl w-full">
        
        {/* Left Side: Mock Phone Slideshow (desktop only) */}
        <PhoneSlider />

        {/* Right Side: Log In / Sign Up Form Shell */}
        <div className="flex flex-col w-full max-w-[350px] gap-3">
          
          {/* Main Box - Styled with gorgeous Glassmorphism */}
          <div className="bg-white/70 backdrop-blur-md border border-white/40 rounded-2xl px-9 py-8 flex flex-col items-center shadow-xl shadow-slate-100/40">
            {/* Elegant Glimpse Branding Logo */}
            <div className="flex items-center gap-2 mt-2 mb-6 select-none">
              <Camera className="w-8 h-8 text-slate-850 animate-pulse" strokeWidth={1.8} />
              <span className="font-logo text-4xl font-semibold tracking-wide text-gray-850">Glimpse</span>
            </div>

            {error && (
              <div className="w-full mb-4 p-3 bg-rose-50/80 backdrop-blur-xs border border-rose-100/40 rounded-lg text-rose-600 text-xs flex items-start gap-2 animate-fadeIn">
                <CircleAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {isLogin ? (
              /* --- LOGIN PAGE --- */
              <form onSubmit={handleLoginSubmit} className="w-full flex flex-col gap-2.5">
                <div className="relative flex items-center">
                  <input
                    id="login-identifier"
                    type="text"
                    required
                    placeholder=" "
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="floating-label-input w-full px-3 pt-4 pb-1.5 text-xs bg-white/45 border border-white/60 focus:border-gray-400 rounded-lg focus:outline-none focus:ring-1 focus:ring-sky-400/40 placeholder-transparent transition-all"
                  />
                  <label
                    htmlFor="login-identifier"
                    className="absolute left-3 top-2.5 text-[10px] text-gray-400 pointer-events-none transition-all origin-left"
                  >
                    Telefone, nome de usuário ou email
                  </label>
                </div>

                <div className="relative flex items-center">
                  <input
                    id="login-password"
                    type="password"
                    required
                    placeholder=" "
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="floating-label-input w-full px-3 pt-4 pb-1.5 text-xs bg-white/45 border border-white/60 focus:border-gray-400 rounded-lg focus:outline-none focus:ring-1 focus:ring-sky-400/40 placeholder-transparent transition-all"
                  />
                  <label
                    htmlFor="login-password"
                    className="absolute left-3 top-2.5 text-[10px] text-gray-400 pointer-events-none transition-all origin-left"
                  >
                    Senha
                  </label>
                </div>

                <button
                  id="btn-login-submit"
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 py-2 bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-hover)] disabled:bg-opacity-50 text-sm font-semibold rounded-lg flex items-center justify-center transition-all cursor-pointer shadow-md shadow-sky-500/20"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Entrar"}
                </button>

                <button
                  type="button"
                  onClick={() => alert("Simulação: Esqueceu sua senha? Você pode criar uma nova conta clicando em Cadastre-se abaixo.")}
                  className="text-xs text-slate-500 font-medium text-center mt-3 hover:underline"
                >
                  Esqueceu a senha?
                </button>
              </form>
            ) : (
              /* --- SIGNUP PAGE --- */
              <form onSubmit={handleSignUpSubmit} className="w-full flex flex-col gap-2.5">
                <p className="text-sm font-bold text-gray-400 text-center mb-4 select-none leading-tight">
                  Cadastre-se para ver fotos e vídeos dos seus amigos.
                </p>

                <div className="relative flex items-center">
                  <input
                    id="signup-email"
                    type="text"
                    required
                    placeholder=" "
                    value={emailOrPhone}
                    onChange={(e) => setEmailOrPhone(e.target.value)}
                    className="floating-label-input w-full px-3 pt-4 pb-1.5 text-xs bg-white/45 border border-white/60 focus:border-gray-400 rounded-lg focus:outline-none focus:ring-1 focus:ring-sky-400/40 placeholder-transparent transition-all"
                  />
                  <label
                    htmlFor="signup-email"
                    className="absolute left-3 top-2.5 text-[10px] text-gray-400 pointer-events-none transition-all origin-left"
                  >
                    Celular ou email
                  </label>
                </div>

                <div className="relative flex items-center">
                  <input
                    id="signup-name"
                    type="text"
                    required
                    placeholder=" "
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="floating-label-input w-full px-3 pt-4 pb-1.5 text-xs bg-white/45 border border-white/60 focus:border-gray-400 rounded-lg focus:outline-none focus:ring-1 focus:ring-sky-400/40 placeholder-transparent transition-all"
                  />
                  <label
                    htmlFor="signup-name"
                    className="absolute left-3 top-2.5 text-[10px] text-gray-400 pointer-events-none transition-all origin-left"
                  >
                    Nome completo
                  </label>
                </div>

                <div className="relative flex items-center">
                  <input
                    id="signup-username"
                    type="text"
                    required
                    placeholder=" "
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="floating-label-input w-full px-3 pt-4 pb-1.5 text-xs bg-white/45 border border-white/60 focus:border-gray-400 rounded-lg focus:outline-none focus:ring-1 focus:ring-sky-400/40 placeholder-transparent transition-all"
                  />
                  <label
                    htmlFor="signup-username"
                    className="absolute left-3 top-2.5 text-[10px] text-gray-400 pointer-events-none transition-all origin-left"
                  >
                    Nome de usuário
                  </label>
                </div>

                <div className="relative flex items-center">
                  <input
                    id="signup-password"
                    type="password"
                    required
                    placeholder=" "
                    value={signUpPassword}
                    onChange={(e) => setSignUpPassword(e.target.value)}
                    className="floating-label-input w-full px-3 pt-4 pb-1.5 text-xs bg-white/45 border border-white/60 focus:border-gray-400 rounded-lg focus:outline-none focus:ring-1 focus:ring-sky-400/40 placeholder-transparent transition-all"
                  />
                  <label
                    htmlFor="signup-password"
                    className="absolute left-3 top-2.5 text-[10px] text-gray-400 pointer-events-none transition-all origin-left"
                  >
                    Senha
                  </label>
                </div>

                <p className="text-[10px] text-center text-gray-450 mt-1.5 select-none leading-relaxed">
                  As pessoas que usam nosso serviço podem ter enviado suas informações de contato para o Glimpse.{" "}
                  <span className="font-semibold text-slate-500 cursor-pointer hover:underline">Saiba mais</span>
                </p>

                <button
                  id="btn-signup-submit"
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 py-2 bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-hover)] disabled:bg-opacity-50 text-sm font-semibold rounded-lg flex items-center justify-center transition-all cursor-pointer shadow-md shadow-sky-500/20"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Cadastre-se"}
                </button>
              </form>
            )}

          </div>

          {/* Toggle Box */}
          <div className="bg-white/70 backdrop-blur-md border border-white/40 rounded-xl py-5 text-center px-4 shadow-sm">
            <span className="text-xs text-[#262626]">
              {isLogin ? "Não tem uma conta? " : "Tem uma conta? "}
              <button
                id="btn-switch-auth-mode"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError(null);
                }}
                className="text-[var(--color-brand)] font-semibold text-xs hover:underline cursor-pointer"
              >
                {isLogin ? "Cadastre-se" : "Conecte-se"}
              </button>
            </span>
          </div>

        </div>

      </div>
    </div>
  );
}
