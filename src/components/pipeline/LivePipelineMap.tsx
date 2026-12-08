import React, { useState } from 'react';
import { usePipeline } from '../../context/PipelineContext';
import {
  MapPin,
  AlertTriangle,
  Radio,
  Cpu,
  Layers,
  Filter,
  Activity,
  Sliders,
  CheckCircle2,
  XCircle,
  TrendingDown,
  Volume2,
  Lock,
  ArrowRight
} from 'lucide-react';
import { PipelineSegmentId, SegmentStatus, SensorType } from '../../types/pipeline';

interface LivePipelineMapProps {
  onNavigate: (tab: string) => void;
}

export const LivePipelineMap: React.FC<LivePipelineMapProps> = ({ onNavigate }) => {
  const {
    segments,
    sensors,
    edgeNodes,
    selectedSegmentId,
    setSelectedSegmentId,
    isolateValve,
    simulateLeak,
    restoreNominal
  } = usePipeline();

  const [filterSegment, setFilterSegment] = useState<string>('ALL');
  const [filterSensorType, setFilterSensorType] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  const activeSegment = segments.find(s => s.id === (selectedSegmentId || 'SEG-B')) || segments[0];

  const filteredSensors = sensors.filter(sensor => {
    if (filterSegment !== 'ALL' && sensor.segmentId !== filterSegment) return false;
    if (filterSensorType !== 'ALL' && sensor.type !== filterSensorType) return false;
    if (filterStatus !== 'ALL' && sensor.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Top Filter and Controls Bar */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-blue-400" />
          <span className="text-xs font-semibold text-white tracking-wide">MAP &amp; TELEMETRY FILTERS:</span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          {/* Segment Selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 text-[11px]">Segment:</span>
            <select
              value={filterSegment}
              onChange={e => setFilterSegment(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-slate-200 rounded px-2 py-1 text-xs focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">All Segments (A - D)</option>
              <option value="SEG-A">Segment A: Keystone</option>
              <option value="SEG-B">Segment B: Alpine</option>
              <option value="SEG-C">Segment C: River Valley</option>
              <option value="SEG-D">Segment D: Coastal</option>
            </select>
          </div>

          {/* Sensor Type Selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 text-[11px]">Sensor Type:</span>
            <select
              value={filterSensorType}
              onChange={e => setFilterSensorType(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-slate-200 rounded px-2 py-1 text-xs focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">All Sensors</option>
              <option value="piezoresistive_pressure">Pressure Transducers</option>
              <option value="acoustic_hydrophone">Acoustic Hydrophones</option>
            </select>
          </div>

          {/* Sensor Status */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 text-[11px]">Status:</span>
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-slate-200 rounded px-2 py-1 text-xs focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">Any Status</option>
              <option value="ONLINE">Nominal Online</option>
              <option value="DEGRADED">Degraded / Anomaly</option>
              <option value="TAMPER_ALERT">Tamper Alert</option>
            </select>
          </div>

          <button
            onClick={() => {
              setFilterSegment('ALL');
              setFilterSensorType('ALL');
              setFilterStatus('ALL');
            }}
            className="text-[11px] text-blue-400 hover:text-blue-300 underline"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Main Interactive Topological Map Diagram */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-sm font-semibold text-white">450 km Trans-Regional Crude Oil Transmission Corridor</h2>
            <p className="text-xs text-slate-400">Click any segment or valve node to view edge telemetry &amp; sensor arrays</p>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span> Nominal Flow
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span> Warning
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block"></span> Critical Leak
            </span>
          </div>
        </div>

        {/* SVG Pipeline Visualization Canvas */}
        <div className="relative w-full bg-[#070b14] rounded-lg p-4 border border-slate-800/80 overflow-x-auto">
          <svg viewBox="0 0 1000 280" className="w-full min-w-[700px] h-64 select-none">
            <defs>
              <linearGradient id="pipeNominal" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#059669" />
                <stop offset="50%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#059669" />
              </linearGradient>
              <linearGradient id="pipeAlert" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#b91c1c" />
                <stop offset="50%" stopColor="#ef4444" />
                <stop offset="100%" stopColor="#b91c1c" />
              </linearGradient>
              <linearGradient id="elevationGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#1e293b" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#0f172a" stopOpacity="0.2" />
              </linearGradient>
            </defs>

            {/* Background Elevation Profile */}
            <path
              d="M 50,220 Q 150,210 250,215 T 450,140 T 650,195 T 850,230 L 950,230 L 950,260 L 50,260 Z"
              fill="url(#elevationGrad)"
            />
            <text x="60" y="250" fill="#475569" fontSize="10" fontFamily="JetBrains Mono">
              Elevation Profile (120m to 1,450m Alpine Summit)
            </text>

            {/* Pipeline Route Segments */}
            {segments.map((seg, idx) => {
              const startX = 60 + idx * 220;
              const endX = startX + 200;
              const yPos = [170, 140, 165, 185][idx];
              const isSelected = selectedSegmentId === seg.id;
              const isCritical = seg.status === 'CRITICAL';
              const isWarning = seg.status === 'WARNING';
              const pipeColor = isCritical ? 'url(#pipeAlert)' : isWarning ? '#d97706' : 'url(#pipeNominal)';

              return (
                <g
                  key={seg.id}
                  onClick={() => setSelectedSegmentId(seg.id)}
                  className="cursor-pointer group"
                >
                  {/* Outer glow if selected or critical */}
                  {(isSelected || isCritical) && (
                    <line
                      x1={startX}
                      y1={yPos}
                      x2={endX}
                      y2={yPos}
                      stroke={isCritical ? '#ef4444' : '#3b82f6'}
                      strokeWidth="18"
                      strokeOpacity="0.3"
                      strokeLinecap="round"
                    />
                  )}

                  {/* Main Pipe Tube */}
                  <line
                    x1={startX}
                    y1={yPos}
                    x2={endX}
                    y2={yPos}
                    stroke={pipeColor}
                    strokeWidth="10"
                    strokeLinecap="round"
                  />

                  {/* Flow Direction Chevron Animations */}
                  {seg.valveStatus === 'OPEN' && (
                    <line
                      x1={startX + 20}
                      y1={yPos}
                      x2={endX - 20}
                      y2={yPos}
                      stroke="#ffffff"
                      strokeWidth="2"
                      strokeDasharray="6 14"
                      strokeOpacity="0.5"
                    />
                  )}

                  {/* Segment Boundary Station Labels */}
                  <circle cx={startX} cy={yPos} r="7" fill="#0f172a" stroke={isCritical ? '#ef4444' : '#38bdf8'} strokeWidth="2.5" />
                  <text x={startX - 15} y={yPos - 18} fill="#94a3b8" fontSize="10" fontFamily="JetBrains Mono">
                    V-{idx + 1}
                  </text>

                  {/* Segment Name & Metrics Banner */}
                  <rect
                    x={startX + 30}
                    y={yPos - 38}
                    width="140"
                    height="26"
                    rx="4"
                    fill="#0f172a"
                    stroke={isSelected ? '#3b82f6' : isCritical ? '#ef4444' : '#334155'}
                    strokeWidth="1.5"
                  />
                  <text x={startX + 40} y={yPos - 25} fill="#ffffff" fontSize="10" fontWeight="bold" fontFamily="Plus Jakarta Sans">
                    {seg.id}: {seg.currentPressure} bar
                  </text>
                  <text x={startX + 40} y={yPos - 15} fill="#64748b" fontSize="8" fontFamily="JetBrains Mono">
                    Avg: {seg.averagePressure} | {seg.acousticLevelDb} dB
                  </text>

                  {/* Leak marker animation if critical */}
                  {isCritical && (
                    <g transform={`translate(${startX + 100}, ${yPos - 5})`}>
                      <circle cx="0" cy="0" r="14" fill="#ef4444" fillOpacity="0.3" className="animate-ping" />
                      <circle cx="0" cy="0" r="8" fill="#ef4444" />
                      <text x="-6" y="3" fill="#ffffff" fontSize="10" fontWeight="bold">!</text>
                      <text x="-25" y="-12" fill="#ef4444" fontSize="9" fontWeight="bold" fontFamily="JetBrains Mono">
                        LEAK DETECTED
                      </text>
                    </g>
                  )}

                  {/* Edge Node marker underneath */}
                  <g transform={`translate(${startX + 100}, ${yPos + 40})`}>
                    <rect x="-35" y="0" width="70" height="20" rx="3" fill="#090d16" stroke="#0ea5e9" strokeWidth="1" />
                    <text x="-28" y="14" fill="#38bdf8" fontSize="8" fontFamily="JetBrains Mono">
                      {seg.edgeNodeId.replace('NODE-EDGE-', 'EDGE-')}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* Terminal Hub Marker */}
            <circle cx="940" cy="185" r="9" fill="#0f172a" stroke="#10b981" strokeWidth="3" />
            <text x="915" y="165" fill="#10b981" fontSize="10" fontWeight="bold" fontFamily="JetBrains Mono">
              TERMINAL
            </text>

            {/* Distance Marker Axis */}
            <line x1="60" y1="215" x2="940" y2="215" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
            <text x="60" y="230" fill="#64748b" fontSize="9" fontFamily="JetBrains Mono">0 km</text>
            <text x="280" y="230" fill="#64748b" fontSize="9" fontFamily="JetBrains Mono">110 km</text>
            <text x="500" y="230" fill="#64748b" fontSize="9" fontFamily="JetBrains Mono">230 km</text>
            <text x="720" y="230" fill="#64748b" fontSize="9" fontFamily="JetBrains Mono">340 km</text>
            <text x="920" y="230" fill="#64748b" fontSize="9" fontFamily="JetBrains Mono">450 km</text>
          </svg>
        </div>

        {/* Selected Segment Inspection & Valve Controls */}
        <div className="mt-4 p-4 rounded-lg bg-[#090d18] border border-slate-800">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-blue-400">{activeSegment.id}</span>
                <span className="text-sm font-semibold text-white">{activeSegment.name}</span>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                    activeSegment.status === 'CRITICAL'
                      ? 'bg-red-950 text-red-300 border border-red-800'
                      : activeSegment.status === 'WARNING'
                      ? 'bg-amber-950 text-amber-300 border border-amber-800'
                      : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                  }`}
                >
                  {activeSegment.status}
                </span>
                <span className="text-xs text-slate-500 font-mono">
                  Valve: {activeSegment.valveStatus}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Region: {activeSegment.region} · Milepost Km {activeSegment.startKm} to {activeSegment.endKm} ({activeSegment.lengthKm} km span)
              </p>
            </div>

            {/* Action Buttons for Selected Segment */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => isolateValve(activeSegment.id)}
                className={`px-3 py-1.5 rounded text-xs font-semibold border transition-colors ${
                  activeSegment.valveStatus === 'OPEN'
                    ? 'bg-amber-950/80 border-amber-800 text-amber-200 hover:bg-amber-900/80'
                    : 'bg-emerald-950/80 border-emerald-800 text-emerald-200 hover:bg-emerald-900/80'
                }`}
              >
                {activeSegment.valveStatus === 'OPEN' ? 'Trip Sector Valve (Isolate)' : 'Open Sector Valve'}
              </button>
              <button
                onClick={() => simulateLeak(activeSegment.id)}
                className="px-3 py-1.5 rounded text-xs font-semibold bg-red-900/80 border border-red-700 text-red-200 hover:bg-red-800 transition-colors"
              >
                Trigger Leak Simulation
              </button>
              <button
                onClick={restoreNominal}
                className="px-3 py-1.5 rounded text-xs font-medium bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 transition-colors"
              >
                Restore
              </button>
            </div>
          </div>

          {/* Telemetry Breakdown Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-3 border-t border-slate-800/80">
            <div>
              <span className="text-[11px] text-slate-400 block">Instantaneous Pressure</span>
              <span className="text-base font-bold font-mono text-white tabular-nums">
                {activeSegment.currentPressure} bar
              </span>
              <span className="text-[10px] text-slate-500 block">Nominal: {activeSegment.nominalPressure} bar</span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 block">Edge Computed Average</span>
              <span className="text-base font-bold font-mono text-cyan-400 tabular-nums">
                {activeSegment.averagePressure} bar
              </span>
              <span className="text-[10px] text-slate-500 block">Privacy-preserving query</span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 block">Acoustic Signal</span>
              <span className={`text-base font-bold font-mono tabular-nums ${activeSegment.acousticLevelDb > 45 ? 'text-red-400' : 'text-slate-200'}`}>
                {activeSegment.acousticLevelDb} dB
              </span>
              <span className="text-[10px] text-slate-500 block">Baseline: {activeSegment.nominalAcousticDb} dB</span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 block">Flow Throughput</span>
              <span className="text-base font-bold font-mono text-emerald-400 tabular-nums">
                {activeSegment.flowRate} m³/h
              </span>
              <span className="text-[10px] text-slate-500 block">Valve: {activeSegment.valveStatus}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sensor Array Grid for Selected Segment */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-sm font-semibold text-white">Segment Sensor Telemetry Matrix ({filteredSensors.length} active)</h2>
            <p className="text-xs text-slate-400">Resource-constrained IoT sensors with ephemeral TID rotation and AES encryption</p>
          </div>
          <button
            onClick={() => onNavigate('sensors')}
            className="text-xs text-blue-400 hover:text-blue-300 font-medium"
          >
            Open Full Sensor Directory →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px]">
                <th className="pb-2 font-medium">SENSOR ID</th>
                <th className="pb-2 font-medium">EPHEMERAL TID</th>
                <th className="pb-2 font-medium">LOCATION KM</th>
                <th className="pb-2 font-medium">TYPE</th>
                <th className="pb-2 font-medium">PRESSURE</th>
                <th className="pb-2 font-medium">ACOUSTIC</th>
                <th className="pb-2 font-medium">BATTERY</th>
                <th className="pb-2 font-medium">STATUS</th>
                <th className="pb-2 font-medium">HMAC INTEGRITY</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
              {filteredSensors.map(sensor => (
                <tr key={sensor.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-2.5 font-bold text-white">{sensor.id}</td>
                  <td className="py-2.5 text-cyan-400">{sensor.ephemeralId}</td>
                  <td className="py-2.5 text-slate-300">Km {sensor.kmMarker}</td>
                  <td className="py-2.5 text-slate-400 font-sans capitalize">
                    {sensor.type.replace('_', ' ')}
                  </td>
                  <td className="py-2.5 font-bold text-slate-200 tabular-nums">
                    {sensor.pressure} bar
                  </td>
                  <td className={`py-2.5 tabular-nums ${sensor.acousticDb > 45 ? 'text-red-400 font-bold' : 'text-slate-300'}`}>
                    {sensor.acousticDb} dB
                  </td>
                  <td className="py-2.5 text-slate-300 tabular-nums">{sensor.battery}%</td>
                  <td className="py-2.5">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] ${
                        sensor.status === 'ONLINE'
                          ? 'bg-emerald-950 text-emerald-300'
                          : sensor.status === 'TAMPER_ALERT'
                          ? 'bg-amber-950 text-amber-300'
                          : 'bg-red-950 text-red-300'
                      }`}
                    >
                      {sensor.status}
                    </span>
                  </td>
                  <td className="py-2.5 text-slate-500 truncate max-w-[120px]">
                    {sensor.integrityHash.slice(0, 14)}...
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
