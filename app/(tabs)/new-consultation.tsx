import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  FlatList,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/context/AuthContext';
import { useConsulta } from '@/context/ConsultaContext';
import { supabase } from '@/lib/supabase';
import { Paciente } from '@/types/database';
import { router } from 'expo-router';
import { User, Calendar, Phone, FileText, Play, Search, Plus, X } from 'lucide-react-native';

export default function NewConsultationScreen() {
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPaciente, setSelectedPaciente] = useState<Paciente | null>(null);
  const [showNewPatientModal, setShowNewPatientModal] = useState(false);
  const [newPatientData, setNewPatientData] = useState({
    nome: '',
    idade: '',
    dataNascimento: '',
    sexo: '',
    telefone: '',
    observacoes: '',
  });
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { iniciarConsulta } = useConsulta();

  useEffect(() => {
    fetchPacientes();
  }, [user]);

  const fetchPacientes = async () => {
    if (!user) return;

    try {
      let query = supabase
        .from('pacientes')
        .select('*')
        .eq('medico_id', user.id)
        .order('nome');

      if (searchQuery) {
        query = query.ilike('nome', `%${searchQuery}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      setPacientes(data || []);
    } catch (error) {
      console.error('Error fetching patients:', error);
    }
  };

  useEffect(() => {
    fetchPacientes();
  }, [searchQuery]);

  const formatDateForDatabase = (dateString: string) => {
    if (!dateString || dateString.length !== 10) return null;
    
    const [day, month, year] = dateString.split('/');
    if (!day || !month || !year) return null;
    
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  };

  const handleCreateNewPatient = async () => {
    if (!newPatientData.nome.trim()) {
      Alert.alert('Erro', 'Nome do paciente é obrigatório');
      return;
    }

    if (newPatientData.dataNascimento && !newPatientData.dataNascimento.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
      Alert.alert('Erro', 'Data de nascimento deve estar no formato DD/MM/AAAA');
      return;
    }

    try {
      const formattedDate = newPatientData.dataNascimento ? formatDateForDatabase(newPatientData.dataNascimento) : null;
      
      const { data: newPatient, error } = await supabase
        .from('pacientes')
        .insert([
          {
            medico_id: user?.id,
            nome: newPatientData.nome.trim(),
            idade: newPatientData.idade ? parseInt(newPatientData.idade) : undefined,
            data_nascimento: formattedDate,
            sexo: newPatientData.sexo || undefined,
            telefone: newPatientData.telefone || undefined,
            observacoes: newPatientData.observacoes || undefined,
          },
        ])
        .select()
        .single();

      if (error) throw error;

      setSelectedPaciente(newPatient);
      setShowNewPatientModal(false);
      setNewPatientData({
        nome: '',
        idade: '',
        dataNascimento: '',
        sexo: '',
        telefone: '',
        observacoes: '',
      });
      fetchPacientes();
    } catch (error) {
      console.error('Error creating patient:', error);
      Alert.alert('Erro', 'Não foi possível criar o paciente');
    }
  };

  const handleIniciarConsulta = async () => {
    if (!selectedPaciente) {
      Alert.alert('Erro', 'Selecione um paciente para iniciar a consulta');
      return;
    }

    setLoading(true);
    try {
      await iniciarConsulta(selectedPaciente);
      router.push('/consultation');
      setSelectedPaciente(null);
    } catch (error: any) {
      console.error('Error starting consultation:', error);
      Alert.alert('Erro', 'Não foi possível iniciar a consulta');
    } finally {
      setLoading(false);
    }
  };

  const updateNewPatientField = (field: keyof typeof newPatientData, value: string) => {
    setNewPatientData(prev => ({ ...prev, [field]: value }));
  };

  const renderPaciente = ({ item }: { item: Paciente }) => (
    <TouchableOpacity 
      style={[
        styles.pacienteCard,
        selectedPaciente?.id === item.id && styles.pacienteCardSelected
      ]}
      onPress={() => setSelectedPaciente(item)}
    >
      <View style={styles.avatarContainer}>
        <User size={24} color="#64748b" />
      </View>
      <View style={styles.pacienteInfo}>
        <Text style={styles.pacienteNome}>{item.nome}</Text>
        <View style={styles.detailsRow}>
          {item.idade && (
            <Text style={styles.pacienteDetail}>{item.idade} anos</Text>
          )}
          {item.sexo && (
            <Text style={styles.pacienteDetail}>
              {item.sexo === 'M' ? 'Masculino' : item.sexo === 'F' ? 'Feminino' : 'Outro'}
            </Text>
          )}
        </View>
        {item.telefone && (
          <View style={styles.phoneRow}>
            <Phone size={14} color="#64748b" />
            <Text style={styles.telefone}>{item.telefone}</Text>
          </View>
        )}
      </View>
      {selectedPaciente?.id === item.id && (
        <View style={styles.selectedIndicator}>
          <View style={styles.selectedDot} />
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Nova Consulta</Text>
        <Text style={styles.subtitle}>Selecione um paciente</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Search size={20} color="#64748b" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar pacientes..."
          placeholderTextColor="#64748b"
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
        />
      </View>

      {/* Add New Patient Button */}
      <TouchableOpacity 
        style={styles.addPatientButton}
        onPress={() => setShowNewPatientModal(true)}
      >
        <Plus size={20} color="#5CBDB2" />
        <Text style={styles.addPatientText}>Adicionar Novo Paciente</Text>
      </TouchableOpacity>

      {/* Selected Patient */}
      {selectedPaciente && (
        <View style={styles.selectedPatientContainer}>
          <Text style={styles.selectedPatientLabel}>Paciente Selecionado:</Text>
          <View style={styles.selectedPatientCard}>
            <Text style={styles.selectedPatientName}>{selectedPaciente.nome}</Text>
            <TouchableOpacity onPress={() => setSelectedPaciente(null)}>
              <X size={20} color="#64748b" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Patients List */}
      <FlatList
        data={pacientes}
        renderItem={renderPaciente}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={() => (
          <View style={styles.emptyState}>
            <User size={48} color="#94a3b8" />
            <Text style={styles.emptyText}>Nenhum paciente encontrado</Text>
            <Text style={styles.emptySubtext}>
              {searchQuery ? 'Tente uma busca diferente' : 'Adicione um novo paciente'}
            </Text>
          </View>
        )}
      />

      {/* Start Consultation Button */}
      <View style={styles.bottomContainer}>
        <TouchableOpacity
          style={[styles.startButton, !selectedPaciente && styles.startButtonDisabled]}
          onPress={handleIniciarConsulta}
          disabled={!selectedPaciente || loading}
        >
          <Play size={20} color="#ffffff" style={styles.buttonIcon} />
          <Text style={styles.startButtonText}>
            {loading ? 'Iniciando...' : 'Iniciar Consulta'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* New Patient Modal */}
      <Modal
        visible={showNewPatientModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowNewPatientModal(false)}>
              <X size={24} color="#64748b" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Novo Paciente</Text>
            <TouchableOpacity onPress={handleCreateNewPatient}>
              <Text style={styles.saveText}>Criar</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.inputContainer}>
              <User size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Nome completo *"
                placeholderTextColor="#64748b"
                value={newPatientData.nome}
                onChangeText={(value) => updateNewPatientField('nome', value)}
                autoCapitalize="words"
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Calendar size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Idade"
                  placeholderTextColor="#64748b"
                  value={newPatientData.idade}
                  onChangeText={(value) => updateNewPatientField('idade', value)}
                  keyboardType="numeric"
                />
              </View>

              <View style={[styles.inputContainer, styles.halfWidth]}>
                <User size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Sexo (M/F/O)"
                  placeholderTextColor="#64748b"
                  value={newPatientData.sexo}
                  onChangeText={(value) => updateNewPatientField('sexo', value.toUpperCase())}
                  maxLength={1}
                  autoCapitalize="characters"
                />
              </View>
            </View>

            <View style={styles.inputContainer}>
              <Calendar size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Data de nascimento (DD/MM/AAAA)"
                placeholderTextColor="#64748b"
                value={newPatientData.dataNascimento}
                onChangeText={(value) => updateNewPatientField('dataNascimento', value)}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputContainer}>
              <Phone size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Telefone"
                placeholderTextColor="#64748b"
                value={newPatientData.telefone}
                onChangeText={(value) => updateNewPatientField('telefone', value)}
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.inputContainer}>
              <FileText size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Observações gerais"
                placeholderTextColor="#64748b"
                value={newPatientData.observacoes}
                onChangeText={(value) => updateNewPatientField('observacoes', value)}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  title: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: '#1e293b',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#64748b',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 16,
    height: 48,
    margin: 24,
    marginBottom: 16,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#1e293b',
  },
  addPatientButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#5CBDB2',
    borderStyle: 'dashed',
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginHorizontal: 24,
    marginBottom: 16,
    justifyContent: 'center',
    gap: 8,
  },
  addPatientText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#5CBDB2',
  },
  selectedPatientContainer: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  selectedPatientLabel: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#64748b',
    marginBottom: 8,
  },
  selectedPatientCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#5CBDB2',
    borderRadius: 12,
    padding: 16,
  },
  selectedPatientName: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#ffffff',
  },
  listContainer: {
    paddingHorizontal: 24,
    flexGrow: 1,
  },
  pacienteCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
  },
  pacienteCardSelected: {
    borderColor: '#5CBDB2',
    borderWidth: 2,
  },
  avatarContainer: {
    width: 48,
    height: 48,
    backgroundColor: '#f1f5f9',
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  pacienteInfo: {
    flex: 1,
  },
  pacienteNome: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1e293b',
    marginBottom: 4,
  },
  detailsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 4,
  },
  pacienteDetail: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#64748b',
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  telefone: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#64748b',
  },
  selectedIndicator: {
    width: 24,
    height: 24,
    backgroundColor: '#5CBDB2',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedDot: {
    width: 8,
    height: 8,
    backgroundColor: '#ffffff',
    borderRadius: 4,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#64748b',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#94a3b8',
    textAlign: 'center',
  },
  bottomContainer: {
    padding: 24,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  startButton: {
    backgroundColor: '#5CBDB2',
    borderRadius: 12,
    height: 56,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  startButtonDisabled: {
    backgroundColor: '#e2e8f0',
  },
  buttonIcon: {
    marginRight: 4,
  },
  startButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#1e293b',
  },
  saveText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#5CBDB2',
  },
  modalContent: {
    flex: 1,
    padding: 24,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 16,
  },
  halfWidth: {
    flex: 1,
  },
  inputIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#1e293b',
  },
  textArea: {
    minHeight: 80,
  },
});
