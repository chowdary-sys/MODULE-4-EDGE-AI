import React, { useState } from 'react';
import { usePipeline } from '../../context/PipelineContext';
import {
  Lock,
  Shield,
  Key,
  Users,
  Clock,
  Calculator,
  Search,
  Zap,
  CheckCircle2,
  XCircle,
  FileKey,
  Database,
  ArrowRight,
  Eye,
  RefreshCw,
  AlertTriangle
} from 'lucide-react';
import {
  sha256,
  simulateAesGcmEncryption,
  simulateIbeEncrypt,
  simulateIbeDecrypt,
  createAbeCiphertext,
  evaluateAbeAccess,
  generateReEncryptionKey,
  executeFunctionalEncryptionMean,
  evaluateHoneyEncryptionPassword,
  simulateSseTrapdoor,
  simulatePaillierAggregation,
  IbeCiphertext,
  AbeCiphertext,
  HoneyEncryptionResult
} from '../../utils/cryptoSim';

export const SecurityArchitecture: React.FC = () => {
  const { currentUser, sensors, appendAuditLog } = usePipeline();
  const [activeTab, setActiveTab] = useState<
    'cia' | 'aes-dtls' | 'ibe' | 'abe' | 'pre' | 'fe' | 'honey' | 'sse' | 'he'
  >('abe');

  // Interactive ABE state
  const [abeSegment, setAbeSegment] = useState<'SEG-A' | 'SEG-B' | 'SEG-C' | 'SEG-D'>('SEG-B');
  const [abeTestRole, setAbeTestRole] = useState<string>(currentUser.role);
  const [abeResult, setAbeResult] = useState<any>(null);

  // Interactive IBE state
  const [ibeIdentity, setIbeIdentity] = useState<string>('pipeline-edge');
  const [ibeMessage, setIbeMessage] = useState<string>('URGENT: Verify valve V-02 pressure seal calibration.');
  const [ibeCiphertext, setIbeCiphertext] = useState<IbeCiphertext | null>(null);
  const [ibeDecryptId, setIbeDecryptId] = useState<string>('pipeline-edge');
  const [ibeDecryptResult, setIbeDecryptResult] = useState<any>(null);

  // Interactive Honey Encryption state
  const [honeyPasswordInput, setHoneyPasswordInput] = useState<string>('password123');
  const [honeyResult, setHoneyResult] = useState<HoneyEncryptionResult | null>(null);

  // Interactive SSE state
  const [sseKeyword, setSseKeyword] = useState<string>('Pressure drop');
  const [sseTrapdoor, setSseTrapdoor] = useState<string>('');
  const [sseMatches, setSseMatches] = useState<any[]>([]);

  // Interactive HE state
  const [heResult, setHeResult] = useState<any>(null);

  // Interactive FE state
  const [feResult, setFeResult] = useState<any>(null);

  // Run ABE evaluation
  const handleRunAbe = () => {
    const policy = {
      requiredRole: 'engineer',
      requiredSegment: abeSegment,
      expression: `(Role == Engineer) AND (Segment == ${abeSegment})`
    };
    const secretTelemetry = `CONFIDENTIAL SENSOR PAYLOAD: [P1=73.4 bar, P2=73.6 bar, Acoustic=31.2 dB, Valve V-02 Position: 100% nominal].`;
    const ct = createAbeCiphertext(policy, secretTelemetry);

    // Evaluate with test user attributes
    const userSegs = abeTestRole === 'engineer' ? ['SEG-A', 'SEG-B'] : currentUser.assignedSegments;
    const res = evaluateAbeAccess(abeTestRole, userSegs, ct);
    setAbeResult(res);

    appendAuditLog(
      'ABE_ACCESS_EVALUATION',
      abeSegment,
      res.granted ? 'ALLOWED' : 'DENIED',
      `Attribute-Based Encryption evaluation: Role=${abeTestRole}, TargetPolicy="${policy.expression}". Outcome: ${res.granted ? 'Granted' : 'Denied'}.`
    );
  };

  // Run IBE encryption & decryption
  const handleEncryptIbe = () => {
    const ct = simulateIbeEncrypt(ibeIdentity, ibeMessage);
    setIbeCiphertext(ct);
    setIbeDecryptResult(null);
  };

  const handleDecryptIbe = () => {
    if (!ibeCiphertext) return;
    const res = simulateIbeDecrypt(ibeCiphertext, ibeDecryptId);
    setIbeDecryptResult(res);
  };

  // Run Honey Encryption test
  const handleTestHoneyEncryption = () => {
    const res = evaluateHoneyEncryptionPassword(honeyPasswordInput);
    setHoneyResult(res);
    appendAuditLog(
      'HONEY_ENCRYPTION_ATTEMPT',
      'NODE_PASSWORD_VAULT',
      res.isGenuine ? 'ALLOWED' : 'TAMPER_DETECTED',
      `Honey encryption query with password attempt. Genuine: ${res.isGenuine}. Decoy generator active.`
    );
  };

  // Run SSE Search
  const handleRunSse = () => {
    const trap = simulateSseTrapdoor(sseKeyword);
    setSseTrapdoor(trap);

    const mockEncryptedIndex = [
      { id: 'INC-701', kw: 'pressure drop', seg: 'SEG-B', title: 'ENC: Rapid NPW gradient loss on Segment B', roles: ['engineer', 'operator', 'regulator'] },
      { id: 'INC-702', kw: 'acoustic anomaly', seg: 'SEG-C', title: 'ENC: Hydrophone burst at River Crossing', roles: ['engineer', 'operator'] },
      { id: 'INC-703', kw: 'sensor malfunction', seg: 'SEG-A', title: 'ENC: Transient battery drain on S-A04', roles: ['engineer', 'operator', 'contractor'] },
      { id: 'INC-704', kw: 'pressure drop', seg: 'SEG-D', title: 'ENC: Minor terminal manifold pressure delta', roles: ['engineer', 'operator', 'regulator'] }
    ];

    const kwLower = sseKeyword.toLowerCase();
    const matches = mockEncryptedIndex.filter(item => item.kw.includes(kwLower));
    setSseMatches(matches);
  };

  // Run Homomorphic Aggregation
  const handleRunHe = () => {
    const sampleSensors = sensors.slice(0, 6).map(s => ({ id: s.id, pressure: s.pressure }));
    const res = simulatePaillierAggregation(sampleSensors);
    setHeResult(res);
    appendAuditLog('HE_PAILLIER_AGGREGATE', 'SEG-A', 'ALLOWED', `Homomorphic addition performed across 6 encrypted sensor ciphertexts directly on edge node.`);
  };

  // Run Functional Encryption
  const handleRunFe = () => {
    const vals = sensors.filter(s => s.segmentId === 'SEG-B').map(s => s.pressure);
    const res = executeFunctionalEncryptionMean({
      segmentId: 'SEG-B',
      functionType: 'INNER_PRODUCT_MEAN',
      sensorValues: vals,
      actorRole: currentUser.role
    });
    setFeResult(res);
    appendAuditLog('FE_INNER_PRODUCT_QUERY', 'SEG-B', 'ALLOWED', `Functional Encryption mean evaluated with functional private key sk_avg. Individual readings protected.`);
  };

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-blue-400" />
            <h2 className="text-sm font-semibold text-white">Cryptographic Security Architecture &amp; Interactive Center</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Production-grade authenticated encryption (AES-256-GCM / SHA-256) paired with mathematical demonstrations of Identity-Based, Attribute-Based, Proxy Re-Encryption, and Functional Encryption schemes.
          </p>
        </div>

        <span className="text-xs font-mono px-2.5 py-1 rounded bg-blue-950 text-blue-300 border border-blue-800">
          CRYPTO VERIFICATION ACTIVE
        </span>
      </div>

      {/* Cryptography Scheme Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-800 text-xs">
        {[
          { id: 'abe', label: 'Attribute-Based (ABE)' },
          { id: 'ibe', label: 'Identity-Based (IBE)' },
          { id: 'pre', label: 'Proxy Re-Encryption (PRE)' },
          { id: 'fe', label: 'Functional Encryption (FE)' },
          { id: 'honey', label: 'Honey Encryption' },
          { id: 'sse', label: 'Searchable Symm (SSE)' },
          { id: 'he', label: 'Homomorphic (HE)' },
          { id: 'aes-dtls', label: 'AES & DTLS 1.3' },
          { id: 'cia', label: 'CIA Triad Hardening' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3 py-2 rounded-t font-medium whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? 'bg-[#0e1424] text-blue-400 border-t-2 border-blue-500 border-x border-slate-800'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: CP-ABE (Attribute-Based Encryption) */}
      {activeTab === 'abe' && (
        <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">Ciphertext-Policy Attribute-Based Encryption (CP-ABE)</h3>
              <p className="text-xs text-slate-400">
                Enforces fine-grained mathematical access control: Access is granted if and only if the decrypter satisfies both required attributes.
              </p>
            </div>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
              POLICY: Engineer AND Segment
            </span>
          </div>

          <div className="p-3.5 rounded bg-slate-900 border border-slate-800 space-y-3">
            <span className="text-xs font-semibold text-slate-300 block">Interactive Access Policy Evaluator</span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Target Segment Protected by Ciphertext:</label>
                <select
                  value={abeSegment}
                  onChange={e => setAbeSegment(e.target.value as any)}
                  className="w-full bg-slate-800 border border-slate-700 text-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:border-blue-500"
                >
                  <option value="SEG-A">Segment A: Keystone Plains</option>
                  <option value="SEG-B">Segment B: Alpine Ridge Pass</option>
                  <option value="SEG-C">Segment C: River Valley Crossing</option>
                  <option value="SEG-D">Segment D: Coastal Marine Terminal</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Simulated User Role Attributes:</label>
                <select
                  value={abeTestRole}
                  onChange={e => setAbeTestRole(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:border-blue-500"
                >
                  <option value="engineer">Engineer (Assigned to Segments A &amp; B)</option>
                  <option value="operator">Operator (Global oversight, no engineering key)</option>
                  <option value="contractor">Contractor (No ABE master secret)</option>
                  <option value="regulator">Regulator (Compliance only)</option>
                </select>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={handleRunAbe}
                className="px-4 py-2 rounded text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
              >
                Evaluate Cryptographic Decryption
              </button>
            </div>

            {abeResult && (
              <div
                className={`p-3 rounded border text-xs space-y-1.5 ${
                  abeResult.granted
                    ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
                    : 'bg-red-950/40 border-red-800 text-red-300'
                }`}
              >
                <div className="flex items-center gap-2 font-bold font-mono">
                  {abeResult.granted ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  <span>{abeResult.granted ? 'CRYPTOGRAPHIC ACCESS GRANTED' : 'CRYPTOGRAPHIC ACCESS DENIED'}</span>
                </div>
                <p className="text-slate-300">{abeResult.reason}</p>
                {abeResult.granted && (
                  <div className="mt-2 p-2 rounded bg-black/60 font-mono text-[11px] text-emerald-400">
                    {abeResult.decryptedData}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Identity-Based Encryption (IBE) */}
      {activeTab === 'ibe' && (
        <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white">Identity-Based Encryption (IBE)</h3>
            <p className="text-xs text-slate-400">
              Uses arbitrary strings (e.g., <code className="text-cyan-400 font-mono">pipeline-edge</code>) as cryptographic public keys. Eliminates public key certificate infrastructure between edge nodes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Encryption Box */}
            <div className="p-3.5 rounded bg-slate-900 border border-slate-800 space-y-2 text-xs">
              <span className="font-semibold text-slate-200 block">1. Encrypt directly to Target Identity</span>
              <div>
                <label className="text-slate-400 block mb-1">Public Identity String:</label>
                <input
                  type="text"
                  value={ibeIdentity}
                  onChange={e => setIbeIdentity(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-slate-200 rounded px-2.5 py-1.5 font-mono"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Dispatch Payload:</label>
                <input
                  type="text"
                  value={ibeMessage}
                  onChange={e => setIbeMessage(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-slate-200 rounded px-2.5 py-1.5"
                />
              </div>
              <button
                onClick={handleEncryptIbe}
                className="w-full py-1.5 rounded text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
              >
                Compute IBE Pairing Ciphertext
              </button>

              {ibeCiphertext && (
                <div className="p-2.5 rounded bg-black/50 border border-slate-800 font-mono text-[10px] space-y-1">
                  <div className="text-cyan-400">Recipient ID: {ibeCiphertext.recipientIdentity}</div>
                  <div className="text-slate-400 truncate">Point U: {ibeCiphertext.uPoint}</div>
                  <div className="text-slate-400 truncate">V Mask: {ibeCiphertext.vMask}</div>
                </div>
              )}
            </div>

            {/* Decryption Box */}
            <div className="p-3.5 rounded bg-slate-900 border border-slate-800 space-y-2 text-xs">
              <span className="font-semibold text-slate-200 block">2. Decrypt with Private Key extracted from PKG</span>
              <div>
                <label className="text-slate-400 block mb-1">Node Attempting Decryption:</label>
                <input
                  type="text"
                  value={ibeDecryptId}
                  onChange={e => setIbeDecryptId(e.target.value)}
                  placeholder="Enter recipient identity (e.g. pipeline-edge)"
                  className="w-full bg-slate-800 border border-slate-700 text-slate-200 rounded px-2.5 py-1.5 font-mono"
                />
              </div>
              <button
                onClick={handleDecryptIbe}
                disabled={!ibeCiphertext}
                className="w-full py-1.5 rounded text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white transition-colors"
              >
                Derive Private Key &amp; Decrypt
              </button>

              {ibeDecryptResult && (
                <div
                  className={`p-2.5 rounded border text-xs ${
                    ibeDecryptResult.success
                      ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
                      : 'bg-red-950/40 border-red-800 text-red-300'
                  }`}
                >
                  <div className="font-bold font-mono">
                    {ibeDecryptResult.success ? 'IBE DECRYPT SUCCESS' : 'IDENTITY MISMATCH'}
                  </div>
                  <div className="text-[11px] mt-1">{ibeDecryptResult.plaintext || ibeDecryptResult.error}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Proxy Re-Encryption (PRE) */}
      {activeTab === 'pre' && (
        <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">Proxy Re-Encryption (PRE) Workflow</h3>
              <p className="text-xs text-slate-400">
                Authorized engineers delegate temporary access to contractors without exposing engineer master private keys.
              </p>
            </div>
            <span className="text-xs font-mono text-cyan-400">BBS98 / AFGH Scheme</span>
          </div>

          <div className="p-3.5 rounded bg-slate-900 border border-slate-800 space-y-3 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-2.5 rounded bg-black/40 border border-slate-800">
                <span className="text-blue-400 font-bold block mb-1">Step 1: Original Ciphertext</span>
                <p className="text-slate-400 text-[11px]">
                  Pipeline telemetry encrypted under Engineer Dr. Elena Rostova&apos;s public key pk_E.
                </p>
              </div>

              <div className="p-2.5 rounded bg-black/40 border border-slate-800">
                <span className="text-cyan-400 font-bold block mb-1">Step 2: Re-Encryption Key rk(E &rarr; C)</span>
                <p className="text-slate-400 text-[11px]">
                  Engineer generates re-encryption key rk(E &rarr; C) = e / c (mod q) and sends it to Edge Node Alpha proxy. Edge node cannot read plaintext!
                </p>
              </div>

              <div className="p-2.5 rounded bg-black/40 border border-slate-800">
                <span className="text-emerald-400 font-bold block mb-1">Step 3: Contractor Decryption</span>
                <p className="text-slate-400 text-[11px]">
                  Proxy transforms ciphertext C_E &rarr; C_C. Contractor David Chen decrypts with own private key sk_C.
                </p>
              </div>
            </div>

            <div className="mt-3 p-3 rounded bg-blue-950/20 border border-blue-800/60 text-slate-300">
              <span className="text-blue-300 font-semibold block mb-1">Security Guarantee:</span>
              <p className="text-[11px] leading-relaxed">
                The edge node acts as an untrusted proxy. It transforms ciphertext from one recipient key to another without recovering the underlying telemetry and without learning either party&apos;s private secret.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Functional Encryption (FE) */}
      {activeTab === 'fe' && (
        <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">Functional Encryption (FE) for Privacy-Preserving Queries</h3>
              <p className="text-xs text-slate-400">
                Allows computing aggregate functions (e.g., segment mean pressure) without revealing individual sensor readings.
              </p>
            </div>
            <span className="text-xs font-mono text-emerald-400">Inner-Product FE</span>
          </div>

          <div className="p-3.5 rounded bg-slate-900 border border-slate-800 space-y-3 text-xs">
            <p className="text-slate-300 text-xs">
              Under standard encryption, the user either has the key (all 6 sensor readings exposed) or does not. With Functional Encryption, the engineer holds a functional secret key sk_f for the function f(x) = (1/n) &times; &sum; x_i. Decryption yields ONLY the aggregate average!
            </p>

            <button
              onClick={handleRunFe}
              className="px-4 py-2 rounded text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
            >
              Execute FE Segment Average Query (Segment B)
            </button>

            {feResult && (
              <div className="p-3 rounded bg-black/50 border border-emerald-800 text-xs space-y-2 font-mono">
                <div className="flex justify-between text-white font-bold">
                  <span>Computed Segment Average:</span>
                  <span className="text-emerald-400 text-sm">{feResult.computedAverage} bar</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Sensors Aggregated:</span>
                  <span>{feResult.sampleCount} transducers</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Individual Plaintext Disclosed:</span>
                  <span className="text-red-400 font-bold">NONE (0/6 disclosed)</span>
                </div>
                <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-800 break-all">
                  Audit Sig: {feResult.auditSignature}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 5: Honey Encryption */}
      {activeTab === 'honey' && (
        <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white">Honey Encryption: Plausible Decoy Generation</h3>
            <p className="text-xs text-slate-400">
              When an attacker brute-forces incorrect passwords, Honey Encryption returns realistic-looking decoy telemetry instead of an error, trapping the adversary in a honey environment.
            </p>
          </div>

          <div className="p-3.5 rounded bg-slate-900 border border-slate-800 space-y-3 text-xs">
            <div>
              <label className="text-slate-400 block mb-1">
                Enter Node Password (Try <code className="text-emerald-400">PipelineGuard#Secure2026</code> vs any incorrect guess like <code className="text-amber-400">admin123</code>):
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={honeyPasswordInput}
                  onChange={e => setHoneyPasswordInput(e.target.value)}
                  className="flex-1 bg-slate-800 border border-slate-700 text-slate-200 rounded px-2.5 py-1.5 font-mono text-xs"
                />
                <button
                  onClick={handleTestHoneyEncryption}
                  className="px-4 py-1.5 rounded text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white transition-colors"
                >
                  Test Honey Decryption
                </button>
              </div>
            </div>

            {honeyResult && (
              <div className="p-3 rounded bg-black/60 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-xs">Decryption Output:</span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                      honeyResult.isGenuine ? 'bg-emerald-950 text-emerald-300' : 'bg-amber-950 text-amber-300'
                    }`}
                  >
                    {honeyResult.isGenuine ? 'GENUINE TELEMETRY' : 'PLAUSIBLE DECOY (HONEY TRAP)'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-mono text-[11px] bg-slate-950 p-2.5 rounded">
                  <div>Node ID: <span className="text-white">{honeyResult.producedData.nodeId}</span></div>
                  <div>Operating State: <span className="text-cyan-400">{honeyResult.producedData.operatingState}</span></div>
                  <div>Pressure: <span className="text-emerald-400 font-bold">{honeyResult.producedData.pressure} bar</span></div>
                  <div>Valve Position: <span className="text-slate-300">{honeyResult.producedData.valvePosition}</span></div>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed font-sans">{honeyResult.defenseMechanism}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 6: Searchable Symmetric Encryption (SSE) */}
      {activeTab === 'sse' && (
        <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white">Searchable Symmetric Encryption (SSE)</h3>
            <p className="text-xs text-slate-400">
              Search encrypted anomaly incidents over ciphertext indices using cryptographic trapdoors without revealing search terms.
            </p>
          </div>

          <div className="p-3.5 rounded bg-slate-900 border border-slate-800 space-y-3 text-xs">
            <div>
              <label className="text-slate-400 block mb-1">Search Keyword (e.g. &quot;Pressure drop&quot;, &quot;Acoustic anomaly&quot;, &quot;Sensor malfunction&quot;):</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={sseKeyword}
                  onChange={e => setSseKeyword(e.target.value)}
                  className="flex-1 bg-slate-800 border border-slate-700 text-slate-200 rounded px-2.5 py-1.5"
                />
                <button
                  onClick={handleRunSse}
                  className="px-4 py-1.5 rounded text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
                >
                  Generate Trapdoor &amp; Search
                </button>
              </div>
            </div>

            {sseTrapdoor && (
              <div className="p-2.5 rounded bg-black/40 border border-slate-800 font-mono text-[11px]">
                <span className="text-slate-400 block text-[10px]">CRYPTOGRAPHIC TRAPDOOR (HMAC):</span>
                <span className="text-cyan-400">{sseTrapdoor}</span>
              </div>
            )}

            {sseMatches.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-slate-300 font-semibold block">Matching Encrypted Incidents:</span>
                {sseMatches.map(m => (
                  <div key={m.id} className="p-2 rounded bg-slate-950 border border-slate-800 flex items-center justify-between text-xs font-mono">
                    <span className="text-white font-bold">{m.id} ({m.seg})</span>
                    <span className="text-slate-300 font-sans">{m.title}</span>
                    <span className="text-[10px] text-emerald-400">PERMITTED</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 7: Homomorphic Encryption (HE) */}
      {activeTab === 'he' && (
        <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white">Additive Homomorphic Encryption (Paillier Cryptosystem)</h3>
            <p className="text-xs text-slate-400">
              Enables edge computing nodes to aggregate pressure readings directly on ciphertexts:
              Enc(m1) &times; Enc(m2) mod n&sup2; = Enc(m1 + m2 mod n).
            </p>
          </div>

          <div className="p-3.5 rounded bg-slate-900 border border-slate-800 space-y-3 text-xs">
            <button
              onClick={handleRunHe}
              className="px-4 py-2 rounded text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
            >
              Perform Homomorphic Aggregation on 6 Sensors
            </button>

            {heResult && (
              <div className="space-y-3">
                <div className="p-3 rounded bg-black/50 border border-slate-800 font-mono text-[11px] space-y-1.5">
                  <div className="text-cyan-400">Aggregated Homomorphic Ciphertext: {heResult.encryptedSumCiphertext}</div>
                  <div className="text-white font-bold">Decrypted Total Pressure: {heResult.decryptedTotalPressure} bar</div>
                  <div className="text-emerald-400 font-bold">Computed Pipeline Mean: {heResult.calculatedAverage} bar</div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono text-[10px]">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="pb-1">STEP</th>
                        <th className="pb-1">SENSOR</th>
                        <th className="pb-1">PLAINTEXT P</th>
                        <th className="pb-1">PAILLIER CIPHERTEXT</th>
                        <th className="pb-1">HOMOMORPHIC RUNNING PRODUCT</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/40">
                      {heResult.steps.map((st: any) => (
                        <tr key={st.step}>
                          <td className="py-1 text-slate-500">{st.step}</td>
                          <td className="py-1 text-white">{st.sensorId}</td>
                          <td className="py-1 text-slate-300">{st.plaintextPressure} bar</td>
                          <td className="py-1 text-slate-400">{st.encryptedCiphertext}</td>
                          <td className="py-1 text-cyan-400">{st.runningHomomorphicProduct}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 8: AES & DTLS 1.3 */}
      {activeTab === 'aes-dtls' && (
        <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 space-y-4 text-xs">
          <div>
            <h3 className="text-sm font-semibold text-white">AES-256-GCM &amp; Datagram Transport Layer Security (DTLS 1.3)</h3>
            <p className="text-slate-400 mt-1">
              Provides low-latency datagram encryption over UDP between field sensors and edge compute nodes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 rounded bg-slate-900 border border-slate-800 space-y-2">
              <span className="font-semibold text-blue-400 block">DTLS 1.3 Handshake &amp; Replay Protection</span>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Utilizes sliding-window anti-replay counters. Ephemeral Diffie-Hellman key exchanges (ECDHE-X25519) guarantee forward secrecy even if long-term credentials are hypothetically leaked.
              </p>
              <div className="p-2 rounded bg-black/40 font-mono text-[10px] text-slate-300">
                CIPHER: TLS_AES_256_GCM_SHA384<br />
                KEY LENGTH: 256 bits | AUTH TAG: 128 bits
              </div>
            </div>

            <div className="p-3 rounded bg-slate-900 border border-slate-800 space-y-2">
              <span className="font-semibold text-emerald-400 block">Lightweight Sensor Footprint</span>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Optimized for low-power ARM microcontrollers. Hardware-accelerated AES-GCM takes &lt; 0.12 ms per transmission burst, preserving battery life for up to 3 years in the field.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 9: CIA Triad Hardening */}
      {activeTab === 'cia' && (
        <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 space-y-4 text-xs">
          <div>
            <h3 className="text-sm font-semibold text-white">CIA Triad Cybersecurity Implementation Matrix</h3>
            <p className="text-slate-400 mt-1">
              Industrial pipeline cybersecurity requires balancing confidentiality, tamper-proof integrity, and high operational availability.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-3 rounded bg-slate-900 border border-slate-800 space-y-2">
              <span className="font-bold text-blue-400 block">Confidentiality</span>
              <ul className="space-y-1 text-slate-300 text-[11px] list-disc list-inside">
                <li>AES-256-GCM authenticated payloads</li>
                <li>CP-ABE role-segment access boundaries</li>
                <li>Obfuscated GPS bounding box coordinates</li>
                <li>Ephemeral TID identifier rotation</li>
              </ul>
            </div>

            <div className="p-3 rounded bg-slate-900 border border-slate-800 space-y-2">
              <span className="font-bold text-emerald-400 block">Integrity</span>
              <ul className="space-y-1 text-slate-300 text-[11px] list-disc list-inside">
                <li>HMAC-SHA256 sensor message signatures</li>
                <li>PUF silicon fingerprint authentication</li>
                <li>ECDSA signed regulator compliance records</li>
                <li>Immutable hash-chained audit trails</li>
              </ul>
            </div>

            <div className="p-3 rounded bg-slate-900 border border-slate-800 space-y-2">
              <span className="font-bold text-cyan-400 block">Availability</span>
              <ul className="space-y-1 text-slate-300 text-[11px] list-disc list-inside">
                <li>Autonomous edge processing (~3.8ms)</li>
                <li>Local failover if central cloud disconnects</li>
                <li>94.4% network bandwidth optimization</li>
                <li>Heartbeat telemetry and fault alarms</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
