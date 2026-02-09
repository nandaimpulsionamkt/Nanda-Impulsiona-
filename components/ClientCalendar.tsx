
import React, { useState } from 'react';
import { CalendarEvent, ContentItem, ApprovalStatus } from '../types';

interface ClientCalendarProps {
  events: CalendarEvent[];
  contentItems?: ContentItem[];
  onUpdateEvents: (events: CalendarEvent[]) => void;
  primaryColor?: string;
  readOnly?: boolean;
}

const CATEGORIES = [
  { color: '#22c55e', name: 'Postagem' },
  { color: '#3b82f6', name: 'Em produção' },
  { color: '#6b7280', name: 'Captação de Conteúdos' },
  { color: '#f97316', name: 'Captação de Imagens' },
  { color: '#ef4444', name: 'Reunião' }
];

const STATUS_COLORS: Record<ApprovalStatus, string> = {
  'approved': '#22c55e', // Verde
  'pending': '#fbbf24',  // Amarelo
  'revision': '#f97316', // Laranja
  'draft': '#94a3b8'     // Cinza
};

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

export const ClientCalendar: React.FC<ClientCalendarProps> = ({ events, contentItems = [], onUpdateEvents, primaryColor = '#8b5cf6', readOnly = false }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<{ dateStr: string; day: number } | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();

  let startDay = firstDay.getDay() - 1;
  if (startDay < 0) startDay = 6;

  const handlePrevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const getDayActivities = (dateStr: string) => {
    const manualEvents = events.filter(e => e.date === dateStr);
    const postEvents = contentItems
      .filter(item => item.postingDate === dateStr)
      .map(item => ({
        id: item.id,
        category: `Post: ${item.theme.text}`,
        color: STATUS_COLORS[item.generalStatus],
        isPost: true,
        time: item.postingTime,
        status: item.generalStatus
      }));
    return [...manualEvents, ...postEvents];
  };

  const addEvent = (dateStr: string, category: typeof CATEGORIES[0]) => {
    if (readOnly) return;
    const newEvent: CalendarEvent = {
      id: Math.random().toString(36).substr(2, 9),
      date: dateStr,
      color: category.color,
      category: category.name
    };
    onUpdateEvents([...events, newEvent]);
  };

  const removeEvent = (id: string) => {
    if (readOnly) return;
    onUpdateEvents(events.filter(e => e.id !== id));
  };

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  return (
    <div className="bg-white rounded-[32px] shadow-xl p-6 border border-slate-100 animate-in fade-in">
      <div className="flex items-center justify-between mb-8">
        <button onClick={handlePrevMonth} className="p-3 bg-slate-50 text-slate-400 hover:text-rose-600 rounded-2xl transition-all">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3"><path d="M15 19l-7-7 7-7" /></svg>
        </button>
        <h2 className="text-2xl font-black text-slate-800 tracking-tight">{MONTH_NAMES[month]} {year}</h2>
        <button onClick={handleNextMonth} className="p-3 bg-slate-50 text-slate-400 hover:text-rose-600 rounded-2xl transition-all">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>

      <div className="grid grid-cols-7 gap-2 mb-4">
        {['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'].map((d, i) => (
          <div key={d} className={`text-center text-[10px] font-black uppercase tracking-[0.2em] py-2 ${i > 4 ? 'text-rose-400' : 'text-slate-300'}`}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {Array.from({ length: startDay }).map((_, i) => <div key={`empty-${i}`} className="h-20" />)}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const isToday = dateStr === todayStr;
          const activities = getDayActivities(dateStr);

          return (
            <div 
              key={dateStr}
              onClick={() => setSelectedDay({ dateStr, day })}
              className={`min-h-[80px] rounded-2xl p-2 cursor-pointer transition-all hover:ring-2 hover:ring-rose-100 flex flex-col items-center border ${
                isToday ? 'bg-rose-600 border-rose-600 shadow-lg shadow-rose-100' : 'bg-slate-50 border-slate-100'
              }`}
            >
              <span className={`text-[11px] font-black mb-1.5 ${isToday ? 'text-white' : 'text-slate-400'}`}>{day}</span>
              <div className="flex flex-wrap justify-center gap-1 w-full">
                {activities.map((act: any) => (
                  <div key={act.id} className="w-2.5 h-2.5 rounded-full shadow-sm ring-1 ring-white" style={{ backgroundColor: act.color }} title={act.category}></div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {selectedDay && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4" onClick={() => setSelectedDay(null)}>
          <div className="bg-white rounded-[40px] p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <div>
                <p className="text-[10px] font-black text-rose-600 uppercase tracking-widest mb-1">Programação Diária</p>
                <h3 className="text-xl font-black text-slate-800">{selectedDay.day} de {MONTH_NAMES[month]}</h3>
              </div>
              <button onClick={() => setSelectedDay(null)} className="w-10 h-10 bg-slate-50 text-slate-400 rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3"><path d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-2">
                {getDayActivities(selectedDay.dateStr).length === 0 ? (
                  <p className="text-sm font-bold text-slate-300 py-10 text-center uppercase tracking-widest">Nenhuma atividade</p>
                ) : (
                  getDayActivities(selectedDay.dateStr).map((act: any) => (
                    <div key={act.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: act.color }}></div>
                        <div>
                          <p className="text-xs font-black text-slate-700 uppercase tracking-tight">{act.category}</p>
                          {act.time && <p className="text-[9px] font-bold text-slate-400 uppercase">{act.time}</p>}
                        </div>
                      </div>
                      {!readOnly && !act.isPost && (
                        <button onClick={() => removeEvent(act.id)} className="text-slate-300 hover:text-rose-600"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7"/></svg></button>
                      )}
                    </div>
                  ))
                )}
              </div>
              
              {!readOnly && (
                <div className="pt-6 border-t border-slate-50">
                   <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Adicionar Lembrete:</p>
                   <div className="flex gap-2 flex-wrap">
                      {CATEGORIES.map(cat => (
                        <button key={cat.name} onClick={() => addEvent(selectedDay.dateStr, cat)} className="w-8 h-8 rounded-lg shadow-sm border-2 border-white" style={{ backgroundColor: cat.color }} title={cat.name} />
                      ))}
                   </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
