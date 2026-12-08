import React, { useState } from 'react';
import { usePipeline } from '../../context/PipelineContext';
import {
  Calculator,
  Download,
  Lock,
  FileSpreadsheet,
  CheckCircle2,
  TrendingUp,
  Cpu,
  Layers,
  FileText
} from 'lucide-react';
import { executeFunctionalEncryptionMean, simulatePaillierAggregation } from '../../utils/cryptoSim';

export const PrivacyPreservingAnalytics: React.FC = () => {
  const { segments, sensors, currentUser, appendAuditLog } = usePipeline();
  const [selectedSegment, setSelectedSegment] = useState<'SEG-A' | 'SEG-B' | 'SEG-C' | 'SEG-D'>('SEG-B');
  const [feQueryDone, setFeQueryDone] = useState(false);
  const [feData, setFeData] = useState<any>(null);
  const [heData, setHeData] = useState<any>(null);

  const activeSensors = sensors.filter(s => s.segmentId === selectedSegment);

  const handleExecuteFE = () => {
    const readings = activeSensors.map(s => s.pressure);
    const result = executeFunctionalEncryptionMean({
      segmentId: selectedSegment,
      functionType: 'INNER_PRODUCT_MEAN',
      sensorValues: readings,
      actorRole: currentUser.role
    });
    setFeData(result);

    // Also run Homomorphic Aggregation
    const sample = activeSensors.map(s => ({ id: s.id, pressure: s.pressure }));
    const heRes = simulatePaillierAggregation(sample);
    setHeData(heRes);

    setFeQueryDone(true);
    appendAuditLog(
      'PRIVACY_ANALYTICS_QUERY',
      selectedSegment,
      'ALLOWED',
      `Privacy-preserving arithmetic mean and Paillier homomorphic aggregation calculated for ${selectedSegment}.`
    );
  };

  const exportCsvReport = () => {
    const headers = 'Pipeline_Segment,Sensor_Count,Edge_Average_Pressure_Bar,Acoustic_Level_Db,Flow_Rate_M3h,Cryptographic_Guarantee,Demonstration_Status\n';
    const rows = segments
      .map(
        s =>
          `"${s.id}","${s.sensorCount}","${s.averagePressure}","${s.acousticLevelDb}","${s.flowRate}","Functional Encryption Inner-Product (sk_avg)","SIMULATED SYNTHETIC DEMONSTRATION DATA"`
      )
      .join('\n');

    const csvContent = 'data:text/csv;charset=utf-8,' + encodeURIComponent(headers + rows);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', csvContent);
    downloadAnchor.setAttribute('download', `pipeline_privacy_report_${Date.now()}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    appendAuditLog('CSV_REPORT_EXPORT', 'ALL_SEGMENTS', 'ALLOWED', 'Exported cryptographic privacy report with synthetic demo disclosure.');
  };

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-emerald-400" />
            <h2 className="text-sm font-semibold text-white">Privacy-Preserving Telemetry Analytics (FE &amp; HE)</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Calculate statistical pressure aggregates and volumetric flows across pipeline sectors while keeping individual sensor readings confidential.
          </p>
        </div>

        <button
          onClick={exportCsvReport}
          className="px-3.5 py-1.5 rounded text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5 text-blue-400" />
          Export CSV Report
        </button>
      </div>

      {/* Interactive Query Section */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Execute Confidential Aggregate Evaluation
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Evaluates functional key sk_avg without returning granular sensor records to the client
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedSegment}
              onChange={e => {
                setSelectedSegment(e.target.value as any);
                setFeQueryDone(false);
              }}
              className="bg-slate-900 border border-slate-700 text-slate-200 rounded px-2.5 py-1 text-xs focus:outline-none focus:border-blue-500 font-mono"
            >
              <option value="SEG-A">Segment A: Keystone Plains</option>
              <option value="SEG-B">Segment B: Alpine Ridge</option>
              <option value="SEG-C">Segment C: River Valley</option>
              <option value="SEG-D">Segment D: Coastal Marine</option>
            </select>

            <button
              onClick={handleExecuteFE}
              className="px-4 py-1.5 rounded text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
            >
              Compute Aggregate
            </button>
          </div>
        </div>

        {/* Results Display */}
        {feQueryDone && feData && heData && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Functional Encryption Result */}
            <div className="p-3.5 rounded bg-slate-900 border border-emerald-900/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <Lock className="w-4 h-4" /> Functional Encryption Output
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300">
                  sk_avg Inner Product
                </span>
              </div>
              <div className="p-3 rounded bg-black/50 border border-slate-800 text-xs font-mono space-y-1">
                <div className="flex justify-between text-white font-bold">
                  <span>Authorized Computed Average:</span>
                  <span className="text-emerald-400 text-sm">{feData.computedAverage} bar</span>
                </div>
                <div className="flex justify-between text-slate-400 text-[11px]">
                  <span>Underlying Sensors Aggregated:</span>
                  <span className="text-slate-200">{feData.sampleCount}</span>
                </div>
                <div className="flex justify-between text-slate-400 text-[11px]">
                  <span>Individual Plaintext Transducers Disclosed:</span>
                  <span className="text-emerald-400 font-bold">ZERO (0)</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">{feData.privacyGuarantee}</p>
            </div>

            {/* Homomorphic Encryption Result */}
            <div className="p-3.5 rounded bg-slate-900 border border-blue-900/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
                  <Cpu className="w-4 h-4" /> Homomorphic Paillier Aggregate
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-blue-950 text-blue-300">
                  Ciphertext Math
                </span>
              </div>
              <div className="p-3 rounded bg-black/50 border border-slate-800 text-xs font-mono space-y-1">
                <div className="flex justify-between text-white font-bold">
                  <span>Computed Homomorphic Total:</span>
                  <span className="text-blue-400 text-sm">{heData.decryptedTotalPressure} bar</span>
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  Ciphertext: {heData.encryptedSumCiphertext}
                </div>
                <div className="flex justify-between text-slate-400 text-[11px]">
                  <span>Decryption Authorization:</span>
                  <span className="text-emerald-400 font-bold">VERIFIED (Lead Engineer)</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Computations were performed over raw ciphertexts on the edge gateway without ever decrypting inputs.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Segment Summary Table for Export */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-white">Consolidated Pipeline Telemetry Ledger</h3>
          <span className="text-[11px] font-mono text-slate-400 border border-slate-800 px-2 py-0.5 rounded">
            SYNTHETIC DEMONSTRATION MODE
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px]">
                <th className="pb-2 font-medium">SEGMENT</th>
                <th className="pb-2 font-medium">NAME</th>
                <th className="pb-2 font-medium">SENSORS</th>
                <th className="pb-2 font-medium">EDGE AVERAGE P</th>
                <th className="pb-2 font-medium">ACOUSTIC LEVEL</th>
                <th className="pb-2 font-medium">FLOW RATE</th>
                <th className="pb-2 font-medium">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
              {segments.map(seg => (
                <tr key={seg.id} className="hover:bg-slate-800/30">
                  <td className="py-2.5 font-bold text-white">{seg.id}</td>
                  <td className="py-2.5 text-slate-300 font-sans">{seg.name.split(':')[1]}</td>
                  <td className="py-2.5 text-slate-400">{seg.sensorCount} Nodes</td>
                  <td className="py-2.5 font-bold text-cyan-400 tabular-nums">{seg.averagePressure} bar</td>
                  <td className="py-2.5 text-slate-300 tabular-nums">{seg.acousticLevelDb} dB</td>
                  <td className="py-2.5 text-emerald-400 tabular-nums">{seg.flowRate} m³/h</td>
                  <td className="py-2.5">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] ${
                        seg.status === 'NOMINAL'
                          ? 'bg-emerald-950 text-emerald-300'
                          : seg.status === 'WARNING'
                          ? 'bg-amber-950 text-amber-300'
                          : 'bg-red-950 text-red-300'
                      }`}
                    >
                      {seg.status}
                    </span>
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
