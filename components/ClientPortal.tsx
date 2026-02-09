
import React, { useState, useEffect, useRef, memo } from 'react';
import { Client, BriefingData, ContentItem, ApprovalStatus, ChatMessage, ReportItem } from '../types';
import { ClientCalendar } from './ClientCalendar';

// Componente de Chat Unificado e Estilizado
const InteractionChat = memo(({ 
  itemId,
  messages,
  clientName,
  hasUnread,
  onSend,
  chatValue,
  setChatValue,
  isOpen,
  toggleChat,
  title = "Canal de Feedback"
}: { 
  itemId: string;
  messages: ChatMessage[];
  clientName: string;
  hasUnread?: boolean;
  onSend: (id: string) => void;
  chatValue: string;
  setChatValue: (val: string) => void;
  isOpen: boolean;
  toggleChat: () => void;
  title?: string;
}) => {
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Chat persistente se houver mensagens
  const isPersistent = (messages || []).length > 0;
  const isVisible = isOpen || isPersistent;

  useEffect(() => {
    if (isVisible && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isVisible, messages]);

  return (
    <div className="bg-slate-50/50 p-6 rounded-[32px] border border-slate-100 space-y-6">
       <div className="text-center w-full">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Discussão Estratégica</p>
          <button 
            onClick={toggleChat}
            className={`w-full px-6 py-4 rounded-[22px] text-[11px] font-black uppercase tracking-widest border transition-all flex items-center justify-center gap-2 ${isVisible ? 'bg-rose-600 text-white border-rose-600 shadow-xl' : 'bg-white text-rose-600 border-rose-100 hover:bg-rose-50'}`}
          >
             {isVisible ? 'Ocultar Conversa' : 'Abrir Chat de Feedback'}
             {hasUnread && <span className="w-2 h-2 bg-white rounded-full animate-ping ml-1"></span>}
          </button>
       </div>
       
       {isVisible && (
         <div className="w-full bg-white border-2 border-slate-50 rounded-[40px] flex flex-col shadow-sm overflow-hidden animate-in slide-in-from-top-4 duration-300">
            <div className="bg-slate-50 px-6 py-3 border-b border-slate-100 flex items-center justify-between">
               <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{title}</p>
               {hasUnread && <span className="bg-rose-500 text-white text-[8px] font-black px-2 py-0.5 rounded-full animate-bounce">Nova resposta!</span>}
            </div>
            
            <div className="h-48 overflow-y-auto no-scrollbar p-6 space-y-3 bg-white">
               {(messages || []).length === 0 ? (
                 <p className="text-[10px] text-slate-300 font-bold uppercase tracking-widest text-center py-10">Inicie o alinhamento aqui</p>
               ) : (
                 messages.map(msg => (
                   <div key={msg.id} className={`flex ${!msg.isAgency ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-[11px] font-medium leading-relaxed shadow-sm ${!msg.isAgency ? 'bg-rose-600 text-white rounded-br-none' : 'bg-slate-100 text-slate-700 rounded-bl-none border border-slate-200'}`}>
                         <p className="text-[7px] font-black opacity-60 uppercase mb-1">{msg.isAgency ? 'Agência' : clientName}</p>
                         {msg.text}
                      </div>
                   </div>
                 ))
               )}
               <div ref={chatEndRef} />
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-2">
               <input 
                value={chatValue} 
                onChange={e => setChatValue(e.target.value)} 
                onKeyDown={e => e.key === 'Enter' && onSend(itemId)}
                placeholder="Sua mensagem..." 
                className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold outline-none shadow-inner" 
               />
               <button 
                onClick={() => onSend(itemId)} 
                className="w-12 h-12 bg-slate-900 text-white rounded-xl flex items-center justify-center hover:bg-rose-600 transition-all shadow-lg"
               >
                 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" className="rotate-45"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
               </button>
            </div>
         </div>
       )}
    </div>
  );
});

interface ClientPortalProps {
  client: Client;
  onUpdateBriefing: (briefing: BriefingData) => void;
  onUpdateContentStatus: (itemId: string, status: ApprovalStatus) => void;
  onUpdateReportStatus: (reportId: string, status: ApprovalStatus) => void;
  onSendMessage: (itemId: string, message: ChatMessage, type: 'content' | 'report') => void;
  onMarkAsRead: (itemId: string, type: 'content' | 'report') => void;
  onAcceptTerms: () => void;
  onBackToAgency?: () => void;
}

export const ClientPortal: React.FC<ClientPortalProps> = ({ 
  client, onUpdateContentStatus, onUpdateReportStatus, onSendMessage, onMarkAsRead, onBackToAgency, onAcceptTerms
}) => {
  const [activeSection, setActiveSection] = useState<'home' | 'approvals' | 'scripts' | 'calendar' | 'finance' | 'reports' | 'terms'>('home');
  const [chatMessages, setChatMessages] = useState<{ [key: string]: string }>({});
  const [openChats, setOpenChats] = useState<{ [key: string]: boolean }>({});

  const activeApprovalContents = (client.contentApprovalItems || []).filter(i => i.type === 'content' && (i.generalStatus === 'pending' || i.generalStatus === 'revision'));
  const activeApprovalScripts = (client.contentApprovalItems || []).filter(i => i.type === 'script' && (i.generalStatus === 'pending' || i.generalStatus === 'revision'));
  const availableReports = (client.reports || []).filter(r => r.status !== 'draft');

  const handleSend = (itemId: string, type: 'content' | 'report') => {
    const text = chatMessages[itemId];
    if (!text?.trim()) return;
    const msg: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      senderName: client.name, text, timestamp: new Date().toISOString(), isAgency: false, avatar: client.photo
    };
    onSendMessage(itemId, msg, type);
    setChatMessages(prev => ({ ...prev, [itemId]: "" }));
    
    if (type === 'content') onUpdateContentStatus(itemId, 'revision');
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Código copiado!');
  };

  const formatAcceptedDate = (isoDate?: string) => {
    if (!isoDate) return '';
    const date = new Date(isoDate);
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20 animate-in fade-in duration-700">
      <div className="bg-rose-600 text-white px-6 py-2 text-[10px] font-black uppercase tracking-[0.3em] flex items-center justify-between shadow-lg relative z-[60]">
        <span>Portal do Cliente - Impulsiona Flow</span>
        {onBackToAgency && <button onClick={onBackToAgency} className="bg-white/20 px-3 py-1 rounded-lg hover:bg-white/30 transition-colors">Painel Agência</button>}
      </div>

      <div className="max-w-6xl mx-auto px-6 pt-10 space-y-10">
        <div className="bg-white p-2 rounded-[28px] shadow-sm border border-slate-100 flex gap-2 overflow-x-auto no-scrollbar sticky top-14 z-[55]">
           {[
             {id: 'home', label: 'Início'},
             {id: 'calendar', label: 'Agenda'},
             {id: 'approvals', label: 'Posts'},
             {id: 'scripts', label: 'Roteiros'},
             {id: 'reports', label: 'Relatórios'},
             {id: 'finance', label: 'Financeiro'},
             {id: 'terms', label: 'Contrato'}
           ].map(tab => (
             <button key={tab.id} onClick={() => setActiveSection(tab.id as any)} className={`flex-1 py-4 px-6 rounded-[20px] font-black text-[11px] uppercase tracking-widest transition-all whitespace-nowrap ${activeSection === tab.id ? 'bg-rose-600 text-white shadow-xl' : 'text-slate-400 hover:bg-slate-50'}`}>
                {tab.label}
             </button>
           ))}
        </div>

        {activeSection === 'home' && (
          <div className="space-y-10 animate-in slide-in-from-bottom-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-left">
               <div className="bg-white rounded-[40px] p-8 border border-slate-100 shadow-xl flex flex-col justify-center">
                  <p className="text-[10px] font-black text-rose-600 uppercase tracking-widest mb-1">Status da Parceria</p>
                  <h3 className="text-2xl font-black text-slate-800 tracking-tight leading-none mb-6">{client.companyName}</h3>
                  <div className="grid grid-cols-3 gap-3">
                     <div className="bg-slate-50 p-4 rounded-2xl flex flex-col border border-slate-100"><span className="text-[8px] font-black uppercase text-slate-400">Posts</span><span className="text-xl font-black text-rose-600">{activeApprovalContents.length}</span></div>
                     <div className="bg-slate-50 p-4 rounded-2xl flex flex-col border border-slate-100"><span className="text-[8px] font-black uppercase text-slate-400">Roteiros</span><span className="text-xl font-black text-rose-600">{activeApprovalScripts.length}</span></div>
                     <div className="bg-slate-50 p-4 rounded-2xl flex flex-col border border-slate-100"><span className="text-[8px] font-black uppercase text-slate-400">Relatórios</span><span className="text-xl font-black text-rose-600">{availableReports.length}</span></div>
                  </div>
               </div>

               <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <a href={client.googleDriveLink} target="_blank" className="bg-indigo-600 rounded-[40px] p-8 text-white shadow-2xl flex flex-col items-start justify-center text-left hover:scale-[1.02] transition-all group overflow-hidden relative">
                     <h3 className="text-xl font-black tracking-tight mb-2 uppercase relative z-10 text-[14px]">Materiais Drive</h3>
                     <p className="text-indigo-200 text-[9px] font-black uppercase relative z-10 tracking-widest">Acessar Arquivos</p>
                     <svg className="absolute right-[-10px] bottom-[-10px] w-20 h-20 text-white/10 group-hover:scale-110 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                  </a>

                  <button onClick={() => setActiveSection('reports')} className="bg-emerald-600 rounded-[40px] p-8 text-white shadow-2xl flex flex-col items-start justify-center text-left hover:scale-[1.02] transition-all group overflow-hidden relative">
                     <h3 className="text-xl font-black tracking-tight mb-2 uppercase relative z-10 text-[14px]">Relatórios</h3>
                     <p className="text-emerald-100 text-[9px] font-black uppercase relative z-10 tracking-widest">Ver Resultados</p>
                     <svg className="absolute right-[-10px] bottom-[-10px] w-20 h-20 text-white/10 group-hover:scale-110 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
                  </button>
               </div>
            </div>

            {/* Calendário Visual na Home */}
            <div className="bg-white rounded-[48px] p-10 border border-slate-100 shadow-xl space-y-6 text-left relative overflow-hidden">
               <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="text-[10px] font-black text-rose-600 uppercase tracking-widest mb-1">Preview de Programação</p>
                    <h3 className="text-2xl font-black text-slate-800 tracking-tight leading-none uppercase">Calendário Flow</h3>
                  </div>
                  <button onClick={() => setActiveSection('calendar')} className="px-6 py-2.5 bg-slate-900 text-white rounded-xl font-black text-[9px] uppercase tracking-widest shadow-lg hover:bg-rose-600 transition-all">Ver em Tela Cheia</button>
               </div>
               <div className="scale-[0.95] origin-top md:scale-100">
                  <ClientCalendar events={client.calendarEvents} contentItems={client.contentApprovalItems} onUpdateEvents={() => {}} readOnly={true} />
               </div>
            </div>

            <div className="bg-slate-900 rounded-[40px] p-10 text-white shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden text-left">
               <div className="space-y-4 relative z-10">
                  <p className="text-[10px] font-black text-rose-500 uppercase tracking-[0.2em]">Faturamento & Cobrança</p>
                  <h4 className="text-2xl font-black tracking-tight leading-none">Confira seus pagamentos e próximas faturas.</h4>
                  <button onClick={() => setActiveSection('finance')} className="bg-rose-600 text-white px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg active:scale-95 transition-all">Ver Financeiro</button>
               </div>
               <div className="flex gap-4 relative z-10">
                  {client.financialData.filter(f => f.status !== 'pago').slice(0, 1).map(f => (
                     <div key={f.id} className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/20">
                        <p className="text-[9px] font-black text-white/50 uppercase mb-1">Vencendo em breve</p>
                        <p className="text-2xl font-black">R$ {f.packageValue}</p>
                        <p className="text-[10px] font-bold text-white/70 mt-2">{new Date(f.dueDate).toLocaleDateString()}</p>
                     </div>
                  ))}
               </div>
               <div className="absolute right-[-50px] top-[-50px] w-64 h-64 bg-rose-600/10 rounded-full blur-3xl"></div>
            </div>
          </div>
        )}

        {activeSection === 'calendar' && (
           <div className="animate-in slide-in-from-bottom-4 space-y-8 text-left">
              <h3 className="text-2xl font-black text-slate-800 tracking-tight">Agenda & Programação</h3>
              <ClientCalendar events={client.calendarEvents} contentItems={client.contentApprovalItems} onUpdateEvents={() => {}} readOnly={true} />
           </div>
        )}

        {/* SEÇÃO DE RELATÓRIOS DO CLIENTE - APENAS FEEDBACK */}
        {activeSection === 'reports' && (
          <div className="space-y-10 animate-in slide-in-from-bottom-4 text-left">
             <h3 className="text-2xl font-black text-slate-800 tracking-tight">Relatórios de Resultados</h3>
             {availableReports.length === 0 ? (
                <div className="py-24 text-center bg-white border-4 border-dashed border-slate-50 rounded-[48px] text-slate-300 font-black uppercase text-[10px] tracking-widest">Aguardando seu primeiro relatório de performance</div>
             ) : (
                <div className="grid grid-cols-1 gap-12">
                   {availableReports.map(report => (
                      <div key={report.id} className="bg-white rounded-[48px] shadow-2xl border border-slate-100 overflow-hidden flex flex-col lg:flex-row">
                         <div className="flex-1 p-12 space-y-8">
                            <div className="flex justify-between items-start">
                               <div>
                                  <p className="text-[10px] font-black text-rose-600 uppercase mb-2 tracking-widest">Tema Estratégico</p>
                                  <h4 className="text-3xl font-black text-slate-800 leading-tight">{report.title}</h4>
                               </div>
                               <span className="text-[10px] font-black text-slate-300 uppercase">{new Date(report.date).toLocaleDateString()}</span>
                            </div>
                            
                            <div className="bg-slate-50/50 p-8 rounded-[40px] border border-slate-100 text-base text-slate-600 leading-relaxed font-medium">
                               {report.description || "Relatório focado em crescimento e performance digital."}
                            </div>

                            {report.fileData && (
                               <a 
                                 href={report.fileData} 
                                 download={report.fileName}
                                 className="flex items-center gap-6 p-6 bg-slate-900 text-white rounded-[32px] hover:bg-rose-600 transition-all group shadow-xl"
                               >
                                  <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                     <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                                  </div>
                                  <div className="flex-1">
                                     <p className="text-[10px] font-black uppercase tracking-widest text-white/50 mb-1">Baixar Documento PDF</p>
                                     <p className="font-bold text-sm truncate">{report.fileName}</p>
                                  </div>
                                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                               </a>
                            )}
                         </div>

                         {/* Chat de Relatório Lateral - Única Interação Possível */}
                         <div className="lg:w-[450px] bg-slate-50/30 p-12 border-l border-slate-50 flex flex-col justify-center">
                            <InteractionChat 
                               itemId={report.id}
                               messages={report.messages || []}
                               clientName={client.name}
                               hasUnread={report.hasUnreadClient}
                               onSend={(id) => handleSend(id, 'report')}
                               chatValue={chatMessages[report.id] || ""}
                               setChatValue={(val) => setChatMessages(prev => ({...prev, [report.id]: val}))}
                               isOpen={openChats[report.id] || false}
                               toggleChat={() => {
                                  setOpenChats(prev => ({...prev, [report.id]: !prev[report.id]}));
                                  if (!openChats[report.id]) onMarkAsRead(report.id, 'report');
                               }}
                               title="Feedback Estratégico"
                            />
                         </div>
                      </div>
                   ))}
                </div>
             )}
          </div>
        )}

        {activeSection === 'approvals' && (
          <div className="space-y-10 animate-in slide-in-from-bottom-4 text-left">
             <h3 className="text-2xl font-black text-slate-800 tracking-tight">Conteúdos para Validação</h3>
             {activeApprovalContents.length === 0 ? (
                <div className="py-24 text-center bg-white border-4 border-dashed border-slate-50 rounded-[48px] text-slate-300 font-black uppercase text-[10px] tracking-widest">Nenhum post aguardando aprovação!</div>
             ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  {activeApprovalContents.map(item => (
                    <div key={item.id} className="bg-white rounded-[48px] shadow-2xl border border-slate-100 overflow-hidden flex flex-col">
                       {/* Galeria Multi-Mídia no Portal */}
                       <div className="bg-slate-50 relative overflow-hidden border-b border-slate-50">
                          {item.media.files && item.media.files.length > 0 ? (
                             <div className="flex overflow-x-auto snap-x no-scrollbar">
                                {item.media.files.map(file => (
                                   <div key={file.id} className="flex-shrink-0 w-full aspect-[4/5] snap-center flex items-center justify-center bg-slate-100">
                                      {file.type.includes('video') ? (
                                         <video src={file.data} className="w-full h-full object-cover" controls />
                                      ) : (
                                         <img src={file.data} className="w-full h-full object-cover" />
                                      )}
                                   </div>
                                ))}
                             </div>
                          ) : (
                             <div className="aspect-[4/5] flex flex-col items-center justify-center text-slate-200 font-black uppercase text-[12px] gap-4">
                                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                                Em Produção Visual
                             </div>
                          )}
                          {item.media.files && item.media.files.length > 1 && (
                             <div className="absolute bottom-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest backdrop-blur-sm">
                                1 / {item.media.files.length} • Deslize
                             </div>
                          )}
                       </div>

                       <div className="p-10 space-y-8 flex flex-col flex-1">
                          <div><p className="text-[10px] font-black text-rose-600 uppercase mb-2 tracking-widest">Tema Sugerido</p><h4 className="text-2xl font-black text-slate-800 leading-tight">{item.theme.text}</h4></div>
                          <div className="bg-slate-50/50 p-6 rounded-[32px] border border-slate-100 text-sm text-slate-600 italic leading-relaxed flex-1">{item.caption.text || 'Aguardando redação final...'}</div>
                          
                          <InteractionChat 
                            itemId={item.id}
                            messages={item.messages || []}
                            clientName={client.name}
                            hasUnread={item.hasUnreadClient}
                            onSend={(id) => handleSend(id, 'content')}
                            chatValue={chatMessages[item.id] || ""}
                            setChatValue={(val) => setChatMessages(prev => ({...prev, [item.id]: val}))}
                            isOpen={openChats[item.id] || false}
                            toggleChat={() => {
                                setOpenChats(prev => ({...prev, [item.id]: !prev[item.id]}));
                                if (!openChats[item.id]) onMarkAsRead(item.id, 'content');
                            }}
                          />
                          <button 
                             onClick={() => onUpdateContentStatus(item.id, 'approved')}
                             className="w-full mt-4 bg-emerald-50 text-emerald-600 border border-emerald-100 py-5 rounded-[24px] font-black text-[11px] uppercase tracking-widest hover:bg-emerald-600 hover:text-white transition-all shadow-lg"
                          >
                             Aprovar Publicação Agora
                          </button>
                       </div>
                    </div>
                  ))}
                </div>
             )}
          </div>
        )}

        {activeSection === 'scripts' && (
          <div className="space-y-10 animate-in slide-in-from-bottom-4 text-left">
             <h3 className="text-2xl font-black text-slate-800 tracking-tight">Roteiros para Validação</h3>
             {activeApprovalScripts.map(item => (
                <div key={item.id} className="bg-white rounded-[48px] shadow-2xl border border-slate-100 overflow-hidden flex flex-col lg:flex-row">
                   <div className="flex-1 p-12 space-y-8">
                      <div><p className="text-[10px] font-black text-rose-600 uppercase mb-3 tracking-widest">Título do Roteiro</p><h4 className="text-2xl font-black text-slate-800 leading-tight">{item.theme.text}</h4></div>
                      <div className="bg-slate-50/50 p-10 rounded-[40px] border border-slate-100 text-base text-slate-600 leading-relaxed whitespace-pre-wrap shadow-inner font-medium">
                         {item.script?.text || item.caption.text}
                      </div>
                      <button 
                         onClick={() => onUpdateContentStatus(item.id, 'approved')}
                         className="w-full bg-emerald-600 text-white py-5 rounded-[24px] font-black text-[11px] uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-xl"
                      >
                         Aprovar Roteiro para Produção
                      </button>
                   </div>
                   <div className="lg:w-[450px] bg-slate-50/30 p-12 border-l border-slate-50 flex flex-col justify-center">
                      <InteractionChat 
                        itemId={item.id}
                        messages={item.messages || []}
                        clientName={client.name}
                        hasUnread={item.hasUnreadClient}
                        onSend={(id) => handleSend(id, 'content')}
                        chatValue={chatMessages[item.id] || ""}
                        setChatValue={(val) => setChatMessages(prev => ({...prev, [item.id]: val}))}
                        isOpen={openChats[item.id] || false}
                        toggleChat={() => {
                            setOpenChats(prev => ({...prev, [item.id]: !prev[item.id]}));
                            if (!openChats[item.id]) onMarkAsRead(item.id, 'content');
                        }}
                      />
                   </div>
                </div>
             ))}
          </div>
        )}

        {activeSection === 'finance' && (
          <div className="space-y-8 animate-in slide-in-from-bottom-4 text-left">
             <h3 className="text-2xl font-black text-slate-800 tracking-tight">Extrato Financeiro</h3>
             {client.financialData.map(f => (
                <div key={f.id} className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-xl flex flex-col md:flex-row justify-between items-center gap-10">
                   <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                         <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase border ${f.status === 'pago' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>{f.status.replace('-', ' ')}</span>
                         <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vencimento: {new Date(f.dueDate).toLocaleDateString()}</span>
                      </div>
                      <h4 className="text-4xl font-black text-slate-800 tracking-tight">R$ {f.packageValue}</h4>
                   </div>
                   <div className="w-full md:w-[400px] bg-slate-50 p-6 rounded-[32px] border border-slate-100 relative">
                      <p className="text-[9px] font-black text-slate-400 uppercase mb-2">{f.paymentMethod === 'pix' ? 'Chave Pix' : 'Código de Barras'}</p>
                      <p className="text-xs font-bold text-slate-800 break-all leading-relaxed pr-8">{f.paymentDetails}</p>
                      <button onClick={() => copyToClipboard(f.paymentDetails)} className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white text-rose-600 rounded-2xl shadow-md border border-slate-100">
                         <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                      </button>
                   </div>
                </div>
             ))}
          </div>
        )}

        {activeSection === 'terms' && (
          <div className="space-y-8 animate-in slide-in-from-bottom-4 text-left">
             <h3 className="text-2xl font-black text-slate-800 tracking-tight">Contrato e Fidelidade</h3>
             <div className="bg-white p-12 rounded-[56px] border border-slate-100 shadow-2xl space-y-10">
                <div className="bg-slate-50 p-10 rounded-[40px] border border-slate-100 text-slate-600 text-base leading-relaxed whitespace-pre-wrap h-[350px] overflow-y-auto no-scrollbar shadow-inner font-medium">
                   {client.contractText || "Aguardando cadastro oficial."}
                </div>
                {client.termsAccepted ? (
                  <div className="bg-emerald-50 p-10 rounded-[40px] border border-emerald-100 flex flex-col items-center gap-4">
                     <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center shadow-lg"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><polyline points="20 6 9 17 4 12"/></svg></div>
                     <div className="text-center">
                        <h4 className="text-xl font-black text-emerald-700 uppercase tracking-tighter">CONTRATO ACEITO</h4>
                        <p className="text-[10px] font-bold text-emerald-600/70 uppercase tracking-widest mt-2">Assinado em: {formatAcceptedDate(client.termsAcceptedAt)}</p>
                     </div>
                  </div>
                ) : (
                  <button onClick={onAcceptTerms} className="w-full py-8 bg-rose-600 text-white rounded-[32px] font-black text-[12px] uppercase tracking-[0.4em] shadow-2xl hover:bg-rose-700 active:scale-95 transition-all">Assinar Digitalmente</button>
                )}
             </div>
          </div>
        )}
      </div>
    </div>
  );
};
