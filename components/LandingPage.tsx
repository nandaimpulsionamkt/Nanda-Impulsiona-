
import React, { useState, useEffect } from 'react';

interface LandingPageProps {
  // Leva para a tela de login da equipe (/login).
  onEnter: () => void;
}

const SERVICES = [
  {
    title: 'Gestão de Conteúdo',
    desc: 'Planejamento, criação e aprovação de posts com fluxo simples e transparente.',
    icon: (
      <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    ),
  },
  {
    title: 'Social Media',
    desc: 'Presença digital consistente, com identidade forte e resultados mensuráveis.',
    icon: (
      <>
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </>
    ),
  },
  {
    title: 'Tráfego & Anúncios',
    desc: 'Campanhas otimizadas para alcançar o cliente certo e escalar as vendas.',
    icon: (
      <>
        <line x1="12" y1="20" x2="12" y2="10" />
        <line x1="18" y1="20" x2="18" y2="4" />
        <line x1="6" y1="20" x2="6" y2="16" />
      </>
    ),
  },
  {
    title: 'Estratégia Digital',
    desc: 'Diagnóstico, posicionamento e um plano claro para o seu crescimento.',
    icon: (
      <>
        <circle cx="12" cy="12" r="10" />
        <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
      </>
    ),
  },
];

const STEPS = [
  { n: '01', t: 'Diagnóstico', d: 'Entendemos o seu negócio, público e objetivos.' },
  { n: '02', t: 'Estratégia', d: 'Montamos um plano de conteúdo sob medida.' },
  { n: '03', t: 'Execução', d: 'Produzimos, aprovamos e publicamos com você.' },
  { n: '04', t: 'Resultados', d: 'Acompanhamos métricas e ajustamos o rumo.' },
];

// Clientes exibidos no site institucional. Para adicionar outro, basta
// incluir mais um objeto aqui (instagram = handle sem o "@").
const CLIENTS = [
  { name: 'Marmitas da Dani', niche: 'Alimentação · Catanduva', instagram: 'marmitasdadani.catanduva' },
];

const initials = (name: string) =>
  name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();

export const LandingPage: React.FC<LandingPageProps> = ({ onEnter }) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FDFCFD] text-slate-800">
      {/* Navbar */}
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled ? 'bg-white/80 backdrop-blur-xl shadow-sm border-b border-slate-100' : 'bg-transparent'
        }`}
      >
        <nav className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-rose-600 rounded-xl flex items-center justify-center shadow-lg shadow-rose-200">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
            </div>
            <span className="text-lg font-black tracking-tight">Impulsiona <span className="text-rose-600">Flow</span></span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-[11px] font-black uppercase tracking-widest text-slate-500">
            <button onClick={() => scrollTo('servicos')} className="hover:text-rose-600 transition-colors">Serviços</button>
            <button onClick={() => scrollTo('clientes')} className="hover:text-rose-600 transition-colors">Clientes</button>
            <button onClick={() => scrollTo('processo')} className="hover:text-rose-600 transition-colors">Processo</button>
            <button onClick={() => scrollTo('contato')} className="hover:text-rose-600 transition-colors">Contato</button>
          </div>
          <button
            onClick={onEnter}
            className="bg-slate-900 text-white px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-rose-600 transition-all active:scale-95 shadow-lg"
          >
            Acessar Sistema
          </button>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden pt-36 pb-24 px-6">
        <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] bg-rose-200/30 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-indigo-100/40 rounded-full blur-[130px]"></div>
        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white rounded-full border border-slate-100 shadow-sm">
            <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-pulse"></span>
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Agência de Marketing Digital</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter leading-[1.05]">
            Escalando o seu <br />
            <span className="text-rose-600">Impulso Digital</span>
          </h1>
          <p className="text-slate-500 text-base md:text-lg font-medium max-w-2xl mx-auto leading-relaxed">
            Estratégia, conteúdo e crescimento para a sua marca. Cuidamos da sua presença digital
            enquanto você foca no que faz de melhor.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <button
              onClick={() => scrollTo('contato')}
              className="w-full sm:w-auto bg-rose-600 text-white px-8 py-4 rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] shadow-2xl shadow-rose-200 hover:bg-rose-700 hover:-translate-y-0.5 transition-all active:scale-95"
            >
              Quero Impulsionar
            </button>
            <button
              onClick={onEnter}
              className="w-full sm:w-auto bg-white text-slate-700 border-2 border-slate-100 px-8 py-4 rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] hover:border-rose-200 hover:text-rose-600 transition-all"
            >
              Área da Equipe
            </button>
          </div>
        </div>
      </section>

      {/* Serviços */}
      <section id="servicos" className="py-24 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16 space-y-3">
            <p className="text-[11px] font-black text-rose-600 uppercase tracking-[0.3em]">O que fazemos</p>
            <h2 className="text-3xl md:text-4xl font-black tracking-tighter">Soluções para crescer online</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {SERVICES.map(s => (
              <div key={s.title} className="group bg-slate-50/60 border border-slate-100 rounded-[28px] p-8 hover:bg-white hover:shadow-xl hover:border-rose-100 transition-all">
                <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-rose-600 group-hover:text-white transition-all">
                  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">{s.icon}</svg>
                </div>
                <h3 className="text-lg font-black text-slate-800 mb-2 tracking-tight">{s.title}</h3>
                <p className="text-slate-500 text-sm font-medium leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Clientes */}
      <section id="clientes" className="py-24 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16 space-y-3">
            <p className="text-[11px] font-black text-rose-600 uppercase tracking-[0.3em]">Quem confia na gente</p>
            <h2 className="text-3xl md:text-4xl font-black tracking-tighter">Marcas que impulsionamos</h2>
          </div>
          <div className={`grid gap-6 ${CLIENTS.length === 1 ? 'max-w-sm mx-auto' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
            {CLIENTS.map(c => (
              <a
                key={c.instagram}
                href={`https://instagram.com/${c.instagram}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group bg-slate-50/60 border border-slate-100 rounded-[28px] p-8 flex items-center gap-5 hover:bg-white hover:shadow-xl hover:border-rose-100 transition-all"
              >
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-rose-600 to-rose-500 text-white flex items-center justify-center font-black text-lg tracking-tight shadow-lg shadow-rose-200 flex-shrink-0 group-hover:scale-105 transition-transform">
                  {initials(c.name)}
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg font-black text-slate-800 tracking-tight leading-tight truncate">{c.name}</h3>
                  <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1.5">{c.niche}</p>
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-rose-600">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
                    @{c.instagram}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Processo */}
      <section id="processo" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16 space-y-3">
            <p className="text-[11px] font-black text-rose-600 uppercase tracking-[0.3em]">Como funciona</p>
            <h2 className="text-3xl md:text-4xl font-black tracking-tighter">Um fluxo claro do início ao fim</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {STEPS.map(step => (
              <div key={step.n} className="relative bg-white border border-slate-100 rounded-[28px] p-8 shadow-sm">
                <span className="text-4xl font-black text-rose-100 absolute top-4 right-6">{step.n}</span>
                <h3 className="text-lg font-black text-slate-800 mb-2 mt-6 tracking-tight relative z-10">{step.t}</h3>
                <p className="text-slate-500 text-sm font-medium leading-relaxed relative z-10">{step.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA / Contato */}
      <section id="contato" className="py-24 px-6">
        <div className="max-w-5xl mx-auto bg-slate-900 rounded-[48px] p-12 md:p-20 text-white text-center relative overflow-hidden shadow-2xl">
          <div className="absolute right-[-60px] top-[-60px] w-72 h-72 bg-rose-600/20 rounded-full blur-3xl"></div>
          <div className="relative z-10 space-y-8">
            <h2 className="text-3xl md:text-5xl font-black tracking-tighter leading-tight">
              Pronto para <span className="text-rose-500">impulsionar</span><br /> a sua marca?
            </h2>
            <p className="text-slate-300 text-base md:text-lg font-medium max-w-xl mx-auto">
              Fale com a nossa equipe e receba um diagnóstico gratuito da sua presença digital.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="https://wa.me/5599999999999?text=Ol%C3%A1%2C%20quero%20impulsionar%20a%20minha%20marca%21"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto bg-rose-600 text-white px-8 py-4 rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] shadow-xl hover:bg-rose-700 hover:-translate-y-0.5 transition-all active:scale-95"
              >
                Falar no WhatsApp
              </a>
              <button
                onClick={onEnter}
                className="w-full sm:w-auto bg-white/10 border border-white/20 text-white px-8 py-4 rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] hover:bg-white/20 transition-all"
              >
                Sou da Equipe
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-rose-600 rounded-lg flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
            </div>
            <span className="text-sm font-black tracking-tight">Impulsiona <span className="text-rose-600">Flow</span></span>
          </div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] text-center">
            © {new Date().getFullYear()} Agência Impulsiona • Inteligência Estratégica Digital
          </p>
        </div>
      </footer>
    </div>
  );
};
