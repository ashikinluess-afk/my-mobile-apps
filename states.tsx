import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { MapPin, List, MapIcon } from 'lucide-react-native';
import { useEmissions } from '@/providers/EmissionsProvider';
import { useAuth } from '@/providers/AuthProvider';
import { theme } from '@/constants/theme';
import SimplifiedMalaysiaMap from '@/components/SimplifiedMalaysiaMap';

export default function StatesScreen() {
  const { states, getStateSummary } = useEmissions();
  const { currentUser } = useAuth();
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');

  const accessibleStates = currentUser?.role === 'manager' 
    ? states 
    : states.filter((s) => currentUser?.assignedStateIds.includes(s.id));

  const handleStatePress = (stateId: string) => {
    router.push({ pathname: '/state/[id]', params: { id: stateId } });
  };

  const stateColors: Record<string, string> = {};
  accessibleStates.forEach((state) => {
    const summary = getStateSummary(state.id);
    const intensity = Math.min(summary.currentMonth / 50000, 1);
    stateColors[state.id] = `rgba(231, 76, 60, ${0.3 + intensity * 0.7})`;
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>States & Regions</Text>
          <Text style={styles.subtitle}>
            {currentUser?.role === 'manager' ? 'All states' : 'Your assigned states'}
          </Text>
        </View>
        <View style={styles.viewToggle}>
          <TouchableOpacity
            style={[styles.toggleButton, viewMode === 'map' && styles.toggleButtonActive]}
            onPress={() => setViewMode('map')}
          >
            <MapIcon
              color={viewMode === 'map' ? theme.colors.card : theme.colors.textLight}
              size={20}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleButton, viewMode === 'list' && styles.toggleButtonActive]}
            onPress={() => setViewMode('list')}
          >
            <List
              color={viewMode === 'list' ? theme.colors.card : theme.colors.textLight}
              size={20}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
        {viewMode === 'map' && (
          <View style={styles.mapContainer}>
            <SimplifiedMalaysiaMap
              onStatePress={handleStatePress}
              stateColors={stateColors}
              width={380}
              height={480}
            />
            <Text style={styles.mapHint}>Tap on a state to view details</Text>
          </View>
        )}
        
        {viewMode === 'list' && accessibleStates.map((state) => {
          const summary = getStateSummary(state.id);
          
          return (
            <TouchableOpacity
              key={state.id}
              style={styles.stateCard}
              onPress={() => router.push({ pathname: '/state/[id]', params: { id: state.id } })}
              testID={`state-card-${state.id}`}
            >
              <View style={styles.stateHeader}>
                <View style={styles.stateIcon}>
                  <MapPin color={theme.colors.primary} size={24} />
                </View>
                <View style={styles.stateInfo}>
                  <Text style={styles.stateName}>{state.name}</Text>
                  <Text style={styles.stateCode}>{state.code}</Text>
                </View>
              </View>

              <View style={styles.metrics}>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Current Month</Text>
                  <Text style={styles.metricValue}>
                    {(summary.currentMonth / 1000).toFixed(1)}k
                  </Text>
                  <Text style={styles.metricUnit}>tonnes CO₂</Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>YTD</Text>
                  <Text style={styles.metricValue}>
                    {(summary.ytd / 1000).toFixed(1)}k
                  </Text>
                  <Text style={styles.metricUnit}>tonnes CO₂</Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>vs Last Month</Text>
                  <Text
                    style={[
                      styles.metricValue,
                      {
                        color: summary.changeVsLastMonth > 0
                          ? theme.colors.negative
                          : theme.colors.positive,
                      },
                    ]}
                  >
                    {summary.changeVsLastMonth > 0 ? '+' : ''}
                    {summary.changeVsLastMonth.toFixed(1)}%
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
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
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textLight,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: theme.spacing.md,
  },
  stateCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  stateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  stateIcon: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.md,
    backgroundColor: `${theme.colors.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  stateInfo: {
    flex: 1,
  },
  stateName: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.textDark,
    marginBottom: theme.spacing.xs,
  },
  stateCode: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textLight,
  },
  metrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metric: {
    flex: 1,
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textLight,
    marginBottom: theme.spacing.xs,
  },
  metricValue: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textDark,
    marginBottom: 2,
  },
  metricUnit: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textLight,
  },
  divider: {
    width: 1,
    backgroundColor: theme.colors.border,
    marginHorizontal: theme.spacing.sm,
  },
  viewToggle: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.full,
    padding: 2,
  },
  toggleButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
  },
  toggleButtonActive: {
    backgroundColor: theme.colors.primary,
  },
  mapContainer: {
    alignItems: 'center',
    paddingVertical: theme.spacing.lg,
  },
  mapHint: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textLight,
    textAlign: 'center',
    marginTop: theme.spacing.md,
  },
});
