
import React, { useState, useRef, useEffect } from 'react';
import { Client, CalendarEvent, FinancialData, ContentItem, ApprovalStatus, BriefingData, ReportItem, ChatMessage, PaymentStatus, MediaFile } from '../types';
import { ClientCalendar } from './ClientCalendar';

interface ClientManagementProps {
  client: Client | null;
  onBack: () => void;
  onEdit: (id: string) => void;
  onUpdateEvents: (events: CalendarEvent[]) => void;
  onUpdateFinancial: (financial: FinancialData) => void;
  onDeleteFinancial: (financialId: string) => void;
  onUpdateContentItem: (item: ContentItem) => void;
  onDeleteContentItem: (itemId: string) => void;
  onUpdateBriefing: (briefing: BriefingData) => void;
  onUpdateReport: (report: ReportItem) => void;
  onDeleteReport: (reportId: string) => void;
  onPreviewPortal: () => void;
  onSendMessage: (itemId: string, message: ChatMessage, type: 'content' | 'report') => void;
  onMarkAsRead: (itemId: string, type: 'content' | 'report') => void;
}

type TabType = 'personal' | 'calendar' | 'approval' | 'reports' | 'finance';
type SubViewType = 'list' | 'form';
type EditorTab = 'tema' | 'midia' | 'legenda';

// Redimensiona/compacta imagens no upload para caber no armazenamento
// (base64 gigante era a causa das imagens não persistirem/aparecerem).
const MAX_IMAGE_DIM = 1280;
const compressImage = (dataUrl: string): Promise<string> =>
  new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > MAX_IMAGE_DIM || height > MAX_IMAGE_DIM) {
        const scale = MAX_IMAGE_DIM / Math.max(width, height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(dataUrl);
      ctx.drawImage(img, 0, 0, width, height);
      try {
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });

export const ClientManagement: React.FC<ClientManagementProps> = ({ 
  client, onBack, onEdit, onUpdateEvents, onUpdateFinancial, onDeleteFinancial, 
  onUpdateContentItem, onDeleteContentItem, onUpdateReport, onDeleteReport,
  onMarkAsRead, onPreviewPortal, onSendMessage
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('personal');
  const [subView, setSubView] = useState<SubViewType>('list');
  const [activeEditorTab, setActiveEditorTab] = useState<EditorTab>('tema');
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [showFinanceForm, setShowFinanceForm] = useState(false);
  const [agencyChatMessage, setAgencyChatMessage] = useState('');
  const [previewItem, setPreviewItem] = useState<ContentItem | null>(null);
  const [contentView, setContentView] = useState<'board' | 'scheduled'>('board');
  const [boardMonth, setBoardMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  const [financeForm, setFinanceForm] = useState<FinancialData>({
    id: '', packageValue: '', dueDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'pix', paymentDetails: '', status: 'a-pagar', paymentCode: ''
  });

  const mediaInputRef = useRef<HTMLInputElement>(null);
  const reportInputRef = useRef<HTMLInputElement>(null);

  const [contentForm, setContentForm] = useState<ContentItem>({
    id: '', type: 'content', date: new Date().toISOString(), postingDate: '', postingTime: '',
    theme: { text: '', status: 'draft' }, script: { text: '', status: 'draft' },
    media: { text: '', status: 'draft', files: [] }, caption: { text: '', status: 'draft' },
    generalStatus: 'draft', messages: []
  });

  const [reportForm, setReportForm] = useState<ReportItem>({
    id: '', date: new Date().toISOString(), title: '', description: '', 
    fileName: '', fileData: '', status: 'draft', messages: []
  });

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [contentForm.messages, reportForm.messages]);

  if (!client) return null;

  const handleCopyLink = (e: React.MouseEvent) => {
    e.stopPropagation();
    const slug = client.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, '-');
    const url = `${window.location.origin}${window.location.pathname}?p=${slug}`;
    navigator.clipboard.writeText(url);
    alert('Link do portal copiado!');
  };

  const handleFinanceSave = () => {
    onUpdateFinancial({ ...financeForm, id: financeForm.id || Math.random().toString(36).substr(2, 9) });
    setFinanceForm({ id: '', packageValue: '', dueDate: new Date().toISOString().split('T')[0], paymentMethod: 'pix', paymentDetails: '', status: 'a-pagar', paymentCode: '' });
    setShowFinanceForm(false);
  };

  const handleStartEditFinance = (f: FinancialData) => {
    setFinanceForm(f);
    setShowFinanceForm(true);
  };

  const handleContentSave = () => {
    onUpdateContentItem({ ...contentForm, id: editingItemId || Math.random().toString(36).substr(2, 9) });
    setSubView('list');
  };

  const handleReportSave = () => {
    onUpdateReport({ ...reportForm, id: editingItemId || Math.random().toString(36).substr(2, 9) });
    setSubView('list');
  };

  const handleSendAgencyMessage = () => {
    if (!agencyChatMessage.trim() || !editingItemId) return;
    const msg: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      senderName: 'Agência',
      text: agencyChatMessage,
      timestamp: new Date().toISOString(),
      isAgency: true
    };
    
    const type = activeTab === 'approval' ? 'content' : 'report';
    onSendMessage(editingItemId, msg, type);
    setAgencyChatMessage('');
    
    if (type === 'content') {
      setContentForm(prev => ({ ...prev, messages: [...(prev.messages || []), msg] }));
    } else {
      setReportForm(prev => ({ ...prev, messages: [...(prev.messages || []), msg] }));
    }
  };

  const handleStartEditContent = (item: ContentItem) => {
    setEditingItemId(item.id);
    setContentForm({
      ...item,
      media: {
        ...item.media,
        files: item.media.files || (item.media.file ? [{ id: 'legacy', data: item.media.file, name: item.media.fileName || 'file', type: item.media.file.includes('video') ? 'video/mp4' : 'image/png' }] : [])
      }
    });
    setActiveEditorTab('tema');
    setSubView('form');
    if (item.hasUnreadAgency) onMarkAsRead(item.id, 'content');
  };

  const handleStartEditReport = (item: ReportItem) => {
    setEditingItemId(item.id);
    setReportForm(item);
    setSubView('form');
    if (item.hasUnreadAgency) onMarkAsRead(item.id, 'report');
  };

  const handleStartNewContent = (type: 'content' | 'script' = 'content') => {
    setEditingItemId(null);
    const now = new Date();
    setContentForm({
      id: '', type, date: now.toISOString(), 
      postingDate: now.toISOString().split('T')[0], 
      postingTime: '18:00',
      theme: { text: '', status: 'draft' }, 
      script: { text: '', status: 'draft' },
      media: { text: '', status: 'draft', files: [] }, 
      caption: { text: '', status: 'draft' },
      generalStatus: 'draft', messages: []
    });
    setActiveEditorTab('tema');
    setSubView('form');
  };

  const handleStartNewReport = () => {
    setEditingItemId(null);
    setReportForm({
      id: '', date: new Date().toISOString(), title: '', description: '', 
      fileName: '', fileData: '', status: 'draft', messages: []
    });
    setSubView('form');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'media' | 'report') => {
    const files = e.target.files;
    if (files) {
      (Array.from(files) as File[]).forEach(file => {
        const reader = new FileReader();
        reader.onloadend = async () => {
          if (type === 'media') {
            const raw = reader.result as string;
            const isImage = file.type.startsWith('image');
            const data = isImage ? await compressImage(raw) : raw;
            const newMedia: MediaFile = {
              id: Math.random().toString(36).substr(2, 9),
              data,
              name: file.name,
              type: isImage ? 'image/jpeg' : file.type
            };
            setContentForm(prev => ({
              ...prev,
              media: {
                ...prev.media,
                files: [...(prev.media.files || []), newMedia]
              }
            }));
          } else {
            setReportForm(prev => ({ ...prev, fileData: reader.result as string, fileName: file.name }));
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleRemoveMedia = (id: string) => {
    setContentForm(prev => ({
      ...prev,
      media: {
        ...prev.media,
        files: (prev.media.files || []).filter(f => f.id !== id)
      }
    }));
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

  const MONTH_NAMES = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  // Rótulo "Agosto 2026" a partir da chave YYYY-MM.
  const monthLabel = (key: string) => {
    const [y, m] = key.split('-');
    return `${MONTH_NAMES[parseInt(m, 10) - 1]} ${y}`;
  };

  // Avança/retrocede uma chave YYYY-MM em N meses.
  const shiftMonth = (key: string, delta: number) => {
    const [y, m] = key.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  };

  const formatShortDate = (iso?: string) => {
    if (!iso) return '';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  };

  const copyCaption = (text?: string) => {
    navigator.clipboard.writeText(text || '');
    alert('Legenda copiada!');
  };

  // Baixa a mídia (data URL) forçando o download no navegador.
  const downloadMedia = (file: MediaFile) => {
    const a = document.createElement('a');
    a.href = file.data;
    a.download = file.name || 'midia';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  // Altera o status a partir do modal de aprovação, refletindo na hora.
  const setPreviewStatus = (status: ApprovalStatus) => {
    if (!previewItem) return;
    const updated = { ...previewItem, generalStatus: status };
    onUpdateContentItem(updated);
    setPreviewItem(updated);
  };

  const getStatusBadge = (status: ApprovalStatus) => {
    const styles: Record<ApprovalStatus, string> = {
      approved: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      revision: 'bg-orange-50 text-orange-600 border-orange-100',
      pending: 'bg-amber-50 text-amber-600 border-amber-100',
      draft: 'bg-slate-100 text-slate-400 border-slate-200'
    };
    const labels: Record<ApprovalStatus, string> = {
      approved: 'Aprovado',
      revision: 'Ajustes',
      pending: 'Pendente',
      draft: 'Rascunho'
    };
    return (
      <span className={`${styles[status]} px-3 py-1.5 rounded-xl text-[10px] font-black uppercase border flex items-center gap-2`}>
        {labels[status]}
        {status === 'pending' && <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>}
      </span>
    );
  };

  // Conteúdo Programado: itens com data de postagem, agrupados por mês
  // (isolamento por mês) e ordenados por data + horário.
  const scheduledItems = (client.contentApprovalItems || [])
    .filter(i => !!i.postingDate)
    .sort((a, b) =>
      (a.postingDate! + (a.postingTime || '')).localeCompare(b.postingDate! + (b.postingTime || ''))
    );
  const scheduledByMonth = scheduledItems.reduce((acc, item) => {
    const key = item.postingDate!.slice(0, 7);
    (acc[key] = acc[key] || []).push(item);
    return acc;
  }, {} as Record<string, ContentItem[]>);
  const scheduledMonths = Object.keys(scheduledByMonth).sort();

  // Quadro isolado por mês: só posts do mês selecionado (posts sem data,
  // como rascunhos em criação, aparecem sempre).
  const boardItems = (client.contentApprovalItems || []).filter(
    i => !i.postingDate || i.postingDate.slice(0, 7) === boardMonth
  );

  return (
    <div className="max-w-full mx-auto space-y-6 animate-in fade-in">
      {/* Header e Navegação */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-2">
        <div className="flex items-center gap-4 w-full md:w-auto text-left">
          <button onClick={onBack} className="p-3 bg-white border border-slate-100 text-slate-400 hover:text-rose-600 rounded-2xl shadow-sm transition-colors flex-shrink-0">
             <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
          </button>
          <div>
             <h2 className="text-2xl font-black text-slate-800 tracking-tight leading-none">{client.name}</h2>
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Gestão Impulsiona Flow / {client.companyName}</p>
          </div>
        </div>
        <div className="flex gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-100 shadow-sm w-full md:w-auto overflow-x-auto no-scrollbar text-left">
           {[
             {id: 'personal', label: 'Dados'},
             {id: 'calendar', label: 'Agenda'},
             {id: 'approval', label: 'Conteúdos'},
             {id: 'reports', label: 'Relatórios'},
             {id: 'finance', label: 'Financeiro'}
           ].map((t) => (
             <button key={t.id} onClick={() => { setActiveTab(t.id as any); setSubView('list'); }} className={`px-5 py-3 rounded-xl font-black text-[9px] uppercase tracking-widest transition-all whitespace-nowrap ${activeTab === t.id ? 'bg-rose-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}>
                {t.label}
             </button>
           ))}
        </div>
      </div>

      {activeTab === 'personal' && (
        <div className="bg-white p-10 rounded-[48px] border border-slate-100 shadow-xl space-y-12 animate-in slide-in-from-bottom-4">
           <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-32 h-32 rounded-[40px] border-4 border-slate-50 shadow-xl bg-slate-50 overflow-hidden">
                 {client.photo ? <img src={client.photo} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center bg-rose-50 text-rose-600 font-black text-4xl">{client.name[0]}</div>}
              </div>
              <div className="space-y-1">
                 <h3 className="text-3xl font-black text-slate-800 tracking-tighter leading-none">{client.name}</h3>
                 <p className="text-[14px] font-black text-rose-600 uppercase tracking-[0.3em]">Agência Impulsiona • Marketing</p>
              </div>
              <div className="flex gap-4">
                 <div className="flex bg-slate-900 rounded-2xl overflow-hidden shadow-xl group transition-all">
                    <button onClick={onPreviewPortal} className="text-white px-8 py-3.5 font-black text-[10px] uppercase tracking-widest flex items-center gap-3 hover:bg-rose-600 transition-all">
                       <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                       Visualizar Portal do Cliente
                    </button>
                    <button onClick={handleCopyLink} className="bg-slate-800 text-white/50 px-4 hover:text-white transition-colors border-l border-white/10" title="Copiar Link">
                       <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                    </button>
                 </div>
                 <button onClick={() => onEdit(client.id)} className="bg-white text-rose-600 px-8 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest border border-rose-100 hover:bg-rose-50 transition-all flex items-center gap-2">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    Editar Cadastro
                 </button>
              </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pt-10 border-t border-slate-50 text-left">
              {/* Infos Pessoais */}
              <div className="space-y-8">
                 <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>
                    <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Informações Pessoais</h4>
                 </div>
                 <div className="space-y-4">
                    <div><p className="text-[9px] font-black text-slate-300 uppercase mb-1">Empresa</p><p className="font-bold text-slate-700">{client.companyName}</p></div>
                    <div><p className="text-[9px] font-black text-slate-300 uppercase mb-1">Nicho</p><p className="font-bold text-slate-700">{client.niche}</p></div>
                    <div>
                       <p className="text-[9px] font-black text-slate-300 uppercase mb-2">Contatos WhatsApp</p>
                       {client.whatsAppContacts.map(c => (
                          <div key={c.id} className="text-[11px] font-bold text-slate-600 mb-1 flex justify-between bg-slate-50 p-2 rounded-lg"><span>{c.name}:</span> <span className="text-rose-600">{c.number}</span></div>
                       ))}
                    </div>
                 </div>
              </div>

              {/* Assets Digitais */}
              <div className="space-y-8">
                 <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/></svg></div>
                    <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Assets Digitais</h4>
                 </div>
                 <div className="space-y-4">
                    <div><p className="text-[9px] font-black text-slate-300 uppercase mb-1">Instagram</p><p className="font-bold text-rose-600">@{client.instagram}</p></div>
                    <div><p className="text-[9px] font-black text-slate-300 uppercase mb-1">Google Drive</p><a href={client.googleDriveLink} target="_blank" className="font-bold text-indigo-600 underline text-[10px] break-all block">{client.googleDriveLink}</a></div>
                 </div>
              </div>

              {/* Contrato e Timestamp de Assinatura */}
              <div className="space-y-8">
                 <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg></div>
                    <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Contrato & Fidelidade</h4>
                 </div>
                 <div className="bg-slate-50 p-6 rounded-[32px] border border-slate-100">
                    <div className="flex justify-between mb-4">
                       <div><p className="text-[9px] font-black text-slate-400 uppercase">Entrada</p><p className="font-bold text-xs">{new Date(client.entryDate).toLocaleDateString()}</p></div>
                       <div><p className="text-[9px] font-black text-slate-400 uppercase">Fidelidade</p><p className="font-bold text-xs">{client.fidelity}</p></div>
                    </div>
                    {client.termsAccepted && (
                      <div className="mb-4 p-3 bg-emerald-100/50 border border-emerald-200 rounded-xl">
                         <p className="text-[8px] font-black text-emerald-600 uppercase tracking-widest leading-none mb-1">Assinatura Validada</p>
                         <p className="text-[10px] font-bold text-emerald-700">{formatAcceptedDate(client.termsAcceptedAt)}</p>
                      </div>
                    )}
                    <div className="text-[10px] font-medium text-slate-500 max-h-32 overflow-y-auto no-scrollbar italic leading-relaxed">{client.contractText || "Sem texto de contrato."}</div>
                 </div>
              </div>
           </div>
        </div>
      )}

      {activeTab === 'calendar' && <ClientCalendar events={client.calendarEvents} contentItems={client.contentApprovalItems} onUpdateEvents={onUpdateEvents} />}

      {activeTab === 'approval' && (
        <div className="space-y-6 text-left">
           {subView === 'form' ? (
             <div className="bg-white rounded-[32px] border border-slate-200 shadow-xl overflow-hidden animate-in zoom-in-95 text-left">
                <div className="bg-slate-50 px-8 py-4 border-b border-slate-100 flex items-center justify-between">
                   <div className="flex items-center gap-4">
                      <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{contentForm.type === 'script' ? 'Roteiro' : 'Post'}</span>
                      <div className="flex gap-1.5 p-1 bg-white rounded-xl border border-slate-200">
                         {(['draft', 'pending', 'revision', 'approved'] as ApprovalStatus[]).map(s => (
                           <button 
                            key={s} 
                            onClick={() => setContentForm({...contentForm, generalStatus: s})}
                            className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${contentForm.generalStatus === s ? 'bg-rose-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-50'}`}
                           >
                              {s === 'draft' ? 'Rascunho' : s === 'pending' ? 'Pendente' : s === 'revision' ? 'Ajustes' : 'Aprovado'}
                           </button>
                         ))}
                      </div>
                   </div>
                   <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-sm transition-all focus-within:ring-2 focus-within:ring-rose-100">
                      <div className="flex items-center gap-2">
                         <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-slate-400"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                         <input type="date" value={contentForm.postingDate} onChange={e => setContentForm({...contentForm, postingDate: e.target.value})} className="bg-transparent text-[10px] font-black text-slate-700 uppercase outline-none" title="Data de Postagem" />
                      </div>
                      <div className="w-px h-3 bg-slate-200"></div>
                      <div className="flex items-center gap-2">
                         <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-slate-400"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                         <input type="time" value={contentForm.postingTime} onChange={e => setContentForm({...contentForm, postingTime: e.target.value})} className="bg-transparent text-[10px] font-black text-slate-700 uppercase outline-none" title="Horário de Postagem" />
                      </div>
                   </div>
                </div>

                <div className="flex flex-col lg:flex-row min-h-[500px]">
                   <div className="flex-1 p-8 flex flex-col gap-6">
                      <div className="flex gap-3">
                         {['tema', 'midia', 'legenda']
                           .filter(t => contentForm.type === 'content' || t !== 'midia')
                           .map(t => (
                           <button key={t} onClick={() => setActiveEditorTab(t as any)} className={`flex-1 py-3 rounded-xl border font-black text-[9px] uppercase tracking-widest transition-all ${activeEditorTab === t ? 'bg-rose-600 text-white shadow-lg' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}>{t}</button>
                         ))}
                      </div>
                      <div className="flex-1 bg-slate-50 rounded-[32px] p-6 border border-slate-100 overflow-y-auto no-scrollbar max-h-[500px]">
                         {activeEditorTab === 'midia' && contentForm.type === 'content' ? (
                            <div className="space-y-6">
                               <div className="flex flex-col items-center justify-center p-8 bg-white border-2 border-dashed border-slate-200 rounded-[32px] hover:border-rose-400 transition-colors cursor-pointer group" onClick={() => mediaInputRef.current?.click()}>
                                  <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></div>
                                  <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Adicionar Fotos ou Vídeos</p>
                                  <input type="file" ref={mediaInputRef} className="hidden" multiple accept="image/*,video/*" onChange={e => handleFileUpload(e, 'media')} />
                               </div>

                               <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                  {(contentForm.media.files || []).map(file => (
                                     <div key={file.id} className="relative aspect-square bg-white rounded-2xl border-2 border-white shadow-md overflow-hidden group">
                                        {file.type.includes('video') ? (
                                           <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 text-white p-4">
                                              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
                                              <span className="text-[8px] font-black uppercase mt-2 truncate w-full text-center">{file.name}</span>
                                           </div>
                                        ) : (
                                           <img src={file.data} className="w-full h-full object-cover" />
                                        )}
                                        <button 
                                           onClick={(e) => { e.stopPropagation(); handleRemoveMedia(file.id); }}
                                           className="absolute top-2 right-2 w-8 h-8 bg-rose-600 text-white rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                                        >
                                           <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                                        </button>
                                     </div>
                                  ))}
                               </div>
                            </div>
                         ) : (
                            <textarea 
                              value={activeEditorTab === 'tema' ? contentForm.theme.text : contentForm.caption.text} 
                              onChange={e => {
                                 const v = e.target.value;
                                 if(activeEditorTab === 'tema') setContentForm({...contentForm, theme: {...contentForm.theme, text: v}});
                                 else setContentForm({...contentForm, caption: {...contentForm.caption, text: v}});
                              }} 
                              placeholder={activeEditorTab === 'tema' ? "Título estratégico..." : "Escreva o texto aqui..."}
                              className="w-full h-full min-h-[300px] bg-transparent outline-none resize-none text-slate-700 font-medium text-base leading-relaxed" 
                            />
                         )}
                      </div>
                   </div>

                   {/* Chat Interno Conteúdo */}
                   <div className="w-full lg:w-[350px] bg-slate-50 border-l border-slate-100 p-6 flex flex-col">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-4">Chat de Alinhamento</p>
                      <div className="flex-1 overflow-y-auto no-scrollbar space-y-3 mb-4">
                         {(contentForm.messages || []).map(m => (
                            <div key={m.id} className={`flex ${m.isAgency ? 'justify-end' : 'justify-start'}`}>
                               <div className={`max-w-[85%] px-3 py-2 rounded-2xl text-[11px] font-medium leading-relaxed shadow-sm ${m.isAgency ? 'bg-rose-600 text-white rounded-br-none' : 'bg-white text-slate-700 border border-slate-200 rounded-bl-none'}`}>{m.text}</div>
                            </div>
                         ))}
                         <div ref={chatEndRef} />
                      </div>
                      <div className="flex gap-2">
                         <input type="text" value={agencyChatMessage} onChange={e => setAgencyChatMessage(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSendAgencyMessage()} placeholder="Responder..." className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2 text-xs font-bold outline-none shadow-inner" />
                         <button onClick={handleSendAgencyMessage} className="bg-slate-900 text-white w-10 h-10 rounded-xl flex items-center justify-center hover:bg-rose-600 transition-all shadow-lg"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" className="rotate-45"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></button>
                      </div>
                   </div>
                </div>

                <div className="p-8 border-t border-slate-100 flex justify-end gap-4 bg-white">
                   <button onClick={() => setSubView('list')} className="px-6 py-3 font-black text-[10px] uppercase text-slate-400 hover:text-rose-600 transition-colors">Cancelar</button>
                   <button onClick={handleContentSave} className="bg-rose-600 text-white px-10 py-4 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl transition-all">Salvar Conteúdo</button>
                </div>
             </div>
           ) : (
             <>
               <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                     <h3 className="text-xl font-black text-slate-800 tracking-tight">Fluxo de Conteúdos</h3>
                     <div className="flex gap-1 bg-white p-1 rounded-xl border border-slate-100 shadow-sm">
                        <button onClick={() => setContentView('board')} className={`px-4 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${contentView === 'board' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400 hover:bg-slate-50'}`}>Quadro</button>
                        <button onClick={() => setContentView('scheduled')} className={`px-4 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${contentView === 'scheduled' ? 'bg-rose-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-50'}`}>
                           <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                           Conteúdo Programado
                        </button>
                     </div>
                  </div>
                  <div className="flex gap-2">
                     <button onClick={() => handleStartNewContent('script')} className="bg-white text-rose-600 border border-rose-100 px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-rose-50 transition-all">Novo Roteiro</button>
                     <button onClick={() => handleStartNewContent('content')} className="bg-rose-600 text-white px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg hover:bg-rose-700 transition-all">Novo Post</button>
                  </div>
               </div>

               {contentView === 'board' ? (
                 <div className="space-y-5">
                    <div className="flex items-center justify-center gap-3">
                       <button onClick={() => setBoardMonth(m => shiftMonth(m, -1))} className="p-2.5 bg-white text-slate-400 hover:text-rose-600 rounded-xl border border-slate-100 shadow-sm transition-colors">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M15 19l-7-7 7-7"/></svg>
                       </button>
                       <span className="min-w-[160px] text-center text-sm font-black text-slate-700 uppercase tracking-widest">{monthLabel(boardMonth)}</span>
                       <button onClick={() => setBoardMonth(m => shiftMonth(m, 1))} className="p-2.5 bg-white text-slate-400 hover:text-rose-600 rounded-xl border border-slate-100 shadow-sm transition-colors">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M9 5l7 7-7 7"/></svg>
                       </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {boardItems.length === 0 ? (
                       <div className="col-span-full py-20 text-center bg-white border-4 border-dashed border-slate-50 rounded-[48px] text-slate-300 font-black uppercase tracking-widest text-[10px]">Nenhum conteúdo em {monthLabel(boardMonth)}</div>
                    ) : boardItems.map(item => {
                       const thumb = (item.media.files || []).find(f => !f.type.includes('video'));
                       return (
                         <div key={item.id} onClick={() => { setPreviewItem(item); if (item.hasUnreadAgency) onMarkAsRead(item.id, 'content'); }} className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm hover:shadow-xl transition-all cursor-pointer relative group text-left">
                            {item.hasUnreadAgency && <div className="absolute top-4 right-4 w-3 h-3 bg-rose-600 rounded-full animate-ping"></div>}
                            <div className="flex justify-between items-start mb-4">
                               {getStatusBadge(item.generalStatus)}
                               <span className="text-[9px] font-black text-slate-300 uppercase">{item.type}</span>
                            </div>
                            <div className="flex gap-4">
                               {thumb ? (
                                  <img src={thumb.data} className="w-14 h-14 rounded-2xl object-cover border border-slate-100 flex-shrink-0" />
                               ) : (
                                  <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-200 flex-shrink-0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg></div>
                               )}
                               <div className="min-w-0 flex-1">
                                  <h4 className="font-black text-slate-800 text-sm line-clamp-2">{item.theme.text || "Sem título"}</h4>
                                  {item.postingDate && <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">{formatShortDate(item.postingDate)}{item.postingTime ? ` · ${item.postingTime}` : ''}</p>}
                               </div>
                            </div>
                         </div>
                       );
                    })}
                    </div>
                 </div>
               ) : (
                 <div className="space-y-8">
                    {scheduledMonths.length === 0 ? (
                       <div className="py-20 text-center bg-white border-4 border-dashed border-slate-50 rounded-[48px] text-slate-300 font-black uppercase tracking-widest text-[10px]">Nenhum conteúdo com data de postagem definida</div>
                    ) : scheduledMonths.map(mKey => (
                       <div key={mKey} className="space-y-4">
                          <div className="flex items-center gap-3">
                             <h4 className="text-sm font-black text-rose-600 uppercase tracking-[0.2em]">{monthLabel(mKey)}</h4>
                             <div className="flex-1 h-px bg-slate-100"></div>
                             <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">{scheduledByMonth[mKey].length} post(s)</span>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                             {scheduledByMonth[mKey].map(item => {
                                const day = item.postingDate!.slice(8, 10);
                                return (
                                  <div key={item.id} onClick={() => { setPreviewItem(item); if (item.hasUnreadAgency) onMarkAsRead(item.id, 'content'); }} className="bg-white p-5 rounded-[28px] border border-slate-100 shadow-sm hover:shadow-xl transition-all cursor-pointer relative flex items-center gap-4 text-left">
                                     {item.hasUnreadAgency && <div className="absolute top-3 right-3 w-2.5 h-2.5 bg-rose-600 rounded-full animate-ping"></div>}
                                     <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex flex-col items-center justify-center flex-shrink-0 border border-rose-100">
                                        <span className="text-lg font-black leading-none">{day}</span>
                                        {item.postingTime && <span className="text-[8px] font-black uppercase mt-0.5">{item.postingTime}</span>}
                                     </div>
                                     <div className="min-w-0 flex-1">
                                        <h5 className="font-black text-slate-800 text-sm line-clamp-2 mb-1.5">{item.theme.text || "Sem título"}</h5>
                                        {getStatusBadge(item.generalStatus)}
                                     </div>
                                  </div>
                                );
                             })}
                          </div>
                       </div>
                    ))}
                 </div>
               )}
             </>
           )}
        </div>
      )}

      {/* NOVO: ABA DE RELATÓRIOS */}
      {activeTab === 'reports' && (
        <div className="space-y-6 text-left">
           {subView === 'form' ? (
             <div className="bg-white rounded-[40px] border border-slate-200 shadow-xl overflow-hidden animate-in zoom-in-95">
                <div className="bg-slate-50 px-8 py-5 border-b border-slate-100 flex items-center justify-between">
                   <div className="flex items-center gap-4">
                      <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Relatório Estratégico</span>
                      <div className="flex gap-1.5 p-1 bg-white rounded-xl border border-slate-200">
                         {(['draft', 'pending', 'approved'] as ApprovalStatus[]).map(s => (
                           <button 
                            key={s} 
                            onClick={() => setReportForm({...reportForm, status: s})}
                            className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${reportForm.status === s ? 'bg-rose-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-50'}`}
                           >
                              {s === 'draft' ? 'Rascunho' : s === 'pending' ? 'Publicar' : 'Aprovado'}
                           </button>
                         ))}
                      </div>
                   </div>
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{new Date(reportForm.date).toLocaleDateString()}</span>
                </div>

                <div className="flex flex-col lg:flex-row min-h-[500px]">
                   <div className="flex-1 p-10 space-y-8">
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tema do Relatório</label>
                         <input 
                           type="text" 
                           value={reportForm.title} 
                           onChange={e => setReportForm({...reportForm, title: e.target.value})} 
                           placeholder="Ex: Relatório Mensal - Junho/2024"
                           className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold text-slate-700 outline-none focus:border-rose-500 transition-all"
                         />
                      </div>

                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Descrição / Resumo</label>
                         <textarea 
                           rows={4} 
                           value={reportForm.description} 
                           onChange={e => setReportForm({...reportForm, description: e.target.value})} 
                           placeholder="Pequeno resumo dos resultados..."
                           className="w-full p-6 bg-slate-50 border-2 border-slate-100 rounded-[32px] font-medium text-slate-600 outline-none focus:border-rose-500 transition-all resize-none"
                         />
                      </div>

                      <div className="bg-slate-50 p-8 rounded-[32px] border border-slate-100 flex flex-col items-center justify-center gap-4 text-center">
                         <div className="w-16 h-16 bg-white rounded-2xl shadow-md flex items-center justify-center text-rose-600">
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                         </div>
                         <div>
                            <p className="text-[11px] font-black text-slate-800 uppercase tracking-tight">Documento PDF</p>
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">{reportForm.fileName || "Nenhum arquivo anexado"}</p>
                         </div>
                         <button onClick={() => reportInputRef.current?.click()} className="bg-slate-900 text-white px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg hover:bg-rose-600 transition-all">Anexar Relatório</button>
                         <input type="file" ref={reportInputRef} className="hidden" accept="application/pdf" onChange={e => handleFileUpload(e, 'report')} />
                      </div>
                   </div>

                   {/* Chat Interno Relatório */}
                   <div className="w-full lg:w-[400px] bg-slate-50 border-l border-slate-100 p-8 flex flex-col">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-6">Feedback de Resultados</p>
                      <div className="flex-1 overflow-y-auto no-scrollbar space-y-4 mb-6">
                         {(reportForm.messages || []).map(m => (
                            <div key={m.id} className={`flex ${m.isAgency ? 'justify-end' : 'justify-start'}`}>
                               <div className={`max-w-[90%] px-4 py-3 rounded-2xl text-[11px] font-medium leading-relaxed shadow-sm ${m.isAgency ? 'bg-rose-600 text-white rounded-br-none' : 'bg-white text-slate-700 border border-slate-200 rounded-bl-none'}`}>{m.text}</div>
                            </div>
                         ))}
                         <div ref={chatEndRef} />
                      </div>
                      <div className="flex gap-2">
                         <input type="text" value={agencyChatMessage} onChange={e => setAgencyChatMessage(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSendAgencyMessage()} placeholder="Comentar resultados..." className="flex-1 bg-white border border-slate-200 rounded-xl px-5 py-3 text-xs font-bold outline-none shadow-inner" />
                         <button onClick={handleSendAgencyMessage} className="bg-slate-900 text-white w-12 h-12 rounded-xl flex items-center justify-center shadow-lg hover:bg-rose-600 transition-all"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" className="rotate-45"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></button>
                      </div>
                   </div>
                </div>

                <div className="p-10 border-t border-slate-100 flex justify-end gap-4 bg-white">
                   <button onClick={() => setSubView('list')} className="px-8 py-4 font-black text-[10px] uppercase text-slate-400 hover:text-rose-600 transition-colors">Cancelar</button>
                   <button onClick={handleReportSave} className="bg-slate-900 text-white px-12 py-4 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:bg-emerald-600 transition-all">Salvar Relatório</button>
                </div>
             </div>
           ) : (
             <>
               <div className="flex items-center justify-between">
                  <h3 className="text-xl font-black text-slate-800 tracking-tight">Relatórios de Performance</h3>
                  <button onClick={handleStartNewReport} className="bg-slate-900 text-white px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg hover:bg-rose-600 transition-all">+ Novo Relatório</button>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {(client.reports || []).map(report => (
                    <div key={report.id} onClick={() => handleStartEditReport(report)} className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm hover:shadow-xl transition-all cursor-pointer relative group text-left">
                       {report.hasUnreadAgency && <div className="absolute top-6 right-6 w-3 h-3 bg-rose-600 rounded-full animate-ping"></div>}
                       <div className="flex justify-between items-start mb-6">
                          {getStatusBadge(report.status)}
                          <div className="p-3 bg-slate-50 text-rose-600 rounded-2xl group-hover:bg-rose-600 group-hover:text-white transition-all"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></div>
                       </div>
                       <h4 className="font-black text-slate-800 text-base leading-tight mb-2">{report.title || "Sem tema definido"}</h4>
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{new Date(report.date).toLocaleDateString()}</p>
                    </div>
                  ))}
                  {(!client.reports || client.reports.length === 0) && (
                     <div className="col-span-full py-20 text-center bg-white border-4 border-dashed border-slate-50 rounded-[48px] text-slate-300 font-black uppercase tracking-widest text-[10px]">Ainda não há relatórios para este cliente</div>
                  )}
               </div>
             </>
           )}
        </div>
      )}

      {/* FINANCEIRO */}
      {activeTab === 'finance' && (
         <div className="bg-white p-10 rounded-[48px] border border-slate-100 shadow-xl overflow-hidden animate-in slide-in-from-bottom-4 text-left">
            <div className="flex justify-between items-center mb-10">
               <h3 className="text-xl font-black text-slate-800 tracking-tight uppercase">Gestão Financeira</h3>
               {!showFinanceForm && <button onClick={() => { setFinanceForm({id: '', packageValue: '', dueDate: new Date().toISOString().split('T')[0], paymentMethod: 'pix', paymentDetails: '', status: 'a-pagar', paymentCode: ''}); setShowFinanceForm(true); }} className="bg-slate-900 text-white px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg hover:bg-rose-600 transition-all">+ Lançamento</button>}
            </div>
            
            {showFinanceForm && (
               <div className="mb-10 p-8 bg-slate-50 rounded-[32px] border border-slate-100 animate-in slide-in-from-top-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Valor da Cobrança</label>
                       <input type="text" value={financeForm.packageValue} onChange={e => setFinanceForm({...financeForm, packageValue: e.target.value})} className="w-full p-4 bg-white border border-slate-200 rounded-xl font-bold text-sm shadow-inner" placeholder="R$ 0,00" />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Vencimento</label>
                       <input type="date" value={financeForm.dueDate} onChange={e => setFinanceForm({...financeForm, dueDate: e.target.value})} className="w-full p-4 bg-white border border-slate-200 rounded-xl font-bold text-sm shadow-inner" />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Método</label>
                       <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-inner">
                          <button onClick={() => setFinanceForm({...financeForm, paymentMethod: 'pix'})} className={`flex-1 py-3 rounded-lg text-[9px] font-black uppercase transition-all ${financeForm.paymentMethod === 'pix' ? 'bg-rose-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-50'}`}>Pix</button>
                          <button onClick={() => setFinanceForm({...financeForm, paymentMethod: 'boleto'})} className={`flex-1 py-3 rounded-lg text-[9px] font-black uppercase transition-all ${financeForm.paymentMethod === 'boleto' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400 hover:bg-slate-50'}`}>Boleto</button>
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Status da Fatura</label>
                       <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-inner">
                          {(['a-pagar', 'pago', 'em-atraso'] as PaymentStatus[]).map(s => (
                             <button 
                                key={s} 
                                onClick={() => setFinanceForm({...financeForm, status: s})} 
                                className={`flex-1 py-3 rounded-lg text-[8px] font-black uppercase transition-all ${financeForm.status === s ? 'bg-slate-800 text-white shadow-md' : 'text-slate-400 hover:bg-slate-50'}`}
                             >
                                {s === 'a-pagar' ? 'A pagar' : s === 'pago' ? 'Pago' : 'Atraso'}
                             </button>
                          ))}
                       </div>
                    </div>
                  </div>
                  <div className="mt-6 flex gap-4 items-end">
                     <div className="flex-1 space-y-2">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                           {financeForm.paymentMethod === 'pix' ? 'Chave Pix' : 'Linha Digitável'}
                        </label>
                        <input type="text" value={financeForm.paymentDetails} onChange={e => setFinanceForm({...financeForm, paymentDetails: e.target.value})} className="w-full p-4 bg-white border border-slate-200 rounded-xl font-bold text-sm shadow-inner" placeholder={financeForm.paymentMethod === 'pix' ? "Chave Pix..." : "Código de barras..."} />
                     </div>
                     <div className="flex gap-2">
                        <button onClick={handleFinanceSave} className="bg-emerald-600 text-white px-8 py-4 rounded-xl font-black text-[10px] uppercase shadow-xl hover:bg-emerald-700 transition-all">Confirmar</button>
                        <button onClick={() => setShowFinanceForm(false)} className="px-6 py-4 bg-white text-slate-400 rounded-xl font-black text-[10px] uppercase border border-slate-200 hover:bg-slate-50 transition-colors">Sair</button>
                     </div>
                  </div>
               </div>
            )}

            <div className="overflow-x-auto no-scrollbar">
               <table className="w-full text-left">
                  <thead><tr className="bg-slate-50"><th className="px-8 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Vencimento</th><th className="px-8 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Valor</th><th className="px-8 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Método</th><th className="px-8 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th><th className="px-8 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest text-right">Ações</th></tr></thead>
                  <tbody className="divide-y divide-slate-50">
                     {client.financialData.length === 0 ? (
                        <tr><td colSpan={5} className="px-8 py-20 text-center text-[10px] font-black text-slate-300 uppercase tracking-widest">Nenhuma fatura registrada</td></tr>
                     ) : client.financialData.map(f => (
                        <tr key={f.id} className="hover:bg-slate-50/50 transition-colors">
                           <td className="px-8 py-5 text-sm font-bold text-slate-600">{new Date(f.dueDate).toLocaleDateString()}</td>
                           <td className="px-8 py-5 text-sm font-black text-slate-800">R$ {f.packageValue}</td>
                           <td className="px-8 py-5">
                              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{f.paymentMethod}</span>
                           </td>
                           <td className="px-8 py-5">
                              <div className="flex justify-center gap-1">
                                 {(['a-pagar', 'pago', 'em-atraso'] as PaymentStatus[]).map(s => (
                                    <button 
                                       key={s}
                                       onClick={() => onUpdateFinancial({...f, status: s})}
                                       className={`px-3 py-1.5 rounded-lg text-[8px] font-black uppercase transition-all ${f.status === s ? 'bg-slate-800 text-white shadow-md' : 'bg-white border border-slate-100 text-slate-300 hover:border-slate-300 hover:text-slate-500'}`}
                                    >
                                       {s === 'a-pagar' ? 'Pendente' : s === 'pago' ? 'Pago' : 'Atraso'}
                                    </button>
                                 ))}
                              </div>
                           </td>
                           <td className="px-8 py-5 text-right flex justify-end gap-3">
                              <button onClick={() => handleStartEditFinance(f)} className="p-2 text-slate-300 hover:text-indigo-600 transition-all"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>
                              <button onClick={() => onDeleteFinancial(f.id)} className="p-2 text-slate-200 hover:text-rose-600 transition-all"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg></button>
                           </td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
         </div>
      )}

      {/* MODAL DE APROVAÇÃO / PREVIEW */}
      {previewItem && (
        <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-3 md:p-6 animate-in fade-in" onClick={() => setPreviewItem(null)}>
          <div className="bg-white w-full max-w-4xl max-h-[92vh] rounded-[32px] md:rounded-[40px] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95" onClick={e => e.stopPropagation()}>
            {/* Cabeçalho */}
            <div className="bg-slate-50 px-5 md:px-8 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-[11px] md:text-xs font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">Aprovação de {previewItem.type === 'script' ? 'Roteiro' : 'Conteúdo'}</span>
                {getStatusBadge(previewItem.generalStatus)}
              </div>
              <button onClick={() => setPreviewItem(null)} className="w-9 h-9 bg-white text-slate-400 rounded-xl flex items-center justify-center border border-slate-100 hover:text-rose-600 transition-colors flex-shrink-0">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>

            {/* Corpo */}
            <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col lg:flex-row">
              {/* Mídia */}
              <div className="lg:w-1/2 bg-slate-900 p-4 flex flex-col gap-4">
                {(previewItem.media.files || []).length > 0 ? (
                  (previewItem.media.files || []).map(file => (
                    <div key={file.id} className="relative group rounded-3xl overflow-hidden bg-black">
                      {file.type.includes('video') ? (
                        <video src={file.data} className="w-full max-h-[60vh] object-contain" controls />
                      ) : (
                        <img src={file.data} className="w-full max-h-[60vh] object-contain" />
                      )}
                      <button
                        onClick={() => downloadMedia(file)}
                        className="absolute top-3 right-3 bg-white/90 backdrop-blur text-slate-800 px-4 py-2.5 rounded-2xl font-black text-[9px] uppercase tracking-widest shadow-lg flex items-center gap-2 hover:bg-white transition-all"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                        {file.type.includes('video') ? 'Baixar vídeo' : 'Baixar imagem'}
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="flex-1 min-h-[240px] flex flex-col items-center justify-center text-slate-600 gap-3">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                    <span className="text-[10px] font-black uppercase tracking-widest">Sem mídia anexada</span>
                  </div>
                )}
              </div>

              {/* Detalhes */}
              <div className="flex-1 p-6 md:p-8 space-y-6 text-left">
                {previewItem.postingDate && (
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-600 rounded-xl border border-rose-100">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                    <span className="text-[10px] font-black uppercase tracking-widest">{formatShortDate(previewItem.postingDate)}{previewItem.postingTime ? ` · ${previewItem.postingTime}` : ''}</span>
                  </div>
                )}
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Tema</p>
                  <h3 className="text-2xl font-black text-slate-800 leading-tight">{previewItem.theme.text || 'Sem título'}</h3>
                </div>
                {previewItem.type === 'script' && previewItem.script?.text && (
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Roteiro</p>
                    <div className="bg-slate-50 p-5 rounded-[24px] border border-slate-100 text-sm text-slate-600 font-medium leading-relaxed whitespace-pre-wrap max-h-52 overflow-y-auto no-scrollbar">{previewItem.script.text}</div>
                  </div>
                )}
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Legenda</p>
                  <div className="bg-slate-50 p-5 rounded-[24px] border border-slate-100 text-sm text-slate-600 font-medium leading-relaxed whitespace-pre-wrap max-h-52 overflow-y-auto no-scrollbar">{previewItem.caption.text || 'Sem legenda escrita.'}</div>
                </div>
              </div>
            </div>

            {/* Rodapé com ações */}
            <div className="border-t border-slate-100 p-4 md:p-5 bg-white flex flex-col lg:flex-row items-stretch lg:items-center gap-3 lg:justify-between">
              <div className="flex gap-1 p-1 bg-slate-50 rounded-xl border border-slate-100 overflow-x-auto no-scrollbar">
                {(['draft', 'pending', 'revision', 'approved'] as ApprovalStatus[]).map(s => (
                  <button
                    key={s}
                    onClick={() => setPreviewStatus(s)}
                    className={`px-3 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${previewItem.generalStatus === s ? 'bg-rose-600 text-white shadow-md' : 'text-slate-400 hover:bg-white'}`}
                  >
                    {s === 'draft' ? 'Rascunho' : s === 'pending' ? 'Pendente' : s === 'revision' ? 'Ajustes' : 'Aprovado'}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button onClick={() => copyCaption(previewItem.caption.text)} className="flex-1 lg:flex-none bg-white text-slate-700 border border-slate-200 px-5 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:border-rose-200 hover:text-rose-600 transition-all flex items-center justify-center gap-2">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                  Copiar legenda
                </button>
                <button onClick={() => { const it = previewItem; setPreviewItem(null); handleStartEditContent(it); }} className="flex-1 lg:flex-none bg-slate-900 text-white px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg hover:bg-rose-600 transition-all flex items-center justify-center gap-2">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                  Editar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
