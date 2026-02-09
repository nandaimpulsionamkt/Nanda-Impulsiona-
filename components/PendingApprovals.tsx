
import React, { useMemo } from 'react';
import { Client, ContentItem } from '../types';

interface PendingApprovalsProps {
  clients: Client[];
  onBack: () => void;
}

export const PendingApprovals: React.FC<PendingApprovalsProps> = ({ clients, onBack }) => {
  const pendingData = useMemo(() => {
    const allPending = clients.flatMap(client => 
      (client.contentApprovalItems || [])
        .filter(item => item.generalStatus === 'pending')
        .map(item => ({ client, item }))
    );

    return {
      contents: allPending.filter(x => x.item.type === 'content'),
      scripts: allPending.filter(x => x.item.type === 'script')
    };
  }, [clients]);

  const renderSection = (title: string, items: {client: Client, item: ContentItem}[], colorClass: string) => (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
         <div className={`w-2 h-8 rounded-full ${colorClass}`}></div>
         <h3 className="text-xl font-black text-slate-800 tracking-tight">{title}</h3>
         <span className="bg-slate-100 text-slate-400 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest">{items.length}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.length === 0 ? (
          <div className="col-span-full py-12 text-center bg-white border-4 border-dashed border-slate-50 rounded-[32px] text-slate-300">
            <p className="font-black uppercase tracking-[0.2em] text-[10px]">Não há {title.toLowerCase()} pendentes</p>
          </div>
        ) : (
          items.map(({ client, item }) => (
            <div key={item.id} className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm hover:shadow-lg transition-all group">
               <div className="flex items-center gap-4 mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 border-2 border-white shadow-sm flex items-center justify-center overflow-hidden">
                    {client.photo ? <img src={client.photo} className="w-full h-full object-cover" /> : <span className="font-black text-rose-600">{client.name[0]}</span>}
                  </div>
                  <div>
                    <h4 className="font-black text-slate-800 leading-tight">{client.name}</h4>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{client.companyName}</p>
                  </div>
               </div>
               
               <div className="space-y-3">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                     <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Tema Estratégico</p>
                     <p className="text-xs font-bold text-slate-700 leading-tight">{item.theme?.text || 'Sem título'}</p>
                  </div>
                  <div className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
                     <span>Data: {item.postingDate ? new Date(item.postingDate).toLocaleDateString('pt-BR') : '-'}</span>
                     <span className="text-amber-500">Aguardando Cliente</span>
                  </div>
               </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-12 animate-in slide-in-from-right-4 duration-500 pb-20">
      <div className="flex items-center gap-4">
        <button 
          onClick={onBack}
          className="p-3 bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-2xl transition-all shadow-sm border border-slate-100"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
        </button>
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Em <span className="text-amber-500">Aprovação</span></h2>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Fluxo de revisão externa dos clientes</p>
        </div>
      </div>

      {renderSection("Conteúdos para Aprovar", pendingData.contents, "bg-amber-400")}
      {renderSection("Roteiros em Aprovação", pendingData.scripts, "bg-indigo-400")}
    </div>
  );
};
