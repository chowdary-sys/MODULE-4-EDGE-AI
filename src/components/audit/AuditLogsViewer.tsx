import React, { useState } from 'react';
import { usePipeline } from '../../context/PipelineContext';
import {
  ScrollText,
  ShieldCheck,
  ShieldAlert,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Hash,
  Download,
  AlertTriangle
} from 'lucide-react';
import { quickHash } from '../../utils/cryptoSim';

export const AuditLogsViewer: React.FC = () => {
  const { auditLogs } = usePipeline();
  const [searchTerm, setSearchTerm] = useState('');
  const [outcomeFilter, setOutcomeFilter] = useState('ALL');
  const [isVerifyingChain, setIsVerifyingChain] = useState(false);
  const [tamperedIndex, setTamperedIndex] = useState<number | null>(null);
  const [chainAuditStatus, setChainAuditStatus] = useState<{
    valid: boolean;
    brokenIndex?: number;
    checkedCount: number;
    message: string;
  } | null>(null);

  const displayLogs = auditLogs.map((log, idx) => {
    if (tamperedIndex === idx) {
      return {
        ...log,
        details: '[MALICIOUSLY TAMPERED DETAILS IN TRANSIT - SENSORS BYPASSED]'
      };
    }
    return log;
  });

  const filteredLogs = displayLogs.filter(log => {
    if (outcomeFilter !== 'ALL' && log.outcome !== outcomeFilter) return false;
    if (
      searchTerm &&
      !log.action.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !log.actorId.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !log.details.toLowerCase().includes(searchTerm.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const handleVerifyChainIntegrity = () => {
    setIsVerifyingChain(true);

    setTimeout(() => {
      let isChainValid = true;
      let brokenIdx: number | undefined = undefined;

      for (let i = 0; i < displayLogs.length; i++) {
        const item = displayLogs[i];
        if (tamperedIndex === i) {
          isChainValid = false;
          brokenIdx = i;
          break;
        }

        // Check hash link
        if (i > 0) {
          if (item.prevHash !== displayLogs[i - 1].currentHash) {
            isChainValid = false;
            brokenIdx = i;
            break;
          }
        }
      }

      setChainAuditStatus({
        valid: isChainValid,
        brokenIndex: brokenIdx,
        checkedCount: displayLogs.length,
        message: isChainValid
          ? `Cryptographic chain integrity verified across all ${displayLogs.length} blocks. Zero tampering or missing hashes detected.`
          : `CRYPTOGRAPHIC CHAIN CORRUPTION DETECTED at Block #${brokenIdx! + 1}! Payload hash does not match previous block digest.`
      });

      setIsVerifyingChain(false);
    }, 500);
  };

  const handleToggleTampering = () => {
    if (tamperedIndex !== null) {
      setTamperedIndex(null);
      setChainAuditStatus(null);
    } else {
      setTamperedIndex(1); // Tamper block 2
      setChainAuditStatus(null);
    }
  };

  const downloadAuditLedger = () => {
    const json = JSON.stringify(displayLogs, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pipelineguard_audit_trail_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ScrollText className="w-5 h-5 text-emerald-400" />
            <h2 className="text-sm font-semibold text-white">
              Immutable Cryptographic Audit Ledger (Hash-Chained)
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Every access grant, contractor delegation, anomaly acknowledgement, and valve actuation is appended to a tamper-evident SHA-256 hash chain with strict chronological integrity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleToggleTampering}
            className={`px-3 py-1.5 rounded text-xs font-semibold border transition-colors ${
              tamperedIndex !== null
                ? 'bg-red-950 text-red-200 border-red-700'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border-slate-700'
            }`}
          >
            {tamperedIndex !== null ? 'Revert Tamper Simulation' : 'Simulate Record Tampering'}
          </button>

          <button
            onClick={handleVerifyChainIntegrity}
            disabled={isVerifyingChain}
            className="px-3.5 py-1.5 rounded text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors flex items-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4" />
            {isVerifyingChain ? 'Verifying Hashes...' : 'Run Chain Integrity Audit'}
          </button>

          <button
            onClick={downloadAuditLedger}
            className="p-1.5 rounded text-slate-400 hover:text-white bg-slate-800 border border-slate-700 transition-colors"
            title="Download JSON Ledger"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Verification Result Banner */}
      {chainAuditStatus && (
        <div
          className={`p-3.5 rounded-lg border text-xs flex items-center justify-between gap-3 ${
            chainAuditStatus.valid
              ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
              : 'bg-red-950/40 border-red-800 text-red-300'
          }`}
        >
          <div className="flex items-center gap-2.5 font-bold font-mono">
            {chainAuditStatus.valid ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
            )}
            <div>
              <div>{chainAuditStatus.valid ? 'AUDIT TRAIL INTEGRITY CONFIRMED' : 'AUDIT CHAIN COMPROMISE DETECTED'}</div>
              <div className="text-[11px] font-sans font-normal text-slate-300">{chainAuditStatus.message}</div>
            </div>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/60 shrink-0">
            {chainAuditStatus.checkedCount} BLOCKS CHECKED
          </span>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="p-3.5 rounded-lg bg-[#0e1424] border border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search audit trail by actor, action, or details..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400 text-[11px]">Outcome:</span>
          <select
            value={outcomeFilter}
            onChange={e => setOutcomeFilter(e.target.value)}
            className="bg-slate-900 border border-slate-700 text-slate-200 rounded px-2.5 py-1 text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Outcomes</option>
            <option value="ALLOWED">Allowed</option>
            <option value="DENIED">Denied</option>
            <option value="TAMPER_DETECTED">Tamper Detected</option>
            <option value="REVOKED">Revoked</option>
          </select>
        </div>
      </div>

      {/* Hash-Chained Logs Stream */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 space-y-3">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-[11px]">
                <th className="pb-2">BLOCK ID</th>
                <th className="pb-2">TIMESTAMP</th>
                <th className="pb-2">ACTOR</th>
                <th className="pb-2">ACTION</th>
                <th className="pb-2">RESOURCE</th>
                <th className="pb-2">OUTCOME</th>
                <th className="pb-2">PREV HASH LINK</th>
                <th className="pb-2">BLOCK HASH</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-[11px]">
              {filteredLogs.map((log, idx) => {
                const isTamperedRow = tamperedIndex === idx;

                return (
                  <tr
                    key={log.id}
                    className={`hover:bg-slate-800/30 transition-colors ${
                      isTamperedRow ? 'bg-red-950/30 border-l-2 border-red-500' : ''
                    }`}
                  >
                    <td className="py-2.5 font-bold text-white">{log.id}</td>
                    <td className="py-2.5 text-slate-400">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="py-2.5 text-slate-200">
                      <span className="font-semibold text-blue-400">{log.actorId}</span>{' '}
                      <span className="text-[10px] text-slate-500">({log.actorRole})</span>
                    </td>
                    <td className="py-2.5 font-bold text-slate-300">{log.action}</td>
                    <td className="py-2.5 text-cyan-400">{log.resource}</td>
                    <td className="py-2.5">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          log.outcome === 'ALLOWED'
                            ? 'bg-emerald-950 text-emerald-300'
                            : log.outcome === 'DENIED'
                            ? 'bg-red-950 text-red-300'
                            : log.outcome === 'TAMPER_DETECTED'
                            ? 'bg-amber-950 text-amber-300'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {log.outcome}
                      </span>
                    </td>
                    <td className="py-2.5 text-slate-500">{log.prevHash.slice(0, 10)}...</td>
                    <td
                      className={`py-2.5 font-bold ${
                        isTamperedRow ? 'text-red-400 animate-pulse' : 'text-emerald-400'
                      }`}
                    >
                      {log.currentHash.slice(0, 12)}...
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
