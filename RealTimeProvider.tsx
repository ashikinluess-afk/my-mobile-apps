import createContextHook from '@nkzw/create-context-hook';
import { useState, useEffect, useCallback } from 'react';
import { 
  RealTimeReading, 
  FlaringStatus, 
  AIAlert, 
  EmissionPrediction,
  GasType 
} from '@/types';
import { facilities } from '@/mocks/facilities';

const GAS_THRESHOLDS = {
  co2: 5000,
  ch4: 500,
  nox: 200,
  so2: 150,
};

const generateRealTimeReading = (facilityId: string, gasType: GasType): RealTimeReading => {
  const baseValues = {
    co2: 4500,
    ch4: 450,
    nox: 180,
    so2: 130,
  };
  
  const threshold = GAS_THRESHOLDS[gasType];
  const baseValue = baseValues[gasType];
  const variance = (Math.random() - 0.5) * 0.3;
  const spike = Math.random() < 0.15 ? Math.random() * 0.5 : 0;
  
  const value = baseValue * (1 + variance + spike);
  const isAnomaly = value > threshold || spike > 0.3;
  
  return {
    id: `${facilityId}-${gasType}-${Date.now()}`,
    facilityId,
    timestamp: new Date().toISOString(),
    gasType,
    value: Math.round(value),
    unit: gasType === 'co2' || gasType === 'ch4' ? 'ppm' : 'ppb',
    threshold,
    isAnomaly,
  };
};

const generateFlaringStatus = (facilityId: string): FlaringStatus => {
  const isFlaring = Math.random() < 0.25;
  
  if (!isFlaring) {
    return {
      facilityId,
      isFlaring: false,
      lastUpdated: new Date().toISOString(),
    };
  }
  
  const durationMinutes = Math.floor(Math.random() * 180) + 30;
  const volumeCubicMeters = Math.floor(Math.random() * 50000) + 10000;
  const estimatedCO2Tonnes = volumeCubicMeters * 0.002;
  
  return {
    facilityId,
    isFlaring: true,
    startTime: new Date(Date.now() - durationMinutes * 60000).toISOString(),
    duration: durationMinutes,
    volumeCubicMeters,
    estimatedCO2Tonnes: Math.round(estimatedCO2Tonnes),
    reason: ['Pressure relief', 'Equipment maintenance', 'Process upset', 'Startup operation'][Math.floor(Math.random() * 4)],
    lastUpdated: new Date().toISOString(),
  };
};

export const [RealTimeProvider, useRealTime] = createContextHook(() => {
  const [realTimeReadings, setRealTimeReadings] = useState<RealTimeReading[]>([]);
  const [flaringStatuses, setFlaringStatuses] = useState<FlaringStatus[]>([]);
  const [aiAlerts, setAiAlerts] = useState<AIAlert[]>([]);
  const [predictions] = useState<EmissionPrediction[]>([]);

  useEffect(() => {
    const gasTypes: GasType[] = ['co2', 'ch4', 'nox', 'so2'];
    
    const updateReadings = () => {
      const newReadings: RealTimeReading[] = [];
      
      facilities.forEach((facility) => {
        gasTypes.forEach((gasType) => {
          newReadings.push(generateRealTimeReading(facility.id, gasType));
        });
      });
      
      setRealTimeReadings(newReadings);
      
      const anomalies = newReadings.filter(r => r.isAnomaly);
      if (anomalies.length > 0) {
        const newAlerts: AIAlert[] = anomalies.map(reading => {
          const facility = facilities.find(f => f.id === reading.facilityId);
          return {
            id: `alert-${reading.id}`,
            facilityId: reading.facilityId,
            type: 'spike' as const,
            severity: reading.value > reading.threshold * 1.5 ? 'critical' as const : 'high' as const,
            message: `Abnormal ${reading.gasType.toUpperCase()} spike detected at ${facility?.name}`,
            timestamp: reading.timestamp,
            rootCause: 'Analyzing...',
            suggestions: [
              'Check equipment Unit pressure readings',
              'Verify gas analyzer calibration',
              'Inspect compressor operation',
              'Review recent process changes',
            ],
            acknowledged: false,
          };
        });
        
        setAiAlerts(prev => [...newAlerts, ...prev].slice(0, 50));
      }
    };
    
    const updateFlaringStatuses = () => {
      const newStatuses: FlaringStatus[] = facilities.map(f => generateFlaringStatus(f.id));
      setFlaringStatuses(newStatuses);
      
      const flaringAlerts: AIAlert[] = newStatuses
        .filter(s => s.isFlaring && s.duration && s.duration > 120)
        .map(status => {
          const facility = facilities.find(f => f.id === status.facilityId);
          return {
            id: `flaring-${status.facilityId}-${Date.now()}`,
            facilityId: status.facilityId,
            type: 'flaring' as const,
            severity: status.duration! > 180 ? 'high' as const : 'medium' as const,
            message: `Extended flaring event at ${facility?.name} (${Math.round(status.duration! / 60)}h)`,
            timestamp: new Date().toISOString(),
            rootCause: status.reason,
            suggestions: [
              'Assess process conditions for flare reduction',
              'Check if alternative routing available',
              'Document flaring event for compliance',
            ],
            acknowledged: false,
          };
        });
      
      if (flaringAlerts.length > 0) {
        setAiAlerts(prev => [...flaringAlerts, ...prev].slice(0, 50));
      }
    };
    
    updateReadings();
    updateFlaringStatuses();
    
    const readingsInterval = setInterval(updateReadings, 5000);
    const flaringInterval = setInterval(updateFlaringStatuses, 15000);
    
    return () => {
      clearInterval(readingsInterval);
      clearInterval(flaringInterval);
    };
  }, []);

  const getLatestReadings = useCallback((facilityId: string) => {
    return realTimeReadings.filter(r => r.facilityId === facilityId);
  }, [realTimeReadings]);

  const getFlaringStatus = useCallback((facilityId: string) => {
    return flaringStatuses.find(s => s.facilityId === facilityId);
  }, [flaringStatuses]);

  const getActiveAlerts = useCallback(() => {
    return aiAlerts.filter(a => !a.acknowledged);
  }, [aiAlerts]);

  const acknowledgeAlert = useCallback((alertId: string, userId: string) => {
    setAiAlerts(prev => prev.map(alert => 
      alert.id === alertId
        ? { ...alert, acknowledged: true, acknowledgedBy: userId, acknowledgedAt: new Date().toISOString() }
        : alert
    ));
  }, []);

  const getAlertsByFacility = useCallback((facilityId: string) => {
    return aiAlerts.filter(a => a.facilityId === facilityId);
  }, [aiAlerts]);

  const getCriticalAlerts = useCallback(() => {
    return aiAlerts.filter(a => !a.acknowledged && (a.severity === 'critical' || a.severity === 'high'));
  }, [aiAlerts]);

  return {
    realTimeReadings,
    flaringStatuses,
    aiAlerts,
    predictions,
    getLatestReadings,
    getFlaringStatus,
    getActiveAlerts,
    acknowledgeAlert,
    getAlertsByFacility,
    getCriticalAlerts,
  };
});
