import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Database, AlertCircle, TrendingUp, Droplets, MapPin } from 'lucide-react-native';
import { useCCS } from '@/providers/CCSProvider';
import { useEmissions } from '@/providers/EmissionsProvider';
import { theme } from '@/constants/theme';

export default function CCSScreen() {
  const {
    statuses,
    reservoirs,
    getActiveCCSFacilities,
    getTotalCaptureRate,
    getTotalStoredCO2,
    getReservoirCapacityUsage,
    getReservoirById,
  } = useCCS();
  const { facilities } = useEmissions();

  const activeFacilities = getActiveCCSFacilities();
  const avgCaptureRate = getTotalCaptureRate();
  const totalStored = getTotalStoredCO2();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Carbon Capture & Storage</Text>
          <Text style={styles.subtitle}>{activeFacilities} active facilities</Text>
        </View>
        <Database color={theme.colors.primary} size={32} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>System Overview</Text>
          
          <View style={styles.kpiGrid}>
            <View style={styles.kpiCard}>
              <Database color={theme.colors.primary} size={24} />
              <Text style={styles.kpiValue}>{avgCaptureRate.toFixed(1)}%</Text>
              <Text style={styles.kpiLabel}>Avg Capture Rate</Text>
            </View>
            
            <View style={styles.kpiCard}>
              <Droplets color={theme.colors.positive} size={24} />
              <Text style={styles.kpiValue}>{(totalStored / 1000).toFixed(0)}k</Text>
              <Text style={styles.kpiLabel}>Total Stored (tonnes)</Text>
            </View>
            
            <View style={styles.kpiCard}>
              <TrendingUp color={theme.colors.primary} size={24} />
              <Text style={styles.kpiValue}>{statuses.length}</Text>
              <Text style={styles.kpiLabel}>CCS Facilities</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Facility Performance</Text>
          
          {statuses.map((status) => {
            const facility = facilities.find(f => f.id === status.facilityId);
            const reservoir = status.reservoirId ? getReservoirById(status.reservoirId) : null;
            const reservoirUsage = status.reservoirId ? getReservoirCapacityUsage(status.reservoirId) : 0;
            
            return (
              <View key={status.facilityId} style={styles.facilityCard}>
                <View style={styles.facilityHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.facilityName} numberOfLines={1}>
                      {facility?.name || status.facilityId}
                    </Text>
                    <Text style={styles.facilityType}>
                      {facility?.type.replace(/_/g, ' ').toUpperCase()}
                    </Text>
                  </View>
                  
                  <View style={[
                    styles.statusBadge,
                    {
                      backgroundColor: status.status === 'active'
                        ? theme.colors.positive + '20'
                        : status.status === 'maintenance'
                        ? theme.colors.warning + '20'
                        : theme.colors.textLight + '20',
                    },
                  ]}>
                    <Text style={[
                      styles.statusText,
                      {
                        color: status.status === 'active'
                          ? theme.colors.positive
                          : status.status === 'maintenance'
                          ? theme.colors.warning
                          : theme.colors.textLight,
                      },
                    ]}>
                      {status.status.toUpperCase()}
                    </Text>
                  </View>
                </View>

                <View style={styles.metricsRow}>
                  <View style={styles.metric}>
                    <Text style={styles.metricLabel}>Capture Rate</Text>
                    <View style={styles.captureRateContainer}>
                      <View style={styles.captureRateBar}>
                        <View
                          style={[
                            styles.captureRateFill,
                            {
                              width: `${status.captureRate}%`,
                              backgroundColor: status.captureRate > 75
                                ? theme.colors.positive
                                : status.captureRate > 60
                                ? theme.colors.warning
                                : theme.colors.negative,
                            },
                          ]}
                        />
                      </View>
                      <Text style={styles.captureRateValue}>{status.captureRate.toFixed(1)}%</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.metricsRow}>
                  <View style={styles.metric}>
                    <Text style={styles.metricLabel}>Stored / Capacity</Text>
                    <Text style={styles.metricValue}>
                      {(status.currentStoredTonnes / 1000).toFixed(0)}k / {(status.capacityTonnesPerYear / 1000).toFixed(0)}k tonnes
                    </Text>
                  </View>
                  
                  <View style={styles.metric}>
                    <Text style={styles.metricLabel}>Injection Rate</Text>
                    <Text style={styles.metricValue}>
                      {status.injectionRateTonnesPerDay.toFixed(0)} t/day
                    </Text>
                  </View>
                </View>

                {reservoir && (
                  <View style={styles.reservoirInfo}>
                    <MapPin color={theme.colors.primary} size={16} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.reservoirName}>{reservoir.name}</Text>
                      <Text style={styles.reservoirDetails}>
                        {reservoir.depthMeters}m depth • {reservoir.injectionWells} wells • {reservoirUsage.toFixed(0)}% used
                      </Text>
                    </View>
                  </View>
                )}

                {status.integrityStatus !== 'normal' && (
                  <View style={styles.warningBanner}>
                    <AlertCircle
                      color={status.integrityStatus === 'critical' ? theme.colors.negative : theme.colors.warning}
                      size={16}
                    />
                    <Text style={styles.warningText}>
                      {status.integrityStatus === 'warning' ? 'Integrity Warning' : 'Critical Issue'}
                    </Text>
                  </View>
                )}

                {status.notes && (
                  <Text style={styles.notes}>{status.notes}</Text>
                )}
              </View>
            );
          })}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>CO₂ Storage Reservoirs</Text>
          
          {reservoirs.map((reservoir) => {
            const usage = (reservoir.currentStoredTonnes / reservoir.capacityTonnes) * 100;
            
            return (
              <View key={reservoir.id} style={styles.reservoirCard}>
                <Text style={styles.reservoirCardName}>{reservoir.name}</Text>
                <Text style={styles.reservoirLocation}>{reservoir.location}</Text>
                
                <View style={styles.reservoirStats}>
                  <View style={styles.reservoirStat}>
                    <Text style={styles.reservoirStatLabel}>Capacity</Text>
                    <Text style={styles.reservoirStatValue}>
                      {(reservoir.capacityTonnes / 1000000).toFixed(1)}M t
                    </Text>
                  </View>
                  
                  <View style={styles.reservoirStat}>
                    <Text style={styles.reservoirStatLabel}>Stored</Text>
                    <Text style={styles.reservoirStatValue}>
                      {(reservoir.currentStoredTonnes / 1000).toFixed(0)}k t
                    </Text>
                  </View>
                  
                  <View style={styles.reservoirStat}>
                    <Text style={styles.reservoirStatLabel}>Wells</Text>
                    <Text style={styles.reservoirStatValue}>
                      {reservoir.injectionWells}
                    </Text>
                  </View>
                </View>

                <View style={styles.usageBar}>
                  <View
                    style={[
                      styles.usageFill,
                      {
                        width: `${usage}%`,
                        backgroundColor: usage > 80
                          ? theme.colors.warning
                          : theme.colors.primary,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.usageText}>{usage.toFixed(1)}% utilized</Text>
              </View>
            );
          })}
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  title: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textDark,
  },
  subtitle: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textLight,
    marginTop: 2,
  },
  content: {
    flex: 1,
  },
  section: {
    padding: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.textDark,
    marginBottom: theme.spacing.md,
  },
  kpiGrid: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  kpiValue: {
    fontSize: 28,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textDark,
    marginTop: theme.spacing.sm,
  },
  kpiLabel: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textLight,
    marginTop: theme.spacing.xs,
    textAlign: 'center',
  },
  facilityCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  facilityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.md,
  },
  facilityName: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textDark,
    marginBottom: theme.spacing.xs,
  },
  facilityType: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textLight,
  },
  statusBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
  },
  statusText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  metric: {
    flex: 1,
  },
  metricLabel: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textLight,
    marginBottom: theme.spacing.xs,
  },
  metricValue: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.textDark,
  },
  captureRateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  captureRateBar: {
    flex: 1,
    height: 8,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
  },
  captureRateFill: {
    height: '100%',
    borderRadius: theme.borderRadius.full,
  },
  captureRateValue: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textDark,
    minWidth: 40,
  },
  reservoirInfo: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.background,
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    marginTop: theme.spacing.sm,
  },
  reservoirName: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.textDark,
  },
  reservoirDetails: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textLight,
    marginTop: 2,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.warning + '15',
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    marginTop: theme.spacing.sm,
  },
  warningText: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.warning,
  },
  notes: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textLight,
    fontStyle: 'italic',
    marginTop: theme.spacing.sm,
  },
  reservoirCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  reservoirCardName: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textDark,
    marginBottom: theme.spacing.xs,
  },
  reservoirLocation: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textLight,
    marginBottom: theme.spacing.md,
  },
  reservoirStats: {
    flexDirection: 'row',
    marginBottom: theme.spacing.md,
  },
  reservoirStat: {
    flex: 1,
    alignItems: 'center',
  },
  reservoirStatLabel: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textLight,
    marginBottom: theme.spacing.xs,
  },
  reservoirStatValue: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.primary,
  },
  usageBar: {
    height: 12,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
    marginBottom: theme.spacing.xs,
  },
  usageFill: {
    height: '100%',
    borderRadius: theme.borderRadius.full,
  },
  usageText: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textLight,
    textAlign: 'center',
  },
});
