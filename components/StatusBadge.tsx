import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CircleCheck as CheckCircle, CircleAlert as AlertCircle, Clock } from 'lucide-react-native';

interface StatusBadgeProps {
  status: 'pendente' | 'confirmado' | 'revisao';
  size?: 'small' | 'medium';
}

export default function StatusBadge({ status, size = 'medium' }: StatusBadgeProps) {
  const getStatusConfig = () => {
    switch (status) {
      case 'confirmado':
        return {
          icon: CheckCircle,
          color: '#10b981',
          backgroundColor: '#dcfce7',
          borderColor: '#bbf7d0',
          text: 'Confirmado',
        };
      case 'revisao':
        return {
          icon: AlertCircle,
          color: '#f59e0b',
          backgroundColor: '#fef3c7',
          borderColor: '#fde68a',
          text: 'Revisar',
        };
      default:
        return {
          icon: Clock,
          color: '#64748b',
          backgroundColor: '#f1f5f9',
          borderColor: '#e2e8f0',
          text: 'Pendente',
        };
    }
  };

  const config = getStatusConfig();
  const IconComponent = config.icon;
  
  const sizeStyles = size === 'small' 
    ? { padding: 6, fontSize: 11, iconSize: 12 }
    : { padding: 8, fontSize: 12, iconSize: 14 };

  return (
    <View style={[
      styles.container,
      {
        backgroundColor: config.backgroundColor,
        borderColor: config.borderColor,
        paddingHorizontal: sizeStyles.padding,
        paddingVertical: sizeStyles.padding - 2,
      }
    ]}>
      <IconComponent size={sizeStyles.iconSize} color={config.color} />
      <Text style={[
        styles.text,
        { color: config.color, fontSize: sizeStyles.fontSize }
      ]}>
        {config.text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  text: {
    fontFamily: 'Inter-Medium',
  },
});