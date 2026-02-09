
import React, { useState, useMemo } from 'react';
import { Client, ContentItem } from '../types';

interface ApprovedContentsProps {
  clients: Client[];
  onBack: () => void;
}

export const ApprovedContents: React.FC<ApprovedContentsProps> = ({ clients, onBack }) => {
  const [selectedItem, setSelectedItem] = useState<{client: Client, item: ContentItem} | null>(null);

  // Mapeia e separa os itens aprovados por tipo
  const approvedData = useMemo(() => {
    const allApproved = clients.flatMap(client => 
      (client.contentApprovalItems || [])
        .filter(item => item.generalStatus === 'approved')
        .map(item => ({ client, item }))
    );

    return {
      contents: allApproved.filter(x => x.item.type === 'content'),
      scripts: allApproved.filter(x => x.item.type === 'script')
    };
  }, [clients]);

  const renderSection = (title: string, items: {client: Client, item: ContentItem}[], colorClass: string, icon: React.ReactNode) => (
    <div className="space-y-6">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl ${colorClass} text-white flex items-center justify-center shadow-lg`}>
            {icon}
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-800 tracking-tight">{title}</h3>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Itens validados pelo cliente</p>
          </div>
        </div>
        <span className="bg-slate-100 text-slate-400 px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border border-slate-50">
          {items.length} Itens
        </span>
      </div>

      {items.length === 0 ? (
        <div className="py-16 text-center bg-white border-4 border-dashed border-slate-50 rounded-[40px] text-slate-300">
          <p className="font-black uppercase tracking-[0.2em] text-[10px]">Não há {title.toLowerCase()} registrados</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
          {items.map(({ client, item }) => (
            <div 
              key={item.id} 
              onClick={() => setSelectedItem({ client, item })}
              className="bg-white p-3 rounded-[30px] border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group relative overflow-hidden"
            >
              <div className="aspect-square bg-slate-50 rounded-[22px] mb-4 overflow-hidden relative border border-slate-50">
                {item.media.files && item.media.files[0] ? (
                  item.media.files[0].type.includes('video') ? (
                     <div className="w-full h-full flex items-center justify-center bg-slate-900">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
                     </div>
                  ) : (
                     <img src={item.media.files[0].data} alt={item.theme?.text} className="w-full h-full object-cover" />
                  )
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-200">
                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                  </div>
                )}
                {item.media.files && item.media.files.length > 1 && (
                   <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded-lg text-[8px] font-black uppercase text-slate-800 shadow-sm">
                      {item.media.files.length} Mídias
                   </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-emerald-600/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                   <span className="text-white text-[9px] font-black uppercase tracking-widest">Ver Detalhes</span>
                </div>
              </div>
              <div className="px-2 pb-2">
                <h4 className="text-[11px] font-black text-slate-800 truncate mb-1.5 leading-tight">{item.theme?.text || 'Sem título'}</h4>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full overflow-hidden border border-white shadow-sm flex-shrink-0">
                    {client.photo ? <img src={client.photo} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-slate-100 flex items-center justify-center"><span className="text-[6px] font-black text-rose-500">{client.name[0]}</span></div>}
                  </div>
                  <span className="text-[9px] font-bold text-slate-400 truncate uppercase tracking-tighter">{client.name}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-16 animate-in slide-in-from-right-4 duration-500 pb-24">
      <div className="flex items-center gap-4">
        <button 
          onClick={onBack}
          className="p-3 bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-2xl transition-all shadow-sm border border-slate-100"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
        </button>
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Conteúdos <span className="text-emerald-600">Aprovados</span></h2>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tudo pronto para ser publicado</p>
        </div>
      </div>

      {renderSection(
        "Conteúdos Aprovados", 
        approvedData.contents, 
        "bg-emerald-500", 
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
      )}

      <div className="pt-8">
        {renderSection(
          "Roteiros Aprovados", 
          approvedData.scripts, 
          "bg-indigo-500", 
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
        )}
      </div>

      {/* Detalhes do Conteúdo Modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4 md:p-10" onClick={() => setSelectedItem(null)}>
           <div className="bg-white rounded-[50px] w-full max-w-6xl max-h-[95vh] overflow-hidden flex flex-col md:flex-row shadow-2xl animate-in zoom-in-95 duration-300 border border-white/20" onClick={e => e.stopPropagation()}>
              
              {/* Lado Esquerdo: Galeria */}
              <div className="w-full md:w-1/2 bg-slate-50 relative border-r border-slate-50 flex flex-col overflow-hidden">
                 <div className="flex-1 overflow-y-auto p-8 space-y-6 no-scrollbar">
                    {selectedItem.item.media.files && selectedItem.item.media.files.length > 0 ? (
                       selectedItem.item.media.files.map(file => (
                          <div key={file.id} className="w-full bg-white rounded-3xl shadow-lg border-2 border-white overflow-hidden">
                             {file.type.includes('video') ? (
                                <video src={file.data} className="w-full" controls />
                             ) : (
                                <img src={file.data} className="w-full" />
                             )}
                             <div className="p-3 bg-slate-50 flex items-center justify-between">
                                <span className="text-[9px] font-black text-slate-400 uppercase truncate">{file.name}</span>
                                <a href={file.data} download={file.name} className="p-2 bg-white rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors shadow-sm border border-emerald-100">
                                   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                                </a>
                             </div>
                          </div>
                       ))
                    ) : (
                       <div className="h-full flex flex-col items-center justify-center text-slate-200 uppercase font-black text-[14px] gap-4">
                          <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                          Sem Mídia Anexada
                       </div>
                    )}
                 </div>
                 <div className="absolute top-8 left-8 px-5 py-2.5 bg-emerald-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><polyline points="20 6 9 17 4 12"/></svg>
                    {selectedItem.item.media.files?.length} Mídias Prontas
                 </div>
              </div>

              {/* Lado Direito: Infos */}
              <div className="flex-1 p-10 md:p-16 overflow-y-auto no-scrollbar bg-white flex flex-col">
                 <div className="flex justify-between items-start mb-12">
                    <div className="flex items-center gap-5">
                       <div className="w-16 h-16 rounded-[24px] bg-white border-2 border-slate-50 shadow-md flex items-center justify-center overflow-hidden">
                          {selectedItem.client.photo ? <img src={selectedItem.client.photo} className="w-full h-full object-cover" /> : <span className="font-black text-rose-600 text-2xl">{selectedItem.client.name[0]}</span>}
                       </div>
                       <div>
                          <h3 className="text-2xl font-black text-slate-800 tracking-tight leading-none mb-1.5">{selectedItem.client.name}</h3>
                          <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">{selectedItem.client.companyName}</p>
                       </div>
                    </div>
                    <button onClick={() => setSelectedItem(null)} className="w-12 h-12 bg-slate-50 rounded-2xl text-slate-400 hover:text-rose-600 transition-all flex items-center justify-center active:scale-95">
                       <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    </button>
                 </div>

                 <div className="space-y-12 flex-1">
                    <div>
                       <label className="text-[11px] font-black text-rose-600 uppercase tracking-[0.2em] block mb-3 border-b border-rose-50 pb-2">Tema Estratégico</label>
                       <p className="text-2xl font-black text-slate-800 leading-tight tracking-tight">{selectedItem.item.theme?.text}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-8">
                       <div className="p-8 bg-slate-50 rounded-[32px] border border-slate-100">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Programado para</label>
                          <p className="font-black text-slate-800 text-base">{selectedItem.item.postingDate ? new Date(selectedItem.item.postingDate).toLocaleDateString('pt-BR') : 'Não definido'}</p>
                       </div>
                       <div className="p-8 bg-slate-50 rounded-[32px] border border-slate-100">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Melhor Horário</label>
                          <p className="font-black text-slate-800 text-base">{selectedItem.item.postingTime || 'Não definido'}</p>
                       </div>
                    </div>

                    <div>
                       <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-5">Legenda Final</label>
                       <div className="bg-slate-50/50 p-10 rounded-[40px] border border-slate-100 text-base font-medium text-slate-600 leading-relaxed whitespace-pre-wrap">
                          {selectedItem.item.caption?.text || 'Sem legenda cadastrada.'}
                       </div>
                    </div>
                 </div>

                 <div className="pt-16 mt-auto">
                    <button 
                      onClick={() => {
                        const postData = `CLIENTE: ${selectedItem.client.name}\nDATA: ${selectedItem.item.postingDate}\nHORA: ${selectedItem.item.postingTime}\nTEMA: ${selectedItem.item.theme.text}\nLEGENDA:\n${selectedItem.item.caption.text}`;
                        navigator.clipboard.writeText(postData);
                        alert('Pronto para postar! Dados copiados.');
                      }}
                      className="w-full bg-slate-900 text-white py-6 rounded-[24px] font-black text-[11px] uppercase tracking-[0.3em] shadow-2xl hover:bg-emerald-600 transition-all active:scale-95 flex items-center justify-center gap-4"
                    >
                       <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                       Copiar Tudo para Postar
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
