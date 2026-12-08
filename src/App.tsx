import React, { useState } from 'react';
import { PipelineProvider } from './context/PipelineContext';
import { Header } from './components/common/Header';
import { Sidebar } from './components/common/Sidebar';
import { OverviewDashboard } from './components/dashboard/OverviewDashboard';
import { LivePipelineMap } from './components/pipeline/LivePipelineMap';
import { SensorMonitoring } from './components/sensors/SensorMonitoring';
import { EdgeNodeManagement } from './components/edge/EdgeNodeManagement';
import { LeakAnomalyDetection } from './components/detection/LeakAnomalyDetection';
import { SecurityArchitecture } from './components/crypto/SecurityArchitecture';
import { EncryptedDataSearch } from './components/crypto/EncryptedDataSearch';
import { PrivacyPreservingAnalytics } from './components/crypto/PrivacyPreservingAnalytics';
import { PrivacyProtection } from './components/privacy/PrivacyProtection';
import { UserRoleManagement } from './components/roles/UserRoleManagement';
import { ContractorAccess } from './components/contractor/ContractorAccess';
import { RegulatorReports } from './components/regulator/RegulatorReports';
import { InspectionRobotManager } from './components/robot/InspectionRobotManager';
import { AlertsNotifications } from './components/alerts/AlertsNotifications';
import { AuditLogsViewer } from './components/audit/AuditLogsViewer';
import { SystemSettings } from './components/settings/SystemSettings';

export function AppContent() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);

  const renderActiveSection = () => {
    switch (activeTab) {
      case 'dashboard':
        return <OverviewDashboard onNavigate={setActiveTab} />;
      case 'map':
        return <LivePipelineMap onNavigate={setActiveTab} />;
      case 'sensors':
        return <SensorMonitoring />;
      case 'edge':
        return <EdgeNodeManagement />;
      case 'leak-detection':
      case 'investigation':
        return <LeakAnomalyDetection onNavigate={setActiveTab} />;
      case 'security':
        return <SecurityArchitecture />;
      case 'sse-search':
        return <EncryptedDataSearch />;
      case 'privacy-analytics':
        return <PrivacyPreservingAnalytics />;
      case 'privacy-guard':
        return <PrivacyProtection />;
      case 'roles':
        return <UserRoleManagement />;
      case 'contractor':
        return <ContractorAccess />;
      case 'regulator':
        return <RegulatorReports />;
      case 'robot':
        return <InspectionRobotManager />;
      case 'alerts':
        return <AlertsNotifications />;
      case 'audit':
        return <AuditLogsViewer />;
      case 'settings':
        return <SystemSettings />;
      default:
        return <OverviewDashboard onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#080c15] text-slate-200 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Navigation Bar complying with Top Bar Contract */}
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Container with Sidebar + Content */}
      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          collapsed={sidebarCollapsed}
          setCollapsed={setSidebarCollapsed}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto w-full">
          {renderActiveSection()}

          {/* Academic / Industrial Research Demo Footer */}
          <footer className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-400">PipelineGuard</span>
              <span>· Intelligent Oil Pipeline Monitoring &amp; Cryptographic Leak Detection</span>
            </div>
            <div className="flex items-center gap-4 text-[11px] font-mono">
              <span>DEMONSTRATION RUNTIME (SYNTHETIC SENSORS)</span>
              <span>DTLS 1.3 / AES-256-GCM / CP-ABE / PRE / FE</span>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <PipelineProvider>
      <AppContent />
    </PipelineProvider>
  );
}
