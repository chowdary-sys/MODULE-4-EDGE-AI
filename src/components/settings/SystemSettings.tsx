import React, { useState } from 'react';
import { usePipeline } from '../../context/PipelineContext';
import {
  Sliders,
  Shield,
  Gauge,
  Volume2,
  TrendingDown,
  RotateCcw,
  Save,
  CheckCircle2,
  Zap,
  Activity,
  Server
} from 'lucide-react';

export const SystemSettings: React.FC = () => {
  const {
    thresholds,
    updateThresholds,
    simulateLeak,
    simulatePoisoning,
    restoreNominal
  } = usePipeline();

  const [formThresholds, setFormThresholds] = useState(thresholds);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateThresholds(formThresholds);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-blue-400" />
            <h2 className="text-sm font-semibold text-white">
              System Settings &amp; Detection Threshold Configuration
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Configure safety envelope bounds, hydraulic negative pressure wave (NPW) gradient trip limits, and acoustic frequency triggers.
          </p>
        </div>

        {saveSuccess && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-emerald-950 border border-emerald-800 text-emerald-300 text-xs font-mono">
            <CheckCircle2 className="w-4 h-4" />
            <span>THRESHOLDS PERSISTED</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Detection Bounds Form */}
        <div className="lg:col-span-2 p-4 rounded-lg bg-[#0e1424] border border-slate-800 space-y-4">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Gauge className="w-4 h-4 text-cyan-400" />
            Dynamic Leak &amp; Pressure Threshold Settings
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-slate-300 block mb-1 font-medium">
                  Minimum Operational Pressure (bar):
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={formThresholds.pressureMin}
                  onChange={e => setFormThresholds({ ...formThresholds, pressureMin: Number(e.target.value) })}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded px-3 py-2 font-mono focus:outline-none focus:border-blue-500"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">
                  Triggers under-pressure warning if pipeline drops below this value
                </span>
              </div>

              <div>
                <label className="text-slate-300 block mb-1 font-medium">
                  Maximum Operational Pressure (bar):
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={formThresholds.pressureMax}
                  onChange={e => setFormThresholds({ ...formThresholds, pressureMax: Number(e.target.value) })}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded px-3 py-2 font-mono focus:outline-none focus:border-blue-500"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">
                  Triggers over-pressure surge alarm for water-hammer prevention
                </span>
              </div>

              <div>
                <label className="text-slate-300 block mb-1 font-medium">
                  Acoustic Leak Spike Threshold (dB):
                </label>
                <input
                  type="number"
                  step="1"
                  value={formThresholds.acousticMax}
                  onChange={e => setFormThresholds({ ...formThresholds, acousticMax: Number(e.target.value) })}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded px-3 py-2 font-mono focus:outline-none focus:border-blue-500"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">
                  Acoustic hydrophone noise above baseline indicates orifice turbulence
                </span>
              </div>

              <div>
                <label className="text-slate-300 block mb-1 font-medium">
                  NPW Gradient Drop Limit (ΔP bar/min):
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={formThresholds.deltaPThreshold}
                  onChange={e => setFormThresholds({ ...formThresholds, deltaPThreshold: Number(e.target.value) })}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded px-3 py-2 font-mono focus:outline-none focus:border-blue-500"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">
                  Negative Pressure Wave wave-front slope threshold
                </span>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="px-5 py-2 rounded text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                Save &amp; Propagate to Edge Nodes
              </button>
            </div>
          </form>
        </div>

        {/* Physical Pipeline Specs & Sandbox Controls */}
        <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
              <Server className="w-4 h-4 text-emerald-400" />
              Pipeline Physical Parameters
            </h3>
            <div className="space-y-2 text-xs font-mono text-[11px] text-slate-400 bg-slate-950 p-3 rounded border border-slate-800">
              <div className="flex justify-between">
                <span>Outer Diameter:</span>
                <span className="text-white">36.0 in (914 mm)</span>
              </div>
              <div className="flex justify-between">
                <span>Wall Thickness:</span>
                <span className="text-white">12.7 mm (X70 Steel)</span>
              </div>
              <div className="flex justify-between">
                <span>Fluid Medium:</span>
                <span className="text-emerald-400">Sweet Crude (32.5° API)</span>
              </div>
              <div className="flex justify-between">
                <span>Acoustic Wave Speed:</span>
                <span className="text-cyan-400">1,180 m/s</span>
              </div>
              <div className="flex justify-between">
                <span>Total Corridor Span:</span>
                <span className="text-white">450.0 km</span>
              </div>
            </div>
          </div>

          {/* Incident Simulation Injector */}
          <div className="pt-3 border-t border-slate-800 space-y-2">
            <span className="text-xs font-bold text-slate-300 block">Simulation Sandbox Controls</span>
            <div className="space-y-1.5">
              <button
                onClick={() => simulateLeak('SEG-B')}
                className="w-full py-1.5 text-xs font-semibold rounded bg-red-950/80 hover:bg-red-900 text-red-200 border border-red-800 transition-colors"
              >
                Inject Rupture at Segment B
              </button>
              <button
                onClick={() => simulatePoisoning('S-C02')}
                className="w-full py-1.5 text-xs font-semibold rounded bg-amber-950/80 hover:bg-amber-900 text-amber-200 border border-amber-800 transition-colors"
              >
                Inject Poisoning on S-C02
              </button>
              <button
                onClick={restoreNominal}
                className="w-full py-1.5 text-xs font-medium rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restore All to Nominal Calibrated
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
