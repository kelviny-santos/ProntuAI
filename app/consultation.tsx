import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  TouchableOpacity,
  Modal,
  TextInput,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useConsulta } from '@/context/ConsultaContext';
import { useAudioRecording } from '@/hooks/useAudioRecording';
import RecordingControls from '@/components/RecordingControls';
import PatientHeader from '@/components/PatientHeader';
import ConsultationCards from '@/components/ConsultationCards';
import { AnamneseDados } from '@/types/database';
import { OpenAIService, ConsultationCard } from '@/services/openaiService';
import { ReportGenerator } from '@/utils/reportGenerator';
import { ArrowLeft, Save, X, FileText, Mic, MicOff } from 'lucide-react-native';

export default function ConsultationScreen() {
  const {
    pacienteAtual,
    consultaAtiva,
    dadosAnamnese,
    finalizarConsulta,
    atualizarDadoAnamnese,
    adicionarDadoAnamnese
  } = useConsulta();

  const [consultationCards, setConsultationCards] = useState<ConsultationCard[]>([]);
  const [fullTranscription, setFullTranscription] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [editingItem, setEditingItem] = useState<AnamneseDados | null>(null);
  const [editContent, setEditContent] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  
  const processingInterval = useRef<any>(null);
  const transcriptionBuffer = useRef<string>('');

  const {
    isRecording,
    recordingDuration,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
  } = useAudioRecording();

  useEffect(() => {
    if (!pacienteAtual || !consultaAtiva) {
      router.replace('/(tabs)');
    }
  }, [pacienteAtual, consultaAtiva]);

  useEffect(() => {
    // Cleanup interval on unmount
    return () => {
      if (processingInterval.current) {
        clearInterval(processingInterval.current);
      }
    };
  }, []);

  const startListening = async () => {
    try {
      await startRecording();
      setIsListening(true);
      
      // Start processing audio chunks every 10 seconds
      processingInterval.current = setInterval(async () => {
        await processCurrentAudio();
      }, 10000); // Process every 10 seconds
      
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível iniciar a gravação. Verifique as permissões de microfone.');
    }
  };

  const stopListening = async () => {
    try {
      setIsListening(false);
      
      if (processingInterval.current) {
        clearInterval(processingInterval.current);
        processingInterval.current = null;
      }
      
      // Process final audio chunk
      await processCurrentAudio();
      await stopRecording();
      
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível parar a gravação');
    }
  };

  const processCurrentAudio = async () => {
    if (!isRecording) return;
    
    try {
      setIsProcessing(true);
      
      // For now, use mock data. In production, this would:
      // 1. Get current audio chunk
      // 2. Send to Whisper for transcription
      // 3. Send transcription to GPT-4o mini for analysis
      // 4. Update cards with new information
      
      const result = await OpenAIService.mockProcessAudioChunk();
      
      // Accumulate transcription
      transcriptionBuffer.current += ' ' + result.transcription;
      setFullTranscription(transcriptionBuffer.current);
      
      // Merge new cards with existing ones
      setConsultationCards(prevCards => {
        const newCards = [...prevCards];
        
        result.cards.forEach(newCard => {
          const existingCardIndex = newCards.findIndex(card => card.type === newCard.type);
          
          if (existingCardIndex >= 0) {
            // Update existing card by merging data
            newCards[existingCardIndex] = {
              ...newCards[existingCardIndex],
              data: Array.isArray(newCard.data) 
                ? [...(newCards[existingCardIndex].data || []), ...newCard.data]
                : newCard.data,
              timestamp: newCard.timestamp,
            };
          } else {
            // Add new card
            newCards.push(newCard);
          }
        });
        
        return newCards;
      });
      
    } catch (error) {
      console.error('Error processing audio:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSuggestionPress = (suggestion: string) => {
    Alert.alert(
      'Sugestão de Pergunta',
      suggestion,
      [
        { text: 'OK', style: 'default' },
        { 
          text: 'Copiar', 
          onPress: () => {
            // In a real app, you might copy to clipboard or add to notes
            console.log('Suggestion copied:', suggestion);
          }
        }
      ]
    );
  };

  const handleFinalizarConsulta = async () => {
    Alert.alert(
      'Finalizar Consulta',
      'Deseja finalizar esta consulta? Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Finalizar',
          style: 'destructive',
          onPress: async () => {
            try {
              // Stop listening if active
              if (isListening) {
                await stopListening();
              }
              
              // Save final transcription and cards to database
              if (fullTranscription) {
                await adicionarDadoAnamnese({
                  categoria: 'identificacao',
                  conteudo: `Transcrição completa da consulta: ${fullTranscription}`,
                  status: 'confirmado',
                  confianca: 0.95,
                });
              }
              
              await finalizarConsulta();
              router.replace('/(tabs)');
              Alert.alert('Sucesso', 'Consulta finalizada com sucesso!');
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível finalizar a consulta');
            }
          },
        },
      ]
    );
  };

  const handleExportReport = async () => {
    if (!pacienteAtual || !consultaAtiva) return;

    try {
      const report = ReportGenerator.generateConsultationReport(
        pacienteAtual,
        consultaAtiva,
        dadosAnamnese
      );
      
      const success = await ReportGenerator.shareReport(report);
      if (success) {
        Alert.alert('Sucesso', 'Relatório exportado com sucesso!');
      } else {
        Alert.alert('Erro', 'Não foi possível exportar o relatório');
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro ao gerar relatório');
    }
  };

  if (!pacienteAtual || !consultaAtiva) {
    return null;
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#64748b" />
        </TouchableOpacity>
        
        <Text style={styles.title}>Consulta Ativa</Text>
        
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.exportButton}
            onPress={handleExportReport}
          >
            <FileText size={20} color="#5CBDB2" />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleFinalizarConsulta}
          >
            <Save size={20} color="#5CBDB2" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content}>
        <PatientHeader paciente={pacienteAtual} />

        {/* Recording Status */}
        <View style={styles.recordingSection}>
          <View style={styles.recordingHeader}>
            <View style={styles.recordingStatus}>
              {isListening ? (
                <Mic size={20} color="#10b981" />
              ) : (
                <MicOff size={20} color="#64748b" />
              )}
              <Text style={[
                styles.recordingStatusText,
                isListening && styles.recordingStatusActive
              ]}>
                {isListening ? 'Escutando...' : 'Pausado'}
              </Text>
            </View>
            
            {recordingDuration > 0 && (
              <Text style={styles.recordingDuration}>
                {Math.floor(recordingDuration / 60)}:{(recordingDuration % 60).toString().padStart(2, '0')}
              </Text>
            )}
          </View>

          <View style={styles.recordingControls}>
            {!isListening ? (
              <TouchableOpacity
                style={styles.startButton}
                onPress={startListening}
              >
                <Mic size={24} color="#ffffff" />
                <Text style={styles.startButtonText}>Iniciar Escuta</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.stopButton}
                onPress={stopListening}
              >
                <MicOff size={24} color="#ffffff" />
                <Text style={styles.stopButtonText}>Parar Escuta</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Processing Indicator */}
        {isProcessing && (
          <View style={styles.processingContainer}>
            <Text style={styles.processingText}>Processando com IA...</Text>
            <Text style={styles.processingSubtext}>Analisando conversa em tempo real</Text>
          </View>
        )}

        {/* Real-time Cards */}
        <View style={styles.cardsSection}>
          <Text style={styles.cardsSectionTitle}>Informações em Tempo Real</Text>
          <ConsultationCards 
            cards={consultationCards}
            onSuggestionPress={handleSuggestionPress}
          />
        </View>

        {/* Transcription Preview */}
        {fullTranscription && (
          <View style={styles.transcriptionSection}>
            <Text style={styles.transcriptionTitle}>Transcrição</Text>
            <ScrollView style={styles.transcriptionContainer} nestedScrollEnabled>
              <Text style={styles.transcriptionText}>{fullTranscription}</Text>
            </ScrollView>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontFamily: 'Inter-SemiBold',
    color: '#1e293b',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  exportButton: {
    width: 40,
    height: 40,
    backgroundColor: '#f0fdfa',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveButton: {
    width: 40,
    height: 40,
    backgroundColor: '#f0fdfa',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  recordingSection: {
    backgroundColor: '#ffffff',
    margin: 16,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  recordingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  recordingStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  recordingStatusText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#64748b',
  },
  recordingStatusActive: {
    color: '#10b981',
  },
  recordingDuration: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: '#1e293b',
  },
  recordingControls: {
    alignItems: 'center',
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10b981',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  startButtonText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#ffffff',
  },
  stopButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ef4444',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  stopButtonText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#ffffff',
  },
  processingContainer: {
    backgroundColor: '#fef3c7',
    borderRadius: 12,
    padding: 16,
    margin: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#fbbf24',
  },
  processingText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#92400e',
    marginBottom: 4,
  },
  processingSubtext: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#a16207',
  },
  cardsSection: {
    flex: 1,
    paddingHorizontal: 16,
  },
  cardsSectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: '#1e293b',
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  transcriptionSection: {
    backgroundColor: '#ffffff',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  transcriptionTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1e293b',
    marginBottom: 12,
  },
  transcriptionContainer: {
    maxHeight: 120,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 12,
  },
  transcriptionText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#475569',
    lineHeight: 20,
  },
});
