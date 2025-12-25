import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Flame, AlertTriangle, TrendingUp, Activity, Zap } from 'lucide-react-native';
import { useRealTime } from '@/providers/RealTimeProvider';
import { useEmissions } from '@/providers/EmissionsProvider';
import { theme } from '@/constants/theme';
import { GasType } from '@/types';

const { width } = Dimensions.get('window');

const GAS_COLORS = {
  co2: '#FF6B6B',
  ch4: '#FFB84D',
  nox: '#A78BFA',
  so2: '#34D399',
};

const GAS_LABELS = {
  co2: 'CO₂',
  ch4: 'CH₄',
  nox: 'NOx',
  so2: 'SO₂',
};

export default function RealTimeScreen() {
  const { realTimeReadings, flaringStatuses, getCriticalAlerts } = useRealTime();
  const { facilities } = useEmissions();
  const [selectedFacility, setSelectedFacility] = useState<string>(facilities[0]?.id || '');
  const [pulseAnim] = useState(new Animated.Value(1));

  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pulseAnim]);

  const selectedFacilityData = facilities.find((f) => f.id === selectedFacility);
  const facilityReadings = realTimeReadings.filter((r) => r.facilityId === selectedFacility);
  const flaringStatus = flaringStatuses.find((s) => s.facilityId === selectedFacility);
  const criticalAlerts = getCriticalAlerts();
  const activeFlareFacilities = flaringStatuses.filter((s) => s.isFlaring).length;

  const hasAnomalies = facilityReadings.some((r) => r.isAnomaly);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Live Monitoring</Text>
          <Text style={styles.subtitle}>Real-time emission data</Text>
        </View>
        <View style={styles.statusBadges}>
          <View style={styles.badge}>
            <Activity color={theme.colors.positive} size={14} />
            <Text style={styles.badgeText}>LIVE</Text>
          </View>
          {criticalAlerts.length > 0 && (
            <Animated.View style={[styles.alertBadge, { transform: [{ scale: pulseAnim }] }]}>
              <AlertTriangle color="#FFFFFF" size={14} />
              <Text style={styles.alertBadgeText}>{criticalAlerts.length}</Text>
            </Animated.View>
          )}
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.facilityScroll}>
        {facilities.map((facility) => (
          <TouchableOpacity
            key={facility.id}
            style={[
              styles.facilityChip,
              selectedFacility === facility.id && styles.facilityChipActive,
            ]}
            onPress={() => setSelectedFacility(facility.id)}
          >
            <Text
              style={[
                styles.facilityChipText,
                selectedFacility === facility.id && styles.facilityChipTextActive,
              ]}
              numberOfLines={1}
            >
              {facility.name.split(' ')[0]}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Facility Status</Text>
            {hasAnomalies && (
              <View style={styles.anomalyBadge}>
                <AlertTriangle color={theme.colors.negative} size={14} />
                <Text style={styles.anomalyText}>Anomaly Detected</Text>
              </View>
            )}
          </View>

          <View style={styles.facilityCard}>
            <Text style={styles.facilityName}>{selectedFacilityData?.name}</Text>
            <Text style={styles.facilityType}>
              {selectedFacilityData?.type.replace(/_/g, ' ').toUpperCase()}
            </Text>
            
            {flaringStatus?.isFlaring && (
              <View style={styles.flaringAlert}>
                <Flame color={theme.colors.warning} size={20} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.flaringTitle}>ACTIVE FLARING</Text>
                  <Text style={styles.flaringDetails}>
                    Duration: {Math.round((flaringStatus.duration || 0) / 60)}h • Est. CO₂:{' '}
                    {flaringStatus.estimatedCO2Tonnes}t
                  </Text>
                  <Text style={styles.flaringReason}>Reason: {flaringStatus.reason}</Text>
                </View>
              </View>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Live Gas Readings</Text>
          <View style={styles.readingsGrid}>
            {(['co2', 'ch4', 'nox', 'so2'] as GasType[]).map((gasType) => {
              const reading = facilityReadings.find((r) => r.gasType === gasType);
              if (!reading) return null;

              const percentage = (reading.value / reading.threshold) * 100;
              const color = GAS_COLORS[gasType];
              const isWarning = percentage > 90;

              return (
                <View
                  key={gasType}
                  style={[
                    styles.readingCard,
                    reading.isAnomaly && { borderColor: theme.colors.negative, borderWidth: 2 },
                  ]}
                >
                  <View style={styles.readingHeader}>
                    <Text style={styles.gasLabel}>{GAS_LABELS[gasType]}</Text>
                    {reading.isAnomaly && (
                      <View style={styles.spikeIndicator}>
                        <TrendingUp color={theme.colors.negative} size={14} />
                      </View>
                    )}
                  </View>
                  <Text style={[styles.readingValue, { color }]}>
                    {reading.value.toLocaleString()}
                  </Text>
                  <Text style={styles.readingUnit}>{reading.unit}</Text>
                  
                  <View style={styles.thresholdBar}>
                    <View
                      style={[
                        styles.thresholdFill,
                        {
                          width: `${Math.min(percentage, 100)}%`,
                          backgroundColor: isWarning ? theme.colors.warning : color,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.thresholdText}>
                    {percentage.toFixed(0)}% of threshold
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>System-Wide Status</Text>
          
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Flame color={theme.colors.warning} size={24} />
              <Text style={styles.statValue}>{activeFlareFacilities}</Text>
              <Text style={styles.statLabel}>Active Flaring</Text>
            </View>
            
            <View style={styles.statCard}>
              <AlertTriangle color={theme.colors.negative} size={24} />
              <Text style={styles.statValue}>{criticalAlerts.length}</Text>
              <Text style={styles.statLabel}>Critical Alerts</Text>
            </View>
            
            <View style={styles.statCard}>
              <Zap color={theme.colors.primary} size={24} />
              <Text style={styles.statValue}>{facilities.length}</Text>
              <Text style={styles.statLabel}>Monitored Sites</Text>
            </View>
          </View>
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
  statusBadges: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    backgroundColor: theme.colors.positive + '20',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.full,
  },
  badgeText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.positive,
  },
  alertBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    backgroundColor: theme.colors.negative,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.full,
  },
  alertBadgeText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
    color: '#FFFFFF',
  },
  facilityScroll: {
    maxHeight: 60,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    backgroundColor: theme.colors.card,
  },
  facilityChip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    marginHorizontal: theme.spacing.xs,
    marginVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  facilityChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  facilityChipText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textDark,
    fontWeight: theme.fontWeight.medium,
  },
  facilityChipTextActive: {
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
  },
  section: {
    padding: theme.spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.textDark,
  },
  anomalyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    backgroundColor: theme.colors.negative + '15',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
  },
  anomalyText: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.negative,
    fontWeight: theme.fontWeight.medium,
  },
  facilityCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  facilityName: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textDark,
    marginBottom: theme.spacing.xs,
  },
  facilityType: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textLight,
    marginBottom: theme.spacing.md,
  },
  flaringAlert: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.warning + '15',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginTop: theme.spacing.sm,
  },
  flaringTitle: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.warning,
    marginBottom: theme.spacing.xs,
  },
  flaringDetails: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textDark,
    marginBottom: theme.spacing.xs,
  },
  flaringReason: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textLight,
  },
  readingsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
  readingCard: {
    width: (width - theme.spacing.md * 3) / 2,
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  readingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  gasLabel: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.textLight,
  },
  spikeIndicator: {
    backgroundColor: theme.colors.negative + '20',
    borderRadius: theme.borderRadius.full,
    padding: 2,
  },
  readingValue: {
    fontSize: 28,
    fontWeight: theme.fontWeight.bold,
    marginBottom: 2,
  },
  readingUnit: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textLight,
    marginBottom: theme.spacing.sm,
  },
  thresholdBar: {
    height: 6,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
    marginBottom: theme.spacing.xs,
  },
  thresholdFill: {
    height: '100%',
    borderRadius: theme.borderRadius.full,
  },
  thresholdText: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textLight,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  statValue: {
    fontSize: 32,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textDark,
    marginTop: theme.spacing.sm,
  },
  statLabel: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textLight,
    marginTop: theme.spacing.xs,
    textAlign: 'center',
  },
});
