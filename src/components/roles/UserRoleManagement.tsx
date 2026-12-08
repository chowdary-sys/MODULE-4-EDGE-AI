import React from 'react';
import { usePipeline } from '../../context/PipelineContext';
import {
  Users,
  Shield,
  ShieldCheck,
  Lock,
  CheckCircle2,
  XCircle,
  Eye,
  Key,
  Clock,
  Bot
} from 'lucide-react';
import { UserRole } from '../../types/pipeline';
import { INITIAL_USERS } from '../../mock/pipelineData';

export const UserRoleManagement: React.FC = () => {
  const { currentUser, switchUser } = usePipeline();

  const roleSpecs: Record<
    UserRole,
    {
      title: string;
      desc: string;
      permissions: { capability: string; granted: boolean }[];
      cryptographicKeysHeld: string[];
    }
  > = {
    operator: {
      title: 'Pipeline Operator',
      desc: 'Supervises global pipeline topology, hydraulic pressure stability, flow alarms, and sector emergency trip valves.',
      permissions: [
        { capability: 'View Overall Pipeline SCADA Status', granted: true },
        { capability: 'Emergency Sector Valve Trip Controls', granted: true },
        { capability: 'Acknowledge Operational Alarms', granted: true },
        { capability: 'Decrypt Detailed ABE Engineering Telemetry', granted: false },
        { capability: 'Generate Contractor PRE Delegation Tokens', granted: false },
        { capability: 'View Exact Raw Sensor Coordinates', granted: true }
      ],
      cryptographicKeysHeld: ['Operator HMAC Auth Token', 'SCADA Session TLS 1.3 Key']
    },
    engineer: {
      title: 'Pipeline Systems Engineer',
      desc: 'Authorized to analyze deep pressure & acoustic transients on assigned segments, evaluate CP-ABE payloads, run FE mean queries, and delegate contractor passes.',
      permissions: [
        { capability: 'View Overall Pipeline SCADA Status', granted: true },
        { capability: 'Decrypt ABE Encrypted Segment Telemetry', granted: true },
        { capability: 'Execute Functional Encryption (FE) Mean Queries', granted: true },
        { capability: 'Search Encrypted SSE Incident Database', granted: true },
        { capability: 'Generate Time-Bound Contractor PRE Delegations', granted: true },
        { capability: 'View Exact Un-obfuscated GPS Coordinates', granted: true }
      ],
      cryptographicKeysHeld: ['CP-ABE Private Key {Role=Engineer, Seg=A,B}', 'Functional Private Key sk_avg', 'PRE Master Signing Key']
    },
    contractor: {
      title: 'Field Maintenance Contractor',
      desc: 'Restricted temporary physical maintenance access. Granted time-bound Proxy Re-Encryption passes strictly for assigned pipeline segment with obfuscated GPS.',
      permissions: [
        { capability: 'View Assigned Delegated Segment Only', granted: true },
        { capability: 'View Obfuscated Location Grids (±5km)', granted: true },
        { capability: 'View Unassigned Segments (A, C, D)', granted: false },
        { capability: 'Decrypt Master Engineering Secrets', granted: false },
        { capability: 'Emergency Valve Trip Controls', granted: false },
        { capability: 'Access Immutable Audit Trail', granted: false }
      ],
      cryptographicKeysHeld: ['Temporary PRE Decryption Key sk_C', 'Ephemeral Session Token (Expires in 45m)']
    },
    regulator: {
      title: 'Pipeline Safety Authority Inspector',
      desc: 'Audits safety compliance, validates cryptographically signed JWT inspection reports, reviews immutable incident logs, and exports certified ledgers.',
      permissions: [
        { capability: 'Inspect Verified Compliance Reports', granted: true },
        { capability: 'Verify ECDSA / JWT Cryptographic Signatures', granted: true },
        { capability: 'Audit Immutable Cryptographic Log Chain', granted: true },
        { capability: 'Export Regulatory Compliance Ledgers', granted: true },
        { capability: 'Alter Operational Valve Settings', granted: false },
        { capability: 'Modify Audit Trail Records', granted: false }
      ],
      cryptographicKeysHeld: ['PSA Public Verification Certificate', 'Regulator JWT Auditor Token']
    },
    robot: {
      title: 'Inspection Robot (PIG / AeroDrone)',
      desc: 'Autonomous internal crawler or surveillance drone with machine identity tokens, waypoint verification, and anti-replay nonce protection.',
      permissions: [
        { capability: 'Access Waypoint Navigation Guidance', granted: true },
        { capability: 'Transfer Machine Context Tokens', granted: true },
        { capability: 'Direct Sensor Tamper Verification', granted: true },
        { capability: 'Access Personnel Audit Records', granted: false },
        { capability: 'Control Central SCADA Routing', granted: false },
        { capability: 'Modify Sensor Ephemeral IDs', granted: false }
      ],
      cryptographicKeysHeld: ['Machine Mutual-TLS Identity Certificate', 'Anti-Replay Nonce Key']
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-400" />
            <h2 className="text-sm font-semibold text-white">Role-Based Access Control (RBAC) &amp; Identity Management</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Enforces the principle of least privilege (PoLP) across operational personnel, engineering specialists, contractors, statutory regulators, and autonomous inspection machines.
          </p>
        </div>

        <div className="text-xs font-mono text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded">
          Active User: <span className="text-blue-400 font-bold">{currentUser.name}</span> ({currentUser.role.toUpperCase()})
        </div>
      </div>

      {/* Role Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {(['operator', 'engineer', 'contractor', 'regulator', 'robot'] as UserRole[]).map(role => {
          const spec = roleSpecs[role];
          const isCurrentActive = currentUser.role === role;
          const userSample = INITIAL_USERS.find(u => u.role === role);

          return (
            <div
              key={role}
              className={`p-4 rounded-lg border transition-all flex flex-col justify-between ${
                isCurrentActive
                  ? 'bg-[#0f172a] border-blue-500 shadow-md shadow-blue-500/10'
                  : 'bg-[#0e1424] border-slate-800 hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold text-white capitalize">{spec.title}</span>
                  {isCurrentActive ? (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800 font-bold">
                      ACTIVE USER
                    </span>
                  ) : (
                    <button
                      onClick={() => userSample && switchUser(userSample.id)}
                      className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                    >
                      Switch to Role
                    </button>
                  )}
                </div>

                <p className="text-xs text-slate-400 mb-3 leading-relaxed">{spec.desc}</p>

                {/* Capabilities Checklist */}
                <div className="space-y-1.5 text-xs border-t border-slate-800/80 pt-2 mb-3">
                  <span className="text-[10px] font-mono text-slate-500 block mb-1">ACCESS CAPABILITIES:</span>
                  {spec.permissions.map((perm, pIdx) => (
                    <div key={pIdx} className="flex items-center gap-2 text-[11px]">
                      {perm.granted ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                      )}
                      <span className={perm.granted ? 'text-slate-200' : 'text-slate-500'}>
                        {perm.capability}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Cryptographic Keyrings */}
                <div className="p-2.5 rounded bg-slate-900 border border-slate-800 font-mono text-[10px] space-y-1">
                  <span className="text-slate-500 block">CRYPTOGRAPHIC KEYRING:</span>
                  {spec.cryptographicKeysHeld.map((k, kIdx) => (
                    <div key={kIdx} className="text-cyan-400 truncate">
                      • {k}
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                <span>CLEARANCE LEVEL {userSample?.clearanceLevel}</span>
                <span>ID: {userSample?.id}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
