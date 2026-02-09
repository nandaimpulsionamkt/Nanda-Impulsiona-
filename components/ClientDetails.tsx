
import React from 'react';
import { Client } from '../types';

interface ClientDetailsProps {
  client: Client | null;
  onBack: () => void;
  onEdit: (id: string) => void;
}

export const ClientDetails: React.FC<ClientDetailsProps> = ({ client, onBack, onEdit }) => {
  if (!client) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-slate-400">
        <p>Cliente não encontrado.</p>
        <button onClick={onBack} className="mt-4 text-indigo-600 font-bold">Voltar</button>
      </div>
    );
  }

  const headerBgColor = client.status === 'active' ? (client.themeColor || '#4f46e5') : '#334155';

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <div className="flex items-center gap-4 mb-2">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-white bg-slate-100 rounded-full transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
        </button>
        <h2 className="text-2xl font-bold text-slate-800">Ficha do Cliente</h2>
      </div>

      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200">
        <div 
          style={{ backgroundColor: headerBgColor }}
          className="px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-6 border-b border-slate-100 transition-colors duration-500"
        >
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-3xl bg-white shadow-lg flex items-center justify-center text-4xl font-bold overflow-hidden border-4 border-white/20">
              {client.photo ? (
                <img src={client.photo} alt={client.name} className="w-full h-full object-cover" />
              ) : (
                <span style={{ color: client.themeColor || '#4f46e5' }}>
                  {client.name.substring(0, 1).toUpperCase()}
                </span>
              )}
            </div>
            <div className="text-white">
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold">{client.name}</h1>
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${client.status === 'active' ? 'bg-white/20 text-white' : 'bg-slate-500 text-white'}`}>
                  {client.status === 'active' ? 'Ativo' : 'Desativado'}
                </span>
              </div>
              <p className="opacity-90 mt-1">{client.companyName} • {client.niche}</p>
            </div>
          </div>
          <button 
            onClick={() => onEdit(client.id)}
            className="bg-white/10 hover:bg-white/20 text-white px-6 py-2 rounded-xl font-bold border border-white/20 backdrop-blur-sm transition-all"
          >
            Editar Cadastro
          </button>
        </div>

        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Main Data Column */}
          <div className="space-y-8">
            <section>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                Dados Pessoais
              </h3>
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-slate-400">Gênero</p>
                  <p className="font-medium text-slate-700">{client.gender}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Endereço</p>
                  <p className="font-medium text-slate-700">{client.address || 'Não informado'}</p>
                </div>
                <div className="space-y-3">
                  <p className="text-xs text-slate-400">Contatos de WhatsApp</p>
                  <div className="grid gap-2">
                    {client.whatsAppContacts.map(contact => (
                      <div key={contact.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                        <span className="text-sm font-semibold text-slate-600">{contact.name}</span>
                        <a href={`https://wa.me/${contact.number.replace(/\D/g, '')}`} target="_blank" className="text-indigo-600 text-sm font-bold flex items-center gap-1 hover:underline">
                          {contact.number}
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
                Presença Digital
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-100">
                  <p className="text-[10px] text-purple-400 font-bold uppercase mb-1">Instagram</p>
                  <p className="font-bold text-slate-800">@{client.instagram || '-'}</p>
                </div>
                <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100">
                  <p className="text-[10px] text-blue-400 font-bold uppercase mb-1">Facebook</p>
                  <p className="font-bold text-slate-800">{client.facebookPage || '-'}</p>
                </div>
                <div className="col-span-2 p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Arquivos no Drive</p>
                    <p className="text-sm font-medium text-slate-600 truncate max-w-[200px]">{client.googleDriveLink || 'Sem link'}</p>
                  </div>
                  {client.googleDriveLink && (
                    <a href={client.googleDriveLink} target="_blank" className="p-2 bg-white text-indigo-600 rounded-lg shadow-sm border border-slate-100">
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                    </a>
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* Contract Column */}
          <div className="space-y-8">
            <section>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                Contrato e Fidelidade
              </h3>
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-400 mb-1">Data de Entrada</p>
                    <p className="font-bold text-slate-800">{new Date(client.entryDate).toLocaleDateString('pt-BR')}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 mb-1">Fidelidade</p>
                    <span className="px-3 py-1 bg-white border border-indigo-100 text-indigo-700 rounded-lg text-sm font-bold">
                      {client.fidelity}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-2">Cláusulas do Contrato</p>
                  <div className="bg-white p-4 rounded-xl border border-slate-100 text-sm text-slate-600 whitespace-pre-wrap min-h-[100px]">
                    {client.contractText || 'Nenhum detalhe adicional cadastrado.'}
                  </div>
                </div>
              </div>
            </section>

            <div className="pt-8">
              <button 
                onClick={() => onEdit(client.id)}
                className="w-full py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl transition-all"
              >
                Editar Informações
              </button>
              <p className="text-center text-[10px] text-slate-400 mt-4 uppercase font-bold tracking-widest">
                ID DO CLIENTE: {client.id}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
