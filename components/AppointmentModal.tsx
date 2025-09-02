import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { Calendar, Clock, User, Plus, X, UserPlus } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { Paciente } from '@/types/database';
import { useAuth } from '@/context/AuthContext';
import { router } from 'expo-router';

interface AppointmentModalProps {
  visible: boolean;
  onClose: () => void;
  selectedDate: Date;
  onAppointmentCreated: () => void;
}

interface TimeSlot {
  hour: number;
  minute: number;
  display: string;
}

export default function AppointmentModal({
  visible,
  onClose,
  selectedDate,
  onAppointmentCreated,
}: AppointmentModalProps) {
  const { userProfile } = useAuth();
  const [patients, setPatients] = useState<Paciente[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<TimeSlot | null>(null);
  const [duration, setDuration] = useState<number>(60);
  const [notes, setNotes] = useState<string>('');
  const [loading, setLoading] = useState(false);

  // Gerar slots de horário (8h às 18h, intervalos de 30 min)
  const generateTimeSlots = (): TimeSlot[] => {
    const slots: TimeSlot[] = [];
    for (let hour = 8; hour < 18; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        slots.push({
          hour,
          minute,
          display: `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`,
        });
      }
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  useEffect(() => {
    if (visible) {
      fetchPatients();
    }
  }, [visible]);

  const fetchPatients = async () => {
    try {
      // Tentar primeiro com 'patients'
      let { data, error } = await supabase
        .from('patients')
        .select('*')
        .eq('doctor_id', userProfile?.id)
        .order('name');

      // Se der erro, tentar com 'pacientes'
      if (error) {
        console.log('Trying with pacientes table...');
        const result = await supabase
          .from('pacientes')
          .select('*')
          .eq('medico_id', userProfile?.id)
          .order('nome');
        
        data = result.data;
        error = result.error;
      }

      if (error) throw error;
      setPatients(data || []);
    } catch (error) {
      console.error('Error fetching patients:', error);
      Alert.alert('Erro', 'Não foi possível carregar os pacientes');
    }
  };

  const handleCreateAppointment = async () => {
    if (!selectedPatient || !selectedTime) {
      Alert.alert('Erro', 'Selecione um paciente e horário');
      return;
    }

    setLoading(true);
    try {
      // Criar data/hora do agendamento
      const appointmentDateTime = new Date(selectedDate);
      appointmentDateTime.setHours(selectedTime.hour, selectedTime.minute, 0, 0);

      console.log('Creating appointment with data:', {
        medico_id: userProfile?.id,
        paciente_id: selectedPatient,
        data_consulta: appointmentDateTime.toISOString(),
        data_agendada: appointmentDateTime.toISOString(),
        status: 'agendada',
        duracao_minutos: duration,
        tipo_consulta: 'consultation',
        notas: notes,
      });

      // Verificar conflitos de horário usando apenas campos existentes
      const { data: existingAppointments, error: checkError } = await supabase
        .from('consultas')
        .select('*')
        .eq('medico_id', userProfile?.id)
        .gte('data_consulta', appointmentDateTime.toISOString())
        .lt('data_consulta', new Date(appointmentDateTime.getTime() + duration * 60000).toISOString());

      if (checkError) {
        console.error('Error checking conflicts:', checkError);
        throw checkError;
      }

      if (existingAppointments && existingAppointments.length > 0) {
        Alert.alert('Conflito', 'Já existe um agendamento neste horário');
        setLoading(false);
        return;
      }

      // Criar agendamento usando apenas campos existentes e status válido
      const { data: insertData, error } = await supabase
        .from('consultas')
        .insert({
          medico_id: userProfile?.id,
          paciente_id: selectedPatient,
          data_consulta: appointmentDateTime.toISOString(),
          status: 'em_andamento', // Usar status válido existente
          observacoes: notes ? `AGENDAMENTO: ${notes}` : 'AGENDAMENTO',
        })
        .select();

      console.log('Insert result:', { data: insertData, error });

      if (error) {
        console.error('Insert error details:', error);
        throw error;
      }

      Alert.alert('Sucesso', 'Agendamento criado com sucesso!');
      onAppointmentCreated();
      handleClose();
    } catch (error) {
      console.error('Error creating appointment:', error);
      Alert.alert('Erro', `Não foi possível criar o agendamento: ${(error as any)?.message || error}`);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedPatient('');
    setSelectedTime(null);
    setDuration(60);
    setNotes('');
    onClose();
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('pt-BR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
      statusBarTranslucent={true}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>Agendar Consulta</Text>
            <TouchableOpacity onPress={handleClose}>
              <X size={24} color="#64748b" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Data selecionada */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Calendar size={20} color="#5CBDB2" />
                <Text style={styles.sectionTitle}>Data</Text>
              </View>
              <Text style={styles.selectedDate}>{formatDate(selectedDate)}</Text>
            </View>

            {/* Seleção de paciente */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <User size={20} color="#5CBDB2" />
                <Text style={styles.sectionTitle}>Paciente</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.patientList}>
                  {/* Botão Criar Paciente */}
                  <TouchableOpacity
                    style={styles.createPatientCard}
                    onPress={() => {
                      handleClose();
                      router.push('/(tabs)/patients');
                    }}
                  >
                    <UserPlus size={20} color="#5CBDB2" />
                    <Text style={styles.createPatientText}>Criar Paciente</Text>
                  </TouchableOpacity>
                  
                  {patients.map((patient) => (
                    <TouchableOpacity
                      key={patient.id}
                      style={[
                        styles.patientCard,
                        selectedPatient === patient.id && styles.patientCardSelected,
                      ]}
                      onPress={() => setSelectedPatient(patient.id)}
                    >
                      <Text style={[
                        styles.patientName,
                        selectedPatient === patient.id && styles.patientNameSelected,
                      ]}>
                        {patient.nome}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>

            {/* Seleção de horário */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Clock size={20} color="#5CBDB2" />
                <Text style={styles.sectionTitle}>Horário</Text>
              </View>
              <View style={styles.timeGrid}>
                {timeSlots.map((slot, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.timeSlot,
                      selectedTime?.display === slot.display && styles.timeSlotSelected,
                    ]}
                    onPress={() => setSelectedTime(slot)}
                  >
                    <Text style={[
                      styles.timeSlotText,
                      selectedTime?.display === slot.display && styles.timeSlotTextSelected,
                    ]}>
                      {slot.display}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Duração */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Duração (minutos)</Text>
              <View style={styles.durationContainer}>
                {[30, 45, 60, 90, 120].map((minutes) => (
                  <TouchableOpacity
                    key={minutes}
                    style={[
                      styles.durationButton,
                      duration === minutes && styles.durationButtonSelected,
                    ]}
                    onPress={() => setDuration(minutes)}
                  >
                    <Text style={[
                      styles.durationText,
                      duration === minutes && styles.durationTextSelected,
                    ]}>
                      {minutes}min
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Observações */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Observações (opcional)</Text>
              <TextInput
                style={styles.notesInput}
                value={notes}
                onChangeText={setNotes}
                placeholder="Adicione observações sobre a consulta..."
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>
          </ScrollView>

          {/* Botões de ação */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleClose}
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.createButton, loading && styles.createButtonDisabled]}
              onPress={handleCreateAppointment}
              disabled={loading || !selectedPatient || !selectedTime}
            >
              <Plus size={20} color="#fff" />
              <Text style={styles.createButtonText}>
                {loading ? 'Agendando...' : 'Agendar'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(30,41,59,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '95%',
    maxHeight: '90%',
    backgroundColor: '#fff',
    borderRadius: 20,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  title: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#1e293b',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1e293b',
  },
  selectedDate: {
    fontSize: 16,
    fontFamily: 'Inter-Medium',
    color: '#64748b',
    textTransform: 'capitalize',
  },
  patientList: {
    flexDirection: 'row',
    gap: 12,
  },
  patientCard: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  patientCardSelected: {
    backgroundColor: '#e0f2f1',
    borderColor: '#5CBDB2',
  },
  patientName: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#64748b',
  },
  patientNameSelected: {
    color: '#5CBDB2',
    fontFamily: 'Inter-SemiBold',
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeSlot: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    minWidth: 80,
    alignItems: 'center',
  },
  timeSlotSelected: {
    backgroundColor: '#5CBDB2',
    borderColor: '#5CBDB2',
  },
  timeSlotText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#64748b',
  },
  timeSlotTextSelected: {
    color: '#fff',
    fontFamily: 'Inter-SemiBold',
  },
  durationContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  durationButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  durationButtonSelected: {
    backgroundColor: '#5CBDB2',
    borderColor: '#5CBDB2',
  },
  durationText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#64748b',
  },
  durationTextSelected: {
    color: '#fff',
    fontFamily: 'Inter-SemiBold',
  },
  notesInput: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    padding: 16,
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#1e293b',
    backgroundColor: '#f8fafc',
    minHeight: 80,
  },
  actions: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#64748b',
  },
  createButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    backgroundColor: '#5CBDB2',
    borderRadius: 12,
    gap: 8,
  },
  createButtonDisabled: {
    backgroundColor: '#94a3b8',
  },
  createButtonText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#fff',
  },
  createPatientCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#5CBDB2',
    borderStyle: 'dashed',
    gap: 8,
    minWidth: 140,
  },
  createPatientText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#5CBDB2',
  },
});
