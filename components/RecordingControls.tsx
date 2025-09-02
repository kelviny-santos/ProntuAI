import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { Mic, Square, Pause, Play } from 'lucide-react-native';

interface RecordingControlsProps {
  isRecording: boolean;
  duration: number;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onPauseRecording: () => void;
  onResumeRecording: () => void;
  disabled?: boolean;
}

export default function RecordingControls({
  isRecording,
  duration,
  onStartRecording,
  onStopRecording,
  onPauseRecording,
  onResumeRecording,
  disabled = false,
}: RecordingControlsProps) {
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const pulseAnim = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    if (isRecording) {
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
    } else {
      pulseAnim.setValue(1);
    }
  }, [isRecording]);

  return (
    <View style={styles.container}>
      <View style={styles.timerContainer}>
        <Text style={styles.timerText}>{formatDuration(duration)}</Text>
        {isRecording && (
          <View style={styles.recordingIndicator}>
            <View style={styles.recordingDot} />
            <Text style={styles.recordingText}>GRAVANDO</Text>
          </View>
        )}
      </View>

      <View style={styles.controlsRow}>
        {duration > 0 && !isRecording && (
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={onResumeRecording}
            disabled={disabled}
          >
            <Play size={24} color="#1E88E5" />
          </TouchableOpacity>
        )}

        <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
          <TouchableOpacity
            style={[
              styles.primaryButton,
              isRecording ? styles.recordingButton : styles.idleButton,
              disabled && styles.disabledButton
            ]}
            onPress={duration === 0 ? onStartRecording : isRecording ? onPauseRecording : onStartRecording}
            disabled={disabled}
          >
            <Mic size={32} color="#ffffff" />
          </TouchableOpacity>
        </Animated.View>

        {duration > 0 && (
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={onStopRecording}
            disabled={disabled}
          >
            <Square size={24} color="#ef4444" />
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.instructionText}>
        {isRecording 
          ? 'Fale naturalmente durante a consulta' 
          : duration > 0 
            ? 'Grave ou finalize a gravação'
            : 'Toque para iniciar a gravação'
        }
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    margin: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  timerText: {
    fontSize: 32,
    fontFamily: 'Inter-Bold',
    color: '#1e293b',
    marginBottom: 8,
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  recordingDot: {
    width: 8,
    height: 8,
    backgroundColor: '#ef4444',
    borderRadius: 4,
  },
  recordingText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: '#ef4444',
    letterSpacing: 1,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
  },
  primaryButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  idleButton: {
    backgroundColor: '#1E88E5',
  },
  recordingButton: {
    backgroundColor: '#ef4444',
  },
  disabledButton: {
    backgroundColor: '#94a3b8',
  },
  secondaryButton: {
    width: 48,
    height: 48,
    backgroundColor: '#f1f5f9',
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  instructionText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#64748b',
    textAlign: 'center',
  },
});