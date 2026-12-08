import React, { useState } from 'react';
import { usePipeline } from '../../context/PipelineContext';
import {
  Clock,
  Shield,
  Key,
  Plus,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  EyeOff,
  UserCheck
} from 'lucide-react';
import { PipelineSegmentId } from '../../types/pipeline';

export const ContractorAccess: React.FC = () => {
  const {
    delegations,
    createContractorDelegation,
    revokeContractorDelegation,
    currentUser
  } = usePipeline();

  const [contractorName, setContractorName] = useState('Apex Field Services (David Chen)');
  const [targetSegment, setTargetSegment] = useState<PipelineSegmentId>('SEG-B');
  const [durationMinutes, setDurationMinutes] = useState<number>(60);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const isEngineer = currentUser.role === 'engineer' || currentUser.role === 'operator';

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createContractorDelegation(contractorName, targetSegment, durationMinutes);
    setShowCreateModal(false);
  };

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-400" />
            <h2 className="text-sm font-semibold text-white">
              Temporary Contractor Access &amp; Proxy Re-Encryption (PRE)
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Engineers issue time-bounded cryptographic re-encryption tokens allowing external contractors to inspect specific sectors without disclosing raw pipeline keys or exact coordinates.
          </p>
        </div>

        {isEngineer && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-3.5 py-1.5 rounded text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Issue New Delegation Pass
          </button>
        )}
      </div>

      {/* Notice if not engineer */}
      {!isEngineer && (
        <div className="p-3 rounded bg-amber-950/20 border border-amber-800 text-xs text-amber-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            You are currently authenticated as <strong>{currentUser.role.toUpperCase()}</strong>. Only authorized Engineers or Operators have key-issuing authority to sign PRE delegations.
          </span>
        </div>
      )}

      {/* Active Delegations Table */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">
            Active &amp; Historical Delegation Passes ({delegations.length})
          </h3>
          <span className="text-[11px] font-mono text-slate-400">
            AUTO-EXPIRING CERTIFICATES
          </span>
        </div>

        <div className="space-y-3">
          {delegations.map(del => {
            const isExpired = new Date(del.expiresAt).getTime() < Date.now();
            const isActive = !del.isRevoked && !isExpired;

            return (
              <div
                key={del.id}
                className={`p-4 rounded-lg border transition-all ${
                  isActive
                    ? 'bg-slate-900/90 border-slate-700'
                    : 'bg-black/40 border-slate-800 opacity-60'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-white">{del.id}</span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                        del.isRevoked
                          ? 'bg-red-950 text-red-300 border border-red-800'
                          : isExpired
                          ? 'bg-slate-800 text-slate-400'
                          : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      }`}
                    >
                      {del.isRevoked ? 'REVOKED' : isExpired ? 'EXPIRED' : 'ACTIVE DELEGATION'}
                    </span>
                    <span className="text-xs font-semibold text-blue-400 font-mono">
                      {del.segmentId}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-[11px] font-mono text-slate-400">
                      Access Count: <strong className="text-white">{del.accessCount}</strong> queries
                    </span>
                    {isActive && isEngineer && (
                      <button
                        onClick={() => revokeContractorDelegation(del.id)}
                        className="px-2.5 py-1 rounded text-xs font-medium bg-red-950 hover:bg-red-900 text-red-300 border border-red-800 transition-colors"
                      >
                        Revoke Access Pass
                      </button>
                    )}
                  </div>
                </div>

                <div className="text-xs font-medium text-slate-200 mb-2">
                  Recipient: <strong className="text-white">{del.contractorName}</strong> ({del.contractorId})
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs mb-3">
                  <div className="p-2 rounded bg-black/40 border border-slate-800/80">
                    <span className="text-[10px] text-slate-500 block">PERMITTED TELEMETRY SCOPE:</span>
                    <ul className="text-slate-300 text-[11px] list-disc list-inside mt-0.5">
                      {del.permittedData.map((p, idx) => (
                        <li key={idx}>{p}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-2 rounded bg-black/40 border border-slate-800/80 font-mono text-[10px] space-y-1">
                    <div className="text-slate-500">RE-ENCRYPTION KEY (rk_E→C):</div>
                    <div className="text-cyan-400 truncate">{del.reEncryptionKeyToken}</div>
                    <div className="text-slate-500">ISSUED BY: {del.issuedBy}</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500 font-mono pt-2 border-t border-slate-800">
                  <span>Issued: {new Date(del.issuedAt).toLocaleTimeString()}</span>
                  <span className={isActive ? 'text-amber-400 font-bold' : ''}>
                    Expires: {new Date(del.expiresAt).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Creation Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#0e1424] border border-slate-700 rounded-lg p-5 max-w-md w-full space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Key className="w-4 h-4 text-blue-400" /> Issue Proxy Re-Encryption Pass
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-white text-xs"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-300 block mb-1">Contractor Organization &amp; Name:</label>
                <input
                  type="text"
                  value={contractorName}
                  onChange={e => setContractorName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="text-slate-300 block mb-1">Assigned Pipeline Segment:</label>
                <select
                  value={targetSegment}
                  onChange={e => setTargetSegment(e.target.value as any)}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:border-blue-500 font-mono"
                >
                  <option value="SEG-A">Segment A: Keystone Plains</option>
                  <option value="SEG-B">Segment B: Alpine Ridge Pass</option>
                  <option value="SEG-C">Segment C: River Valley Crossing</option>
                  <option value="SEG-D">Segment D: Coastal Marine Terminal</option>
                </select>
              </div>

              <div>
                <label className="text-slate-300 block mb-1">Delegation Validity Window:</label>
                <select
                  value={durationMinutes}
                  onChange={e => setDurationMinutes(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:border-blue-500"
                >
                  <option value={15}>15 Minutes (Emergency Inspection)</option>
                  <option value={60}>1 Hour (Standard Maintenance Window)</option>
                  <option value={240}>4 Hours (Scheduled Pigging Operation)</option>
                </select>
              </div>

              <div className="p-2.5 rounded bg-blue-950/30 border border-blue-900/60 text-[11px] text-blue-200">
                A re-encryption key rk(E &rarr; C) will be generated and signed. Exact GPS sensor coordinates will be withheld under privacy policies.
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-3 py-1.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-semibold"
                >
                  Generate Delegation Token
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
