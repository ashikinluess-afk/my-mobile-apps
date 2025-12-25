import { Emission } from '@/types';

const generateMonthlyEmissions = (): Emission[] => {
  const emissions: Emission[] = [];
  const facilities = [
    { id: 'pic-pengerang', stateId: 'johor', baseValue: 45000, sourceType: 'refinery' as const },
    { id: 'kertih-refinery', stateId: 'terengganu', baseValue: 38000, sourceType: 'petrochemical' as const },
    { id: 'gpk-kertih', stateId: 'terengganu', baseValue: 22000, sourceType: 'gas_processing' as const },
    { id: 'gps-santong', stateId: 'terengganu', baseValue: 18000, sourceType: 'gas_processing' as const },
    { id: 'plc-bintulu', stateId: 'sarawak', baseValue: 52000, sourceType: 'gas_processing' as const },
    { id: 'bintulu-methanol', stateId: 'sarawak', baseValue: 28000, sourceType: 'petrochemical' as const },
    { id: 'gebeng-aromatics', stateId: 'pahang', baseValue: 31000, sourceType: 'petrochemical' as const },
    { id: 'samur-sipitang', stateId: 'sabah', baseValue: 26000, sourceType: 'petrochemical' as const },
    { id: 'gurun-terminal', stateId: 'kedah', baseValue: 12000, sourceType: 'flaring' as const },
  ];

  const currentDate = new Date();
  
  for (let monthsAgo = 0; monthsAgo < 24; monthsAgo++) {
    const date = new Date(currentDate);
    date.setMonth(date.getMonth() - monthsAgo);
    
    facilities.forEach((facility) => {
      const variance = (Math.random() - 0.5) * 0.2;
      const seasonalFactor = 1 + Math.sin((date.getMonth() / 12) * Math.PI * 2) * 0.1;
      const trendFactor = 1 - (monthsAgo * 0.005);
      
      const value = Math.round(
        facility.baseValue * (1 + variance) * seasonalFactor * trendFactor
      );

      emissions.push({
        id: `${facility.id}-${date.toISOString().slice(0, 7)}`,
        facilityId: facility.id,
        stateId: facility.stateId,
        timestamp: date.toISOString(),
        periodType: 'month',
        valueCo2Tonnes: value,
        sourceType: facility.sourceType,
        reportedBy: 'system',
        mode: 'simulated',
      });
    });
  }

  return emissions;
};

export const emissions = generateMonthlyEmissions();
