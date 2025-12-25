export type UserRole = 'manager' | 'staff' | 'operator' | 'engineer';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  assignedStateIds: string[];
}

export interface State {
  id: string;
  name: string;
  code: string;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export type FacilityType = 
  | 'refinery' 
  | 'petrochemical' 
  | 'gas_processing' 
  | 'lng' 
  | 'upstream' 
  | 'ammonia_urea' 
  | 'methanol';

export interface Facility {
  id: string;
  name: string;
  stateId: string;
  type: FacilityType;
  coordinates: {
    lat: number;
    lng: number;
  };
  capacity?: string;
  responsibleStaff: string[];
}

export type PeriodType = 'hour' | 'day' | 'month' | 'year';
export type EmissionSourceType = 
  | 'refinery' 
  | 'petrochemical' 
  | 'gas_processing' 
  | 'flaring' 
  | 'compression' 
  | 'power_generation';

export interface Emission {
  id: string;
  facilityId: string;
  stateId: string;
  timestamp: string;
  periodType: PeriodType;
  valueCo2Tonnes: number;
  sourceType: EmissionSourceType;
  reportedBy: string;
  remarks?: string;
  mode: 'manual' | 'simulated' | 'api';
}

export interface AuditLog {
  id: string;
  userId: string;
  action: 'create' | 'update' | 'delete';
  entityType: 'emission' | 'facility' | 'user' | 'alert';
  entityId: string;
  timestamp: string;
  oldValue?: any;
  newValue?: any;
}

export interface Alert {
  id: string;
  facilityId?: string;
  stateId?: string;
  type: 'threshold_breach' | 'anomaly' | 'system';
  severity: 'low' | 'medium' | 'high';
  message: string;
  timestamp: string;
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
}

export interface CCSStatus {
  facilityId: string;
  captureRate: number;
  capacityTonnesPerYear: number;
  currentStoredTonnes: number;
  injectionRateTonnesPerDay: number;
  status: 'active' | 'inactive' | 'maintenance';
  reservoirId?: string;
  integrityStatus: 'normal' | 'warning' | 'critical';
  notes?: string;
  lastUpdated: string;
}

export interface MonthlyEmissionData {
  month: string;
  value: number;
  change?: number;
}

export interface StateEmissionSummary {
  stateId: string;
  stateName: string;
  currentMonth: number;
  ytd: number;
  changeVsLastMonth: number;
  changeVsLastYear: number;
  topFacilities: {
    facilityId: string;
    facilityName: string;
    value: number;
  }[];
}

export type GasType = 'co2' | 'ch4' | 'nox' | 'so2';

export interface RealTimeReading {
  id: string;
  facilityId: string;
  timestamp: string;
  gasType: GasType;
  value: number;
  unit: string;
  threshold: number;
  isAnomaly: boolean;
}

export interface FlaringStatus {
  facilityId: string;
  isFlaring: boolean;
  startTime?: string;
  duration?: number;
  volumeCubicMeters?: number;
  estimatedCO2Tonnes?: number;
  reason?: string;
  lastUpdated: string;
}

export interface EmissionPrediction {
  facilityId: string;
  timestamp: string;
  predictedValue: number;
  confidence: number;
  horizon: '24h' | 'week' | 'month';
  generatedAt: string;
}

export interface AIAlert {
  id: string;
  facilityId: string;
  type: 'spike' | 'anomaly' | 'prediction' | 'threshold' | 'leak' | 'flaring';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  timestamp: string;
  rootCause?: string;
  suggestions?: string[];
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
}

export interface CarbonCredit {
  id: string;
  facilityId?: string;
  amount: number;
  source: 'reduction' | 'offset' | 'ccs';
  valueUSD: number;
  certificationDate: string;
  expiryDate?: string;
  status: 'active' | 'claimed' | 'expired';
}

export interface CO2Reservoir {
  id: string;
  name: string;
  location: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  capacityTonnes: number;
  currentStoredTonnes: number;
  depthMeters: number;
  injectionWells: number;
  status: 'active' | 'inactive' | 'full';
}

export interface EmissionCost {
  facilityId: string;
  period: string;
  flaringCostUSD: number;
  inefficiencyCostUSD: number;
  compliancePenaltyUSD: number;
  totalCostUSD: number;
  potentialSavingsUSD: number;
}
