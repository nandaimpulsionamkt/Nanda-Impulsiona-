
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Dashboard } from './components/Dashboard';
import { ClientList } from './components/ClientList';
import { ClientForm } from './components/ClientForm';
import { ClientManagement } from './components/ClientManagement';
import { ClientPortal } from './components/ClientPortal';
import { ApprovedContents } from './components/ApprovedContents';
import { FinancialOverview } from './components/FinancialOverview';
import { PendingApprovals } from './components/PendingApprovals';
import { RevisionRequests } from './components/RevisionRequests';
import { Login } from './components/Login';
import { LandingPage } from './components/LandingPage';
import { ViewType, Client, FinancialData, ApprovalStatus, ChatMessage } from './types';
import { UserProfile, signOutUser } from './services/auth';
import { loadClients, saveClients } from './services/storage';
import { Layout } from './components/Layout';

const SESSION_STORAGE_KEY = 'impulsiona.session';

// Leitura defensiva do localStorage (modo privado / storage bloqueado).
function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const slugify = (name: string) => name.toLowerCase().trim().replace(/\s+/g, '-');

const App: React.FC = () => {
  // Roteamento simples baseado no caminho da URL.
  const [path, setPath] = useState<string>(() => window.location.pathname);
  const navigate = useCallback((to: string) => {
    if (to !== window.location.pathname) {
      window.history.pushState({}, '', to);
    }
    setPath(to);
  }, []);

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Sessão persistida (senha única / Firebase).
  const initialSession = readStorage<{ loggedIn: boolean; profile: UserProfile } | null>(SESSION_STORAGE_KEY, null);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(!!initialSession?.loggedIn);
  const [userProfile, setUserProfile] = useState<UserProfile>(initialSession?.profile || { name: '', isFemale: false });

  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [clients, setClients] = useState<Client[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);

  // Carrega os clientes do IndexedDB (migra dados antigos do localStorage).
  useEffect(() => {
    let active = true;
    loadClients().then(cs => {
      if (active) {
        setClients(cs);
        setHydrated(true);
      }
    });
    return () => { active = false; };
  }, []);

  // Persiste os clientes (após a hidratação, para não sobrescrever com vazio).
  useEffect(() => {
    if (!hydrated) return;
    saveClients(clients);
  }, [clients, hydrated]);

  // Persistência da sessão.
  useEffect(() => {
    try {
      if (isLoggedIn) {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ loggedIn: true, profile: userProfile }));
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      /* ignore */
    }
  }, [isLoggedIn, userProfile]);

  // Link direto do portal (?p=slug) — acesso sem login.
  const portalSlug = useMemo(() => new URLSearchParams(window.location.search).get('p'), [path]);
  const portalClient = useMemo(
    () => (portalSlug ? clients.find(c => slugify(c.name) === portalSlug) || null : null),
    [portalSlug, clients]
  );

  const approvedCount = useMemo(() => {
    return clients.reduce((acc, client) => {
      const approvedItems = (client.contentApprovalItems || []).filter(item => item.generalStatus === 'approved');
      return acc + approvedItems.length;
    }, 0);
  }, [clients]);

  const pendingCount = useMemo(() => {
    return clients.reduce((acc, client) => {
      const pendingItems = (client.contentApprovalItems || []).filter(item => item.generalStatus === 'pending');
      const pendingReports = (client.reports || []).filter(r => r.status === 'pending');
      return acc + pendingItems.length + pendingReports.length;
    }, 0);
  }, [clients]);

  const revisionCount = useMemo(() => {
    return clients.reduce((acc, client) => {
      const items = (client.contentApprovalItems || []).filter(item => item.generalStatus === 'revision');
      return acc + items.length;
    }, 0);
  }, [clients]);

  const handleLogin = (profile: UserProfile) => {
    setUserProfile(profile);
    setIsLoggedIn(true);
    setCurrentView('dashboard');
    navigate('/app');
  };

  const handleLogout = () => {
    signOutUser();
    setIsLoggedIn(false);
    setCurrentView('dashboard');
    setSelectedClientId(null);
    navigate('/');
  };

  const handleSaveClient = (clientData: Client) => {
    setClients(prev => {
      const exists = prev.find(c => c.id === clientData.id);
      if (exists) return prev.map(c => c.id === clientData.id ? clientData : c);
      return [...prev, clientData];
    });
    setCurrentView('client-list');
  };

  const handleUpdateFinancialData = (clientId: string, financial: FinancialData) => {
    setClients(prev => prev.map(c => {
      if (c.id === clientId) {
        const existing = c.financialData || [];
        const index = existing.findIndex(f => f.id === financial.id);
        const newData = index >= 0 ? existing.map(f => f.id === financial.id ? financial : f) : [...existing, financial];
        return { ...c, financialData: newData };
      }
      return c;
    }));
  };

  const handleSendMessage = (clientId: string, itemId: string, message: ChatMessage, type: 'content' | 'report') => {
    setClients(prev => prev.map(c => {
      if (c.id === clientId) {
        if (type === 'content') {
          const items = (c.contentApprovalItems || []).map(i => {
            if (i.id === itemId) {
              return {
                ...i,
                messages: [...(i.messages || []), message],
                hasUnreadAgency: message.isAgency ? i.hasUnreadAgency : true,
                hasUnreadClient: message.isAgency ? true : i.hasUnreadClient
              };
            }
            return i;
          });
          return { ...c, contentApprovalItems: items };
        } else {
          const reports = (c.reports || []).map(r => {
            if (r.id === itemId) {
              return {
                ...r,
                messages: [...(r.messages || []), message],
                hasUnreadAgency: message.isAgency ? r.hasUnreadAgency : true,
                hasUnreadClient: message.isAgency ? true : r.hasUnreadClient
              };
            }
            return r;
          });
          return { ...c, reports };
        }
      }
      return c;
    }));
  };

  const handleUpdateContentStatus = (clientId: string, itemId: string, status: ApprovalStatus) => {
    setClients(prev => prev.map(c => {
      if (c.id === clientId) {
        const newData = (c.contentApprovalItems || []).map(i => i.id === itemId ? { ...i, generalStatus: status } : i);
        return { ...c, contentApprovalItems: newData };
      }
      return c;
    }));
  };

  const handleUpdateReportStatus = (clientId: string, reportId: string, status: ApprovalStatus) => {
    setClients(prev => prev.map(c => {
      if (c.id === clientId) {
        const newData = (c.reports || []).map(r => r.id === reportId ? { ...r, status } : r);
        return { ...c, reports: newData };
      }
      return c;
    }));
  };

  const selectedClient = clients.find(c => c.id === selectedClientId);

  // Splash enquanto os dados carregam do IndexedDB (assíncrono).
  const splash = (
    <div className="min-h-screen bg-[#FDFCFD] flex flex-col items-center justify-center gap-4">
      <div className="w-12 h-12 rounded-2xl bg-rose-600 flex items-center justify-center shadow-lg shadow-rose-200 animate-pulse">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
      </div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Carregando…</p>
    </div>
  );

  // 1) Link direto do portal do cliente — não exige login.
  if (portalSlug) {
    if (!hydrated) return splash;
    if (portalClient) {
    return (
      <ClientPortal
        client={portalClient}
        onUpdateBriefing={() => {}}
        onUpdateContentStatus={(iid, s) => handleUpdateContentStatus(portalClient.id, iid, s)}
        onUpdateReportStatus={(rid, s) => handleUpdateReportStatus(portalClient.id, rid, s)}
        onSendMessage={(iid, m, type) => handleSendMessage(portalClient.id, iid, m, type)}
        onMarkAsRead={(iid, type) => setClients(prev => prev.map(c => {
          if (c.id === portalClient.id) {
            if (type === 'content') {
              const items = (c.contentApprovalItems || []).map(x => x.id === iid ? { ...x, hasUnreadClient: false } : x);
              return { ...c, contentApprovalItems: items };
            } else {
              const reports = (c.reports || []).map(x => x.id === iid ? { ...x, hasUnreadClient: false } : x);
              return { ...c, reports };
            }
          }
          return c;
        }))}
        onAcceptTerms={() => setClients(prev => prev.map(c => c.id === portalClient.id ? { ...c, termsAccepted: true, termsAcceptedAt: new Date().toISOString() } : c))}
      />
    );
    }
    // Link de portal informado, mas o cliente não existe nestes dados.
    return (
      <div className="min-h-screen bg-[#FDFCFD] flex flex-col items-center justify-center gap-4 p-6 text-center">
        <div className="w-16 h-16 rounded-3xl bg-rose-50 text-rose-600 flex items-center justify-center">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        </div>
        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Portal não encontrado</h1>
        <p className="text-sm font-medium text-slate-500 max-w-sm">Confira o link recebido. Se precisar, fale com a Agência Impulsiona.</p>
      </div>
    );
  }

  // 2) Público (deslogado): site institucional na raiz, login em /login.
  if (!isLoggedIn) {
    if (path === '/login') {
      return <Login onLogin={handleLogin} onBackToSite={() => navigate('/')} />;
    }
    return <LandingPage onEnter={() => navigate('/login')} />;
  }

  // 3) App logado — aguarda a hidratação dos dados antes de renderizar.
  if (!hydrated) return splash;

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard onNavigate={setCurrentView} clientCount={clients.length} approvedCount={approvedCount} pendingCount={pendingCount} revisionCount={revisionCount} userProfile={userProfile} />;
      case 'client-list':
        return <ClientList clients={clients} onNavigate={setCurrentView} onBack={() => setCurrentView('dashboard')} onToggleStatus={() => {}} onViewDetails={(id) => { setSelectedClientId(id); setCurrentView('client-management'); }} />;
      case 'client-form':
        return <ClientForm initialData={selectedClient || undefined} onSave={handleSaveClient} onCancel={() => setCurrentView('client-list')} />;
      case 'client-management':
        return (
          <ClientManagement
            client={selectedClient || null}
            onBack={() => setCurrentView('client-list')}
            onEdit={(id) => setCurrentView('client-form')}
            onUpdateEvents={(events) => selectedClientId && setClients(prev => prev.map(c => c.id === selectedClientId ? { ...c, calendarEvents: events } : c))}
            onUpdateFinancial={(f) => selectedClientId && handleUpdateFinancialData(selectedClientId, f)}
            onDeleteFinancial={(fid) => selectedClientId && setClients(prev => prev.map(c => c.id === selectedClientId ? { ...c, financialData: c.financialData.filter(x => x.id !== fid) } : c))}
            onUpdateContentItem={(item) => selectedClientId && setClients(prev => prev.map(c => {
              if (c.id === selectedClientId) {
                const existing = c.contentApprovalItems || [];
                const idx = existing.findIndex(i => i.id === item.id);
                const newData = idx >= 0 ? existing.map(i => i.id === item.id ? item : i) : [...existing, item];
                return { ...c, contentApprovalItems: newData };
              }
              return c;
            }))}
            onDeleteContentItem={(iid) => selectedClientId && setClients(prev => prev.map(c => c.id === selectedClientId ? { ...c, contentApprovalItems: c.contentApprovalItems.filter(x => x.id !== iid) } : c))}
            onUpdateBriefing={() => {}}
            onUpdateReport={(report) => selectedClientId && setClients(prev => prev.map(c => {
              if (c.id === selectedClientId) {
                const existing = c.reports || [];
                const idx = existing.findIndex(r => r.id === report.id);
                const newData = idx >= 0 ? existing.map(r => r.id === report.id ? report : r) : [...existing, report];
                return { ...c, reports: newData };
              }
              return c;
            }))}
            onDeleteReport={(rid) => selectedClientId && setClients(prev => prev.map(c => c.id === selectedClientId ? { ...c, reports: (c.reports || []).filter(x => x.id !== rid) } : c))}
            onPreviewPortal={() => setCurrentView('client-portal')}
            onSendMessage={(iid, m, type) => selectedClientId && handleSendMessage(selectedClientId, iid, m, type)}
            onMarkAsRead={(iid, type) => selectedClientId && setClients(prev => prev.map(c => {
              if (c.id === selectedClientId) {
                if (type === 'content') {
                  const items = (c.contentApprovalItems || []).map(x => x.id === iid ? { ...x, hasUnreadAgency: false } : x);
                  return { ...c, contentApprovalItems: items };
                } else {
                  const reports = (c.reports || []).map(x => x.id === iid ? { ...x, hasUnreadAgency: false } : x);
                  return { ...c, reports };
                }
              }
              return c;
            }))}
          />
        );
      case 'client-portal':
        return selectedClient ? (
          <ClientPortal
            client={selectedClient}
            onUpdateBriefing={() => {}}
            onUpdateContentStatus={(iid, s) => handleUpdateContentStatus(selectedClient.id, iid, s)}
            onUpdateReportStatus={(rid, s) => handleUpdateReportStatus(selectedClient.id, rid, s)}
            onSendMessage={(iid, m, type) => handleSendMessage(selectedClient.id, iid, m, type)}
            onMarkAsRead={(iid, type) => setClients(prev => prev.map(c => {
              if (c.id === selectedClient.id) {
                if (type === 'content') {
                  const items = (c.contentApprovalItems || []).map(x => x.id === iid ? { ...x, hasUnreadClient: false } : x);
                  return { ...c, contentApprovalItems: items };
                } else {
                  const reports = (c.reports || []).map(x => x.id === iid ? { ...x, hasUnreadClient: false } : x);
                  return { ...c, reports };
                }
              }
              return c;
            }))}
            onAcceptTerms={() => setClients(prev => prev.map(c => c.id === selectedClient.id ? { ...c, termsAccepted: true, termsAcceptedAt: new Date().toISOString() } : c))}
            onBackToAgency={() => setCurrentView('client-management')}
          />
        ) : null;
      case 'approved-contents': return <ApprovedContents clients={clients} onBack={() => setCurrentView('dashboard')} />;
      case 'financial-overview': return <FinancialOverview clients={clients} onBack={() => setCurrentView('dashboard')} />;
      case 'pending-approvals': return <PendingApprovals clients={clients} onBack={() => setCurrentView('dashboard')} />;
      case 'revision-requests': return <RevisionRequests clients={clients} onBack={() => setCurrentView('dashboard')} />;
      default: return null;
    }
  };

  return (
    <div className={currentView === 'client-portal' ? '' : 'bg-slate-50 min-h-screen'}>
      {currentView === 'client-portal' ? renderView() : <Layout onLogout={handleLogout} userName={userProfile.name}>{renderView()}</Layout>}
    </div>
  );
};

export default App;
