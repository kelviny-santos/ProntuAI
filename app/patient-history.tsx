import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { Consulta, Paciente } from '@/types/database';
import { Clock, CheckCircle, AlertCircle, User, ArrowLeft, Calendar } from 'lucide-react-native';

export default function PatientHistoryScreen() {
  const { id } = useLocalSearchParams();
  const [paciente, setPaciente] = useState<Paciente | null>(null);
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (id) {
      fetchPatientData();
      fetchPatientConsultations();
    }
  }, [id, user]);

  const fetchPatientData = async () => {
    if (!user || !id) return;

    try {
      const { data, error } = await supabase
        .from('pacientes')
        .select('*')
        .eq('id', id)
        .eq('medico_id', user.id)
        .single();

      if (error) throw error;
      setPaciente(data);
    } catch (error) {
      console.error('Error fetching patient:', error);
      Alert.alert('Erro', 'Não foi possível carregar os dados do paciente');
      router.back();
    }
  };

  const fetchPatientConsultations = async () => {
    if (!user || !id) return;

    try {
      const { data, error } = await supabase
        .from('consultas')
        .select('*')
        .eq('paciente_id', id)
        .eq('medico_id', user.id)
        .order('data_consulta', { ascending: false });

      if (error) throw error;
      setConsultas(data || []);
    } catch (error) {
      console.error('Error fetching patient consultations:', error);
      Alert.alert('Erro', 'Não foi possível carregar o histórico de consultas');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchPatientConsultations();
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'em_andamento':
        return <Clock size={16} color="#f59e0b" />;
      case 'finalizada':
        return <CheckCircle size={16} color="#10b981" />;
      default:
        return <AlertCircle size={16} color="#ef4444" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'em_andamento':
        return 'Em andamento';
      case 'finalizada':
        return 'Finalizada';
      default:
        return 'Cancelada';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'em_andamento':
        return '#f59e0b';
      case 'finalizada':
        return '#10b981';
      default:
        return '#ef4444';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleConsultaPress = (consulta: Consulta) => {
    if (consulta.status === 'em_andamento') {
      router.push('/consultation');
    } else {
      router.push(`/consultation-details?id=${consulta.id}`);
    }
  };

  const renderConsulta = ({ item }: { item: Consulta }) => (
    <TouchableOpacity 
      style={styles.consultaCard}
      onPress={() => handleConsultaPress(item)}
    >
      <View style={styles.consultaHeader}>
        <View style={styles.consultaInfo}>
          <Text style={styles.consultaDate}>{formatDate(item.data_consulta)}</Text>
          <Text style={styles.consultaDuration}>
            {item.duracao_gravacao ? `${Math.floor(item.duracao_gravacao / 60)}min` : 'N/A'}
          </Text>
        </View>
        
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
          {getStatusIcon(item.status)}
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {getStatusText(item.status)}
          </Text>
        </View>
      </View>
      
      {item.observacoes && (
        <Text style={styles.observacoes} numberOfLines={2}>
          {item.observacoes}
        </Text>
      )}
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Carregando...</Text>
        </View>
      </SafeAreaView>
    );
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
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>{paciente?.nome || 'Paciente'}</Text>
          <Text style={styles.headerSubtitle}>Histórico de consultas</Text>
        </View>
        <View style={styles.headerSpacer} />
      </View>

      {/* Patient Info Card */}
      {paciente && (
        <View style={styles.patientInfoCard}>
          <View style={styles.patientHeader}>
            <View style={styles.avatarContainer}>
              <User size={24} color="#64748b" />
            </View>
            <View style={styles.patientDetails}>
              <Text style={styles.patientName}>{paciente.nome}</Text>
              <View style={styles.patientDetailsRow}>
                {paciente.idade && (
                  <Text style={styles.patientDetail}>{paciente.idade} anos</Text>
                )}
                {paciente.sexo && (
                  <Text style={styles.patientDetail}>
                    {paciente.sexo === 'M' ? 'Masculino' : paciente.sexo === 'F' ? 'Feminino' : 'Outro'}
                  </Text>
                )}
              </View>
              {paciente.telefone && (
                <Text style={styles.patientDetail}>{paciente.telefone}</Text>
              )}
            </View>
          </View>
        </View>
      )}

      <FlatList
        data={consultas}
        renderItem={renderConsulta}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={() => (
          <View style={styles.emptyState}>
            <Calendar size={48} color="#94a3b8" />
            <Text style={styles.emptyText}>Nenhuma consulta encontrada</Text>
            <Text style={styles.emptySubtext}>
              Este paciente ainda não possui consultas registradas
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#64748b',
  },
  header: {
    flexDirection: 'row',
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
    marginRight: 16,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#1e293b',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#64748b',
  },
  headerSpacer: {
    width: 40,
  },
  patientInfoCard: {
    backgroundColor: '#ffffff',
    margin: 24,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  patientHeader: {
    flexDirection: 'row',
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
  patientDetails: {
    flex: 1,
  },
  patientName: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#1e293b',
    marginBottom: 4,
  },
  patientDetailsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 4,
  },
  patientDetail: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#64748b',
  },
  listContainer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    flexGrow: 1,
  },
  consultaCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  consultaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  consultaInfo: {
    flex: 1,
  },
  consultaDate: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1e293b',
    marginBottom: 2,
  },
  consultaDuration: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#64748b',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  statusText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
  },
  observacoes: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#475569',
    lineHeight: 20,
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
});
