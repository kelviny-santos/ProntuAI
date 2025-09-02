import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { Brain, AudioWaveform as Waveform } from 'lucide-react-native';

interface LoadingOverlayProps {
  visible: boolean;
  title?: string;
  subtitle?: string;
}

export default function LoadingOverlay({ 
  visible, 
  title = 'Processando', 
  subtitle = 'Aguarde...' 
}: LoadingOverlayProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.iconContainer}>
            <Brain size={32} color="#1E88E5" />
            <Waveform size={20} color="#64748b" style={styles.waveIcon} />
          </View>
          
          <ActivityIndicator size="large" color="#1E88E5" style={styles.spinner} />
          
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    minWidth: 280,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  iconContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  waveIcon: {
    position: 'absolute',
    top: -8,
    right: -8,
  },
  spinner: {
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#1e293b',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#64748b',
    textAlign: 'center',
  },
});