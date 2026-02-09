
import React, { useState, useMemo, useEffect } from 'react';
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
import { ViewType, Client, CalendarEvent, FinancialData, ContentItem, BriefingData, ReportItem, ApprovalStatus, ChatMessage } from './types';
import { Layout } from './components/Layout';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userProfile, setUserProfile] = useState<{ name: string; isFemale: boolean }>({ name: '', isFemale: false });
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);

  // Lógica de Link Personalizado do Portal
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const portalSlug = params.get('p');
    
    if (portalSlug && clients.length > 0) {
      const client = clients.find(c => c.name.toLowerCase().replace(/\s+/g, '-') === portalSlug);
      if (client) {
        setSelectedClientId(client.id);
        setCurrentView('client-portal');
        setIsLoggedIn(true);
      }
    }
  }, [clients]);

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

  const handleLogin = (email: string) => {
    const localPart = email.split('@')[0];
    const firstName = localPart.split(/[._-]/)[0];
    const formattedName = firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase();
    const isFemale = ['a', 'ia', 'essa'].some(ending => firstName.toLowerCase().endsWith(ending));
    setUserProfile({ name: formattedName, isFemale });
    setIsLoggedIn(true);
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentView('dashboard');
    setSelectedClientId(null);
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

  if (!isLoggedIn) return <Login onLogin={handleLogin} />;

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
