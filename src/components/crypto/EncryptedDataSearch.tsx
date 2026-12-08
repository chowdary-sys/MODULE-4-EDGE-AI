import React, { useState } from 'react';
import { usePipeline } from '../../context/PipelineContext';
import { FileKey, Search, Lock, ShieldCheck, CheckCircle2, AlertTriangle, Key } from 'lucide-react';
import { simulateSseTrapdoor } from '../../utils/cryptoSim';

export const EncryptedDataSearch: React.FC = () => {
  const { currentUser, appendAuditLog } = usePipeline();
  const [keyword, setKeyword] = useState<string>('Pressure drop');
  const [trapdoorHex, setTrapdoorHex] = useState<string>('');
  const [hasSearched, setHasSearched] = useState<boolean>(false);

  // Pre-indexed encrypted incidents database
  const encryptedDatabase = [
    {
      id: 'ENC-REC-01',
      title: 'ENC: Rapid NPW gradient drop on Alpine Ridge sector',
      rawKeyword: 'pressure drop',
      segment: 'SEG-B',
      severity: 'CRITICAL',
      allowedRoles: ['engineer', 'operator', 'regulator'],
      timestamp: '2026-10-27T02:40:00Z',
      ciphertextSnippet: '0x8f22bb49...[AES-GCM-CIPHER]'
    },
    {
      id: 'ENC-REC-02',
      title: 'ENC: High-frequency hydrophone burst during high-flow transient',
      rawKeyword: 'acoustic anomaly',
      segment: 'SEG-C',
      severity: 'WARNING',
      allowedRoles: ['engineer', 'operator'],
      timestamp: '2026-10-27T02:15:00Z',
      ciphertextSnippet: '0x3344cc99...[AES-GCM-CIPHER]'
    },
    {
      id: 'ENC-REC-03',
      title: 'ENC: Transducer S-A04 voltage droop and RF attenuation',
      rawKeyword: 'sensor malfunction',
      segment: 'SEG-A',
      severity: 'INFO',
      allowedRoles: ['engineer', 'operator', 'contractor'],
      timestamp: '2026-10-27T01:50:00Z',
      ciphertextSnippet: '0xaa771122...[AES-GCM-CIPHER]'
    },
    {
      id: 'ENC-REC-04',
      title: 'ENC: Piezoresistive manifold pressure transient near river bend',
      rawKeyword: 'pressure drop',
      segment: 'SEG-C',
      severity: 'WARNING',
      allowedRoles: ['engineer', 'operator', 'regulator'],
      timestamp: '2026-10-27T01:10:00Z',
      ciphertextSnippet: '0x55ee0011...[AES-GCM-CIPHER]'
    },
    {
      id: 'ENC-REC-05',
      title: 'ENC: Corrupt telemetry packet signature rejected at Edge Delta',
      rawKeyword: 'data poisoning',
      segment: 'SEG-D',
      severity: 'WARNING',
      allowedRoles: ['engineer', 'operator', 'regulator'],
      timestamp: '2026-10-27T00:45:00Z',
      ciphertextSnippet: '0x778899aa...[AES-GCM-CIPHER]'
    }
  ];

  const handleSearch = () => {
    const trapdoor = simulateSseTrapdoor(keyword);
    setTrapdoorHex(trapdoor);
    setHasSearched(true);

    appendAuditLog(
      'SSE_TRAPDOOR_SEARCH',
      'ENCRYPTED_INCIDENT_INDEX',
      'ALLOWED',
      `Searchable Symmetric Encryption query issued for trapdoor corresponding to keyword category.`
    );
  };

  const matchingRecords = encryptedDatabase.filter(rec => {
    const keywordMatches = rec.rawKeyword.toLowerCase().includes(keyword.trim().toLowerCase());
    return keywordMatches;
  });

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FileKey className="w-5 h-5 text-blue-400" />
            <h2 className="text-sm font-semibold text-white">Searchable Symmetric Encryption (SSE) Console</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Search over encrypted pipeline anomaly logs using cryptographic trapdoors. The central storage provider learns neither the search keywords nor the contents of the returned incident records.
          </p>
        </div>
        <span className="text-xs font-mono px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
          CURTMOUNT / OSTROVSKY SCHEME
        </span>
      </div>

      {/* Query Bar */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 space-y-3">
        <label className="text-xs font-semibold text-slate-300 block">
          Select or Type Search Keyword:
        </label>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={keyword}
            onChange={e => setKeyword(e.target.value)}
            placeholder="e.g. Pressure drop, Acoustic anomaly, Sensor malfunction, Data poisoning..."
            className="flex-1 bg-slate-900 border border-slate-700 text-slate-200 rounded px-3 py-2 text-xs focus:outline-none focus:border-blue-500 font-mono"
          />
          <button
            onClick={handleSearch}
            className="px-5 py-2 rounded text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors flex items-center justify-center gap-2"
          >
            <Search className="w-3.5 h-3.5" />
            Generate Trapdoor &amp; Query
          </button>
        </div>

        {/* Quick Keyword Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] text-slate-500">Quick Tokens:</span>
          {['Pressure drop', 'Acoustic anomaly', 'Sensor malfunction', 'Data poisoning'].map(kw => (
            <button
              key={kw}
              onClick={() => {
                setKeyword(kw);
                const trap = simulateSseTrapdoor(kw);
                setTrapdoorHex(trap);
                setHasSearched(true);
              }}
              className="px-2 py-0.5 rounded text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            >
              {kw}
            </button>
          ))}
        </div>

        {trapdoorHex && (
          <div className="p-3 rounded bg-black/50 border border-slate-800 font-mono text-xs space-y-1">
            <div className="flex items-center justify-between text-slate-400 text-[11px]">
              <span>BLINDED SEARCH TRAPDOOR:</span>
              <span className="text-emerald-400">HMAC-SHA256 Token</span>
            </div>
            <div className="text-cyan-400 break-all">{trapdoorHex}</div>
          </div>
        )}
      </div>

      {/* Search Results */}
      {hasSearched && (
        <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">
              Encrypted Index Matches ({matchingRecords.length} records found)
            </h3>
            <span className="text-xs font-mono text-slate-400">
              Active User Role: <span className="text-blue-400 uppercase font-semibold">{currentUser.role}</span>
            </span>
          </div>

          <div className="space-y-2">
            {matchingRecords.map(rec => {
              const isRolePermitted = rec.allowedRoles.includes(currentUser.role);
              return (
                <div
                  key={rec.id}
                  className={`p-3 rounded-lg border text-xs transition-colors ${
                    isRolePermitted
                      ? 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                      : 'bg-red-950/20 border-red-900/60 opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-white">{rec.id}</span>
                      <span className="font-mono text-cyan-400">{rec.segment}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 font-mono">
                        {rec.severity}
                      </span>
                    </div>
                    {isRolePermitted ? (
                      <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> DECRYPT PERMITTED
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono text-red-400 flex items-center gap-1">
                        <Lock className="w-3 h-3" /> ACCESS DENIED (Role Restricted)
                      </span>
                    )}
                  </div>

                  <div className="font-semibold text-slate-200 mt-1">
                    {isRolePermitted ? rec.title : '[CIPHERTEXT LOCKED - INSUFFICIENT CLEARANCE]'}
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono mt-2 pt-2 border-t border-slate-800/60">
                    <span>Cipher: {rec.ciphertextSnippet}</span>
                    <span>Logged: {new Date(rec.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
