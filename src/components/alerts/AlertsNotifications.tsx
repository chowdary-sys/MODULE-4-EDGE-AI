import React, { useState } from 'react';
import { usePipeline } from '../../context/PipelineContext';
import {
  Bell,
  AlertTriangle,
  AlertOctagon,
  ShieldAlert,
  CheckCircle2,
  Filter,
  Search,
  Check,
  RotateCcw,
  Volume2,
  TrendingDown
} from 'lucide-react';
import { AlertSeverity, AlertStatus } from '../../types/pipeline';

export const AlertsNotifications: React.FC = () => {
  const {
    alerts,
    acknowledgeAlert,
    resolveAlert,
    isolateValve,
    currentUser
  } = usePipeline();

  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const filtered = alerts.filter(a => {
    if (severityFilter !== 'ALL' && a.severity !== severityFilter) return false;
    if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
    if (searchTerm && !a.title.toLowerCase().includes(searchTerm.toLowerCase()) && !a.id.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-red-400" />
            <h2 className="text-sm font-semibold text-white">Alerts &amp; Real-Time Incident Notifications</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Prioritized notifications for negative pressure waves, acoustic hydrophone peaks, data poisoning attempts, and cryptographic verification anomalies.
          </p>
        </div>

        <div className="text-xs font-mono text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded">
          Total Alerts: <strong className="text-white">{alerts.length}</strong> (
          <span className="text-red-400 font-bold">{alerts.filter(a => a.severity === 'CRITICAL').length} Critical</span>)
        </div>
      </div>

      {/* Filters Bar */}
      <div className="p-3.5 rounded-lg bg-[#0e1424] border border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search alerts by title or ID..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 text-[11px]">Severity:</span>
            <select
              value={severityFilter}
              onChange={e => setSeverityFilter(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-slate-200 rounded px-2 py-1 text-xs focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">Critical (Rupture/Drop)</option>
              <option value="WARNING">Warning (Acoustic/Poison)</option>
              <option value="INFO">Informational</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 text-[11px]">Status:</span>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-slate-200 rounded px-2 py-1 text-xs focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="OPEN">Open (Requires Action)</option>
              <option value="ACKNOWLEDGED">Acknowledged</option>
              <option value="RESOLVED">Resolved</option>
            </select>
          </div>
        </div>
      </div>

      {/* Alerts Stream */}
      <div className="space-y-3">
        {filtered.map(alert => {
          const isCritical = alert.severity === 'CRITICAL';
          const isWarning = alert.severity === 'WARNING';

          return (
            <div
              key={alert.id}
              className={`p-4 rounded-lg border transition-all ${
                isCritical
                  ? 'bg-red-950/20 border-red-700/80 shadow-md shadow-red-950/40'
                  : isWarning
                  ? 'bg-amber-950/20 border-amber-700/60'
                  : 'bg-[#0e1424] border-slate-800'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono font-bold text-xs text-white">{alert.id}</span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                      isCritical
                        ? 'bg-red-900 text-red-200'
                        : isWarning
                        ? 'bg-amber-900 text-amber-200'
                        : 'bg-blue-900 text-blue-200'
                    }`}
                  >
                    {alert.severity}
                  </span>
                  <span className="text-xs font-mono font-semibold text-cyan-400">
                    {alert.segmentId}
                  </span>
                  {alert.sensorId && (
                    <span className="text-xs font-mono text-slate-400">({alert.sensorId})</span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-mono text-slate-400">
                    Score: <strong className={alert.anomalyScore > 80 ? 'text-red-400' : 'text-amber-400'}>{alert.anomalyScore}/100</strong>
                  </span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded font-semibold ${
                      alert.status === 'RESOLVED'
                        ? 'bg-emerald-950 text-emerald-300'
                        : alert.status === 'ACKNOWLEDGED'
                        ? 'bg-blue-950 text-blue-300'
                        : 'bg-red-950 text-red-300'
                    }`}
                  >
                    {alert.status}
                  </span>
                </div>
              </div>

              <div className="text-sm font-bold text-white mb-1">{alert.title}</div>
              <p className="text-xs text-slate-300 mb-2 leading-relaxed">{alert.explanation}</p>

              <div className="p-2.5 rounded bg-black/40 border border-slate-800 text-xs text-slate-300 mb-3 font-mono text-[11px]">
                <span className="text-blue-400 font-sans font-semibold block mb-0.5">RECOMMENDED ACTION:</span>
                {alert.recommendedAction}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80 text-xs">
                <span className="text-[11px] text-slate-500 font-mono">
                  Timestamp: {new Date(alert.timestamp).toLocaleString()} {alert.acknowledgedBy ? `· Ack by ${alert.acknowledgedBy}` : ''}
                </span>

                <div className="flex items-center gap-2">
                  {isCritical && (
                    <button
                      onClick={() => isolateValve(alert.segmentId)}
                      className="px-2.5 py-1 rounded text-xs font-semibold bg-red-900 hover:bg-red-800 text-red-100 border border-red-700 transition-colors"
                    >
                      Trip Isolation Valve
                    </button>
                  )}
                  {alert.status === 'OPEN' && (
                    <button
                      onClick={() => acknowledgeAlert(alert.id)}
                      className="px-2.5 py-1 rounded text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                    >
                      Acknowledge
                    </button>
                  )}
                  {alert.status !== 'RESOLVED' && (
                    <button
                      onClick={() => resolveAlert(alert.id)}
                      className="px-2.5 py-1 rounded text-xs font-medium bg-emerald-950 hover:bg-emerald-900 text-emerald-200 border border-emerald-800 transition-colors"
                    >
                      Resolve &amp; Close
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
