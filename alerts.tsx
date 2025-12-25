import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AlertTriangle, Flame, TrendingUp, CheckCircle, ChevronRight } from 'lucide-react-native';
import { useRealTime } from '@/providers/RealTimeProvider';
import { useEmissions } from '@/providers/EmissionsProvider';
import { useAuth } from '@/providers/AuthProvider';
import { theme } from '@/constants/theme';
import { AIAlert } from '@/types';

type FilterType = 'all' | 'critical' | 'high' | 'unacknowledged';

export default function AlertsScreen() {
  const { aiAlerts, acknowledgeAlert, getCriticalAlerts } = useRealTime();
  const { facilities } = useEmissions();
  const { currentUser } = useAuth();
  const [filter, setFilter] = useState<FilterType>('unacknowledged');
  const [expandedAlert, setExpandedAlert] = useState<string | null>(null);

  const criticalAlertsCount = getCriticalAlerts().length;

  const filteredAlerts = aiAlerts.filter((alert) => {
    if (filter === 'unacknowledged') return !alert.acknowledged;
    if (filter === 'critical') return alert.severity === 'critical';
    if (filter === 'high') return alert.severity === 'high' || alert.severity === 'critical';
    return true;
  });

  const handleAcknowledge = (alertId: string) => {
    if (currentUser) {
      acknowledgeAlert(alertId, currentUser.id);
    }
  };

  const getAlertIcon = (type: AIAlert['type']) => {
    switch (type) {
      case 'flaring':
        return <Flame color={theme.colors.warning} size={20} />;
      case 'spike':
      case 'anomaly':
        return <TrendingUp color={theme.colors.negative} size={20} />;
      default:
        return <AlertTriangle color={theme.colors.warning} size={20} />;
    }
  };

  const getSeverityColor = (severity: AIAlert['severity']) => {
    switch (severity) {
      case 'critical':
        return theme.colors.negative;
      case 'high':
        return '#FF6B6B';
      case 'medium':
        return theme.colors.warning;
      default:
        return theme.colors.textLight;
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Alerts & Notifications</Text>
          <Text style={styles.subtitle}>
            {criticalAlertsCount} critical alerts
          </Text>
        </View>
      </View>

      <View style={styles.filterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {(['unacknowledged', 'all', 'critical', 'high'] as FilterType[]).map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.filterChip, filter === f && styles.filterChipActive]}
              onPress={() => setFilter(f)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  filter === f && styles.filterChipTextActive,
                ]}
              >
                {f.charAt(0).toUpperCase() + f.slice(1).replace('_', ' ')}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView style={styles.content}>
        {filteredAlerts.length === 0 ? (
          <View style={styles.emptyContainer}>
            <CheckCircle color={theme.colors.positive} size={48} />
            <Text style={styles.emptyText}>No alerts in this category</Text>
          </View>
        ) : (
          filteredAlerts.map((alert) => {
            const facility = facilities.find((f) => f.id === alert.facilityId);
            const isExpanded = expandedAlert === alert.id;

            return (
              <View
                key={alert.id}
                style={[
                  styles.alertCard,
                  alert.acknowledged && styles.alertCardAcknowledged,
                ]}
              >
                <TouchableOpacity
                  onPress={() => setExpandedAlert(isExpanded ? null : alert.id)}
                  style={styles.alertHeader}
                >
                  <View style={styles.alertIconContainer}>
                    {getAlertIcon(alert.type)}
                  </View>
                  
                  <View style={styles.alertMain}>
                    <View style={styles.alertTitleRow}>
                      <Text style={styles.alertMessage} numberOfLines={isExpanded ? undefined : 2}>
                        {alert.message}
                      </Text>
                      <View
                        style={[
                          styles.severityBadge,
                          { backgroundColor: getSeverityColor(alert.severity) + '20' },
                        ]}
                      >
                        <Text
                          style={[
                            styles.severityText,
                            { color: getSeverityColor(alert.severity) },
                          ]}
                        >
                          {alert.severity.toUpperCase()}
                        </Text>
                      </View>
                    </View>
                    
                    <Text style={styles.facilityName}>{facility?.name}</Text>
                    <Text style={styles.timestamp}>
                      {new Date(alert.timestamp).toLocaleString()}
                    </Text>
                  </View>

                  <View style={[styles.chevronContainer, isExpanded && styles.chevronRotated]}>
                    <ChevronRight
                      color={theme.colors.textLight}
                      size={20}
                    />
                  </View>
                </TouchableOpacity>

                {isExpanded && (
                  <View style={styles.alertExpanded}>
                    {alert.rootCause && (
                      <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Root Cause Analysis</Text>
                        <Text style={styles.sectionText}>{alert.rootCause}</Text>
                      </View>
                    )}

                    {alert.suggestions && alert.suggestions.length > 0 && (
                      <View style={styles.section}>
                        <Text style={styles.sectionTitle}>AI Recommendations</Text>
                        {alert.suggestions.map((suggestion, idx) => (
                          <View key={idx} style={styles.suggestion}>
                            <View style={styles.suggestionBullet} />
                            <Text style={styles.suggestionText}>{suggestion}</Text>
                          </View>
                        ))}
                      </View>
                    )}

                    {!alert.acknowledged ? (
                      <TouchableOpacity
                        style={styles.acknowledgeButton}
                        onPress={() => handleAcknowledge(alert.id)}
                      >
                        <CheckCircle color={theme.colors.card} size={18} />
                        <Text style={styles.acknowledgeButtonText}>Acknowledge Alert</Text>
                      </TouchableOpacity>
                    ) : (
                      <View style={styles.acknowledgedInfo}>
                        <CheckCircle color={theme.colors.positive} size={16} />
                        <Text style={styles.acknowledgedText}>
                          Acknowledged by {alert.acknowledgedBy}
                        </Text>
                      </View>
                    )}
                  </View>
                )}
              </View>
            );
          })
        )}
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
  content: {
    flex: 1,
    padding: theme.spacing.md,
  },
  filterBar: {
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
  },
  filterChip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    marginRight: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.background,
  },
  filterChipActive: {
    backgroundColor: theme.colors.primary,
  },
  filterChipText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textDark,
    fontWeight: theme.fontWeight.medium,
  },
  filterChipTextActive: {
    color: theme.colors.card,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: theme.spacing.xl * 2,
  },
  emptyText: {
    fontSize: theme.fontSize.lg,
    color: theme.colors.textLight,
    textAlign: 'center',
    marginTop: theme.spacing.md,
  },
  alertCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  alertCardAcknowledged: {
    opacity: 0.6,
  },
  alertHeader: {
    flexDirection: 'row',
    padding: theme.spacing.lg,
    alignItems: 'flex-start',
    gap: theme.spacing.md,
  },
  alertIconContainer: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  alertMain: {
    flex: 1,
  },
  alertTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
  },
  alertMessage: {
    flex: 1,
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.textDark,
  },
  severityBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.md,
  },
  severityText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
  },
  facilityName: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textLight,
    marginBottom: theme.spacing.xs,
  },
  timestamp: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textLight,
  },
  alertExpanded: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    padding: theme.spacing.lg,
  },
  section: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.textDark,
    marginBottom: theme.spacing.sm,
  },
  sectionText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textLight,
    lineHeight: 20,
  },
  suggestion: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  suggestionBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.colors.primary,
    marginTop: 7,
  },
  suggestionText: {
    flex: 1,
    fontSize: theme.fontSize.sm,
    color: theme.colors.textDark,
    lineHeight: 20,
  },
  acknowledgeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginTop: theme.spacing.sm,
  },
  acknowledgeButtonText: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.card,
  },
  acknowledgedInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    paddingVertical: theme.spacing.sm,
  },
  acknowledgedText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.positive,
  },
  chevronContainer: {
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chevronRotated: {
    transform: [{ rotate: '90deg' }],
  },
});
