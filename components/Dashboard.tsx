
import React from 'react';
import { ViewType } from '../types';

interface DashboardProps {
  onNavigate: (view: ViewType) => void;
  clientCount: number;
  approvedCount: number;
  pendingCount: number;
  revisionCount: number;
  userProfile: { name: string; isFemale: boolean };
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate, clientCount, approvedCount, pendingCount, revisionCount, userProfile }) => {
  const welcomeText = userProfile.isFemale ? 'Bem-vinda' : 'Bem-vindo';

  return (
    <div className="space-y-5 animate-in fade-in duration-500">
      {/* Header com Saudação */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-slate-800 tracking-tight leading-tight">
            {welcomeText}, <span className="text-rose-600">{userProfile.name}</span>
          </h2>
          <p className="text-slate-400 font-medium text-[11px]">Impulsionando resultados e organizando fluxos.</p>
        </div>
        <div className="flex items-center gap-2 px-2.5 py-1 bg-white rounded-lg shadow-sm border border-slate-100 self-start md:self-auto">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Online</span>
        </div>
      </div>

      {/* Banner de Ação (Abaixo da Saudação) */}
      <div className="bg-gradient-to-br from-rose-600 to-rose-500 rounded-[20px] p-5 text-white flex flex-col md:flex-row items-center justify-between gap-4 overflow-hidden relative shadow-lg shadow-rose-100/50 border border-rose-400/20">
        <div className="relative z-10 space-y-2.5 text-center md:text-left">
          <div>
            <h3 className="text-lg font-black leading-tight tracking-tight">Escalando o seu <br/>Impulso Digital</h3>
            <p className="text-rose-100 max-w-[280px] font-medium text-[10px] opacity-90">Otimize seu fluxo de trabalho e deixe a gestão estratégica conosco.</p>
          </div>
          <button 
            onClick={() => onNavigate('client-form')}
            className="bg-white text-rose-600 px-4 py-2 rounded-lg font-black text-[9px] uppercase tracking-widest hover:bg-rose-50 transition-all shadow-sm active:scale-95 flex items-center gap-2 mx-auto md:mx-0"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Cadastrar Novo Cliente
          </button>
        </div>
        <div className="relative z-10 hidden md:block">
           <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/20 animate-bounce">
              <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
           </div>
        </div>
        <div className="absolute right-0 top-0 w-40 h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4 blur-3xl"></div>
      </div>

      {/* Cards de Resumo - Compactos e Delicados */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-5 gap-3">
        {/* Client Card */}
        <div 
          onClick={() => onNavigate('client-list')}
          className="bg-white p-3.5 rounded-[16px] shadow-sm border border-slate-100 hover:shadow-md hover:border-rose-100 transition-all cursor-pointer group relative overflow-hidden"
        >
          <div className="flex justify-between items-center mb-2.5">
            <div className="p-2 bg-rose-50 rounded-lg group-hover:bg-rose-600 group-hover:text-white transition-all duration-300">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
            </div>
            <span className="text-xl font-black text-slate-800 group-hover:text-rose-600 transition-colors">{clientCount}</span>
          </div>
          <div>
            <h3 className="text-[11px] font-black text-slate-700 uppercase tracking-widest mb-0.5">Clientes</h3>
            <p className="text-slate-400 text-[9px] font-medium leading-none">Base Ativa</p>
          </div>
        </div>

        {/* Approved Card */}
        <div 
          onClick={() => onNavigate('approved-contents')}
          className="bg-white p-3.5 rounded-[16px] shadow-sm border border-slate-100 hover:shadow-md hover:border-emerald-100 transition-all cursor-pointer group relative overflow-hidden"
        >
          <div className="flex justify-between items-center mb-2.5">
            <div className="p-2 bg-emerald-50 rounded-lg group-hover:bg-emerald-600 group-hover:text-white transition-all duration-300 text-emerald-600">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
            <span className="text-xl font-black text-slate-800 group-hover:text-emerald-600 transition-colors">{approvedCount}</span>
          </div>
          <div>
            <h3 className="text-[11px] font-black text-slate-700 uppercase tracking-widest mb-0.5">Aprovados</h3>
            <p className="text-slate-400 text-[9px] font-medium leading-none">Pelo Cliente</p>
          </div>
        </div>

        {/* Pending Card */}
        <div 
          onClick={() => onNavigate('pending-approvals')}
          className="bg-white p-3.5 rounded-[16px] shadow-sm border border-slate-100 hover:shadow-md hover:border-amber-100 transition-all cursor-pointer group relative overflow-hidden"
        >
          <div className="flex justify-between items-center mb-2.5">
            <div className="p-2 bg-amber-50 rounded-lg group-hover:bg-amber-500 group-hover:text-white transition-all duration-300 text-amber-600">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            </div>
            <span className="text-xl font-black text-slate-800 group-hover:text-amber-600 transition-colors">{pendingCount}</span>
          </div>
          <div>
            <h3 className="text-[11px] font-black text-slate-700 uppercase tracking-widest mb-0.5">Em Aprovação</h3>
            <p className="text-slate-400 text-[9px] font-medium leading-none">Aguardando Feedback</p>
          </div>
        </div>

        {/* Revision Card - NEW */}
        <div 
          onClick={() => onNavigate('revision-requests')}
          className="bg-white p-3.5 rounded-[16px] shadow-sm border border-slate-100 hover:shadow-md hover:border-rose-100 transition-all cursor-pointer group relative overflow-hidden"
        >
          <div className="flex justify-between items-center mb-2.5">
            <div className="p-2 bg-rose-50 rounded-lg group-hover:bg-rose-600 group-hover:text-white transition-all duration-300 text-rose-600">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </div>
            <span className="text-xl font-black text-slate-800 group-hover:text-rose-600 transition-colors">{revisionCount}</span>
          </div>
          <div>
            <h3 className="text-[11px] font-black text-slate-700 uppercase tracking-widest mb-0.5">Com Alterações</h3>
            <p className="text-slate-400 text-[9px] font-medium leading-none">Ajustar Conteúdo</p>
          </div>
        </div>

        {/* Finance Card */}
        <div 
          onClick={() => onNavigate('financial-overview')}
          className="bg-white p-3.5 rounded-[16px] shadow-sm border border-slate-100 hover:shadow-md hover:border-slate-800 transition-all cursor-pointer group relative overflow-hidden"
        >
          <div className="flex justify-between items-center mb-2.5">
            <div className="p-2 bg-slate-50 rounded-lg group-hover:bg-slate-900 group-hover:text-white transition-all duration-300 text-slate-800">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            </div>
            <span className="text-xl font-black text-slate-800 group-hover:text-slate-900 transition-colors">$$</span>
          </div>
          <div>
            <h3 className="text-[11px] font-black text-slate-700 uppercase tracking-widest mb-0.5">Financeiro</h3>
            <p className="text-slate-400 text-[9px] font-medium leading-none">Visão Geral</p>
          </div>
        </div>
      </div>
    </div>
  );
};
