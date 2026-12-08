import React, { useState } from 'react';
import { usePipeline } from '../../context/PipelineContext';
import {
  Shield,
  Activity,
  Play,
  Pause,
  UserCheck,
  ChevronDown,
  AlertTriangle,
  RotateCcw
} from 'lucide-react';
import { UserRole } from '../../types/pipeline';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab }) => {
  const {
    currentUser,
    switchUser,
    isLiveStreaming,
    toggleLiveStreaming,
    alerts,
    restoreNominal
  } = usePipeline();

  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const openCriticalAlerts = alerts.filter(a => a.severity === 'CRITICAL' && a.status === 'OPEN').length;

  const roleLabels: Record<UserRole, { title: string; color: string; desc: string }> = {
    operator: { title: 'Pipeline Operator', color: 'text-emerald-400 bg-emerald-950/40 border-emerald-800', desc: 'Full SCADA view' },
    engineer: { title: 'Pipeline Engineer', color: 'text-blue-400 bg-blue-950/40 border-blue-800', desc: 'Assigned segs, ABE/FE' },
    contractor: { title: 'Field Contractor', color: 'text-amber-400 bg-amber-950/40 border-amber-800', desc: 'Time-bound, obfuscated' },
    regulator: { title: 'Safety Regulator', color: 'text-purple-400 bg-purple-950/40 border-purple-800', desc: 'JWT compliance audit' },
    robot: { title: 'Inspection Robot', color: 'text-cyan-400 bg-cyan-950/40 border-cyan-800', desc: 'Restricted machine context' }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#080c15]/95 backdrop-blur-md border-b border-slate-800/80 px-4 lg:px-6 py-2.5">
      <div className="flex items-center justify-between gap-4 lg:gap-8 max-w-[1600px] mx-auto">
        {/* Zone 1: Single text element wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 rounded bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-sm shadow-blue-500/20">
            <Shield className="w-5 h-5 text-blue-100" />
          </div>
          <button
            onClick={() => setActiveTab('dashboard')}
            className="text-left font-bold text-lg tracking-tight text-white hover:text-blue-400 transition-colors whitespace-nowrap"
          >
            PipelineGuard
          </button>
          <span className="hidden sm:inline-block text-[11px] font-mono text-slate-400 border border-slate-800 rounded px-1.5 py-0.5 bg-slate-900/50">
            SIMULATED DEMO
          </span>
        </div>

        {/* Zone 2: 4-5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-5 text-xs font-medium text-slate-300">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`transition-colors whitespace-nowrap hover:text-white ${activeTab === 'dashboard' ? 'text-blue-400 font-semibold' : ''}`}
          >
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('map')}
            className={`transition-colors whitespace-nowrap hover:text-white ${activeTab === 'map' ? 'text-blue-400 font-semibold' : ''}`}
          >
            Pipeline Map
          </button>
          <button
            onClick={() => setActiveTab('sensors')}
            className={`transition-colors whitespace-nowrap hover:text-white ${activeTab === 'sensors' ? 'text-blue-400 font-semibold' : ''}`}
          >
            Sensors
          </button>
          <button
            onClick={() => setActiveTab('edge')}
            className={`transition-colors whitespace-nowrap hover:text-white ${activeTab === 'edge' ? 'text-blue-400 font-semibold' : ''}`}
          >
            Edge Nodes
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`transition-colors whitespace-nowrap hover:text-white ${activeTab === 'security' ? 'text-blue-400 font-semibold' : ''}`}
          >
            Security Architecture
          </button>
        </nav>

        {/* Zone 3: 1 primary action lockup with controls & role switcher */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Live telemetry streaming toggle */}
          <button
            onClick={toggleLiveStreaming}
            title={isLiveStreaming ? 'Pause live sensor data ticks' : 'Resume live sensor data ticks'}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-mono border transition-colors ${
              isLiveStreaming
                ? 'bg-emerald-950/40 border-emerald-800/80 text-emerald-400 hover:bg-emerald-900/40'
                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            {isLiveStreaming ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">LIVE STREAM</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">PAUSED</span>
              </>
            )}
          </button>

          {/* Quick reset if critical anomaly active */}
          {openCriticalAlerts > 0 && (
            <button
              onClick={restoreNominal}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-red-950/60 border border-red-800/80 text-red-300 hover:bg-red-900/60 rounded text-xs font-medium transition-colors"
              title="Reset all pipeline parameters to nominal"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset Baseline</span>
            </button>
          )}

          {/* RBAC Role Switcher */}
          <div className="relative">
            <button
              onClick={() => setRoleDropdownOpen(prev => !prev)}
              className="flex items-center gap-2 px-2.5 py-1.5 bg-slate-900/90 hover:bg-slate-800 border border-slate-700 rounded text-xs transition-colors"
            >
              <UserCheck className="w-3.5 h-3.5 text-blue-400" />
              <div className="text-left hidden sm:block">
                <span className="text-[10px] text-slate-400 block leading-none">Role Access</span>
                <span className="font-semibold text-slate-200 block truncate max-w-[130px]">
                  {currentUser.name.split(' ')[0]} ({currentUser.role})
                </span>
              </div>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {roleDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-[#0d1322] border border-slate-700 rounded-lg shadow-xl shadow-black/60 p-2 z-50 text-xs">
                <div className="px-2 py-1.5 border-b border-slate-800 mb-1">
                  <div className="text-[11px] font-semibold text-slate-400">SELECT ACTIVE ACCESS ROLE</div>
                  <div className="text-[10px] text-slate-500">Enforces backend RBAC &amp; attribute verification</div>
                </div>
                <div className="space-y-1">
                  {(['operator', 'engineer', 'contractor', 'regulator', 'robot'] as UserRole[]).map(role => {
                    const info = roleLabels[role];
                    const isSelected = currentUser.role === role;
                    return (
                      <button
                        key={role}
                        onClick={() => {
                          const targetMap: Record<UserRole, string> = {
                            operator: 'usr-op-01',
                            engineer: 'usr-eng-02',
                            contractor: 'usr-ctr-03',
                            regulator: 'usr-reg-04',
                            robot: 'usr-bot-05'
                          };
                          switchUser(targetMap[role]);
                          setRoleDropdownOpen(false);
                        }}
                        className={`w-full text-left px-2.5 py-2 rounded flex flex-col gap-0.5 transition-colors ${
                          isSelected
                            ? 'bg-slate-800 border border-blue-500/40'
                            : 'hover:bg-slate-800/60'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-200 capitalize">{role}</span>
                          <span className={`text-[10px] px-1.5 py-0.2 rounded border ${info.color}`}>
                            {info.title}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400">{info.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
