import createContextHook from '@nkzw/create-context-hook';
import { useState } from 'react';
import { Emission, StateEmissionSummary, MonthlyEmissionData } from '@/types';
import { emissions as initialEmissions } from '@/mocks/emissions';
import { facilities } from '@/mocks/facilities';
import { malaysiaStates } from '@/mocks/states';

export const [EmissionsProvider, useEmissions] = createContextHook(() => {
  const [emissions, setEmissions] = useState<Emission[]>(initialEmissions);

  const addEmission = (emission: Emission) => {
    setEmissions((prev) => [...prev, emission]);
  };

  const updateEmission = (id: string, updates: Partial<Emission>) => {
    setEmissions((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...updates } : e))
    );
  };

  const getEmissionsByFacility = (facilityId: string): Emission[] => {
    return emissions
      .filter((e) => e.facilityId === facilityId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  };

  const getEmissionsByState = (stateId: string): Emission[] => {
    return emissions
      .filter((e) => e.stateId === stateId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  };

  const getMonthlyData = (facilityId: string, months: number = 12): MonthlyEmissionData[] => {
    const facilityEmissions = emissions
      .filter((e) => e.facilityId === facilityId && e.periodType === 'month')
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, months)
      .reverse();

    return facilityEmissions.map((e, index) => {
      const prevValue = index > 0 ? facilityEmissions[index - 1].valueCo2Tonnes : e.valueCo2Tonnes;
      const change = prevValue > 0 ? ((e.valueCo2Tonnes - prevValue) / prevValue) * 100 : 0;

      return {
        month: new Date(e.timestamp).toLocaleDateString('en-US', { year: 'numeric', month: 'short' }),
        value: e.valueCo2Tonnes,
        change,
      };
    });
  };

  const getStateMonthlyData = (stateId: string, months: number = 12): MonthlyEmissionData[] => {
    const stateEmissions = emissions.filter(
      (e) => e.stateId === stateId && e.periodType === 'month'
    );

    const monthlyTotals = new Map<string, number>();
    stateEmissions.forEach((e) => {
      const month = new Date(e.timestamp).toISOString().slice(0, 7);
      monthlyTotals.set(month, (monthlyTotals.get(month) || 0) + e.valueCo2Tonnes);
    });

    const sortedMonths = Array.from(monthlyTotals.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .slice(0, months)
      .reverse();

    return sortedMonths.map(([month, value], index) => {
      const prevValue = index > 0 ? sortedMonths[index - 1][1] : value;
      const change = prevValue > 0 ? ((value - prevValue) / prevValue) * 100 : 0;

      const date = new Date(month + '-01');
      return {
        month: date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' }),
        value,
        change,
      };
    });
  };

  const getNationalMonthlyData = (months: number = 12): MonthlyEmissionData[] => {
    const monthlyEmissions = emissions.filter((e) => e.periodType === 'month');

    const monthlyTotals = new Map<string, number>();
    monthlyEmissions.forEach((e) => {
      const month = new Date(e.timestamp).toISOString().slice(0, 7);
      monthlyTotals.set(month, (monthlyTotals.get(month) || 0) + e.valueCo2Tonnes);
    });

    const sortedMonths = Array.from(monthlyTotals.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .slice(0, months)
      .reverse();

    return sortedMonths.map(([month, value], index) => {
      const prevValue = index > 0 ? sortedMonths[index - 1][1] : value;
      const change = prevValue > 0 ? ((value - prevValue) / prevValue) * 100 : 0;

      const date = new Date(month + '-01');
      return {
        month: date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' }),
        value,
        change,
      };
    });
  };

  const getStateSummary = (stateId: string): StateEmissionSummary => {
    const stateEmissions = emissions.filter((e) => e.stateId === stateId && e.periodType === 'month');
    const stateFacilities = facilities.filter((f) => f.stateId === stateId);
    const state = malaysiaStates.find((s) => s.id === stateId);

    const now = new Date();
    const currentMonth = now.toISOString().slice(0, 7);
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().slice(0, 7);
    const lastYear = new Date(now.getFullYear() - 1, now.getMonth(), 1).toISOString().slice(0, 7);

    const currentMonthEmissions = stateEmissions.filter((e) => e.timestamp.startsWith(currentMonth));
    const lastMonthEmissions = stateEmissions.filter((e) => e.timestamp.startsWith(lastMonth));
    const lastYearEmissions = stateEmissions.filter((e) => e.timestamp.startsWith(lastYear));

    const currentMonthTotal = currentMonthEmissions.reduce((sum, e) => sum + e.valueCo2Tonnes, 0);
    const lastMonthTotal = lastMonthEmissions.reduce((sum, e) => sum + e.valueCo2Tonnes, 0);
    const lastYearTotal = lastYearEmissions.reduce((sum, e) => sum + e.valueCo2Tonnes, 0);

    const ytdEmissions = stateEmissions.filter((e) => {
      const emissionDate = new Date(e.timestamp);
      return emissionDate.getFullYear() === now.getFullYear();
    });
    const ytdTotal = ytdEmissions.reduce((sum, e) => sum + e.valueCo2Tonnes, 0);

    const facilityTotals = stateFacilities.map((facility) => {
      const facilityCurrentMonth = currentMonthEmissions
        .filter((e) => e.facilityId === facility.id)
        .reduce((sum, e) => sum + e.valueCo2Tonnes, 0);
      return {
        facilityId: facility.id,
        facilityName: facility.name,
        value: facilityCurrentMonth,
      };
    }).sort((a, b) => b.value - a.value);

    return {
      stateId,
      stateName: state?.name || stateId,
      currentMonth: currentMonthTotal,
      ytd: ytdTotal,
      changeVsLastMonth: lastMonthTotal > 0 ? ((currentMonthTotal - lastMonthTotal) / lastMonthTotal) * 100 : 0,
      changeVsLastYear: lastYearTotal > 0 ? ((currentMonthTotal - lastYearTotal) / lastYearTotal) * 100 : 0,
      topFacilities: facilityTotals.slice(0, 5),
    };
  };

  const getNationalSummary = () => {
    const monthlyEmissions = emissions.filter((e) => e.periodType === 'month');

    const now = new Date();
    const currentMonth = now.toISOString().slice(0, 7);
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().slice(0, 7);
    const lastYear = new Date(now.getFullYear() - 1, now.getMonth(), 1).toISOString().slice(0, 7);

    const currentMonthEmissions = monthlyEmissions.filter((e) => e.timestamp.startsWith(currentMonth));
    const lastMonthEmissions = monthlyEmissions.filter((e) => e.timestamp.startsWith(lastMonth));
    const lastYearEmissions = monthlyEmissions.filter((e) => e.timestamp.startsWith(lastYear));

    const currentMonthTotal = currentMonthEmissions.reduce((sum, e) => sum + e.valueCo2Tonnes, 0);
    const lastMonthTotal = lastMonthEmissions.reduce((sum, e) => sum + e.valueCo2Tonnes, 0);
    const lastYearTotal = lastYearEmissions.reduce((sum, e) => sum + e.valueCo2Tonnes, 0);

    const ytdEmissions = monthlyEmissions.filter((e) => {
      const emissionDate = new Date(e.timestamp);
      return emissionDate.getFullYear() === now.getFullYear();
    });
    const ytdTotal = ytdEmissions.reduce((sum, e) => sum + e.valueCo2Tonnes, 0);

    return {
      currentMonth: currentMonthTotal,
      ytd: ytdTotal,
      changeVsLastMonth: lastMonthTotal > 0 ? ((currentMonthTotal - lastMonthTotal) / lastMonthTotal) * 100 : 0,
      changeVsLastYear: lastYearTotal > 0 ? ((currentMonthTotal - lastYearTotal) / lastYearTotal) * 100 : 0,
    };
  };

  return {
    emissions,
    facilities,
    states: malaysiaStates,
    addEmission,
    updateEmission,
    getEmissionsByFacility,
    getEmissionsByState,
    getMonthlyData,
    getStateMonthlyData,
    getNationalMonthlyData,
    getStateSummary,
    getNationalSummary,
  };
});
