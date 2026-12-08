import {
  PipelineSegment,
  PipelineSegmentId,
  SensorData,
  EdgeNode,
  AlertRecord,
  UserProfile,
  ContractorDelegation,
  AuditLogEntry,
  InspectionRobotMission
} from '../types/pipeline';
import { quickHash } from '../utils/cryptoSim';

export const INITIAL_SEGMENTS: PipelineSegment[] = [
  {
    id: 'SEG-A',
    name: 'Segment A: Keystone Plains',
    region: 'North Sector A-01',
    startKm: 0,
    endKm: 110,
    lengthKm: 110,
    nominalPressure: 72.5,
    currentPressure: 72.4,
    averagePressure: 72.3,
    acousticLevelDb: 29.4,
    nominalAcousticDb: 30.0,
    flowRate: 1840,
    valveStatus: 'OPEN',
    status: 'NOMINAL',
    edgeNodeId: 'NODE-EDGE-01',
    sensorCount: 6,
    latestAnomalyScore: 4,
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'SEG-B',
    name: 'Segment B: Alpine Ridge Pass',
    region: 'Highland Mountain Sector',
    startKm: 110,
    endKm: 230,
    lengthKm: 120,
    nominalPressure: 74.0,
    currentPressure: 73.8,
    averagePressure: 73.6,
    acousticLevelDb: 31.2,
    nominalAcousticDb: 31.0,
    flowRate: 1825,
    valveStatus: 'OPEN',
    status: 'NOMINAL',
    edgeNodeId: 'NODE-EDGE-02',
    sensorCount: 6,
    latestAnomalyScore: 8,
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'SEG-C',
    name: 'Segment C: River Valley Crossing',
    region: 'Riparian Environmental Basin',
    startKm: 230,
    endKm: 340,
    lengthKm: 110,
    nominalPressure: 70.8,
    currentPressure: 70.5,
    averagePressure: 70.4,
    acousticLevelDb: 30.8,
    nominalAcousticDb: 30.5,
    flowRate: 1810,
    valveStatus: 'OPEN',
    status: 'NOMINAL',
    edgeNodeId: 'NODE-EDGE-03',
    sensorCount: 6,
    latestAnomalyScore: 6,
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'SEG-D',
    name: 'Segment D: Coastal Marine Terminal',
    region: 'Pacific Offload Port Complex',
    startKm: 340,
    endKm: 450,
    lengthKm: 110,
    nominalPressure: 68.5,
    currentPressure: 68.2,
    averagePressure: 68.1,
    acousticLevelDb: 33.1,
    nominalAcousticDb: 32.5,
    flowRate: 1795,
    valveStatus: 'OPEN',
    status: 'NOMINAL',
    edgeNodeId: 'NODE-EDGE-04',
    sensorCount: 6,
    latestAnomalyScore: 5,
    lastUpdated: new Date().toISOString()
  }
];

export const INITIAL_EDGE_NODES: EdgeNode[] = [
  {
    id: 'NODE-EDGE-01',
    name: 'Edge Node Alpha (Keystone)',
    segmentId: 'SEG-A',
    status: 'ACTIVE',
    cpuUtilization: 32,
    memoryUtilization: 44,
    ingestionRate: 12800,
    edgeLatencyMs: 3.8,
    cloudLatencyMs: 182,
    bandwidthReductionPercent: 94.6,
    localAveragePressure: 72.3,
    detectedAnomaliesCount: 0,
    connectedSensorsCount: 6,
    firmwareHash: '0x8f4d92a1c0e3b624',
    dtlsSessionId: 'DTLS-SESS-901-A',
    lastSync: '1.2s ago'
  },
  {
    id: 'NODE-EDGE-02',
    name: 'Edge Node Bravo (Alpine)',
    segmentId: 'SEG-B',
    status: 'ACTIVE',
    cpuUtilization: 38,
    memoryUtilization: 49,
    ingestionRate: 12800,
    edgeLatencyMs: 4.1,
    cloudLatencyMs: 195,
    bandwidthReductionPercent: 94.2,
    localAveragePressure: 73.6,
    detectedAnomaliesCount: 0,
    connectedSensorsCount: 6,
    firmwareHash: '0x992b11e74f884102',
    dtlsSessionId: 'DTLS-SESS-902-B',
    lastSync: '0.8s ago'
  },
  {
    id: 'NODE-EDGE-03',
    name: 'Edge Node Charlie (River Crossing)',
    segmentId: 'SEG-C',
    status: 'ACTIVE',
    cpuUtilization: 35,
    memoryUtilization: 46,
    ingestionRate: 12800,
    edgeLatencyMs: 3.9,
    cloudLatencyMs: 188,
    bandwidthReductionPercent: 94.4,
    localAveragePressure: 70.4,
    detectedAnomaliesCount: 0,
    connectedSensorsCount: 6,
    firmwareHash: '0x44aa10fe6b29cd88',
    dtlsSessionId: 'DTLS-SESS-903-C',
    lastSync: '1.5s ago'
  },
  {
    id: 'NODE-EDGE-04',
    name: 'Edge Node Delta (Coastal Marine)',
    segmentId: 'SEG-D',
    status: 'ACTIVE',
    cpuUtilization: 31,
    memoryUtilization: 42,
    ingestionRate: 12800,
    edgeLatencyMs: 3.6,
    cloudLatencyMs: 175,
    bandwidthReductionPercent: 95.1,
    localAveragePressure: 68.1,
    detectedAnomaliesCount: 0,
    connectedSensorsCount: 6,
    firmwareHash: '0xfe18d034ca8817b9',
    dtlsSessionId: 'DTLS-SESS-904-D',
    lastSync: '0.9s ago'
  }
];

export function generateInitialSensors(): SensorData[] {
  const sensors: SensorData[] = [];
  const segments: PipelineSegmentId[] = ['SEG-A', 'SEG-B', 'SEG-C', 'SEG-D'];

  segments.forEach((segId, segIdx) => {
    const baseKm = segIdx * 110;
    const baseP = [72.5, 74.0, 70.8, 68.5][segIdx];

    for (let i = 1; i <= 6; i++) {
      const sId = `S-${segId.slice(-1)}${i.toString().padStart(2, '0')}`;
      const km = baseKm + i * 18 - 8;
      const ephemeral = `TID-${quickHash(`${sId}_${Date.now()}`).slice(2, 8).toUpperCase()}`;
      const p = +(baseP + (Math.sin(i * 1.5) * 0.4)).toFixed(2);
      const acoustic = +(29.0 + (Math.cos(i) * 2.2)).toFixed(1);
      const temp = +(19.5 + i * 0.4).toFixed(1);

      sensors.push({
        id: sId,
        ephemeralId: ephemeral,
        segmentId: segId,
        kmMarker: km,
        type: i % 2 === 0 ? 'acoustic_hydrophone' : 'piezoresistive_pressure',
        pressure: p,
        acousticDb: acoustic,
        temperature: temp,
        battery: 98 - (i * 2 + segIdx),
        rssi: -72 - (i % 3) * 4,
        status: 'ONLINE',
        integrityHash: quickHash(`HMAC_SENSOR_${sId}_${p}_${acoustic}`),
        pufFingerprint: `PUF-${quickHash(sId).slice(2, 6).toUpperCase()}-${quickHash(sId).slice(6, 10).toUpperCase()}`,
        obfuscatedCoords: {
          gridZone: `GRID-SEC-${segId}-${Math.floor(km / 25)}`,
          latRange: `53.4° - 53.6° N`,
          lngRange: `113.2° - 113.8° W`,
          uncertaintyKm: 5.0
        },
        exactCoords: {
          lat: 53.5461 + (km * 0.004),
          lng: -113.4938 - (km * 0.007)
        },
        isPoisoned: false,
        lastPing: '2s ago'
      });
    }
  });

  return sensors;
}

export const INITIAL_ALERTS: AlertRecord[] = [
  {
    id: 'ALT-2026-891',
    timestamp: '2026-10-27T03:15:22Z',
    severity: 'INFO',
    type: 'COMM_TIMEOUT',
    segmentId: 'SEG-B',
    sensorId: 'S-B04',
    anomalyScore: 18,
    title: 'Sensor TID Key Rotation Complete',
    explanation: 'Ephemeral identifier successfully rotated to TID-88F4A2 under zero-knowledge physical privacy policy.',
    recommendedAction: 'No action required. Routine cryptographic identifier re-keying.',
    status: 'RESOLVED',
    acknowledgedBy: 'SYSTEM_AUTONOMIC'
  },
  {
    id: 'ALT-2026-890',
    timestamp: '2026-10-27T02:48:10Z',
    severity: 'WARNING',
    type: 'ACOUSTIC_TRANSIENT',
    segmentId: 'SEG-C',
    sensorId: 'S-C03',
    anomalyScore: 42,
    title: 'Mild Acoustic Spectral Shift at River Crossing',
    explanation: 'Hydrophone detected elevated ambient river flow resonance (38.2 dB). High-frequency leak envelope remained negative.',
    recommendedAction: 'Keep in automated monitoring queue. Check downstream sensor S-C04 pressure gradient.',
    status: 'ACKNOWLEDGED',
    acknowledgedBy: 'Dr. Elena Rostova'
  }
];

export const INITIAL_USERS: UserProfile[] = [
  {
    id: 'usr-op-01',
    name: 'Marcus Vance',
    role: 'operator',
    badge: 'OP-CHIEF-91',
    assignedSegments: ['SEG-A', 'SEG-B', 'SEG-C', 'SEG-D'],
    clearanceLevel: 3
  },
  {
    id: 'usr-eng-02',
    name: 'Dr. Elena Rostova',
    role: 'engineer',
    badge: 'ENG-SR-404',
    assignedSegments: ['SEG-A', 'SEG-B'],
    clearanceLevel: 4
  },
  {
    id: 'usr-ctr-03',
    name: 'David Chen (Apex Tech)',
    role: 'contractor',
    badge: 'CTR-TEMP-07',
    assignedSegments: ['SEG-B'],
    isTemporary: true,
    expiresAt: new Date(Date.now() + 45 * 60 * 1000).toISOString(), // 45m left
    clearanceLevel: 1
  },
  {
    id: 'usr-reg-04',
    name: 'Sarah Mitchell (PSA Inspector)',
    role: 'regulator',
    badge: 'GOV-INSPECT-22',
    assignedSegments: ['SEG-A', 'SEG-B', 'SEG-C', 'SEG-D'],
    clearanceLevel: 5
  },
  {
    id: 'usr-bot-05',
    name: 'Internal Inspection Crawler (PIG-04)',
    role: 'robot',
    badge: 'BOT-MACH-PIG04',
    assignedSegments: ['SEG-B'],
    isTemporary: true,
    expiresAt: new Date(Date.now() + 120 * 60 * 1000).toISOString(),
    clearanceLevel: 2
  }
];

export const INITIAL_DELEGATIONS: ContractorDelegation[] = [
  {
    id: 'DEL-2026-001',
    contractorName: 'David Chen',
    contractorId: 'usr-ctr-03',
    segmentId: 'SEG-B',
    permittedData: ['Acoustic Spectrum', 'Segment Average Pressure', 'Telemetry Health'],
    issuedBy: 'Dr. Elena Rostova (Engineer)',
    issuedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() + 45 * 60 * 1000).toISOString(),
    isRevoked: false,
    reEncryptionKeyToken: '0x8f192b0c44ad993e...[PRE_KEY]',
    accessCount: 14
  }
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'AUD-0001',
    timestamp: '2026-10-27T02:00:00Z',
    actorId: 'usr-op-01',
    actorRole: 'operator',
    action: 'SYSTEM_BOOTSTRAP',
    resource: 'EDGE_CLUSTER',
    outcome: 'ALLOWED',
    details: '4 Edge compute nodes synchronized via DTLS 1.3 with AES-256-GCM cipher suite.',
    prevHash: '0x0000000000000000',
    currentHash: '0x99a1f2b3c4d5e6f7'
  },
  {
    id: 'AUD-0002',
    timestamp: '2026-10-27T02:15:30Z',
    actorId: 'usr-eng-02',
    actorRole: 'engineer',
    action: 'FE_AVERAGE_QUERY',
    resource: 'SEG-B',
    outcome: 'ALLOWED',
    details: 'Functional encryption query for segment average pressure executed. Zero individual sensor values revealed.',
    prevHash: '0x99a1f2b3c4d5e6f7',
    currentHash: '0x44bb88cc11dd22ee'
  },
  {
    id: 'AUD-0003',
    timestamp: '2026-10-27T02:30:15Z',
    actorId: 'usr-eng-02',
    actorRole: 'engineer',
    action: 'PROXY_RE_ENCRYPT_DELEGATE',
    resource: 'SEG-B',
    outcome: 'ALLOWED',
    details: 'Generated PRE re-encryption token for Contractor David Chen. Expiry set to 60 minutes.',
    prevHash: '0x44bb88cc11dd22ee',
    currentHash: '0x1234abcd5678ef90'
  },
  {
    id: 'AUD-0004',
    timestamp: '2026-10-27T02:45:00Z',
    actorId: 'usr-ctr-03',
    actorRole: 'contractor',
    action: 'OBFUSCATED_GPS_QUERY',
    resource: 'S-B02',
    outcome: 'ALLOWED',
    details: 'Contractor requested sensor telemetry. Location filtered to Grid Sector GRID-SEC-SEG-B-5 with 5km uncertainty.',
    prevHash: '0x1234abcd5678ef90',
    currentHash: '0xdeadbeef10293847'
  }
];

export const INITIAL_ROBOT_MISSION: InspectionRobotMission = {
  robotId: 'PIG-CRAWLER-04',
  unitType: 'PIG_INTERNAL_CRAWLER',
  targetSegment: 'SEG-B',
  startKm: 120,
  endKm: 210,
  missionStatus: 'IN_TRANSIT',
  batteryPercent: 84,
  currentKm: 146.2,
  contextToken: 'eyJhbGciOiJFUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJQSUctMDQiLCJzZWdtZW50IjoiU0VHLUIiLCJleHAiOjE4NTM4OTAwMDB9.sig',
  tokenExpiresAt: new Date(Date.now() + 105 * 60 * 1000).toISOString(),
  nonce: '0x7b4a9911ff02',
  detectedDefectsCount: 0
};
