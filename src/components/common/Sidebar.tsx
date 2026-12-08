import React from 'react';
import {
  LayoutDashboard,
  MapPin,
  Cpu,
  Radio,
  AlertOctagon,
  Search,
  Lock,
  FileKey,
  Calculator,
  Users,
  Clock,
  FileCheck2,
  Bot,
  Bell,
  ScrollText,
  Sliders,
  ChevronRight,
  ShieldCheck,
  EyeOff
} from 'lucide-react';
import { usePipeline } from '../../context/PipelineContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  collapsed,
  setCollapsed
}) => {
  const { alerts, currentUser } = usePipeline();

  const openAlertsCount = alerts.filter(a => a.status === 'OPEN').length;

  const navGroups = [
    {
      label: 'MONITORING & TELEMETRY',
      items: [
        { id: 'dashboard', label: 'Overview Dashboard', icon: LayoutDashboard },
        { id: 'map', label: 'Live Pipeline Map', icon: MapPin },
        { id: 'sensors', label: 'Sensor Monitoring', icon: Radio },
        { id: 'edge', label: 'Edge Nodes', icon: Cpu }
      ]
    },
    {
      label: 'ANOMALY & SAFETY',
      items: [
        { id: 'leak-detection', label: 'Leak Detection', icon: AlertOctagon },
        { id: 'investigation', label: 'Anomaly Investigation', icon: Search },
        { id: 'alerts', label: 'Alerts & Notifications', icon: Bell, badge: openAlertsCount > 0 ? openAlertsCount : undefined }
      ]
    },
    {
      label: 'CRYPTOGRAPHY & PRIVACY',
      items: [
        { id: 'security', label: 'Security Architecture', icon: Lock },
        { id: 'sse-search', label: 'Encrypted Data Search', icon: FileKey },
        { id: 'privacy-analytics', label: 'Privacy Analytics (FE/HE)', icon: Calculator },
        { id: 'privacy-guard', label: 'Location & GPS Privacy', icon: EyeOff }
      ]
    },
    {
      label: 'ACCESS & GOVERNANCE',
      items: [
        { id: 'roles', label: 'User & Role RBAC', icon: Users },
        { id: 'contractor', label: 'Contractor Access (PRE)', icon: Clock },
        { id: 'regulator', label: 'Regulator Reports (JWT)', icon: FileCheck2 },
        { id: 'robot', label: 'Inspection Robots', icon: Bot },
        { id: 'audit', label: 'Immutable Audit Logs', icon: ScrollText },
        { id: 'settings', label: 'System Settings', icon: Sliders }
      ]
    }
  ];

  return (
    <aside
      className={`shrink-0 transition-all duration-200 border-r border-slate-800 bg-[#090e1a] flex flex-col justify-between ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      <div className="overflow-y-auto py-3 px-2">
        {/* Toggle Collapse Button */}
        <div className="flex items-center justify-between px-2 mb-3">
          {!collapsed && (
            <span className="text-[11px] font-mono tracking-wider text-slate-400">
              INDUSTRIAL CONSOLE
            </span>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors ml-auto"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <ChevronRight className={`w-4 h-4 transition-transform ${collapsed ? '' : 'rotate-180'}`} />
          </button>
        </div>

        {/* Navigation Groups */}
        <div className="space-y-4">
          {navGroups.map((group, gIdx) => (
            <div key={gIdx}>
              {!collapsed && (
                <div className="text-[10px] font-semibold text-slate-400 tracking-wider px-2 py-1">
                  {group.label}
                </div>
              )}
              <div className="space-y-0.5">
                {group.items.map(item => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded text-xs transition-colors group relative ${
                        isActive
                          ? 'bg-blue-900/30 text-blue-300 font-semibold border-l-2 border-blue-500'
                          : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                      }`}
                      title={collapsed ? item.label : undefined}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-400' : 'text-slate-400 group-hover:text-slate-300'}`} />
                      {!collapsed && (
                        <span className="truncate flex-1 text-left">{item.label}</span>
                      )}
                      {!collapsed && item.badge !== undefined && (
                        <span className="px-1.5 py-0.2 text-[10px] font-mono font-bold rounded-full bg-red-900/60 border border-red-700 text-red-300">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* User Context Footer in Sidebar */}
      {!collapsed ? (
        <div className="p-3 border-t border-slate-800/80 bg-[#070b14]">
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-[11px] font-medium text-slate-300 truncate">
              {currentUser.name}
            </span>
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
            <span>ROLE: {currentUser.role.toUpperCase()}</span>
            <span>CLR-{currentUser.clearanceLevel}</span>
          </div>
        </div>
      ) : (
        <div className="p-2 border-t border-slate-800 text-center">
          <ShieldCheck className="w-4 h-4 text-emerald-400 mx-auto" />
        </div>
      )}
    </aside>
  );
};
