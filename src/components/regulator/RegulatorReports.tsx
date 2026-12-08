import React, { useState } from 'react';
import { usePipeline } from '../../context/PipelineContext';
import {
  FileCheck2,
  ShieldCheck,
  ShieldAlert,
  Download,
  CheckCircle2,
  XCircle,
  FileText,
  Key,
  Lock,
  RefreshCw
} from 'lucide-react';
import { quickHash } from '../../utils/cryptoSim';

export const RegulatorReports: React.FC = () => {
  const { segments, alerts, auditLogs, currentUser, appendAuditLog } = usePipeline();

  // JWT Token State
  const [jwtHeader, setJwtHeader] = useState({
    alg: 'HS256',
    typ: 'JWT'
  });

  const [jwtPayload, setJwtPayload] = useState({
    iss: 'pipelineguard.security.authority',
    sub: 'GOV-INSPECT-22',
    aud: 'psa-gov-regulator',
    role: 'regulator',
    permitted_segments: ['SEG-A', 'SEG-B', 'SEG-C', 'SEG-D'],
    iat: Math.floor(Date.now() / 1000) - 300,
    exp: Math.floor(Date.now() / 1000) + 7200,
    compliance_standard: 'API 1175 / ISO 13623'
  });

  const [isTampered, setIsTampered] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any>(null);

  // Recompute signature
  const rawData = `${btoa(JSON.stringify(jwtHeader))}.${btoa(JSON.stringify(jwtPayload))}`;
  const validSignature = quickHash(`${rawData}_SECRET_REGULATOR_HMAC_KEY_2026`).slice(2, 26);
  const displayedSignature = isTampered ? 'tampered_invalid_sig_0x99' : validSignature;
  const fullToken = `${rawData}.${displayedSignature}`;

  const handleVerifyJwt = () => {
    const isSignatureValid = !isTampered && displayedSignature === validSignature;
    const isNotExpired = jwtPayload.exp > Math.floor(Date.now() / 1000);
    const isIssuerValid = jwtPayload.iss === 'pipelineguard.security.authority';
    const isAudienceValid = jwtPayload.aud === 'psa-gov-regulator';

    const isValid = isSignatureValid && isNotExpired && isIssuerValid && isAudienceValid;

    setVerificationResult({
      isValid,
      signatureCheck: isSignatureValid,
      expirationCheck: isNotExpired,
      issuerCheck: isIssuerValid,
      audienceCheck: isAudienceValid,
      details: isValid
        ? 'Digital cryptographic signature verified with PSA Trust Root. Claims (iss, aud, exp, role) valid.'
        : isTampered
        ? 'CRYPTOGRAPHIC SIGNATURE MISMATCH! Token payload or signature was altered in transit.'
        : 'Token validation failed.'
    });

    appendAuditLog(
      'JWT_REGULATOR_AUDIT',
      'PSA_COMPLIANCE_TOKEN',
      isValid ? 'ALLOWED' : 'TAMPER_DETECTED',
      `Regulator JWT inspection verification: Valid=${isValid}, Tampered=${isTampered}.`
    );
  };

  const downloadComplianceReport = () => {
    const content = `========================================================================
PIPELINEGUARD OFFICIAL REGULATORY SAFETY COMPLIANCE REPORT
GOVERNING AUTHORITY: Pipeline Safety Authority (PSA) / API 1175
AUDITOR BADGE: GOV-INSPECT-22 (Sarah Mitchell)
GENERATION TIMESTAMP: ${new Date().toISOString()}
MODE: SYNTHETIC DEMONSTRATION RECORD
========================================================================

1. SECTOR INTEGRITY SUMMARY:
${segments.map(s => ` - ${s.id}: ${s.name} | P=${s.averagePressure} bar | Flow=${s.flowRate} m3/h | Status=${s.status}`).join('\n')}

2. INCIDENT & ANOMALY LOG:
${alerts.map(a => ` [${a.severity}] ${a.id}: ${a.title} (Status: ${a.status})`).join('\n')}

3. CRYPTOGRAPHIC ATTESTATION:
 - Algorithm: HMAC-SHA256 / AES-256-GCM / CP-ABE
 - JWT Signature: ${fullToken.slice(0, 40)}...
 - Regulatory Verification Status: CERTIFIED COMPLIANT
========================================================================`;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pipelineguard_regulator_report_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);

    appendAuditLog('REGULATOR_REPORT_EXPORT', 'SAFETY_AUDIT_REPORT', 'ALLOWED', 'Official signed compliance report downloaded.');
  };

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-purple-400" />
            <h2 className="text-sm font-semibold text-white">
              Regulator Compliance &amp; JWT Cryptographic Attestation
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Validates digital signatures, token issuer integrity, expiration claims, and role authorization for statutory pipeline safety authorities.
          </p>
        </div>

        <button
          onClick={downloadComplianceReport}
          className="px-3.5 py-1.5 rounded text-xs font-semibold bg-purple-900/60 hover:bg-purple-800 text-purple-200 border border-purple-700/60 transition-colors flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" />
          Download Signed Report
        </button>
      </div>

      {/* Interactive JWT Inspector Card */}
      <div className="p-4 rounded-lg bg-[#0e1424] border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-semibold text-white">Cryptographic JWT Token Inspector</h3>
            <p className="text-xs text-slate-400">Never trust tokens without backend signature and claim verification</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsTampered(prev => !prev)}
              className={`px-3 py-1 rounded text-xs font-medium border transition-colors ${
                isTampered
                  ? 'bg-red-950 border-red-700 text-red-200'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {isTampered ? 'Reset Signature (Valid)' : 'Simulate Signature Tampering'}
            </button>
            <button
              onClick={handleVerifyJwt}
              className="px-4 py-1 rounded text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white transition-colors"
            >
              Verify Cryptographic JWT
            </button>
          </div>
        </div>

        {/* 3 Zones of JWT: Header, Payload, Signature */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
          {/* Header */}
          <div className="p-3 rounded bg-slate-900 border border-red-900/40 space-y-1">
            <span className="text-red-400 font-bold block text-[11px]">1. HEADER (Algorithm &amp; Type)</span>
            <pre className="text-slate-300 text-[10px] overflow-x-auto">
              {JSON.stringify(jwtHeader, null, 2)}
            </pre>
          </div>

          {/* Payload */}
          <div className="p-3 rounded bg-slate-900 border border-purple-900/40 space-y-1">
            <span className="text-purple-400 font-bold block text-[11px]">2. PAYLOAD (Claims &amp; Scope)</span>
            <pre className="text-slate-300 text-[10px] overflow-x-auto">
              {JSON.stringify(jwtPayload, null, 2)}
            </pre>
          </div>

          {/* Signature */}
          <div className="p-3 rounded bg-slate-900 border border-blue-900/40 space-y-1">
            <span className="text-blue-400 font-bold block text-[11px]">3. CRYPTOGRAPHIC SIGNATURE</span>
            <div className={`p-2 rounded bg-black/60 break-all text-[11px] ${isTampered ? 'text-red-400 font-bold' : 'text-emerald-400'}`}>
              {displayedSignature}
            </div>
            <span className="text-[10px] text-slate-500 block font-sans">
              Computed over Base64(Header) + Base64(Payload) with HMAC-SHA256
            </span>
          </div>
        </div>

        {/* Raw Full Encoded String */}
        <div className="p-2.5 rounded bg-black/60 border border-slate-800 font-mono text-[10px] space-y-1">
          <span className="text-slate-500 block">ENCODED JWT BEARER TOKEN:</span>
          <div className="break-all">
            <span className="text-red-400">{btoa(JSON.stringify(jwtHeader))}</span>.
            <span className="text-purple-400">{btoa(JSON.stringify(jwtPayload))}</span>.
            <span className={isTampered ? 'text-red-400' : 'text-blue-400'}>{displayedSignature}</span>
          </div>
        </div>

        {/* Verification Result Callout */}
        {verificationResult && (
          <div
            className={`p-3 rounded-lg border text-xs space-y-2 ${
              verificationResult.isValid
                ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
                : 'bg-red-950/40 border-red-800 text-red-300'
            }`}
          >
            <div className="flex items-center gap-2 font-bold font-mono">
              {verificationResult.isValid ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <XCircle className="w-4 h-4 text-red-400" />
              )}
              <span>{verificationResult.isValid ? 'JWT ATTESTATION VERIFIED' : 'JWT VERIFICATION REJECTED'}</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono">
              <div>Signature: <strong className={verificationResult.signatureCheck ? 'text-emerald-400' : 'text-red-400'}>{verificationResult.signatureCheck ? 'VALID' : 'INVALID'}</strong></div>
              <div>Expiration: <strong className={verificationResult.expirationCheck ? 'text-emerald-400' : 'text-red-400'}>{verificationResult.expirationCheck ? 'ACTIVE' : 'EXPIRED'}</strong></div>
              <div>Issuer: <strong className={verificationResult.issuerCheck ? 'text-emerald-400' : 'text-red-400'}>{verificationResult.issuerCheck ? 'TRUSTED' : 'UNTRUSTED'}</strong></div>
              <div>Audience: <strong className={verificationResult.audienceCheck ? 'text-emerald-400' : 'text-red-400'}>{verificationResult.audienceCheck ? 'MATCHED' : 'MISMATCH'}</strong></div>
            </div>

            <p className="text-slate-300 font-sans">{verificationResult.details}</p>
          </div>
        )}
      </div>
    </div>
  );
};
