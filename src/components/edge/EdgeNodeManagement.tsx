import React, { useState } from 'react';
import { usePipeline } from '../../context/PipelineContext';
import {
  Cpu,
  Activity,
  Layers,
  ArrowDownUp,
  Server,
  Zap,
  CheckCircle2,
  Clock,
  HardDrive,
  Shield,
  RefreshCw,
  Sliders,
  ChevronRight
} from 'lucide-react';
import { EdgeNode } from '../../types/pipeline';

export const EdgeNodeManagement: React.FC = () => {
  const { edgeNodes, segments, sensors, appendAuditLog } = usePipeline();
  const [selectedNodeId, setSelectedNodeId] = useState<string>('NODE-EDGE-02');
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  const selectedNode = edgeNodes.find(n => n.id === selectedNodeId) || edgeNodes[0];
  const associatedSegment = segments.find(s => s.id === selectedNode.segmentId);
  const connectedSensors = sensors.filter(s => s.segmentId === selectedNode.segmentId);

  const handleSyncNode = (nodeId: string) => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      appendAuditLog('EDGE_NODE_SYNC', nodeId, 'ALLOWED', `Cryptographic digest synchronization completed for ${nodeId} via DTLS 1.3.`);
    }, 800);
  };

  return (
    <div className="space-y-5">
      {/* Top Overview Banner */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-400" />
            <h2 className="text-sm font-semibold text-white">Segment-Based Edge Computing Infrastructure</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Autonomous edge gateways process raw 20kHz acoustic signals and piezoresistive pressure gradients locally at valve manifolds, computing rolling averages and anomaly flags before transmitting compact cryptographic digests.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <span className="text-[10px] text-slate-500 font-mono block">AGGREGATE LATENCY GAIN</span>
            <span className="text-xs font-mono font-bold text-emerald-400">47.8x FASTER REACTION</span>
          </div>
          <button
            onClick={() => handleSyncNode(selectedNode.id)}
            disabled={isSyncing}
            className="px-3 py-1.5 rounded text-xs font-semibold bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-800 transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'Syncing...' : 'Sync Node Digests'}
          </button>
        </div>
      </div>

      {/* Latency & Bandwidth Advantage Comparison Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-3.5 rounded-lg bg-[#0e1424] border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-medium">Inference Latency Advantage</span>
            <Zap className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-bold font-mono text-emerald-400 tabular-nums">3.8 ms</span>
            <span className="text-xs text-slate-500 font-mono">Edge vs 185 ms Cloud</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 mt-3 overflow-hidden">
            <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '98%' }} />
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">Critical for hydraulic water-hammer and rupture mitigation</span>
        </div>

        <div className="p-3.5 rounded-lg bg-[#0e1424] border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-medium">Bandwidth Reduction Ratio</span>
            <ArrowDownUp className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-bold font-mono text-cyan-400 tabular-nums">94.4%</span>
            <span className="text-xs text-slate-500 font-mono">Data Filtered at Edge</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 mt-3 overflow-hidden">
            <div className="bg-cyan-500 h-1.5 rounded-full" style={{ width: '94.4%' }} />
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">Only anomalies, averages, and HMAC digests sent upstream</span>
        </div>

        <div className="p-3.5 rounded-lg bg-[#0e1424] border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-medium">Data Privacy Defense</span>
            <Shield className="w-4 h-4 text-blue-400" />
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-bold font-mono text-blue-400 tabular-nums">Local Isolation</span>
            <span className="text-xs text-slate-500 font-mono">Zero Cloud Leakage</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 mt-3 overflow-hidden">
            <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: '100%' }} />
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">Raw sensor waveforms never traverse public wide-area networks</span>
        </div>
      </div>

      {/* 4 Edge Nodes Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {edgeNodes.map(node => {
          const isSelected = selectedNodeId === node.id;
          return (
            <div
              key={node.id}
              onClick={() => setSelectedNodeId(node.id)}
              className={`p-3.5 rounded-lg border cursor-pointer transition-all bg-[#0e1424] ${
                isSelected
                  ? 'border-cyan-500 ring-1 ring-cyan-500/50 bg-[#0d1627]'
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono font-bold text-white">{node.id}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                  {node.status}
                </span>
              </div>
              <div className="text-xs font-semibold text-slate-300 truncate mb-2">{node.name}</div>

              <div className="space-y-1.5 text-xs text-slate-400">
                <div className="flex justify-between">
                  <span>Segment:</span>
                  <span className="font-mono text-white">{node.segmentId}</span>
                </div>
                <div className="flex justify-between">
                  <span>Sensors Linked:</span>
                  <span className="font-mono text-slate-200">{node.connectedSensorsCount} Nodes</span>
                </div>
                <div className="flex justify-between">
                  <span>Ingestion:</span>
                  <span className="font-mono text-white tabular-nums">
                    {node.ingestionRate.toLocaleString()} s/s
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>CPU Load:</span>
                  <span className="font-mono text-cyan-400 tabular-nums">{node.cpuUtilization}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Local Avg P:</span>
                  <span className="font-mono text-emerald-400 font-bold tabular-nums">
                    {node.localAveragePressure} bar
                  </span>
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-800 text-[10px] text-slate-500 flex justify-between font-mono">
                <span>Latency: {node.edgeLatencyMs}ms</span>
                <span>{node.lastSync}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Node In-Depth Hardware & Cryptographic Profile */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white">{selectedNode.name}</span>
              <span className="text-xs font-mono text-cyan-400">({selectedNode.id})</span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Associated with {associatedSegment?.name} · Milepost Km {associatedSegment?.startKm}-{associatedSegment?.endKm}
            </p>
          </div>
          <div className="text-xs font-mono text-slate-400">
            DTLS Session: <span className="text-blue-400 font-semibold">{selectedNode.dtlsSessionId}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Resource Usage & Telemetry Stats */}
          <div className="p-3 rounded bg-slate-900/80 border border-slate-800 space-y-2">
            <span className="text-xs font-semibold text-slate-300 block">Processing &amp; Computational Capacity</span>
            <div className="space-y-2 text-xs">
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>ARM Cortex-A72 CPU Load:</span>
                  <span className="font-mono text-cyan-400">{selectedNode.cpuUtilization}%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5">
                  <div className="bg-cyan-500 h-1.5 rounded-full" style={{ width: `${selectedNode.cpuUtilization}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>ECC RAM Allocated:</span>
                  <span className="font-mono text-blue-400">{selectedNode.memoryUtilization}%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5">
                  <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${selectedNode.memoryUtilization}%` }} />
                </div>
              </div>
              <div className="pt-1 flex justify-between text-slate-400">
                <span>Rolling Window Buffer:</span>
                <span className="font-mono text-slate-200">10,000 samples (10s)</span>
              </div>
            </div>
          </div>

          {/* Cryptographic Attestation & Hardware Security Module */}
          <div className="p-3 rounded bg-slate-900/80 border border-slate-800 space-y-2">
            <span className="text-xs font-semibold text-slate-300 block">Firmware Attestation &amp; TPM</span>
            <div className="space-y-1.5 text-xs font-mono text-[11px]">
              <div>
                <span className="text-slate-400 block text-[10px]">FIRMWARE DIGEST (SHA-256):</span>
                <span className="text-emerald-400">{selectedNode.firmwareHash}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">HARDWARE ROOT OF TRUST:</span>
                <span className="text-slate-200">Infineon OPTIGA™ TPM 2.0</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">KEY MANAGEMENT:</span>
                <span className="text-blue-400">IBE Identity: pipeline-edge</span>
              </div>
            </div>
          </div>

          {/* Local Leak Detection Engine Parameters */}
          <div className="p-3 rounded bg-slate-900/80 border border-slate-800 space-y-2">
            <span className="text-xs font-semibold text-slate-300 block">Local Edge Detection Engine</span>
            <div className="space-y-1.5 text-xs text-slate-400">
              <div className="flex justify-between">
                <span>Algorithm:</span>
                <span className="text-slate-200 font-mono">Kalman + Acoustic FFT</span>
              </div>
              <div className="flex justify-between">
                <span>Spatial Neighbor Check:</span>
                <span className="text-emerald-400 font-mono">ENABLED</span>
              </div>
              <div className="flex justify-between">
                <span>Poisoning Rejection:</span>
                <span className="text-emerald-400 font-mono">3-Sigma Outlier Pruning</span>
              </div>
              <div className="flex justify-between">
                <span>Cumulative Anomalies:</span>
                <span className="font-mono text-white font-bold">{selectedNode.detectedAnomaliesCount}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Connected Sensors on this Edge Node */}
        <div>
          <span className="text-xs font-semibold text-slate-300 block mb-2">
            Sensors Directly Connected to {selectedNode.id}
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {connectedSensors.map(sensor => (
              <div key={sensor.id} className="p-2 rounded bg-slate-900 border border-slate-800 text-xs font-mono">
                <div className="font-bold text-white flex items-center justify-between">
                  <span>{sensor.id}</span>
                  <span className="text-[10px] text-cyan-400 font-normal">{sensor.ephemeralId}</span>
                </div>
                <div className="text-slate-400 text-[11px] mt-1">{sensor.pressure} bar</div>
                <div className="text-[10px] text-slate-500">{sensor.acousticDb} dB</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
