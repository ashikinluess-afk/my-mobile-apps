import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Circle, G } from 'react-native-svg';
import { theme } from '@/constants/theme';

interface SimplifiedMalaysiaMapProps {
  onStatePress?: (stateId: string) => void;
  stateColors?: Record<string, string>;
  width?: number;
  height?: number;
}

const STATE_PATHS = {
  johor: 'M 300,380 L 320,360 L 340,365 L 350,380 L 340,395 L 320,400 L 300,395 Z',
  terengganu: 'M 320,200 L 350,180 L 365,190 L 370,220 L 360,240 L 335,230 Z',
  pahang: 'M 300,280 L 340,260 L 360,280 L 350,310 L 320,320 L 290,305 Z',
  sarawak: 'M 80,300 L 180,280 L 220,300 L 200,340 L 120,350 L 60,320 Z',
  sabah: 'M 220,120 L 280,100 L 320,120 L 310,160 L 260,170 L 210,150 Z',
  selangor: 'M 240,280 L 270,270 L 280,285 L 270,300 L 245,295 Z',
  perak: 'M 200,200 L 240,190 L 260,210 L 250,240 L 220,245 L 195,225 Z',
  kedah: 'M 180,140 L 220,130 L 240,145 L 230,170 L 200,175 L 175,160 Z',
  kelantan: 'M 260,160 L 290,150 L 310,170 L 300,190 L 275,185 Z',
  negeriSembilan: 'M 260,310 L 285,305 L 295,320 L 285,335 L 265,330 Z',
  melaka: 'M 250,330 L 265,325 L 270,335 L 260,345 L 245,340 Z',
  perlis: 'M 170,115 L 195,110 L 205,120 L 195,135 L 170,130 Z',
  penang: 'M 185,155 L 205,150 L 210,165 L 200,175 L 185,170 Z',
};

const STATE_LABELS = {
  johor: { x: 320, y: 380, name: 'Johor' },
  terengganu: { x: 350, y: 210, name: 'Terengganu' },
  pahang: { x: 320, y: 290, name: 'Pahang' },
  sarawak: { x: 140, y: 310, name: 'Sarawak' },
  sabah: { x: 260, y: 135, name: 'Sabah' },
  selangor: { x: 255, y: 285, name: 'Selangor' },
  perak: { x: 225, y: 215, name: 'Perak' },
  kedah: { x: 205, y: 155, name: 'Kedah' },
  kelantan: { x: 285, y: 170, name: 'Kelantan' },
  negeriSembilan: { x: 275, y: 320, name: 'N. Sembilan' },
  melaka: { x: 255, y: 337, name: 'Melaka' },
  perlis: { x: 182, y: 122, name: 'Perlis' },
  penang: { x: 195, y: 162, name: 'Penang' },
};

const MAJOR_STATES_WITH_FACILITIES = ['johor', 'terengganu', 'pahang', 'sarawak', 'sabah', 'kedah'];

export default function SimplifiedMalaysiaMap({
  onStatePress,
  stateColors = {},
  width = 400,
  height = 500,
}: SimplifiedMalaysiaMapProps) {
  const viewBox = `0 0 400 500`;

  return (
    <View style={styles.container}>
      <Svg width={width} height={height} viewBox={viewBox}>
        <G>
          {Object.entries(STATE_PATHS).map(([stateId, path]) => {
            const isMajorState = MAJOR_STATES_WITH_FACILITIES.includes(stateId);
            const fillColor = stateColors[stateId] || (isMajorState ? '#007A7A' : '#E5E7EB');
            const opacity = isMajorState ? 0.8 : 0.3;

            return (
              <Path
                key={stateId}
                d={path}
                fill={fillColor}
                opacity={opacity}
                stroke={theme.colors.card}
                strokeWidth="2"
                onPress={() => onStatePress?.(stateId)}
              />
            );
          })}
          
          {MAJOR_STATES_WITH_FACILITIES.map((stateId) => {
            const label = STATE_LABELS[stateId as keyof typeof STATE_LABELS];
            if (!label) return null;
            
            return (
              <Circle
                key={`marker-${stateId}`}
                cx={label.x}
                cy={label.y}
                r="6"
                fill={theme.colors.negative}
                stroke={theme.colors.card}
                strokeWidth="2"
                onPress={() => onStatePress?.(stateId)}
              />
            );
          })}
        </G>
      </Svg>
      
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#007A7A' }]} />
          <Text style={styles.legendText}>States with facilities</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: theme.colors.negative }]} />
          <Text style={styles.legendText}>Active monitoring sites</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: theme.spacing.lg,
    marginTop: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    flexWrap: 'wrap',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textLight,
  },
});
