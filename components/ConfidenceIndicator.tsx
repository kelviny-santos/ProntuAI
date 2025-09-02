import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface ConfidenceIndicatorProps {
  confidence: number;
  size?: 'small' | 'medium' | 'large';
}

export default function ConfidenceIndicator({ 
  confidence, 
  size = 'medium' 
}: ConfidenceIndicatorProps) {
  const getConfidenceColor = (conf: number) => {
    if (conf >= 0.8) return '#10b981'; // Green
    if (conf >= 0.6) return '#f59e0b'; // Yellow
    return '#ef4444'; // Red
  };

  const getConfidenceLabel = (conf: number) => {
    if (conf >= 0.8) return 'Alta';
    if (conf >= 0.6) return 'Média';
    return 'Baixa';
  };

  const sizeStyles = {
    small: { width: 40, height: 4 },
    medium: { width: 60, height: 6 },
    large: { width: 80, height: 8 },
  };

  const textSize = {
    small: 10,
    medium: 12,
    large: 14,
  };

  return (
    <View style={styles.container}>
      <View style={[
        styles.progressBar,
        sizeStyles[size],
        { backgroundColor: '#e2e8f0' }
      ]}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${confidence * 100}%`,
              backgroundColor: getConfidenceColor(confidence),
              borderRadius: sizeStyles[size].height / 2,
            },
          ]}
        />
      </View>
      <Text style={[
        styles.confidenceText,
        { fontSize: textSize[size], color: getConfidenceColor(confidence) }
      ]}>
        {Math.round(confidence * 100)}% ({getConfidenceLabel(confidence)})
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 4,
  },
  progressBar: {
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  confidenceText: {
    fontFamily: 'Inter-Medium',
  },
});