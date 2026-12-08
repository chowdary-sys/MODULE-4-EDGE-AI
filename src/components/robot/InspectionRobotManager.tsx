import React, { useState } from 'react';
import { usePipeline } from '../../context/PipelineContext';
import {
  Bot,
  Compass,
  Battery,
  Shield,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCcw,
  Key,
  Layers,
  ArrowRight
} from 'lucide-react';
import { quickHash } from '../../utils/cryptoSim';

export const InspectionRobotManager: React.FC = () => {
  const { robotMission, segments, appendAuditLog } = usePipeline();
  const [missionState, setMissionState] = useState(robotMission);
  const [isTransferringContext, setIsTransferringContext] = useState(false);
  const [nonceLog, setNonceLog] = useState<string[]>(['0x7b4a9911ff02', '0x12bb90ee4411']);
  const [transferStatus, setTransferStatus] = useState<string | null>(null);

  const waypoints = [
    { km: 120, label: 'Alpine Valve Station V-02', status: 'PASSED' },
    { km: 146.2, label: 'Highland Mountain Saddle (Current)', status: 'ACTIVE' },
    { km: 175, label: 'Sensors S-B03/S-B04 Manifold', status: 'PENDING' },
    { km: 210, label: 'River Crossing Incline Checkpoint', status: 'PENDING' }
  ];

  const handleSimulateContextTransfer = () => {
    setIsTransferringContext(true);
    setTransferStatus(null);

    setTimeout(() => {
      const newNonce = `0x${quickHash(`ROBOT_NONCE_${Date.now()}`).slice(2, 14)}`;
      const newExp = new Date(Date.now() + 90 * 60 * 1000).toISOString();
      const newTok = `eyJhbGciOiJFUzI1NiJ9.${btoa(
        JSON.stringify({
          sub: missionState.robotId,
          seg: missionState.targetSegment,
          nonce: newNonce,
          exp: Math.floor(Date.now() / 1000) + 5400
        })
      )}.sig`;

      setMissionState(prev => ({
        ...prev,
        currentKm: +(prev.currentKm + 8.4).toFixed(1),
        batteryPercent: Math.max(20, prev.batteryPercent - 3),
        contextToken: newTok,
        tokenExpiresAt: newExp,
        nonce: newNonce
      }));

      setNonceLog(prev => [newNonce, ...prev.slice(0, 4)]);
      setIsTransferringContext(false);
      setTransferStatus('Authenticated Context Transfer Complete: Nonce verified & anti-replay token renewed.');

      appendAuditLog(
        'ROBOT_CONTEXT_TRANSFER',
        missionState.robotId,
        'ALLOWED',
        `Mutual-TLS context transfer with anti-replay nonce ${newNonce} accepted by Edge Node Bravo.`
      );
    }, 700);
  };

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-cyan-400" />
            <h2 className="text-sm font-semibold text-white">
              Inspection Robot Telemetry &amp; Machine Context Transfer
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Autonomous Pipeline Inspection Gauge (PIG) and drone systems authenticate via machine JWTs with short expirations and strict cryptographic replay protection.
          </p>
        </div>

        <button
          onClick={handleSimulateContextTransfer}
          disabled={isTransferringContext}
          className="px-3.5 py-1.5 rounded text-xs font-semibold bg-cyan-900/60 hover:bg-cyan-800 text-cyan-200 border border-cyan-700/60 transition-colors flex items-center gap-1.5"
        >
          <Key className="w-3.5 h-3.5" />
          {isTransferringContext ? 'Verifying Nonce...' : 'Advance Waypoint &amp; Transfer Context'}
        </button>
      </div>

      {transferStatus && (
        <div className="p-3 rounded bg-emerald-950/30 border border-emerald-800 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{transferStatus}</span>
        </div>
      )}

      {/* Robot Status & Telemetry Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-cyan-400">{missionState.robotId}</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold">
              {missionState.missionStatus}
            </span>
          </div>

          <div className="text-sm font-semibold text-white">Smart Internal Ultrasonic Crawler</div>
          <p className="text-xs text-slate-400">
            Magnetic flux leakage (MFL) and ultrasonic wall-thickness mapping along {missionState.targetSegment}.
          </p>

          <div className="space-y-2 text-xs border-t border-slate-800 pt-3">
            <div className="flex justify-between text-slate-400">
              <span>Milepost Position:</span>
              <span className="font-mono text-white font-bold tabular-nums">Km {missionState.currentKm}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Mission Span:</span>
              <span className="font-mono text-slate-200">Km {missionState.startKm} to {missionState.endKm}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Internal Battery:</span>
              <span className="font-mono text-emerald-400 font-bold tabular-nums">{missionState.batteryPercent}%</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Defects Flagged:</span>
              <span className="font-mono text-slate-200 font-bold">{missionState.detectedDefectsCount}</span>
            </div>
          </div>
        </div>

        {/* Cryptographic Machine Context Token & Anti-Replay Nonce */}
        <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 space-y-3 md:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Cryptographic Machine Context &amp; Anti-Replay Guard
            </h3>
            <span className="text-[10px] font-mono text-cyan-400">MUTUAL-TLS (X.509)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
            <div className="p-2.5 rounded bg-black/50 border border-slate-800 space-y-1">
              <span className="text-slate-500 block text-[10px]">ACTIVE CONTEXT NONCE:</span>
              <span className="text-cyan-400 font-bold text-sm">{missionState.nonce}</span>
              <span className="text-[10px] text-slate-500 block font-sans">
                Each waypoint ingestion enforces a unique cryptographic nonce to prevent replay attacks.
              </span>
            </div>

            <div className="p-2.5 rounded bg-black/50 border border-slate-800 space-y-1">
              <span className="text-slate-500 block text-[10px]">TOKEN EXPIRATION:</span>
              <span className="text-amber-400 font-bold">{new Date(missionState.tokenExpiresAt).toLocaleTimeString()}</span>
              <span className="text-[10px] text-slate-500 block font-sans">
                Short-lived machine authorization prevents hijacked robot context persistence.
              </span>
            </div>
          </div>

          <div className="p-2.5 rounded bg-black/50 border border-slate-800 font-mono text-[10px] space-y-1">
            <span className="text-slate-500 block">ROBOT JWT TOKEN:</span>
            <div className="text-slate-300 truncate">{missionState.contextToken}</div>
          </div>

          <div>
            <span className="text-[10px] text-slate-400 font-mono block mb-1">PREVIOUS NONCES CONSUMED (ANTI-REPLAY CACHE):</span>
            <div className="flex flex-wrap gap-2 text-[10px] font-mono">
              {nonceLog.map((n, idx) => (
                <span key={idx} className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
                  {n} (USED)
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Waypoint Progression Visualizer */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3">
          Mission Waypoint Progress ({missionState.targetSegment})
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {waypoints.map((wp, idx) => {
            const isPassed = wp.status === 'PASSED';
            const isActive = wp.status === 'ACTIVE';

            return (
              <div
                key={idx}
                className={`p-3 rounded-lg border text-xs ${
                  isActive
                    ? 'bg-cyan-950/40 border-cyan-500'
                    : isPassed
                    ? 'bg-slate-900/80 border-slate-800'
                    : 'bg-black/40 border-slate-800/60 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-slate-400 text-[11px]">Km {wp.km}</span>
                  <span
                    className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-bold ${
                      isActive
                        ? 'bg-cyan-950 text-cyan-300 border border-cyan-700'
                        : isPassed
                        ? 'bg-emerald-950 text-emerald-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {wp.status}
                  </span>
                </div>
                <div className="font-semibold text-white text-xs">{wp.label}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
