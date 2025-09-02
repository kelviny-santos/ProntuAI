import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  RefreshControl,
  Alert,
  Modal,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { Paciente } from '@/types/database';
import { ValidationUtils } from '@/utils/validationUtils';
import { Search, User, Phone, Plus, X, Calendar, FileText } from 'lucide-react-native';
import { router } from 'expo-router';

export default function PatientsScreen() {
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPatientData, setNewPatientData] = useState({
    nome: '',
    idade: '',
    dataNascimento: '',
    sexo: '',
    telefone: '',
    observacoes: '',
  });
  const { user } = useAuth();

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
      Alert.alert('Erro', 'Não foi possível carregar os pacientes');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPacientes();
  }, [user, searchQuery]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPacientes();
  };

  const calcularIdade = (dataNascimento?: string) => {
    if (!dataNascimento) return null;
    const hoje = new Date();
    const nascimento = new Date(dataNascimento);
    let idade = hoje.getFullYear() - nascimento.getFullYear();
    const m = hoje.getMonth() - nascimento.getMonth();
    if (m < 0 || (m === 0 && hoje.getDate() < nascimento.getDate())) {
      idade--;
    }
    return idade;
  };

  const formatDateForDatabase = (dateString: string) => {
    if (!dateString || dateString.length !== 10) return null;
    
    // Converte DD/MM/AAAA para AAAA-MM-DD
    const [day, month, year] = dateString.split('/');
    if (!day || !month || !year) return null;
    
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  };

  const handleAddPatient = async () => {
    if (!newPatientData.nome.trim()) {
      Alert.alert('Erro', 'Nome do paciente é obrigatório');
      return;
    }

    if (newPatientData.telefone && !ValidationUtils.validatePhone(newPatientData.telefone)) {
      Alert.alert('Erro', 'Formato de telefone inválido');
      return;
    }

    // Validar formato da data se fornecida
    if (newPatientData.dataNascimento && !newPatientData.dataNascimento.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
      Alert.alert('Erro', 'Data de nascimento deve estar no formato DD/MM/AAAA');
      return;
    }

    try {
      const formattedDate = newPatientData.dataNascimento ? formatDateForDatabase(newPatientData.dataNascimento) : null;
      
      const { error } = await supabase
        .from('pacientes')
        .insert([
          {
            medico_id: user?.id,
            nome: newPatientData.nome.trim(),
            idade: newPatientData.idade ? parseInt(newPatientData.idade) : undefined,
            data_nascimento: formattedDate,
            sexo: newPatientData.sexo || undefined,
            telefone: newPatientData.telefone ? ValidationUtils.formatPhone(newPatientData.telefone) : undefined,
            observacoes: newPatientData.observacoes || undefined,
          },
        ]);

      if (error) throw error;

      setShowAddModal(false);
      setNewPatientData({
        nome: '',
        idade: '',
        dataNascimento: '',
        sexo: '',
        telefone: '',
        observacoes: '',
      });
      fetchPacientes();
      Alert.alert('Sucesso', 'Paciente adicionado com sucesso!');
    } catch (error) {
      console.error('Error adding patient:', error);
      Alert.alert('Erro', 'Não foi possível adicionar o paciente');
    }
  };

  const updateField = (field: keyof typeof newPatientData, value: string) => {
    setNewPatientData(prev => ({ ...prev, [field]: value }));
  };

  const handlePatientPress = (paciente: Paciente) => {
    router.push(`/patient-history?id=${paciente.id}`);
  };

  const renderPaciente = ({ item }: { item: Paciente }) => {
    const idade = item.idade || calcularIdade(item.data_nascimento);
    
    return (
      <TouchableOpacity 
        style={styles.pacienteCard}
        onPress={() => handlePatientPress(item)}
        activeOpacity={0.7}
      >
        <View style={styles.avatarContainer}>
          <User size={24} color="#64748b" />
        </View>
        <View style={styles.pacienteInfo}>
          <Text style={styles.pacienteNome}>{item.nome}</Text>
          <View style={styles.detailsRow}>
            {idade && (
              <Text style={styles.pacienteDetail}>{idade} anos</Text>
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
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Pacientes</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => setShowAddModal(true)}
        >
          <Plus size={20} color="#5CBDB2" />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Search size={20} color="#64748b" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar pacientes..."
          placeholderTextColor="#1e293b"
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
        />
      </View>

      <FlatList
        data={pacientes}
        renderItem={renderPaciente}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={() => (
          <View style={styles.emptyState}>
            <User size={48} color="#94a3b8" />
            <Text style={styles.emptyText}>Nenhum paciente encontrado</Text>
            <Text style={styles.emptySubtext}>
              {searchQuery ? 'Tente uma busca diferente' : 'Adicione seus primeiros pacientes'}
            </Text>
          </View>
        )}
      />

      {/* Add Patient Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowAddModal(false)}>
              <X size={24} color="#64748b" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Novo Paciente</Text>
            <TouchableOpacity onPress={handleAddPatient}>
              <Text style={styles.saveText}>Salvar</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.inputContainer}>
              <User size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Nome completo *"
                placeholderTextColor="#1e293b"
                value={newPatientData.nome}
                onChangeText={(value) => updateField('nome', value)}
                autoCapitalize="words"
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Calendar size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Idade"
                  placeholderTextColor="#1e293b"
                  value={newPatientData.idade}
                  onChangeText={(value) => updateField('idade', value)}
                  keyboardType="numeric"
                />
              </View>

              <View style={[styles.inputContainer, styles.halfWidth]}>
                <User size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Sexo (M/F/O)"
                  placeholderTextColor="#1e293b"
                  value={newPatientData.sexo}
                  onChangeText={(value) => updateField('sexo', value.toUpperCase())}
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
                placeholderTextColor="#1e293b"
                value={newPatientData.dataNascimento}
                onChangeText={(value) => updateField('dataNascimento', value)}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputContainer}>
              <Phone size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Telefone"
                placeholderTextColor="#1e293b"
                value={newPatientData.telefone}
                onChangeText={(value) => updateField('telefone', value)}
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.inputContainer}>
              <FileText size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Observações gerais"
                placeholderTextColor="#1e293b"
                value={newPatientData.observacoes}
                onChangeText={(value) => updateField('observacoes', value)}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  },
  addButton: {
    width: 40,
    height: 40,
    backgroundColor: '#e3f2fd',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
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
  listContainer: {
    padding: 24,
    paddingTop: 8,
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
