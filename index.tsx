import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, Modal, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { TrendingUp, TrendingDown, Factory, AlertTriangle, Plus, X } from 'lucide-react-native';
import { useAuth } from '@/providers/AuthProvider';
import { useEmissions } from '@/providers/EmissionsProvider';
import { theme } from '@/constants/theme';
import SimpleLineChart from '@/components/SimpleLineChart';
import { EmissionSourceType } from '@/types';

const { width } = Dimensions.get('window');

export default function OverviewScreen() {
  const { currentUser, isLoading, login } = useAuth();
  const { getNationalSummary, getNationalMonthlyData, facilities, getStateSummary, addEmission } = useEmissions();
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState<{
    facilityId: string;
    valueCo2Tonnes: string;
    sourceType: EmissionSourceType;
    remarks: string;
  }>({
    facilityId: '',
    valueCo2Tonnes: '',
    sourceType: 'refinery',
    remarks: '',
  });

  useEffect(() => {
    if (!isLoading && !currentUser) {
      login('manager-1');
    }
  }, [isLoading, currentUser, login]);

  if (isLoading || !currentUser) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const nationalSummary = getNationalSummary();
  const nationalMonthlyData = getNationalMonthlyData(12);
  
  const yearsTo2050 = 2050 - new Date().getFullYear();
  const progressToNZCE = 15;

  const topEmittingFacilities = facilities
    .map((facility) => {
      const stateId = facility.stateId;
      const stateSummary = getStateSummary(stateId);
      const facilityValue = stateSummary.topFacilities.find((f) => f.facilityId === facility.id)?.value || 0;
      return { ...facility, value: facilityValue };
    })
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  const handleAddEmission = () => {
    if (!formData.facilityId || !formData.valueCo2Tonnes) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const facility = facilities.find((f) => f.id === formData.facilityId);
    if (!facility) return;

    const newEmission = {
      id: `emission-${Date.now()}`,
      facilityId: formData.facilityId,
      stateId: facility.stateId,
      timestamp: new Date().toISOString(),
      periodType: 'month' as const,
      valueCo2Tonnes: parseFloat(formData.valueCo2Tonnes),
      sourceType: formData.sourceType,
      reportedBy: currentUser?.id || 'unknown',
      remarks: formData.remarks || undefined,
      mode: 'manual' as const,
    };

    addEmission(newEmission);
    Alert.alert('Success', 'Emission data added successfully');
    setShowAddModal(false);
    setFormData({
      facilityId: '',
      valueCo2Tonnes: '',
      sourceType: 'refinery',
      remarks: '',
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.userName}>{currentUser.name}</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {currentUser.role === 'manager' ? 'MANAGER' : 'STAFF'}
          </Text>
        </View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.kpiSection}>
          <Text style={styles.sectionTitle}>National Overview</Text>
          
          <View style={styles.kpiGrid}>
            <View style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>Current Month</Text>
              <Text style={styles.kpiValue}>
                {(nationalSummary.currentMonth / 1000).toFixed(1)}k
              </Text>
              <Text style={styles.kpiUnit}>tonnes CO₂</Text>
              <View style={styles.kpiChangeContainer}>
                {nationalSummary.changeVsLastMonth > 0 ? (
                  <TrendingUp color={theme.colors.negative} size={16} />
                ) : (
                  <TrendingDown color={theme.colors.positive} size={16} />
                )}
                <Text
                  style={[
                    styles.kpiChangeText,
                    {
                      color: nationalSummary.changeVsLastMonth > 0
                        ? theme.colors.negative
                        : theme.colors.positive,
                    },
                  ]}
                >
                  {Math.abs(nationalSummary.changeVsLastMonth).toFixed(1)}%
                </Text>
              </View>
            </View>

            <View style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>Year to Date</Text>
              <Text style={styles.kpiValue}>
                {(nationalSummary.ytd / 1000).toFixed(0)}k
              </Text>
              <Text style={styles.kpiUnit}>tonnes CO₂</Text>
              <View style={styles.kpiChangeContainer}>
                {nationalSummary.changeVsLastYear > 0 ? (
                  <TrendingUp color={theme.colors.negative} size={16} />
                ) : (
                  <TrendingDown color={theme.colors.positive} size={16} />
                )}
                <Text
                  style={[
                    styles.kpiChangeText,
                    {
                      color: nationalSummary.changeVsLastYear > 0
                        ? theme.colors.negative
                        : theme.colors.positive,
                    },
                  ]}
                >
                  {Math.abs(nationalSummary.changeVsLastYear).toFixed(1)}%
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.nzceCard}>
            <View style={styles.nzceHeader}>
              <Text style={styles.nzceTitle}>NZCE 2050 Progress</Text>
              <Text style={styles.nzceYears}>{yearsTo2050} years remaining</Text>
            </View>
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBar, { width: `${progressToNZCE}%` }]} />
            </View>
            <Text style={styles.progressText}>{progressToNZCE.toFixed(1)}% toward net zero</Text>
          </View>
        </View>

        <View style={styles.chartSection}>
          <Text style={styles.sectionTitle}>National Trend (12 Months)</Text>
          <SimpleLineChart 
            data={nationalMonthlyData}
            width={width - 32}
            color={theme.colors.primary}
          />
        </View>

        <View style={styles.topEmittersSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Top 5 Emitting Facilities</Text>
            <AlertTriangle color={theme.colors.warning} size={20} />
          </View>
          
          {topEmittingFacilities.map((facility, index) => (
            <View key={facility.id} style={styles.facilityRow}>
              <View style={styles.facilityRank}>
                <Text style={styles.rankText}>{index + 1}</Text>
              </View>
              <View style={styles.facilityInfo}>
                <Text style={styles.facilityName} numberOfLines={1}>
                  {facility.name}
                </Text>
                <View style={styles.facilityMeta}>
                  <Factory color={theme.colors.textLight} size={12} />
                  <Text style={styles.facilityType}>
                    {facility.type.replace(/_/g, ' ')}
                  </Text>
                </View>
              </View>
              <View style={styles.facilityValue}>
                <Text style={styles.facilityValueText}>
                  {(facility.value / 1000).toFixed(1)}k
                </Text>
                <Text style={styles.facilityValueUnit}>tonnes</Text>
              </View>
            </View>
          ))}

          <TouchableOpacity 
            style={styles.viewAllButton}
            onPress={() => router.push('/states')}
          >
            <Text style={styles.viewAllText}>View All States</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>

      <TouchableOpacity 
        style={styles.fab}
        onPress={() => setShowAddModal(true)}
      >
        <Plus color="#FFFFFF" size={28} strokeWidth={3} />
      </TouchableOpacity>

      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Emission Data</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <X color={theme.colors.textDark} size={24} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.inputLabel}>Facility *</Text>
              <View style={styles.pickerContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.facilityPicker}>
                  {facilities.map((facility) => (
                    <TouchableOpacity
                      key={facility.id}
                      style={[
                        styles.facilityOption,
                        formData.facilityId === facility.id && styles.facilityOptionActive,
                      ]}
                      onPress={() => setFormData({ ...formData, facilityId: facility.id })}
                    >
                      <Text
                        style={[
                          styles.facilityOptionText,
                          formData.facilityId === facility.id && styles.facilityOptionTextActive,
                        ]}
                        numberOfLines={2}
                      >
                        {facility.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <Text style={styles.inputLabel}>CO₂ Emissions (tonnes) *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., 1250.5"
                keyboardType="numeric"
                value={formData.valueCo2Tonnes}
                onChangeText={(text) => setFormData({ ...formData, valueCo2Tonnes: text })}
              />

              <Text style={styles.inputLabel}>Source Type</Text>
              <View style={styles.sourceTypeContainer}>
                {(['refinery', 'petrochemical', 'gas_processing', 'flaring', 'compression', 'power_generation'] as const).map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.sourceTypeChip,
                      formData.sourceType === type && styles.sourceTypeChipActive,
                    ]}
                    onPress={() => setFormData({ ...formData, sourceType: type })}
                  >
                    <Text
                      style={[
                        styles.sourceTypeText,
                        formData.sourceType === type && styles.sourceTypeTextActive,
                      ]}
                    >
                      {type.replace(/_/g, ' ')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>Remarks (Optional)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Add any notes or comments..."
                multiline
                numberOfLines={3}
                value={formData.remarks}
                onChangeText={(text) => setFormData({ ...formData, remarks: text })}
              />

              <TouchableOpacity 
                style={styles.submitButton}
                onPress={handleAddEmission}
              >
                <Text style={styles.submitButtonText}>Add Emission Data</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: theme.fontSize.lg,
    color: theme.colors.textLight,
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
  greeting: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textLight,
  },
  userName: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textDark,
  },
  badge: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.full,
  },
  badgeText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.card,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: theme.spacing.md,
  },
  kpiSection: {
    marginBottom: theme.spacing.lg,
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
    marginBottom: theme.spacing.md,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  kpiLabel: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textLight,
    marginBottom: theme.spacing.xs,
  },
  kpiValue: {
    fontSize: theme.fontSize.kpi,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textDark,
    marginBottom: 2,
  },
  kpiUnit: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textLight,
    marginBottom: theme.spacing.sm,
  },
  kpiChangeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  kpiChangeText: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
  },
  nzceCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  nzceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  nzceTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.textDark,
  },
  nzceYears: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textLight,
  },
  progressBarContainer: {
    height: 12,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
    marginBottom: theme.spacing.sm,
  },
  progressBar: {
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.full,
  },
  progressText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.primary,
    fontWeight: theme.fontWeight.medium,
  },
  chartSection: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  topEmittersSection: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  facilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  facilityRank: {
    width: 32,
    height: 32,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  rankText: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.primary,
  },
  facilityInfo: {
    flex: 1,
    marginRight: theme.spacing.md,
  },
  facilityName: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.medium,
    color: theme.colors.textDark,
    marginBottom: theme.spacing.xs,
  },
  facilityMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  facilityType: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textLight,
    textTransform: 'capitalize',
  },
  facilityValue: {
    alignItems: 'flex-end',
  },
  facilityValueText: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textDark,
  },
  facilityValueUnit: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textLight,
  },
  viewAllButton: {
    marginTop: theme.spacing.md,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.md,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
  },
  viewAllText: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.card,
  },
  fab: {
    position: 'absolute',
    right: theme.spacing.lg,
    bottom: theme.spacing.lg,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: theme.colors.card,
    borderTopLeftRadius: theme.borderRadius.xl,
    borderTopRightRadius: theme.borderRadius.xl,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  modalTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textDark,
  },
  modalBody: {
    padding: theme.spacing.lg,
  },
  inputLabel: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.medium,
    color: theme.colors.textDark,
    marginBottom: theme.spacing.sm,
    marginTop: theme.spacing.md,
  },
  input: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    fontSize: theme.fontSize.md,
    color: theme.colors.textDark,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    marginBottom: theme.spacing.sm,
  },
  facilityPicker: {
    maxHeight: 120,
  },
  facilityOption: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginRight: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    minWidth: 140,
  },
  facilityOptionActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  facilityOptionText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textDark,
    fontWeight: theme.fontWeight.medium,
  },
  facilityOptionTextActive: {
    color: '#FFFFFF',
  },
  sourceTypeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  sourceTypeChip: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  sourceTypeChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  sourceTypeText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textDark,
    textTransform: 'capitalize',
  },
  sourceTypeTextActive: {
    color: '#FFFFFF',
    fontWeight: theme.fontWeight.semibold,
  },
  submitButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.lg,
    alignItems: 'center',
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
  },
  submitButtonText: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
    color: '#FFFFFF',
  },
});
