
import React, { useState, useEffect, useRef } from 'react';
import { Client, Gender, Fidelity, PortalModule, ALL_PORTAL_MODULES } from '../types';

interface ClientFormProps {
  initialData?: Client;
  onSave: (client: Client) => void;
  onCancel: () => void;
}

const PASTEL_COLORS = {
  [Fidelity.EXEMPT]: 'bg-rose-100 text-rose-700 hover:bg-rose-200 border-rose-200',
  [Fidelity.THREE_MONTHS]: 'bg-amber-100 text-amber-700 hover:bg-amber-200 border-amber-200',
  [Fidelity.SIX_MONTHS]: 'bg-sky-100 text-sky-700 hover:bg-sky-200 border-sky-200',
  [Fidelity.ONE_YEAR]: 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-emerald-200',
};

const THEME_PRESETS = [
  '#e11d48', // Rose 600
  '#6366f1', // Indigo
  '#ec4899', // Pink
  '#8b5cf6', // Violet
  '#f59e0b', // Amber
  '#10b981', // Emerald
  '#3b82f6', // Blue
  '#06b6d4', // Cyan
];

export const ClientForm: React.FC<ClientFormProps> = ({ initialData, onSave, onCancel }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<Partial<Client>>({
    name: '',
    gender: Gender.MALE,
    companyName: '',
    whatsAppContacts: [{ id: Math.random().toString(36).substr(2, 9), name: '', number: '' }],
    address: '',
    niche: '',
    instagram: '',
    facebookPage: '',
    googleDriveLink: '',
    entryDate: new Date().toISOString().split('T')[0],
    fidelity: Fidelity.EXEMPT,
    contractType: 'text',
    contractText: '',
    status: 'active',
    themeColor: THEME_PRESETS[0],
    calendarEvents: [],
    financialData: [],
    contentApprovalItems: []
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    }
  }, [initialData]);

  const handleAddWhatsApp = () => {
    setFormData(prev => ({
      ...prev,
      whatsAppContacts: [
        ...(prev.whatsAppContacts || []),
        { id: Math.random().toString(36).substr(2, 9), name: '', number: '' }
      ]
    }));
  };

  const handleWhatsAppChange = (id: string, field: 'name' | 'number', value: string) => {
    setFormData(prev => ({
      ...prev,
      whatsAppContacts: prev.whatsAppContacts?.map(contact => 
        contact.id === id ? { ...contact, [field]: value } : contact
      )
    }));
  };

  const handleRemoveWhatsApp = (id: string) => {
    if ((formData.whatsAppContacts?.length || 0) <= 1) return;
    setFormData(prev => ({
      ...prev,
      whatsAppContacts: prev.whatsAppContacts?.filter(contact => contact.id !== id)
    }));
  };

  // Módulos do portal: ausência de lista = todos habilitados.
  const isModuleEnabled = (id: PortalModule) =>
    !formData.enabledModules || formData.enabledModules.includes(id);

  const toggleModule = (id: PortalModule) => {
    setFormData(prev => {
      const current = prev.enabledModules ?? ALL_PORTAL_MODULES.map(m => m.id);
      const next = current.includes(id) ? current.filter(m => m !== id) : [...current, id];
      return { ...prev, enabledModules: next };
    });
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.companyName) {
      alert("Por favor, preencha o nome e a empresa.");
      return;
    }
    const finalClient: Client = {
      ...formData as Client,
      id: initialData?.id || Math.random().toString(36).substr(2, 9),
      status: formData.status || 'active',
      calendarEvents: formData.calendarEvents || [],
      financialData: formData.financialData || [],
      contentApprovalItems: formData.contentApprovalItems || []
    };
    onSave(finalClient);
  };

  const isEditing = !!initialData;

  return (
    <div className="max-w-4xl mx-auto pb-12 animate-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white rounded-[40px] shadow-2xl overflow-hidden border border-slate-100">
        <div style={{ backgroundColor: formData.themeColor }} className="px-10 py-8 transition-colors duration-300 relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-2xl font-black text-white uppercase tracking-tight">
              {isEditing ? `Editando: ${initialData.name}` : 'Cadastrar Novo Cliente'}
            </h2>
            <p className="text-white/80 text-xs font-bold uppercase tracking-widest mt-1">
              {isEditing ? 'Atualize as informações do contrato e perfil' : 'Preencha os dados abaixo para o novo registro'}
            </p>
          </div>
          <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full translate-x-1/2 -translate-y-1/2 blur-2xl"></div>
        </div>

        <form onSubmit={handleSubmit} className="p-10 space-y-12">
          {/* Section: Foto de Perfil e Cor */}
          <section className="flex flex-col md:flex-row items-center gap-10">
             <div className="relative group">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-36 h-36 rounded-[40px] border-4 border-slate-50 bg-slate-50 flex items-center justify-center cursor-pointer overflow-hidden group-hover:border-rose-100 transition-all shadow-inner"
                >
                  {formData.photo ? (
                    <img src={formData.photo} alt="Client" className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center text-slate-300 group-hover:text-rose-500 transition-colors">
                      <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                      <span className="text-[10px] font-black mt-2 uppercase tracking-widest">Foto Perfil</span>
                    </div>
                  )}
                </div>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
             </div>

             <div className="flex-1 space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Identificação Visual (Cor do Card)</label>
                <div className="flex flex-wrap gap-3">
                  {THEME_PRESETS.map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, themeColor: color }))}
                      style={{ backgroundColor: color }}
                      className={`w-10 h-10 rounded-xl border-4 transition-all ${
                        formData.themeColor === color ? 'border-slate-800 scale-110 shadow-lg ring-4 ring-slate-100' : 'border-transparent hover:scale-105'
                      }`}
                    />
                  ))}
                </div>
             </div>
          </section>

          {/* Section: Dados Principais */}
          <section className="space-y-8">
            <div className="flex items-center gap-3 border-b border-slate-50 pb-4">
              <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              </div>
              <h3 className="font-black text-slate-800 uppercase tracking-[0.2em] text-xs">Dados Principais</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nome do Cliente</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-rose-500 outline-none transition-all font-bold text-slate-700 shadow-inner"
                  placeholder="Nome Completo"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Gênero</label>
                <select 
                  value={formData.gender}
                  onChange={e => setFormData({...formData, gender: e.target.value as Gender})}
                  className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-rose-500 outline-none font-bold text-slate-700 shadow-inner"
                >
                  <option value={Gender.MALE}>Masculino</option>
                  <option value={Gender.FEMALE}>Feminino</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nome da Empresa</label>
                <input 
                  type="text" 
                  value={formData.companyName}
                  onChange={e => setFormData({...formData, companyName: e.target.value})}
                  className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-rose-500 outline-none font-bold text-slate-700 shadow-inner"
                  placeholder="Razão Social ou Fantasia"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nicho de Atuação</label>
                <input 
                  type="text" 
                  value={formData.niche}
                  onChange={e => setFormData({...formData, niche: e.target.value})}
                  className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-rose-500 outline-none font-bold text-slate-700 shadow-inner"
                  placeholder="Ex: Estética, Engenharia..."
                />
              </div>

              <div className="space-y-6 md:col-span-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Telefones WhatsApp</label>
                  <button 
                    type="button"
                    onClick={handleAddWhatsApp}
                    className="flex items-center gap-2 bg-rose-50 text-rose-600 px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-rose-100 transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                    Adicionar WhatsApp
                  </button>
                </div>
                
                <div className="space-y-4">
                  {formData.whatsAppContacts?.map((contact) => (
                    <div key={contact.id} className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end p-6 bg-slate-50/50 border border-slate-100 rounded-3xl animate-in fade-in slide-in-from-left-4 duration-300">
                      <div className="space-y-2">
                        <label className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Nome do Responsável</label>
                        <input 
                          type="text" 
                          value={contact.name}
                          onChange={e => handleWhatsAppChange(contact.id, 'name', e.target.value)}
                          className="w-full px-4 py-3 bg-white border border-slate-100 rounded-xl focus:border-rose-500 outline-none text-sm font-bold"
                          placeholder="Ex: João Suporte"
                        />
                      </div>
                      <div className="flex gap-3">
                        <div className="flex-1 space-y-2">
                          <label className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Número WhatsApp</label>
                          <input 
                            type="text" 
                            value={contact.number}
                            onChange={e => handleWhatsAppChange(contact.id, 'number', e.target.value)}
                            className="w-full px-4 py-3 bg-white border border-slate-100 rounded-xl focus:border-rose-500 outline-none text-sm font-bold"
                            placeholder="(00) 0 0000-0000"
                          />
                        </div>
                        {formData.whatsAppContacts!.length > 1 && (
                          <button 
                            type="button"
                            onClick={() => handleRemoveWhatsApp(contact.id)}
                            className="p-3 bg-white text-rose-500 hover:bg-rose-50 rounded-xl transition-colors shadow-sm border border-slate-100"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Endereço da Empresa</label>
                <input 
                  type="text" 
                  value={formData.address}
                  onChange={e => setFormData({...formData, address: e.target.value})}
                  className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-rose-500 outline-none font-bold text-slate-700 shadow-inner"
                  placeholder="Rua, Número, Bairro, Cidade - UF"
                />
              </div>
            </div>
          </section>

          {/* Section: Redes Sociais */}
          <section className="space-y-8">
            <div className="flex items-center gap-3 border-b border-slate-50 pb-4">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
              </div>
              <h3 className="font-black text-slate-800 uppercase tracking-[0.2em] text-xs">Redes Sociais</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Instagram (@)</label>
                <div className="relative group">
                  <span className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 font-black group-focus-within:text-rose-500 transition-colors">@</span>
                  <input 
                    type="text" 
                    value={formData.instagram}
                    onChange={e => setFormData({...formData, instagram: e.target.value})}
                    className="w-full pl-10 pr-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-rose-500 outline-none font-bold text-slate-700 shadow-inner"
                    placeholder="perfil"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Página do Facebook (Nome)</label>
                <input 
                  type="text" 
                  value={formData.facebookPage}
                  onChange={e => setFormData({...formData, facebookPage: e.target.value})}
                  className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-rose-500 outline-none font-bold text-slate-700 shadow-inner"
                  placeholder="Nome da Página"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Link do Google Drive</label>
                <input 
                  type="url" 
                  value={formData.googleDriveLink}
                  onChange={e => setFormData({...formData, googleDriveLink: e.target.value})}
                  className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-rose-500 outline-none font-bold text-slate-700 shadow-inner"
                  placeholder="https://drive.google.com/..."
                />
              </div>
            </div>
          </section>

          {/* Section: Dados de Contrato */}
          <section className="space-y-8">
            <div className="flex items-center gap-3 border-b border-slate-50 pb-4">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
              </div>
              <h3 className="font-black text-slate-800 uppercase tracking-[0.2em] text-xs">Dados de Contrato</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Data de Entrada</label>
                <input 
                  type="date" 
                  value={formData.entryDate}
                  onChange={e => setFormData({...formData, entryDate: e.target.value})}
                  className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-rose-500 outline-none font-bold text-slate-700 shadow-inner"
                />
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Fidelidade do Contrato</label>
                <div className="flex flex-wrap gap-2">
                  {Object.values(Fidelity).map(f => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFormData({...formData, fidelity: f})}
                      className={`px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border-2 transition-all ${
                        formData.fidelity === f 
                          ? `${PASTEL_COLORS[f]} border-slate-800 scale-105 shadow-md` 
                          : 'bg-slate-50 text-slate-300 border-slate-50 hover:bg-slate-100'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Contrato do Cliente (Texto)</label>
                <textarea 
                  rows={6}
                  value={formData.contractText}
                  onChange={e => setFormData({...formData, contractText: e.target.value})}
                  className="w-full p-6 bg-slate-50 border-2 border-slate-50 rounded-[32px] focus:bg-white focus:border-rose-500 outline-none font-medium text-slate-600 shadow-inner resize-none leading-relaxed"
                  placeholder="Escreva as cláusulas e detalhes do contrato aqui..."
                />
              </div>
            </div>
          </section>

          {/* Section: Integrações & Módulos do Portal */}
          <section className="space-y-8">
            <div className="flex items-center gap-3 border-b border-slate-50 pb-4">
              <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><rect x="7" y="7" width="3" height="9"/><rect x="14" y="7" width="3" height="5"/></svg>
              </div>
              <h3 className="font-black text-slate-800 uppercase tracking-[0.2em] text-xs">Integrações & Módulos</h3>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Link do Quadro Trello (opcional)</label>
              <input
                type="url"
                value={formData.trelloLink || ''}
                onChange={e => setFormData({ ...formData, trelloLink: e.target.value })}
                className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-rose-500 outline-none font-bold text-slate-700 shadow-inner"
                placeholder="https://trello.com/b/..."
              />
              <p className="text-[10px] font-medium text-slate-400 pl-2">Aparece como uma aba dedicada dentro do portal do cliente.</p>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Módulos visíveis no portal deste cliente</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {ALL_PORTAL_MODULES.map(mod => {
                  const enabled = isModuleEnabled(mod.id);
                  const locked = mod.id === 'home';
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => !locked && toggleModule(mod.id)}
                      className={`flex items-center gap-2.5 px-4 py-3.5 rounded-2xl border-2 text-left transition-all ${
                        enabled
                          ? 'bg-rose-50 border-rose-200 text-rose-700'
                          : 'bg-slate-50 border-slate-50 text-slate-400 hover:bg-slate-100'
                      } ${locked ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                      <span className={`w-5 h-5 rounded-md flex items-center justify-center border-2 flex-shrink-0 ${enabled ? 'bg-rose-600 border-rose-600 text-white' : 'bg-white border-slate-200'}`}>
                        {enabled && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
                      </span>
                      <span className="text-[11px] font-black uppercase tracking-wide">{mod.label}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[10px] font-medium text-slate-400 pl-2">A aba “Trello” só aparece quando um link é informado acima. “Início” é sempre exibido.</p>
            </div>
          </section>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-6 pt-10 border-t border-slate-50">
            <button 
              type="button"
              onClick={onCancel}
              className="px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest text-slate-400 hover:text-rose-600 transition-all"
            >
              Cancelar e Voltar
            </button>
            <button 
              type="submit"
              className="px-12 py-4 rounded-2xl font-black text-white text-[10px] uppercase tracking-[0.2em] shadow-2xl shadow-rose-200 transition-all active:scale-95 flex items-center gap-3"
              style={{ backgroundColor: formData.themeColor }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
              {isEditing ? 'Salvar Alterações' : 'Salvar Cadastro'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
