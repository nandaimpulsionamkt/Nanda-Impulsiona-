
import React, { useState } from 'react';
import { signIn, isFirebaseConfigured, UserProfile } from '../services/auth';

interface LoginProps {
  onLogin: (profile: UserProfile) => void;
  onBackToSite?: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin, onBackToSite }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await signIn(email, password);
    setLoading(false);
    if (result.ok && result.profile) {
      onLogin(result.profile);
    } else {
      setError(result.error || 'Não foi possível entrar.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFCFD] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Mesh Gradient Animado */}
      <style>{`
        @keyframes orbit {
          0% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0, 0) scale(1); }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-orbit { animation: orbit 15s infinite ease-in-out; }
        .shimmer-effect { position: relative; overflow: hidden; }
        .shimmer-effect::after {
          content: '';
          position: absolute;
          top: 0; left: 0; width: 100%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
          animation: shimmer 2s infinite;
        }
      `}</style>

      {/* Blobs de Fundo */}
      <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] bg-rose-200/30 rounded-full blur-[100px] animate-orbit"></div>
      <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] bg-indigo-100/40 rounded-full blur-[120px] animate-orbit" style={{ animationDelay: '-5s' }}></div>
      <div className="absolute top-[20%] right-[-10%] w-[300px] h-[300px] bg-amber-50/50 rounded-full blur-[80px] animate-orbit" style={{ animationDelay: '-10s' }}></div>

      <div className="w-full max-w-md relative z-10 animate-in fade-in zoom-in-95 duration-1000">
        {onBackToSite && (
          <button
            onClick={onBackToSite}
            className="mb-6 inline-flex items-center gap-2 text-[10px] font-black text-slate-400 hover:text-rose-600 uppercase tracking-[0.2em] transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
            Voltar ao site
          </button>
        )}

        {/* Glassmorphism Card */}
        <div className="bg-white/70 backdrop-blur-2xl rounded-[64px] shadow-[0_40px_100px_-20px_rgba(225,29,72,0.15)] border border-white/50 p-10 md:p-14 transition-all duration-500 hover:shadow-[0_50px_120px_-25px_rgba(225,29,72,0.2)]">

          <div className="flex flex-col items-center mb-10">
            <div
              className="w-24 h-24 bg-rose-600 rounded-[36px] flex items-center justify-center shadow-2xl shadow-rose-200 mb-8 relative group transition-transform duration-500 hover:scale-105"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              <div className={`absolute inset-0 bg-rose-400 rounded-[36px] blur-2xl opacity-40 transition-all duration-700 ${isHovered ? 'scale-150 opacity-60' : 'scale-100'}`}></div>
              <svg
                xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="white"
                strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                className={`relative z-10 transition-all duration-700 ${isHovered ? 'rotate-[360deg] scale-110' : ''}`}
              >
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
            </div>

            <h1 className="text-4xl font-black text-slate-900 tracking-tighter text-center leading-none">
              Impulsiona <span className="text-rose-600">Flow</span>
            </h1>

            <div className="flex items-center justify-center gap-4 mt-5 w-full">
              <div className="h-px bg-slate-100 flex-1 max-w-[32px]"></div>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em] text-center whitespace-nowrap">
                Área da Equipe
              </p>
              <div className="h-px bg-slate-100 flex-1 max-w-[32px]"></div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-4 block">
                {isFirebaseConfigured ? 'E-mail de acesso' : 'Seu nome ou e-mail'}
              </label>
              <div className="relative group">
                <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-rose-500 transition-colors duration-300">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                </div>
                <input
                  type={isFirebaseConfigured ? 'email' : 'text'}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isFirebaseConfigured ? 'voce@impulsiona.com' : 'escreva seu nome aqui'}
                  className="w-full pl-16 pr-8 py-5 bg-white/40 border-2 border-slate-100 rounded-[28px] focus:bg-white focus:border-rose-500 focus:ring-[10px] focus:ring-rose-50 outline-none font-bold text-slate-700 transition-all shadow-sm hover:border-rose-100 placeholder:text-slate-300 placeholder:font-medium text-sm"
                  autoComplete={isFirebaseConfigured ? 'email' : 'username'}
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-4 block">
                Senha de acesso
              </label>
              <div className="relative group">
                <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-rose-500 transition-colors duration-300">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-16 pr-14 py-5 bg-white/40 border-2 border-slate-100 rounded-[28px] focus:bg-white focus:border-rose-500 focus:ring-[10px] focus:ring-rose-50 outline-none font-bold text-slate-700 transition-all shadow-sm hover:border-rose-100 placeholder:text-slate-300 text-sm"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-rose-500 transition-colors"
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 px-5 py-3 bg-rose-50 border border-rose-100 rounded-2xl animate-in fade-in slide-in-from-top-1">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#e11d48" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                <span className="text-[11px] font-bold text-rose-600">{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="shimmer-effect w-full bg-rose-600 text-white py-5 rounded-[28px] font-black uppercase tracking-[0.3em] text-[11px] shadow-[0_25px_50px_-12px_rgba(225,29,72,0.4)] hover:bg-rose-700 hover:shadow-[0_30px_60px_-15px_rgba(225,29,72,0.5)] hover:-translate-y-1.5 active:scale-[0.97] transition-all flex items-center justify-center gap-4 group disabled:opacity-60 disabled:cursor-not-allowed disabled:translate-y-0"
            >
              {loading ? 'Entrando...' : 'Iniciar Sessão Flow'}
              {!loading && (
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-2"><polyline points="9 18 15 12 9 6"/></svg>
              )}
            </button>
          </form>

          <div className="mt-10 pt-8 border-t border-slate-100/50 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-slate-50 rounded-full border border-slate-100 mb-4">
               <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-pulse"></span>
               <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                 {isFirebaseConfigured ? 'Firebase Auth Ativo' : 'Servidor Cloud Ativo'}
               </span>
            </div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-relaxed">
              Gestão de Conteúdos <br/>
              <span className="text-rose-500/80">Inteligência Estratégica Digital</span>
            </p>
          </div>
        </div>

        <div className="mt-10 text-center">
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] opacity-80">
            Agência Impulsiona © {new Date().getFullYear()} Impulsiona Flow • Digital
          </p>
        </div>
      </div>
    </div>
  );
};
