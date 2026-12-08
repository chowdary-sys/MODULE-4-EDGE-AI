import React, { useState } from 'react';
import { usePipeline } from '../../context/PipelineContext';
import {
  Activity,
  AlertTriangle,
  Cpu,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Zap,
  RotateCcw,
  Volume2,
  Gauge,
  Lock,
  ChevronRight,
  TrendingDown,
  Layers
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
  CartesianGrid
} from 'recharts';
import { PipelineSegmentId } from '../../types/pipeline';

interface OverviewDashboardProps {
  onNavigate: (tab: string) => void;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({ onNavigate }) => {
  const {
    segments,
    sensors,
    edgeNodes,
    alerts,
    auditLogs,
    simulateLeak,
    simulatePoisoning,
    restoreNominal,
    selectedSegmentId,
    setSelectedSegmentId
  } = usePipeline();

  const [chartMetric, setChartMetric] = useState<'pressure' | 'acoustic'>('pressure');

  // Computed summary metrics
  const totalSegments = segments.length;
  const activeSensors = sensors.filter(s => s.status === 'ONLINE').length;
  const healthySegments = segments.filter(s => s.status === 'NOMINAL').length;
  const suspectedLeaks = segments.filter(s => s.status === 'CRITICAL' || s.status === 'SUSPECTED_LEAK').length;
  const criticalAlerts = alerts.filter(a => a.severity === 'CRITICAL' && a.status === 'OPEN').length;
  const activeEdgeNodes = edgeNodes.filter(n => n.status === 'ACTIVE').length;
  const unauthorizedAttempts = auditLogs.filter(l => l.outcome === 'DENIED' || l.outcome === 'TAMPER_DETECTED').length;
  const poisoningIncidents = sensors.filter(s => s.isPoisoned).length;

  // Chart data simulating recent 12 timeline points across segments
  const timelineData = [
    { time: '03:00', segA: 72.4, segB: 73.8, segC: 70.5, segD: 68.2, acousticA: 29.4, acousticB: 31.2, acousticC: 30.8, acousticD: 33.1 },
    { time: '03:05', segA: 72.5, segB: 73.9, segC: 70.6, segD: 68.1, acousticA: 29.2, acousticB: 31.0, acousticC: 31.1, acousticD: 32.9 },
    { time: '03:10', segA: 72.3, segB: 73.7, segC: 70.4, segD: 68.3, acousticA: 29.8, acousticB: 31.5, acousticC: 30.5, acousticD: 33.4 },
    { time: '03:15', segA: 72.6, segB: 73.8, segC: 70.5, segD: 68.0, acousticA: 29.1, acousticB: 31.1, acousticC: 30.7, acousticD: 32.8 },
    { time: '03:20', segA: 72.4, segB: segments.find(s => s.id === 'SEG-B')?.currentPressure || 73.8, segC: 70.5, segD: 68.2, acousticA: 29.4, acousticB: segments.find(s => s.id === 'SEG-B')?.acousticLevelDb || 31.2, acousticC: 30.8, acousticD: 33.1 }
  ];

  const overallCondition = suspectedLeaks > 0
    ? { text: 'CRITICAL LEAK ANOMALY DETECTED', color: 'border-red-600 bg-red-950/40 text-red-400', badge: 'bg-red-900 text-red-200' }
    : poisoningIncidents > 0
    ? { text: 'SENSOR DATA POISONING DETECTED', color: 'border-amber-600 bg-amber-950/40 text-amber-400', badge: 'bg-amber-900 text-amber-200' }
    : { text: 'ALL PIPELINE SECTORS NOMINAL', color: 'border-emerald-600/60 bg-emerald-950/20 text-emerald-400', badge: 'bg-emerald-900 text-emerald-200' };

  return (
    <div className="space-y-5">
      {/* Top Banner: Condition Status & Quick Actions */}
      <div className={`p-4 rounded-lg border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${overallCondition.color}`}>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded bg-black/40">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold tracking-wide uppercase">Operating Condition</span>
              <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-semibold ${overallCondition.badge}`}>
                {suspectedLeaks > 0 ? 'STATUS RED' : poisoningIncidents > 0 ? 'STATUS YELLOW' : 'STATUS GREEN'}
              </span>
            </div>
            <div className="text-sm font-semibold text-white tracking-tight">{overallCondition.text}</div>
          </div>
        </div>

        {/* Quick Simulation Scenario Injections */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] text-slate-400 font-mono hidden xl:inline">DEMO INJECTIONS:</span>
          <button
            onClick={() => simulateLeak('SEG-B')}
            className="px-2.5 py-1.5 text-xs font-medium rounded bg-red-900/60 hover:bg-red-800 text-red-200 border border-red-700/60 transition-colors"
          >
            Simulate Leak (Seg B)
          </button>
          <button
            onClick={() => simulatePoisoning('S-C02')}
            className="px-2.5 py-1.5 text-xs font-medium rounded bg-amber-900/60 hover:bg-amber-800 text-amber-200 border border-amber-700/60 transition-colors"
          >
            Simulate Poisoning (S-C02)
          </button>
          <button
            onClick={restoreNominal}
            className="px-2.5 py-1.5 text-xs font-medium rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Nominal
          </button>
        </div>
      </div>

      {/* 8 Summary Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-lg bg-[#0e1424] border border-slate-800 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-medium">Pipeline Segments</span>
            <Layers className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-xl font-bold font-mono text-white tabular-nums">{totalSegments}</div>
          <div className="text-[11px] text-slate-500 mt-1">450 km continuous line</div>
        </div>

        <div className="p-3.5 rounded-lg bg-[#0e1424] border border-slate-800 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-medium">Active Sensors</span>
            <Radio className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-bold font-mono text-white tabular-nums">
            {activeSensors} <span className="text-xs font-normal text-slate-400">/ {sensors.length}</span>
          </div>
          <div className="text-[11px] text-emerald-400/90 mt-1">HMAC signatures verified</div>
        </div>

        <div className="p-3.5 rounded-lg bg-[#0e1424] border border-slate-800 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-medium">Healthy Segments</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-bold font-mono text-white tabular-nums">
            {healthySegments} <span className="text-xs font-normal text-slate-400">/ {totalSegments}</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Nominal hydraulic pressure</div>
        </div>

        <div className="p-3.5 rounded-lg bg-[#0e1424] border border-slate-800 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-medium">Suspected Leaks</span>
            <AlertTriangle className={`w-4 h-4 ${suspectedLeaks > 0 ? 'text-red-400' : 'text-slate-400'}`} />
          </div>
          <div className={`text-xl font-bold font-mono tabular-nums ${suspectedLeaks > 0 ? 'text-red-400' : 'text-white'}`}>
            {suspectedLeaks}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Acoustic &amp; pressure drops</div>
        </div>

        <div className="p-3.5 rounded-lg bg-[#0e1424] border border-slate-800 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-medium">Critical Alerts</span>
            <ShieldAlert className={`w-4 h-4 ${criticalAlerts > 0 ? 'text-red-400' : 'text-slate-400'}`} />
          </div>
          <div className={`text-xl font-bold font-mono tabular-nums ${criticalAlerts > 0 ? 'text-red-400' : 'text-white'}`}>
            {criticalAlerts}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Immediate intervention</div>
        </div>

        <div className="p-3.5 rounded-lg bg-[#0e1424] border border-slate-800 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-medium">Active Edge Nodes</span>
            <Cpu className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-xl font-bold font-mono text-white tabular-nums">
            {activeEdgeNodes} <span className="text-xs font-normal text-slate-400">/ {edgeNodes.length}</span>
          </div>
          <div className="text-[11px] text-cyan-400/90 mt-1">~3.8 ms local inference</div>
        </div>

        <div className="p-3.5 rounded-lg bg-[#0e1424] border border-slate-800 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-medium">Access Violations</span>
            <Lock className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-xl font-bold font-mono text-white tabular-nums">{unauthorizedAttempts}</div>
          <div className="text-[11px] text-slate-500 mt-1">ABE/PRE policies enforced</div>
        </div>

        <div className="p-3.5 rounded-lg bg-[#0e1424] border border-slate-800 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-medium">Poisoning Incidents</span>
            <Zap className={`w-4 h-4 ${poisoningIncidents > 0 ? 'text-amber-400' : 'text-slate-400'}`} />
          </div>
          <div className={`text-xl font-bold font-mono tabular-nums ${poisoningIncidents > 0 ? 'text-amber-400' : 'text-white'}`}>
            {poisoningIncidents}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Spatial correlation checks</div>
        </div>
      </div>

      {/* Interactive Pipeline Segment Quick Strip */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-sm font-semibold text-white">Pipeline Segments Status &amp; Telemetry</h2>
            <p className="text-xs text-slate-400">Select any segment to inspect sensor arrays and edge nodes</p>
          </div>
          <button
            onClick={() => onNavigate('map')}
            className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 font-medium"
          >
            View Topological Map <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {segments.map(seg => {
            const isSelected = selectedSegmentId === seg.id;
            const isCritical = seg.status === 'CRITICAL';
            const isWarning = seg.status === 'WARNING';
            const statusColor = isCritical
              ? 'border-red-500 bg-red-950/20'
              : isWarning
              ? 'border-amber-500 bg-amber-950/20'
              : 'border-slate-800 hover:border-slate-700 bg-[#090d18]';

            return (
              <div
                key={seg.id}
                onClick={() => setSelectedSegmentId(isSelected ? null : seg.id)}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${statusColor} ${isSelected ? 'ring-2 ring-blue-500' : ''}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-white font-mono">{seg.id}</span>
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-semibold ${
                      isCritical
                        ? 'bg-red-900 text-red-200'
                        : isWarning
                        ? 'bg-amber-900 text-amber-200'
                        : 'bg-emerald-950 text-emerald-300'
                    }`}
                  >
                    {seg.status}
                  </span>
                </div>
                <div className="text-xs text-slate-300 font-medium truncate mb-2">{seg.name.split(':')[1]}</div>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Pressure:</span>
                    <span className="font-mono text-white tabular-nums font-semibold">
                      {seg.currentPressure} bar
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Edge Average:</span>
                    <span className="font-mono text-cyan-400 tabular-nums">
                      {seg.averagePressure} bar
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Acoustic:</span>
                    <span className={`font-mono tabular-nums ${seg.acousticLevelDb > 45 ? 'text-red-400 font-bold' : 'text-slate-300'}`}>
                      {seg.acousticLevelDb} dB
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Anomaly Score:</span>
                    <span className={`font-mono tabular-nums ${seg.latestAnomalyScore > 50 ? 'text-red-400 font-bold' : 'text-emerald-400'}`}>
                      {seg.latestAnomalyScore}/100
                    </span>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Km {seg.startKm}-{seg.endKm}</span>
                  <span className="font-mono text-slate-500">{seg.edgeNodeId}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Trend Charts & Edge Node Health */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Real-time Telemetry Trend Chart */}
        <div className="lg:col-span-2 p-4 rounded-lg bg-[#0e1424] border border-slate-800">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-semibold text-white">Live Dynamic Hydraulic &amp; Acoustic Stream</h2>
              <p className="text-xs text-slate-400">Continuous sampling synchronized with edge compute nodes</p>
            </div>
            <div className="flex items-center gap-1 bg-slate-900 p-1 rounded border border-slate-800">
              <button
                onClick={() => setChartMetric('pressure')}
                className={`px-2.5 py-1 text-xs rounded transition-colors ${
                  chartMetric === 'pressure' ? 'bg-blue-600 text-white font-medium' : 'text-slate-400 hover:text-white'
                }`}
              >
                Pressure (bar)
              </button>
              <button
                onClick={() => setChartMetric('acoustic')}
                className={`px-2.5 py-1 text-xs rounded transition-colors ${
                  chartMetric === 'acoustic' ? 'bg-blue-600 text-white font-medium' : 'text-slate-400 hover:text-white'
                }`}
              >
                Acoustic (dB)
              </button>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartMetric === 'pressure' ? (
                <LineChart data={timelineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="time" stroke="#64748b" textAnchor="end" fontSize={11} />
                  <YAxis domain={[50, 85]} stroke="#64748b" fontSize={11} unit=" bar" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0d1322', borderColor: '#334155', borderRadius: '6px', fontSize: '12px' }}
                  />
                  <Line type="monotone" dataKey="segA" name="Seg A (Keystone)" stroke="#3b82f6" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="segB" name="Seg B (Alpine)" stroke="#ef4444" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="segC" name="Seg C (River)" stroke="#10b981" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="segD" name="Seg D (Coastal)" stroke="#eab308" strokeWidth={2} dot={false} />
                </LineChart>
              ) : (
                <AreaChart data={timelineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={11} />
                  <YAxis domain={[20, 80]} stroke="#64748b" fontSize={11} unit=" dB" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0d1322', borderColor: '#334155', borderRadius: '6px', fontSize: '12px' }}
                  />
                  <Area type="monotone" dataKey="acousticB" name="Seg B Acoustic" stroke="#ef4444" fill="#ef4444" fillOpacity={0.2} />
                  <Area type="monotone" dataKey="acousticA" name="Seg A Acoustic" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 px-1 font-mono">
            <span>Normal Pressure Range: 68.0 - 78.0 bar</span>
            <span>Acoustic Leak Threshold: &gt; 45.0 dB</span>
          </div>
        </div>

        {/* Edge Processing Architecture Card */}
        <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-semibold text-white">Edge Computing Pipeline</h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                DISTRIBUTED
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Local telemetry aggregation prevents cloud bottleneck and preserves privacy of exact sensor readings.
            </p>

            <div className="space-y-3">
              <div className="p-2.5 rounded bg-slate-900/80 border border-slate-800">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Local Edge Latency:</span>
                  <span className="font-mono text-emerald-400 font-bold">~3.8 ms</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Central Cloud Latency:</span>
                  <span className="font-mono text-slate-400">~185.0 ms</span>
                </div>
                <div className="text-[10px] text-emerald-400/80 mt-1 font-mono">
                  48.6x faster leak reaction time
                </div>
              </div>

              <div className="p-2.5 rounded bg-slate-900/80 border border-slate-800">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Raw Sensor Data Ingest:</span>
                  <span className="font-mono text-white">51,200 samples/s</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Transferred to Dashboard:</span>
                  <span className="font-mono text-cyan-400 font-bold">Digest &amp; Anomaly Only</span>
                </div>
                <div className="text-[10px] text-cyan-400 mt-1 font-mono">
                  94.4% network bandwidth reduction
                </div>
              </div>

              <div className="p-2.5 rounded bg-slate-900/80 border border-slate-800">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">DTLS 1.3 Encryption:</span>
                  <span className="font-mono text-blue-400 font-semibold">Active &amp; Verified</span>
                </div>
                <div className="flex justify-between text-xs mt-1">
                  <span className="text-slate-400">PUF Sensor Auth:</span>
                  <span className="font-mono text-emerald-400 font-semibold">24/24 Verified</span>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('edge')}
            className="w-full mt-4 py-2 text-xs font-medium text-center rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors flex items-center justify-center gap-1.5"
          >
            Manage Edge Compute Nodes <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
