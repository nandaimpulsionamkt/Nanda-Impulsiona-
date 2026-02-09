
import React, { useMemo } from 'react';
import { Client, FinancialData, PaymentStatus } from '../types';

interface FinancialOverviewProps {
  clients: Client[];
  onBack: () => void;
}

const parseCurrency = (val: string) => {
  if (!val) return 0;
  // Converte "1.500,00" para 1500.00
  return parseFloat(val.replace(/\./g, '').replace(',', '.')) || 0;
};

const formatCurrency = (val: number) => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
};

export const FinancialOverview: React.FC<FinancialOverviewProps> = ({ clients, onBack }) => {
  const allCharges = useMemo(() => {
    return clients.flatMap(client => 
      (client.financialData || []).map(f => ({
        ...f,
        clientName: client.name,
        clientId: client.id
      }))
    ).sort((a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime());
  }, [clients]);

  const stats = useMemo(() => {
    return allCharges.reduce((acc, charge) => {
      const val = parseCurrency(charge.packageValue);
      if (charge.status === 'pago') acc.paid += val;
      else if (charge.status === 'a-pagar') acc.toReceive += val;
      else if (charge.status === 'em-atraso') acc.overdue += val;
      return acc;
    }, { paid: 0, toReceive: 0, overdue: 0 });
  }, [allCharges]);

  const STATUS_LABELS: Record<PaymentStatus, { label: string; color: string; bg: string }> = {
    'pago': { label: 'Pago', color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-100' },
    'a-pagar': { label: 'A receber', color: 'text-amber-700', bg: 'bg-amber-50 border-amber-100' },
    'em-atraso': { label: 'Atrasado', color: 'text-rose-700', bg: 'bg-rose-50 border-rose-100' }
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-right-4 duration-500 pb-20">
      <div className="flex items-center gap-4">
        <button 
          onClick={onBack}
          className="p-3 bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-2xl transition-all shadow-sm border border-slate-100"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
        </button>
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Gestão <span className="text-rose-600">Financeira</span></h2>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Controle de faturamento da agência</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* A receber */}
        <div className="bg-amber-50 p-8 rounded-[32px] border border-amber-100 shadow-sm relative overflow-hidden group">
           <div className="relative z-10">
              <p className="text-[10px] font-black text-amber-600 uppercase tracking-[0.2em] mb-1">A Receber</p>
              <h3 className="text-3xl font-black text-slate-800">{formatCurrency(stats.toReceive)}</h3>
           </div>
           <div className="absolute right-[-10px] bottom-[-10px] opacity-10 text-amber-600 group-hover:scale-110 transition-transform">
              <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
           </div>
        </div>

        {/* Pagos */}
        <div className="bg-emerald-50 p-8 rounded-[32px] border border-emerald-100 shadow-sm relative overflow-hidden group">
           <div className="relative z-10">
              <p className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em] mb-1">Pagos</p>
              <h3 className="text-3xl font-black text-slate-800">{formatCurrency(stats.paid)}</h3>
           </div>
           <div className="absolute right-[-10px] bottom-[-10px] opacity-10 text-emerald-600 group-hover:scale-110 transition-transform">
              <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
           </div>
        </div>

        {/* Atrasados */}
        <div className="bg-rose-50 p-8 rounded-[32px] border border-rose-100 shadow-sm relative overflow-hidden group">
           <div className="relative z-10">
              <p className="text-[10px] font-black text-rose-600 uppercase tracking-[0.2em] mb-1">Atrasados</p>
              <h3 className="text-3xl font-black text-slate-800">{formatCurrency(stats.overdue)}</h3>
           </div>
           <div className="absolute right-[-10px] bottom-[-10px] opacity-10 text-rose-600 group-hover:scale-110 transition-transform">
              <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
           </div>
        </div>
      </div>

      {/* List of Charges */}
      <div className="bg-white rounded-[40px] shadow-xl border border-slate-100 overflow-hidden">
         <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
            <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest">Detalhamento de Cobranças</h4>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{allCharges.length} Registros</span>
         </div>
         <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left">
               <thead>
                  <tr className="bg-slate-50/30">
                     <th className="px-8 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Cliente</th>
                     <th className="px-8 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Valor</th>
                     <th className="px-8 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Vencimento</th>
                     <th className="px-8 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-slate-50">
                  {allCharges.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-8 py-20 text-center">
                        <p className="text-xs text-slate-300 font-bold uppercase tracking-widest">Nenhuma cobrança registrada no sistema</p>
                      </td>
                    </tr>
                  ) : (
                    allCharges.map(charge => (
                      <tr key={charge.id} className="hover:bg-slate-50/50 transition-colors">
                         <td className="px-8 py-5">
                            <p className="font-bold text-slate-700 text-sm">{charge.clientName}</p>
                            <p className="text-[9px] text-slate-400 uppercase tracking-tighter">ID: {charge.clientId}</p>
                         </td>
                         <td className="px-8 py-5">
                            <p className="font-black text-slate-800">{formatCurrency(parseCurrency(charge.packageValue))}</p>
                         </td>
                         <td className="px-8 py-5">
                            <p className="font-bold text-slate-600 text-xs">{new Date(charge.dueDate).toLocaleDateString('pt-BR')}</p>
                         </td>
                         <td className="px-8 py-5">
                            <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border ${STATUS_LABELS[charge.status].bg} ${STATUS_LABELS[charge.status].color}`}>
                               {STATUS_LABELS[charge.status].label}
                            </span>
                         </td>
                      </tr>
                    ))
                  )}
               </tbody>
            </table>
         </div>
      </div>
    </div>
  );
};
