import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  PipelineSegment,
  PipelineSegmentId,
  SensorData,
  EdgeNode,
  AlertRecord,
  UserProfile,
  ContractorDelegation,
  AuditLogEntry,
  InspectionRobotMission,
  UserRole
} from '../types/pipeline';
import {
  INITIAL_SEGMENTS,
  INITIAL_EDGE_NODES,
  generateInitialSensors,
  INITIAL_ALERTS,
  INITIAL_USERS,
  INITIAL_DELEGATIONS,
  INITIAL_AUDIT_LOGS,
  INITIAL_ROBOT_MISSION
} from '../mock/pipelineData';
import { quickHash, generateReEncryptionKey } from '../utils/cryptoSim';

interface PipelineContextType {
  segments: PipelineSegment[];
  sensors: SensorData[];
  edgeNodes: EdgeNode[];
  alerts: AlertRecord[];
  auditLogs: AuditLogEntry[];
  delegations: ContractorDelegation[];
  robotMission: InspectionRobotMission;
  currentUser: UserProfile;
  selectedSegmentId: PipelineSegmentId | null;
  isLiveStreaming: boolean;
  thresholds: {
    pressureMin: number;
    pressureMax: number;
    acousticMax: number;
    deltaPThreshold: number;
  };
  setSelectedSegmentId: (id: PipelineSegmentId | null) => void;
  switchUser: (userId: string) => void;
  toggleLiveStreaming: () => void;
  simulateLeak: (segmentId: PipelineSegmentId) => void;
  simulatePoisoning: (sensorId: string) => void;
  restoreNominal: () => void;
  isolateValve: (segmentId: PipelineSegmentId) => void;
  acknowledgeAlert: (alertId: string) => void;
  resolveAlert: (alertId: string) => void;
  createContractorDelegation: (contractorName: string, segmentId: PipelineSegmentId, minutes: number) => void;
  revokeContractorDelegation: (delegationId: string) => void;
  appendAuditLog: (
    action: string,
    resource: string,
    outcome: 'ALLOWED' | 'DENIED' | 'TAMPER_DETECTED' | 'REVOKED',
    details: string
  ) => void;
  updateThresholds: (thresholds: {
    pressureMin: number;
    pressureMax: number;
    acousticMax: number;
    deltaPThreshold: number;
  }) => void;
  rotateSensorEphemeralIds: () => void;
}

const PipelineContext = createContext<PipelineContextType | undefined>(undefined);

export const PipelineProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [segments, setSegments] = useState<PipelineSegment[]>(INITIAL_SEGMENTS);
  const [sensors, setSensors] = useState<SensorData[]>(generateInitialSensors);
  const [edgeNodes, setEdgeNodes] = useState<EdgeNode[]>(INITIAL_EDGE_NODES);
  const [alerts, setAlerts] = useState<AlertRecord[]>(INITIAL_ALERTS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [delegations, setDelegations] = useState<ContractorDelegation[]>(INITIAL_DELEGATIONS);
  const [robotMission, setRobotMission] = useState<InspectionRobotMission>(INITIAL_ROBOT_MISSION);
  const [currentUser, setCurrentUser] = useState<UserProfile>(INITIAL_USERS[0]); // default to Operator
  const [selectedSegmentId, setSelectedSegmentId] = useState<PipelineSegmentId | null>(null);
  const [isLiveStreaming, setIsLiveStreaming] = useState<boolean>(true);
  const [thresholds, setThresholds] = useState({
    pressureMin: 62.0,
    pressureMax: 78.0,
    acousticMax: 45.0,
    deltaPThreshold: 4.5
  });

  const appendAuditLog = useCallback(
    (action: string, resource: string, outcome: 'ALLOWED' | 'DENIED' | 'TAMPER_DETECTED' | 'REVOKED', details: string) => {
      setAuditLogs(prev => {
        const lastHash = prev.length > 0 ? prev[prev.length - 1].currentHash : '0x0000000000000000';
        const now = new Date().toISOString();
        const payload = `${now}|${currentUser.id}|${currentUser.role}|${action}|${resource}|${outcome}|${lastHash}`;
        const newHash = quickHash(payload);

        const newEntry: AuditLogEntry = {
          id: `AUD-${(prev.length + 1).toString().padStart(4, '0')}`,
          timestamp: now,
          actorId: currentUser.id,
          actorRole: currentUser.role,
          action,
          resource,
          outcome,
          details,
          prevHash: lastHash,
          currentHash: newHash
        };
        return [...prev, newEntry];
      });
    },
    [currentUser]
  );

  const switchUser = useCallback((userId: string) => {
    const user = INITIAL_USERS.find(u => u.id === userId);
    if (user) {
      setCurrentUser(user);
      appendAuditLog('USER_ROLE_SWITCH', `ROLE:${user.role}`, 'ALLOWED', `Active operator switched to ${user.name} (${user.role.toUpperCase()}).`);
    }
  }, [appendAuditLog]);

  const toggleLiveStreaming = useCallback(() => {
    setIsLiveStreaming(prev => !prev);
  }, []);

  const rotateSensorEphemeralIds = useCallback(() => {
    setSensors(prev =>
      prev.map(s => {
        const newEphemeral = `TID-${quickHash(`${s.id}_${Date.now()}_${Math.random()}`).slice(2, 8).toUpperCase()}`;
        return {
          ...s,
          ephemeralId: newEphemeral
        };
      })
    );
    appendAuditLog('PRIVACY_KEY_ROTATION', 'SENSORS_ALL', 'ALLOWED', 'Automated ephemeral sensor TID rotation executed across all 24 sensors.');
  }, [appendAuditLog]);

  const simulateLeak = useCallback((segmentId: PipelineSegmentId) => {
    // Drop pressure drastically in that segment, spike acoustic
    setSegments(prev =>
      prev.map(seg => {
        if (seg.id === segmentId) {
          return {
            ...seg,
            currentPressure: +(seg.nominalPressure - 16.4).toFixed(1),
            averagePressure: +(seg.nominalPressure - 14.8).toFixed(1),
            acousticLevelDb: 64.2,
            flowRate: 1420,
            status: 'CRITICAL',
            latestAnomalyScore: 94,
            leakLocationKm: seg.startKm + 42.6,
            lastUpdated: new Date().toISOString()
          };
        }
        return seg;
      })
    );

    // Update affected sensors
    setSensors(prev =>
      prev.map(s => {
        if (s.segmentId === segmentId) {
          const drop = s.kmMarker > 130 ? 17.2 : 11.5;
          return {
            ...s,
            pressure: +(s.pressure - drop).toFixed(1),
            acousticDb: +(s.acousticDb + 32.5).toFixed(1),
            status: 'DEGRADED'
          };
        }
        return s;
      })
    );

    // Increment anomalies in edge node
    setEdgeNodes(prev =>
      prev.map(n => {
        if (n.segmentId === segmentId) {
          return {
            ...n,
            detectedAnomaliesCount: n.detectedAnomaliesCount + 1,
            localAveragePressure: +(n.localAveragePressure - 14.8).toFixed(1)
          };
        }
        return n;
      })
    );

    // Create high-severity alert
    const newAlert: AlertRecord = {
      id: `ALT-${Date.now().toString().slice(-6)}`,
      timestamp: new Date().toISOString(),
      severity: 'CRITICAL',
      type: 'PRESSURE_DROP',
      segmentId,
      anomalyScore: 94,
      title: `Confirmed Critical Pressure Gradient Drop on ${segmentId}`,
      explanation: `Sudden hydrodynamic loss of 16.4 bar coupled with high-frequency acoustic burst (64.2 dB). Indicates potential pipeline rupture near km marker.`,
      recommendedAction: `IMMEDIATE ACTION: Trigger sector isolation valve on ${segmentId}. Dispatch Emergency Response Robot PIG-04 to Milepost.`,
      status: 'OPEN',
      rawMetrics: {
        pressure: 57.6,
        acoustic: 64.2,
        deltaP: 16.4
      }
    };
    setAlerts(prev => [newAlert, ...prev]);

    appendAuditLog('LEAK_DETECTION_TRIGGER', segmentId, 'ALLOWED', `Autonomous edge leak detection algorithm flagged critical drop in ${segmentId}. Anomaly score: 94/100.`);
  }, [appendAuditLog]);

  const simulatePoisoning = useCallback((sensorId: string) => {
    setSensors(prev =>
      prev.map(s => {
        if (s.id === sensorId) {
          return {
            ...s,
            pressure: 114.8, // fabricated impossible high pressure
            acousticDb: 18.0,
            status: 'TAMPER_ALERT',
            isPoisoned: true
          };
        }
        return s;
      })
    );

    const targetSensor = sensors.find(s => s.id === sensorId);
    const segId = targetSensor ? targetSensor.segmentId : 'SEG-C';

    const newAlert: AlertRecord = {
      id: `ALT-${Date.now().toString().slice(-6)}`,
      timestamp: new Date().toISOString(),
      severity: 'WARNING',
      type: 'SENSOR_POISONING',
      segmentId: segId,
      sensorId,
      anomalyScore: 82,
      title: `Suspected Sensor Data Poisoning / Falsification on ${sensorId}`,
      explanation: `Neighboring sensor cross-validation failure. Sensor ${sensorId} reported 114.8 bar while upstream/downstream sensors reported 70.4 bar. Physical gradient mismatch confirmed.`,
      recommendedAction: `Quarantine telemetry from sensor ${sensorId}. Verify PUF fingerprint and re-authenticate DTLS session.`,
      status: 'OPEN'
    };
    setAlerts(prev => [newAlert, ...prev]);

    appendAuditLog('DATA_POISONING_DETECTED', sensorId, 'TAMPER_DETECTED', `Edge node correlation rejected outlier data from ${sensorId} as synthetic poisoning.`);
  }, [sensors, appendAuditLog]);

  const restoreNominal = useCallback(() => {
    setSegments(INITIAL_SEGMENTS);
    setSensors(generateInitialSensors());
    setEdgeNodes(INITIAL_EDGE_NODES);
    appendAuditLog('PIPELINE_RESET_NOMINAL', 'ALL_SEGMENTS', 'ALLOWED', 'All pipeline segments, hydraulic pressures, and acoustic signatures restored to nominal calibrated baseline.');
  }, [appendAuditLog]);

  const isolateValve = useCallback((segmentId: PipelineSegmentId) => {
    setSegments(prev =>
      prev.map(seg => {
        if (seg.id === segmentId) {
          const isCurrentlyOpen = seg.valveStatus === 'OPEN';
          return {
            ...seg,
            valveStatus: isCurrentlyOpen ? 'EMERGENCY_ISOLATED' : 'OPEN',
            flowRate: isCurrentlyOpen ? 0 : 1820,
            status: isCurrentlyOpen ? 'WARNING' : 'NOMINAL'
          };
        }
        return seg;
      })
    );
    appendAuditLog('SECTOR_VALVE_TOGGLE', segmentId, 'ALLOWED', `Emergency sector valve state altered for ${segmentId}. Flow rate adjusted accordingly.`);
  }, [appendAuditLog]);

  const acknowledgeAlert = useCallback((alertId: string) => {
    setAlerts(prev =>
      prev.map(a => (a.id === alertId ? { ...a, status: 'ACKNOWLEDGED', acknowledgedBy: currentUser.name } : a))
    );
    appendAuditLog('ALERT_ACKNOWLEDGE', alertId, 'ALLOWED', `Alert acknowledged by ${currentUser.name} (${currentUser.role}).`);
  }, [currentUser, appendAuditLog]);

  const resolveAlert = useCallback((alertId: string) => {
    setAlerts(prev =>
      prev.map(a => (a.id === alertId ? { ...a, status: 'RESOLVED', acknowledgedBy: currentUser.name } : a))
    );
    appendAuditLog('ALERT_RESOLVE', alertId, 'ALLOWED', `Incident resolved and closed by ${currentUser.name}.`);
  }, [currentUser, appendAuditLog]);

  const createContractorDelegation = useCallback(
    (contractorName: string, segmentId: PipelineSegmentId, minutes: number) => {
      const preContext = generateReEncryptionKey('usr-eng-02', 'usr-ctr-03', segmentId, minutes);
      const newDel: ContractorDelegation = {
        id: `DEL-${Date.now().toString().slice(-4)}`,
        contractorName,
        contractorId: 'usr-ctr-03',
        segmentId,
        permittedData: ['Segment Average Pressure (FE)', 'Acoustic Aggregate Spectrum', 'Obfuscated Sensor Locations'],
        issuedBy: `${currentUser.name} (${currentUser.role})`,
        issuedAt: new Date().toISOString(),
        expiresAt: preContext.expiresAt,
        isRevoked: false,
        reEncryptionKeyToken: `${preContext.reEncryptionKeyHex.slice(0, 20)}...[PRE_TOKEN]`,
        accessCount: 0
      };
      setDelegations(prev => [newDel, ...prev]);
      appendAuditLog('PRE_DELEGATION_CREATE', `CONTRACTOR:${contractorName}`, 'ALLOWED', `Created time-bound Proxy Re-Encryption token for ${segmentId} valid for ${minutes} minutes.`);
    },
    [currentUser, appendAuditLog]
  );

  const revokeContractorDelegation = useCallback(
    (delegationId: string) => {
      setDelegations(prev =>
        prev.map(d => (d.id === delegationId ? { ...d, isRevoked: true } : d))
      );
      appendAuditLog('PRE_DELEGATION_REVOKE', delegationId, 'REVOKED', `Contractor delegation pass ${delegationId} immediately revoked by ${currentUser.name}.`);
    },
    [currentUser, appendAuditLog]
  );

  const updateThresholds = useCallback(
    (newThresholds: { pressureMin: number; pressureMax: number; acousticMax: number; deltaPThreshold: number }) => {
      setThresholds(newThresholds);
      appendAuditLog('THRESHOLD_CONFIG_UPDATE', 'SAFETY_BOUNDS', 'ALLOWED', `Updated pressure bounds (${newThresholds.pressureMin}-${newThresholds.pressureMax} bar) and acoustic limit (${newThresholds.acousticMax} dB).`);
    },
    [appendAuditLog]
  );

  // Live simulation tick (every 3 seconds when enabled)
  useEffect(() => {
    if (!isLiveStreaming) return;

    const interval = setInterval(() => {
      // Small realistic jitter on sensors
      setSensors(prev =>
        prev.map(s => {
          if (s.isPoisoned || s.status === 'OFFLINE') return s;
          const jitterP = (Math.random() - 0.5) * 0.15;
          const jitterA = (Math.random() - 0.5) * 0.4;
          const newP = Math.max(40, +(s.pressure + jitterP).toFixed(2));
          const newA = Math.max(20, +(s.acousticDb + jitterA).toFixed(1));
          return {
            ...s,
            pressure: newP,
            acousticDb: newA,
            lastPing: 'Just now'
          };
        })
      );

      // Recompute segment averages from sensors
      setSegments(prevSegs =>
        prevSegs.map(seg => {
          if (seg.status === 'CRITICAL') return seg;
          const segSensors = sensors.filter(s => s.segmentId === seg.id && !s.isPoisoned);
          if (segSensors.length === 0) return seg;
          const avgP = +(segSensors.reduce((acc, s) => acc + s.pressure, 0) / segSensors.length).toFixed(2);
          const avgA = +(segSensors.reduce((acc, s) => acc + s.acousticDb, 0) / segSensors.length).toFixed(1);
          return {
            ...seg,
            averagePressure: avgP,
            currentPressure: +(avgP + (Math.random() - 0.5) * 0.2).toFixed(1),
            acousticLevelDb: avgA,
            lastUpdated: new Date().toISOString()
          };
        })
      );
    }, 3000);

    return () => clearInterval(interval);
  }, [isLiveStreaming, sensors]);

  return (
    <PipelineContext.Provider
      value={{
        segments,
        sensors,
        edgeNodes,
        alerts,
        auditLogs,
        delegations,
        robotMission,
        currentUser,
        selectedSegmentId,
        isLiveStreaming,
        thresholds,
        setSelectedSegmentId,
        switchUser,
        toggleLiveStreaming,
        simulateLeak,
        simulatePoisoning,
        restoreNominal,
        isolateValve,
        acknowledgeAlert,
        resolveAlert,
        createContractorDelegation,
        revokeContractorDelegation,
        appendAuditLog,
        updateThresholds,
        rotateSensorEphemeralIds
      }}
    >
      {children}
    </PipelineContext.Provider>
  );
};

export const usePipeline = () => {
  const context = useContext(PipelineContext);
  if (!context) {
    throw new Error('usePipeline must be used within a PipelineProvider');
  }
  return context;
};
