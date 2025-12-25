import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Svg, { Line, Circle, Text as SvgText, Path } from 'react-native-svg';

interface DataPoint {
  month: string;
  value: number;
}

interface SimpleLineChartProps {
  data: DataPoint[];
  width?: number;
  height?: number;
  color?: string;
}

const { width: screenWidth } = Dimensions.get('window');

export default function SimpleLineChart({
  data,
  width = screenWidth - 32,
  height = 250,
  color = '#007A7A',
}: SimpleLineChartProps) {
  const padding = { top: 20, right: 20, bottom: 50, left: 60 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  if (!data || data.length === 0) {
    return <View style={[styles.container, { width, height }]} />;
  }

  const maxValue = Math.max(...data.map((d) => d.value));
  const minValue = Math.min(...data.map((d) => d.value));
  const valueRange = maxValue - minValue || 1;

  const getX = (index: number) => {
    return padding.left + (index / (data.length - 1 || 1)) * chartWidth;
  };

  const getY = (value: number) => {
    return padding.top + chartHeight - ((value - minValue) / valueRange) * chartHeight;
  };

  const pathData = data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(d.value)}`).join(' ');

  const yAxisTicks = 5;
  const yAxisValues = Array.from({ length: yAxisTicks }, (_, i) => {
    return minValue + (valueRange / (yAxisTicks - 1)) * i;
  });

  return (
    <View style={[styles.container, { width, height }]}>
      <Svg width={width} height={height}>
        {yAxisValues.map((value, i) => {
          const y = getY(value);
          return (
            <React.Fragment key={i}>
              <Line
                x1={padding.left}
                y1={y}
                x2={width - padding.right}
                y2={y}
                stroke="#E0E0E0"
                strokeWidth="1"
                strokeDasharray="4,4"
              />
              <SvgText
                x={padding.left - 10}
                y={y + 5}
                fontSize="10"
                fill="#7A7A7A"
                textAnchor="end"
              >
                {(value / 1000).toFixed(0)}k
              </SvgText>
            </React.Fragment>
          );
        })}

        {data.map((d, i) => {
          const x = getX(i);
          if (i % Math.ceil(data.length / 6) === 0) {
            return (
              <SvgText
                key={i}
                x={x}
                y={height - padding.bottom + 20}
                fontSize="10"
                fill="#7A7A7A"
                textAnchor="middle"
              >
                {d.month.split(' ')[0]}
              </SvgText>
            );
          }
          return null;
        })}

        <Path
          d={pathData}
          stroke={color}
          strokeWidth="3"
          fill="none"
        />

        {data.map((d, i) => {
          const x = getX(i);
          const y = getY(d.value);
          return (
            <Circle
              key={i}
              cx={x}
              cy={y}
              r="4"
              fill={color}
            />
          );
        })}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'transparent',
  },
});
