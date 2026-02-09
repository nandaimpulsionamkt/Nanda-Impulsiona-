
import React from 'react';
import { Client, ViewType } from '../types';

interface ClientListProps {
  clients: Client[];
  onNavigate: (view: ViewType) => void;
  onBack: () => void;
  onToggleStatus: (id: string) => void;
  onViewDetails: (id: string) => void;
}

export const ClientList: React.FC<ClientListProps> = ({ 
  clients, 
  onNavigate, 
  onBack, 
  onToggleStatus,
  onViewDetails
}) => {
  return (
    <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-3 bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-2xl transition-all shadow-sm border border-slate-100"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
          </button>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Clientes</h2>
        </div>
        <button 
          onClick={() => onNavigate('client-form')}
          className="bg-rose-600 text-white px-6 py-3 rounded-2xl flex items-center gap-2 hover:bg-rose-700 transition-all shadow-lg shadow-rose-200 font-bold active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Novo Cliente
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Card de Adição - Sempre Primeiro */}
        <div 
          onClick={() => onNavigate('client-form')}
          className="bg-white border-4 border-dashed border-slate-100 rounded-[32px] p-8 flex flex-col items-center justify-center gap-4 text-slate-300 hover:border-rose-200 hover:text-rose-500 hover:bg-rose-50/10 transition-all cursor-pointer group h-full min-h-[250px]"
        >
          <div className="w-16 h-16 rounded-3xl border-4 border-dashed border-slate-100 flex items-center justify-center group-hover:border-rose-200 group-hover:bg-white group-hover:shadow-xl transition-all duration-500">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </div>
          <span className="font-black text-[12px] uppercase tracking-[0.2em]">Adicionar novo cliente</span>
        </div>

        {/* Lista de Clientes */}
        {clients.map(client => (
          <div 
            key={client.id} 
            className={`p-8 rounded-[32px] shadow-sm border transition-all relative overflow-hidden group flex flex-col justify-between ${client.status === 'disabled' ? 'opacity-70 grayscale-[0.5] bg-white border-slate-200' : 'bg-white border-slate-100 hover:shadow-xl hover:scale-[1.01]'}`}
          >
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center overflow-hidden border-2 border-white shadow-sm">
                    {client.photo ? (
                      <img src={client.photo} className="w-full h-full object-cover" />
                    ) : (
                      <span className="font-black text-2xl" style={{ color: client.themeColor }}>{client.name[0]}</span>
                    )}
                  </div>
                  <div>
                    <h4 className="font-black text-slate-800 leading-tight">{client.name}</h4>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{client.companyName}</p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4 mb-8">
                <div className="flex items-center gap-3 text-xs font-bold text-slate-500">
                  <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-rose-500">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                  </div>
                  {client.whatsAppContacts[0]?.number || 'Sem contato'}
                </div>
                <div className="flex items-center gap-2">
                   <span className="bg-rose-50 text-rose-600 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest">{client.fidelity}</span>
                   <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${client.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                      {client.status === 'active' ? 'Ativo' : 'Pausado'}
                   </span>
                </div>
              </div>
            </div>
            
            <button 
              onClick={() => onViewDetails(client.id)}
              className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] shadow-lg active:scale-95 transition-all hover:bg-rose-600"
            >
              Administrar Cadastro
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
