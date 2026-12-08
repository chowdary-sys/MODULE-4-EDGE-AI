import React, { useState } from 'react';
import { usePipeline } from '../../context/PipelineContext';
import {
  EyeOff,
  Eye,
  Shield,
  MapPin,
  RefreshCw,
  Lock,
  Unlock,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

export const PrivacyProtection: React.FC = () => {
  const { sensors, currentUser, rotateSensorEphemeralIds } = usePipeline();
  const [selectedSensorId, setSelectedSensorId] = useState<string>('S-B02');

  const selectedSensor = sensors.find(s => s.id === selectedSensorId) || sensors[0];
  const isPrivileged = currentUser.role === 'engineer' || currentUser.role === 'operator' || currentUser.role === 'regulator';

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <EyeOff className="w-5 h-5 text-amber-400" />
            <h2 className="text-sm font-semibold text-white">
              Location Privacy &amp; Sensor Ephemeral Identifier Shield
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Physical pipeline assets are vulnerable to geopolitical sabotage if precise GPS coordinates are exposed. PipelineGuard obfuscates geographical coordinates into 5km bounding boxes for third-party contractors while rotating temporary identifiers (TID-xxxx).
          </p>
        </div>

        <button
          onClick={rotateSensorEphemeralIds}
          className="px-3.5 py-1.5 rounded text-xs font-semibold bg-blue-900/60 hover:bg-blue-800 text-blue-200 border border-blue-700/60 transition-colors flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Trigger TID Key Rotation
        </button>
      </div>

      {/* GPS Obfuscation Side-by-Side Comparison */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">Geospatial Privacy Obfuscation Engine</h3>
            <p className="text-xs text-slate-400">
              Interactive demonstration of role-based spatial resolution degradation
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Inspect Sensor:</span>
            <select
              value={selectedSensorId}
              onChange={e => setSelectedSensorId(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-slate-200 rounded px-2.5 py-1 text-xs focus:outline-none focus:border-blue-500 font-mono"
            >
              {sensors.map(s => (
                <option key={s.id} value={s.id}>
                  {s.id} ({s.segmentId} - Km {s.kmMarker})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Authorized View */}
          <div className="p-4 rounded-lg bg-slate-900/90 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                <Eye className="w-4 h-4" /> Authorized Engineering &amp; SCADA View
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold">
                HIGH RESOLUTION
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Permitted for internal engineers and emergency operators requiring exact weld-joint repair coordinates.
            </p>

            <div className="p-3 rounded bg-black/50 border border-slate-800 text-xs font-mono space-y-1.5 text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-400">Persistent Sensor ID:</span>
                <span className="text-white font-bold">{selectedSensor.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Exact Latitude:</span>
                <span className="text-emerald-400 font-bold">{selectedSensor.exactCoords.lat.toFixed(6)}° N</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Exact Longitude:</span>
                <span className="text-emerald-400 font-bold">{selectedSensor.exactCoords.lng.toFixed(6)}° W</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Precision Uncertainty:</span>
                <span className="text-white">± 0.5 meters (RTK-GPS)</span>
              </div>
            </div>
          </div>

          {/* Obfuscated Contractor View */}
          <div className="p-4 rounded-lg bg-slate-900/90 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                <EyeOff className="w-4 h-4" /> Contractor &amp; External Partner View
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800 font-bold">
                OBFUSCATED
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Enforces privacy policy. External entities receive coarse bounding sectors, neutralizing GPS weaponization.
            </p>

            <div className="p-3 rounded bg-black/50 border border-slate-800 text-xs font-mono space-y-1.5 text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-400">Ephemeral Tag:</span>
                <span className="text-cyan-400 font-bold">{selectedSensor.ephemeralId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Obfuscated Sector Box:</span>
                <span className="text-amber-400 font-bold">{selectedSensor.obfuscatedCoords.gridZone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Latitude Range:</span>
                <span className="text-slate-200">{selectedSensor.obfuscatedCoords.latRange}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Precision Uncertainty:</span>
                <span className="text-amber-400 font-bold">± 5.0 km (Blurred)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ephemeral ID Rotation Log */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
          Ephemeral TID Identifier Rotation Protocol
        </h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          Sensors transmit periodic burst packets using pseudo-random ephemeral identifiers (e.g. <code className="text-cyan-400 font-mono">TID-88F4A2</code>). An eavesdropper intercepting radio frequencies cannot correlate transmissions to a physical pipe section. The mapping between TID and physical hardware ID is decrypted exclusively by authorized edge gateways.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono pt-2">
          {sensors.slice(0, 8).map(s => (
            <div key={s.id} className="p-2.5 rounded bg-slate-900 border border-slate-800">
              <div className="text-slate-400 text-[10px]">{s.id}</div>
              <div className="text-cyan-400 font-bold text-xs">{s.ephemeralId}</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Rotates in ~45s</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
