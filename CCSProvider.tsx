import createContextHook from '@nkzw/create-context-hook';
import { useState } from 'react';
import { CCSStatus, CO2Reservoir } from '@/types';
import { ccsStatuses, co2Reservoirs } from '@/mocks/ccs';

export const [CCSProvider, useCCS] = createContextHook(() => {
  const [statuses] = useState<CCSStatus[]>(ccsStatuses);
  const [reservoirs] = useState<CO2Reservoir[]>(co2Reservoirs);

  const getCCSStatusByFacility = (facilityId: string): CCSStatus | undefined => {
    return statuses.find(s => s.facilityId === facilityId);
  };

  const getReservoirById = (reservoirId: string): CO2Reservoir | undefined => {
    return reservoirs.find(r => r.id === reservoirId);
  };

  const getActiveCCSFacilities = () => {
    return statuses.filter(s => s.status === 'active').length;
  };

  const getTotalCaptureRate = () => {
    const activeStatuses = statuses.filter(s => s.status === 'active');
    if (activeStatuses.length === 0) return 0;
    
    const totalRate = activeStatuses.reduce((sum, s) => sum + s.captureRate, 0);
    return totalRate / activeStatuses.length;
  };

  const getTotalStoredCO2 = () => {
    return statuses.reduce((sum, s) => sum + s.currentStoredTonnes, 0);
  };

  const getTotalCapacity = () => {
    return statuses.reduce((sum, s) => sum + s.capacityTonnesPerYear, 0);
  };

  const getReservoirCapacityUsage = (reservoirId: string): number => {
    const reservoir = reservoirs.find(r => r.id === reservoirId);
    if (!reservoir) return 0;
    return (reservoir.currentStoredTonnes / reservoir.capacityTonnes) * 100;
  };

  return {
    statuses,
    reservoirs,
    getCCSStatusByFacility,
    getReservoirById,
    getActiveCCSFacilities,
    getTotalCaptureRate,
    getTotalStoredCO2,
    getTotalCapacity,
    getReservoirCapacityUsage,
  };
});
