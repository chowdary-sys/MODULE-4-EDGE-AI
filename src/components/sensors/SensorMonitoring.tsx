import React, { useState } from 'react';
import { usePipeline } from '../../context/PipelineContext';
import {
  Radio,
  ShieldCheck,
  ShieldAlert,
  Battery,
  Wifi,
  Key,
  Cpu,
  MapPin,
  RefreshCw,
  Search,
  Filter,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  AlertTriangle,
  Zap
} from 'lucide-react';
import { SensorData } from '../../types/pipeline';
import { evaluateSensorPuf, simulateAesGcmEncryption, AesEncryptedPayload, PufChallengeResponse } from '../../utils/cryptoSim';

export const SensorMonitoring: React.FC = () => {
  const {
    sensors,
    currentUser,
    simulatePoisoning,
    rotateSensorEphemeralIds
  } = usePipeline();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSegment, setSelectedSegment] = useState('ALL');
  const [selectedSensor, setSelectedSensor] = useState<SensorData | null>(null);
  const [pufResult, setPufResult] = useState<PufChallengeResponse | null>(null);
  const [aesFrame, setAesFrame] = useState<AesEncryptedPayload | null>(null);
  const [isEvaluatingCrypto, setIsEvaluatingCrypto] = useState(false);

  const isPrivilegedRole = currentUser.role === 'engineer' || currentUser.role === 'operator' || currentUser.role === 'regulator';

  const filtered = sensors.filter(s => {
    if (selectedSegment !== 'ALL' && s.segmentId !== selectedSegment) return false;
    if (searchTerm && !s.id.toLowerCase().includes(searchTerm.toLowerCase()) && !s.ephemeralId.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    return true;
  });

  const inspectSensorSecurity = async (sensor: SensorData) => {
    setSelectedSensor(sensor);
    setIsEvaluatingCrypto(true);

    // Run PUF Challenge
    const challengeHex = `0x${Date.now().toString(16)}A91C`;
    const puf = evaluateSensorPuf(sensor.id, challengeHex);
    setPufResult(puf);

    // Run AES-GCM frame encryption
    const telemetryPlaintext = JSON.stringify({
      id: sensor.id,
      p: sensor.pressure,
      a: sensor.acousticDb,
      t: sensor.temperature,
      ts: Date.now()
    });
    const frame = await simulateAesGcmEncryption(telemetryPlaintext);
    setAesFrame(frame);

    setIsEvaluatingCrypto(false);
  };

  return (
    <div className="space-y-5">
      {/* Header & Privacy Architecture Banner */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Radio className="w-5 h-5 text-blue-400" />
            <h2 className="text-sm font-semibold text-white">Distributed Pipeline Sensor Array (24 Nodes)</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Low-power piezoresistive pressure &amp; acoustic hydrophones protected with ephemeral identifiers, PUF hardware authentication, and AES-256-GCM.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={rotateSensorEphemeralIds}
            className="px-3 py-1.5 text-xs font-semibold rounded bg-blue-900/60 hover:bg-blue-800 text-blue-200 border border-blue-700/60 transition-colors flex items-center gap-1.5"
            title="Rotate ephemeral TID-xxxx identifiers across all sensors to prevent tracking"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Rotate Ephemeral TIDs
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-3.5 rounded-lg bg-[#0e1424] border border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Sensor ID or Ephemeral TID..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400 text-[11px]">Segment:</span>
          <select
            value={selectedSegment}
            onChange={e => setSelectedSegment(e.target.value)}
            className="bg-slate-900 border border-slate-700 text-slate-200 rounded px-2 py-1 text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Segments</option>
            <option value="SEG-A">Segment A (Keystone)</option>
            <option value="SEG-B">Segment B (Alpine Ridge)</option>
            <option value="SEG-C">Segment C (River Valley)</option>
            <option value="SEG-D">Segment D (Coastal Terminal)</option>
          </select>
        </div>
      </div>

      {/* Sensors Table */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px]">
                <th className="pb-2.5 font-medium">SENSOR ID</th>
                <th className="pb-2.5 font-medium">EPHEMERAL TID</th>
                <th className="pb-2.5 font-medium">SEGMENT</th>
                <th className="pb-2.5 font-medium">PRESSURE</th>
                <th className="pb-2.5 font-medium">ACOUSTIC</th>
                <th className="pb-2.5 font-medium">BATTERY</th>
                <th className="pb-2.5 font-medium">RF SIGNAL</th>
                <th className="pb-2.5 font-medium">PUF STATUS</th>
                <th className="pb-2.5 font-medium">GPS LOCATION</th>
                <th className="pb-2.5 font-medium text-right">SECURITY ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
              {filtered.map(sensor => (
                <tr key={sensor.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-3 font-bold text-white flex items-center gap-1.5">
                    {sensor.status === 'ONLINE' ? (
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    ) : sensor.status === 'TAMPER_ALERT' ? (
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-red-500" />
                    )}
                    {sensor.id}
                  </td>
                  <td className="py-3 text-cyan-400 font-bold">{sensor.ephemeralId}</td>
                  <td className="py-3 text-slate-300">{sensor.segmentId} (Km {sensor.kmMarker})</td>
                  <td className="py-3 font-bold text-white tabular-nums">
                    {sensor.pressure} bar
                  </td>
                  <td className={`py-3 tabular-nums ${sensor.acousticDb > 45 ? 'text-red-400 font-bold' : 'text-slate-300'}`}>
                    {sensor.acousticDb} dB
                  </td>
                  <td className="py-3 text-slate-300 tabular-nums">
                    <span className="flex items-center gap-1">
                      <Battery className="w-3 h-3 text-emerald-400" />
                      {sensor.battery}%
                    </span>
                  </td>
                  <td className="py-3 text-slate-400 tabular-nums">
                    <span className="flex items-center gap-1">
                      <Wifi className="w-3 h-3 text-blue-400" />
                      {sensor.rssi} dBm
                    </span>
                  </td>
                  <td className="py-3 text-emerald-400">
                    <span className="flex items-center gap-1 text-[10px]">
                      <ShieldCheck className="w-3 h-3" />
                      {sensor.pufFingerprint.slice(0, 8)}
                    </span>
                  </td>
                  <td className="py-3 text-slate-400">
                    {isPrivilegedRole ? (
                      <span className="text-[10px] text-slate-300" title="Exact coordinates revealed for authorized engineering role">
                        {sensor.exactCoords.lat.toFixed(4)}°N, {Math.abs(sensor.exactCoords.lng).toFixed(4)}°W
                      </span>
                    ) : (
                      <span className="text-[10px] text-amber-400 flex items-center gap-1" title="Obfuscated GPS bounding box for contractor role">
                        <EyeOff className="w-3 h-3" />
                        {sensor.obfuscatedCoords.gridZone} (±5km)
                      </span>
                    )}
                  </td>
                  <td className="py-3 text-right">
                    <div className="flex items-center justify-end gap-1.5 font-sans">
                      <button
                        onClick={() => inspectSensorSecurity(sensor)}
                        className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-blue-300 text-[11px] border border-slate-700 transition-colors"
                      >
                        Inspect Crypto
                      </button>
                      <button
                        onClick={() => simulatePoisoning(sensor.id)}
                        className="px-2 py-1 rounded bg-amber-950/80 hover:bg-amber-900 text-amber-300 text-[11px] border border-amber-800 transition-colors"
                        title="Simulate injection of falsified pressure readings to test edge poisoning defense"
                      >
                        Poison
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cryptographic Sensor Inspection Drawer / Modal */}
      {selectedSensor && (
        <div className="p-4 rounded-lg bg-[#0a0f1d] border-2 border-blue-500/60 shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center gap-2">
              <Key className="w-4 h-4 text-blue-400" />
              <h3 className="text-sm font-semibold text-white">
                Cryptographic Frame &amp; PUF Silicon Analysis: {selectedSensor.id} ({selectedSensor.ephemeralId})
              </h3>
            </div>
            <button
              onClick={() => setSelectedSensor(null)}
              className="text-xs text-slate-400 hover:text-white"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* PUF Silicon Authentication Card */}
            <div className="p-3 rounded bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                  <Cpu className="w-4 h-4" /> Physical Unclonable Function (PUF)
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                  HARDWARE BOUND
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Leverages microscopic silicon gate propagation delay variations during chip manufacturing. The sensor secret cannot be extracted or cloned even under physical node capture.
              </p>

              {pufResult && (
                <div className="space-y-1.5 text-xs font-mono bg-black/40 p-2.5 rounded border border-slate-800 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Challenge (Nonce):</span>
                    <span className="text-white">{pufResult.challengeHex}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Gate Delay Jitter Δt:</span>
                    <span className="text-cyan-400">{pufResult.siliconGateDelayDeltaNs} ns</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">PUF Response:</span>
                    <span className="text-emerald-400 font-bold">{pufResult.responseHex}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Authentication:</span>
                    <span className="text-emerald-400 font-bold">MATCHED (Valid Sensor)</span>
                  </div>
                </div>
              )}
            </div>

            {/* AES-256-GCM Telemetry Packet Frame */}
            <div className="p-3 rounded bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-blue-400 flex items-center gap-1.5">
                  <Lock className="w-4 h-4" /> AES-256-GCM Authenticated Frame
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
                  DTLS 1.3
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Each reading is encrypted with a unique 96-bit initialization vector (IV) and protected by a 128-bit authentication tag, preventing tampering or replay attacks.
              </p>

              {aesFrame && (
                <div className="space-y-1.5 text-xs font-mono bg-black/40 p-2.5 rounded border border-slate-800 text-[11px]">
                  <div>
                    <span className="text-slate-400 block text-[10px]">96-BIT RANDOM IV:</span>
                    <span className="text-slate-300 break-all">{aesFrame.ivHex}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">CIPHERTEXT (AES-256):</span>
                    <span className="text-cyan-400 break-all">{aesFrame.ciphertextHex.slice(0, 36)}...</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">GCM AUTH TAG (128-bit):</span>
                    <span className="text-emerald-400 font-bold">{aesFrame.tagHex.slice(0, 16)}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
