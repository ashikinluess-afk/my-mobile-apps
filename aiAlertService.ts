import { generateText } from '@rork-ai/toolkit-sdk';
import { RealTimeReading, AIAlert, FlaringStatus } from '@/types';

export const analyzeRootCause = async (
  reading: RealTimeReading,
  facilityName: string
): Promise<string> => {
  try {
    const prompt = `You are an expert in industrial emission monitoring for oil & gas facilities.
    
Facility: ${facilityName}
Gas Type: ${reading.gasType.toUpperCase()}
Current Value: ${reading.value} ${reading.unit}
Threshold: ${reading.threshold} ${reading.unit}
Exceeded by: ${((reading.value / reading.threshold - 1) * 100).toFixed(1)}%

Analyze the possible root causes for this emission spike. Provide a concise, technical explanation (2-3 sentences max) of the most likely causes.`;

    const result = await generateText(prompt);
    return result;
  } catch (error) {
    console.error('AI root cause analysis failed:', error);
    return 'Unable to determine root cause. Manual investigation required.';
  }
};

export const generateEmissionSuggestions = async (
  alert: AIAlert,
  facilityType: string
): Promise<string[]> => {
  try {
    const prompt = `You are an operations expert for PETRONAS facilities.
    
Alert Type: ${alert.type}
Severity: ${alert.severity}
Facility Type: ${facilityType}
Issue: ${alert.message}

Provide 3-4 specific, actionable recommendations for operators to address this issue. Be concise and technical.`;

    const result = await generateText(prompt);
    
    const suggestions = result
      .split('\n')
      .filter((line: string) => line.trim().length > 0)
      .map((line: string) => line.replace(/^[-•*]\s*/, '').trim())
      .slice(0, 4);
    
    return suggestions.length > 0 ? suggestions : [
      'Investigate equipment status',
      'Check recent operational changes',
      'Review sensor calibration',
    ];
  } catch (error) {
    console.error('AI suggestion generation failed:', error);
    return [
      'Investigate equipment status',
      'Check recent operational changes',
      'Review sensor calibration',
    ];
  }
};

export const predictFlaringDuration = async (
  flaringStatus: FlaringStatus,
  facilityName: string
): Promise<{ estimatedDurationHours: number; confidence: number }> => {
  try {
    const prompt = `Predict the total duration of this flaring event:
    
Facility: ${facilityName}
Reason: ${flaringStatus.reason}
Current Duration: ${Math.round((flaringStatus.duration || 0) / 60)} hours
Volume: ${flaringStatus.volumeCubicMeters} cubic meters

Based on typical ${flaringStatus.reason} events, estimate the total duration in hours. Respond with only a number.`;

    const result = await generateText(prompt);
    const estimatedHours = parseFloat(result) || 6;
    
    return {
      estimatedDurationHours: Math.max(1, Math.min(estimatedHours, 24)),
      confidence: 0.75,
    };
  } catch (error) {
    console.error('Flaring duration prediction failed:', error);
    return {
      estimatedDurationHours: 6,
      confidence: 0.5,
    };
  }
};
