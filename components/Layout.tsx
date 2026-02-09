
import React, { useState } from 'react';

interface LayoutProps {
  children: React.ReactNode;
  onLogout: () => void;
  userName?: string;
}

export const Layout: React.FC<LayoutProps> = ({ children, onLogout, userName }) => {
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-rose-600 rounded-xl flex items-center justify-center shadow-lg shadow-rose-200">
            {/* Logo representativa conforme imagem enviada */}
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-800 tracking-tight leading-none">Impulsiona <span className="text-rose-600">Flow</span></h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Dashboard Social Media</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 relative">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-slate-800">{userName || 'Social Media'}</p>
              <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter">Online</p>
            </div>
            {/* Bolinha do Perfil */}
            <button 
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="w-9 h-9 rounded-full bg-rose-100 flex items-center justify-center text-rose-700 font-black border-2 border-white shadow-sm hover:ring-2 hover:ring-rose-200 transition-all outline-none"
            >
              {userName ? userName.substring(0, 1).toUpperCase() : 'IF'}
            </button>
            
            {showUserMenu && (
              <div className="absolute top-full right-0 mt-2 w-52 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 animate-in fade-in slide-in-from-top-2 duration-200 z-[60]">
                <div className="px-4 py-2 border-b border-slate-50 mb-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Conta Ativa</p>
                  <p className="text-xs font-bold text-slate-800 truncate">{userName || 'Social Media'}</p>
                </div>
                <button 
                  onClick={() => {
                    setShowUserMenu(false);
                    onLogout();
                  }}
                  className="w-full text-left px-4 py-2.5 text-sm font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                  Sair do Sistema
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
        {children}
      </main>
      {showUserMenu && <div className="fixed inset-0 z-[55]" onClick={() => setShowUserMenu(false)}></div>}
    </div>
  );
};
