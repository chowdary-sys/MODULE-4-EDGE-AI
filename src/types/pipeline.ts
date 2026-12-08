export type PipelineSegmentId = 'SEG-A' | 'SEG-B' | 'SEG-C' | 'SEG-D';

export type SegmentStatus = 'NOMINAL' | 'WARNING' | 'SUSPECTED_LEAK' | 'CRITICAL';

export type ValveStatus = 'OPEN' | 'THROTTLED' | 'EMERGENCY_ISOLATED';

export interface PipelineSegment {
  id: PipelineSegmentId;
  name: string;
  region: string;
  startKm: number;
  endKm: number;
  lengthKm: number;
  nominalPressure: number; // in bar
  currentPressure: number; // in bar
  averagePressure: number; // in bar (computed by edge)
  acousticLevelDb: number; // in dB
  nominalAcousticDb: number;
  flowRate: number; // in m³/h
  valveStatus: ValveStatus;
  status: SegmentStatus;
  edgeNodeId: string;
  sensorCount: number;
  latestAnomalyScore: number; // 0 - 100
  leakLocationKm?: number;
  lastUpdated: string;
}

export type SensorType = 'piezoresistive_pressure' | 'acoustic_hydrophone' | 'ultrasonic_flow' | 'temperature';

export type SensorStatus = 'ONLINE' | 'DEGRADED' | 'TAMPER_ALERT' | 'OFFLINE';

export interface SensorData {
  id: string;
  ephemeralId: string; // Rotates periodically for privacy (TID-xxxx)
  segmentId: PipelineSegmentId;
  kmMarker: number;
  type: SensorType;
  pressure: number; // bar
  acousticDb: number; // dB
  temperature: number; // °C
  battery: number; // %
  rssi: number; // -dBm
  status: SensorStatus;
  integrityHash: string; // HMAC-SHA256 hex
  pufFingerprint: string; // Physical Unclonable Function fingerprint
  obfuscatedCoords: {
    gridZone: string;
    latRange: string;
    lngRange: string;
    uncertaintyKm: number;
  };
  exactCoords: {
    lat: number;
    lng: number;
  };
  isPoisoned?: boolean;
  lastPing: string;
}

export interface EdgeNode {
  id: string;
  name: string;
  segmentId: PipelineSegmentId;
  status: 'ACTIVE' | 'PROCESSING' | 'SYNCING' | 'OFFLINE';
  cpuUtilization: number; // %
  memoryUtilization: number; // %
  ingestionRate: number; // samples/sec
  edgeLatencyMs: number; // ms
  cloudLatencyMs: number; // ms
  bandwidthReductionPercent: number; // %
  localAveragePressure: number; // bar
  detectedAnomaliesCount: number;
  connectedSensorsCount: number;
  firmwareHash: string;
  dtlsSessionId: string;
  lastSync: string;
}

export type AnomalyType =
  | 'PRESSURE_DROP'
  | 'ACOUSTIC_TRANSIENT'
  | 'GRADIENT_MISMATCH'
  | 'SENSOR_POISONING'
  | 'AUTH_FAILURE'
  | 'COMM_TIMEOUT';

export type AlertSeverity = 'CRITICAL' | 'WARNING' | 'SUSPECTED_LEAK' | 'INFO';

export type AlertStatus = 'OPEN' | 'INVESTIGATING' | 'ACKNOWLEDGED' | 'RESOLVED';

export interface AlertRecord {
  id: string;
  timestamp: string;
  severity: AlertSeverity;
  type: AnomalyType;
  segmentId: PipelineSegmentId;
  sensorId?: string;
  anomalyScore: number;
  title: string;
  explanation: string;
  recommendedAction: string;
  status: AlertStatus;
  acknowledgedBy?: string;
  rawMetrics?: {
    pressure: number;
    acoustic: number;
    deltaP: number;
  };
}

export type UserRole = 'operator' | 'engineer' | 'contractor' | 'regulator' | 'robot';

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  badge: string;
  assignedSegments: PipelineSegmentId[];
  isTemporary?: boolean;
  expiresAt?: string;
  clearanceLevel: number;
}

export interface ContractorDelegation {
  id: string;
  contractorName: string;
  contractorId: string;
  segmentId: PipelineSegmentId;
  permittedData: string[];
  issuedBy: string;
  issuedAt: string;
  expiresAt: string;
  isRevoked: boolean;
  reEncryptionKeyToken: string;
  accessCount: number;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorId: string;
  actorRole: UserRole;
  action: string;
  resource: string;
  outcome: 'ALLOWED' | 'DENIED' | 'TAMPER_DETECTED' | 'REVOKED';
  details: string;
  prevHash: string;
  currentHash: string;
}

export interface InspectionRobotMission {
  robotId: string;
  unitType: 'PIG_INTERNAL_CRAWLER' | 'AERIAL_SURVEILLANCE_DRONE';
  targetSegment: PipelineSegmentId;
  startKm: number;
  endKm: number;
  missionStatus: 'STANDBY' | 'IN_TRANSIT' | 'SCANNING' | 'COMPLETED';
  batteryPercent: number;
  currentKm: number;
  contextToken: string;
  tokenExpiresAt: string;
  nonce: string;
  detectedDefectsCount: number;
}
