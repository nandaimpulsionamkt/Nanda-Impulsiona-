
import React, { useMemo } from 'react';
import { Client, ContentItem } from '../types';

interface RevisionRequestsProps {
  clients: Client[];
  onBack: () => void;
}

export const RevisionRequests: React.FC<RevisionRequestsProps> = ({ clients, onBack }) => {
  const revisionData = useMemo(() => {
    const allRevisions = clients.flatMap(client => 
      (client.contentApprovalItems || [])
        .filter(item => item.generalStatus === 'revision')
        .map(item => ({ client, item }))
    );

    return {
      contents: allRevisions.filter(x => x.item.type === 'content'),
      scripts: allRevisions.filter(x => x.item.type === 'script')
    };
  }, [clients]);

  const renderSection = (title: string, items: {client: Client, item: ContentItem}[], colorClass: string, icon: React.ReactNode) => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 px-2">
         <div className={`w-10 h-10 rounded-xl ${colorClass} text-white flex items-center justify-center shadow-md`}>
            {icon}
         </div>
         <div>
            <h3 className="text-xl font-black text-slate-800 tracking-tight">{title}</h3>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Aguardando ajustes da agência</p>
         </div>
         <span className="ml-auto bg-slate-100 text-slate-400 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest">{items.length}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.length === 0 ? (
          <div className="col-span-full py-12 text-center bg-white border-4 border-dashed border-slate-50 rounded-[32px] text-slate-300">
            <p className="font-black uppercase tracking-[0.2em] text-[10px]">Não há {title.toLowerCase()} com pedidos de alteração</p>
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
               
               <div className="space-y-4">
                  <div className="p-4 bg-rose-50/30 rounded-2xl border border-rose-100">
                     <p className="text-[9px] font-black text-rose-400 uppercase tracking-widest mb-1">Motivo da Alteração / Tema</p>
                     <p className="text-xs font-bold text-slate-700 leading-tight italic">"{item.theme?.text || 'Sem título'}"</p>
                  </div>
                  <div className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
                     <span>Ref: {item.postingDate ? new Date(item.postingDate).toLocaleDateString('pt-BR') : '-'}</span>
                     <span className="text-rose-600 flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                        Urgente
                     </span>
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
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Conteúdos com <span className="text-rose-600">Alteração</span></h2>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ajustes solicitados pelos clientes</p>
        </div>
      </div>

      {renderSection(
        "Conteúdos com Alterações", 
        revisionData.contents, 
        "bg-rose-500",
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
      )}

      {renderSection(
        "Roteiros com Alterações", 
        revisionData.scripts, 
        "bg-indigo-600",
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
      )}
    </div>
  );
};
