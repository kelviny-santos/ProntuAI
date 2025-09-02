import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { Consulta, AnamneseDados, Paciente } from '@/types/database';
import { 
  ArrowLeft, 
  User, 
  Calendar, 
  Clock, 
  FileText,
  Share,
  CheckCircle,
  AlertCircle,
  Eye
} from 'lucide-react-native';
import { ReportGenerator } from '@/utils/reportGenerator';

interface ConsultaDetalhada extends Consulta {
  paciente: Paciente;
}

interface AnamneseCategoria {
  categoria: string;
  titulo: string;
  dados: AnamneseDados[];
  icon: any;
  color: string;
}

export default function ConsultationDetailsScreen() {
  const { id } = useLocalSearchParams();
  const [consulta, setConsulta] = useState<ConsultaDetalhada | null>(null);
  const [anamneseDados, setAnamneseDados] = useState<AnamneseDados[]>([]);
  const [loading, setLoading] = useState(true);

  const categorias: AnamneseCategoria[] = [
    { categoria: 'identificacao', titulo: 'Identificação', dados: [], icon: User, color: '#5CBDB2' },
    { categoria: 'queixa_principal', titulo: 'Queixa Principal', dados: [], icon: AlertCircle, color: '#ef4444' },
    { categoria: 'hda', titulo: 'História da Doença Atual', dados: [], icon: FileText, color: '#f59e0b' },
    { categoria: 'hpp', titulo: 'História Patológica Pregressa', dados: [], icon: Clock, color: '#8b5cf6' },
    { categoria: 'historia_familiar', titulo: 'História Familiar', dados: [], icon: User, color: '#06b6d4' },
    { categoria: 'historia_social', titulo: 'História Social', dados: [], icon: User, color: '#84cc16' },
    { categoria: 'medicamentos', titulo: 'Medicamentos', dados: [], icon: FileText, color: '#f97316' },
    { categoria: 'alergias', titulo: 'Alergias', dados: [], icon: AlertCircle, color: '#dc2626' },
    { categoria: 'exame_fisico', titulo: 'Exame Físico', dados: [], icon: Eye, color: '#7c3aed' },
    { categoria: 'hipoteses', titulo: 'Hipóteses Diagnósticas', dados: [], icon: FileText, color: '#059669' },
    { categoria: 'conduta', titulo: 'Conduta', dados: [], icon: CheckCircle, color: '#0891b2' },
  ];

  useEffect(() => {
    if (id) {
      fetchConsultaDetails();
    }
  }, [id]);

  const fetchConsultaDetails = async () => {
    try {
      console.log('Fetching consultation details for ID:', id);
      
      // Fetch consultation with patient data
      const { data: consultaData, error: consultaError } = await supabase
        .from('consultas')
        .select(`
          *,
          paciente:pacientes(*)
        `)
        .eq('id', id)
        .single();

      if (consultaError) {
        console.error('Error fetching consultation:', consultaError);
        throw consultaError;
      }
      
      console.log('Consultation data:', consultaData);
      setConsulta(consultaData);

      // Fetch anamnesis data
      const { data: anamneseData, error: anamneseError } = await supabase
        .from('anamnese_dados')
        .select('*')
        .eq('consulta_id', id)
        .order('created_at', { ascending: true });

      if (anamneseError) {
        console.error('Error fetching anamnesis data:', anamneseError);
        throw anamneseError;
      }
      
      console.log('Anamnesis data:', anamneseData);
      setAnamneseDados(anamneseData || []);

    } catch (error) {
      console.error('Error fetching consultation details:', error);
      Alert.alert('Erro', 'Não foi possível carregar os detalhes da consulta');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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

  const handleExportReport = async () => {
    if (!consulta) return;

    try {
      const report = ReportGenerator.generateConsultationReport(
        consulta.paciente,
        consulta,
        anamneseDados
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

  const renderAnamneseCategoria = (categoria: AnamneseCategoria) => {
    const dadosCategoria = anamneseDados.filter(d => d.categoria === categoria.categoria);
    
    if (dadosCategoria.length === 0) return null;

    return (
      <View key={categoria.categoria} style={styles.categoriaContainer}>
        <View style={styles.categoriaHeader}>
          <View style={[styles.categoriaIcon, { backgroundColor: categoria.color + '20' }]}>
            <categoria.icon size={20} color={categoria.color} />
          </View>
          <Text style={styles.categoriaTitle}>{categoria.titulo}</Text>
        </View>
        
        {dadosCategoria.map((dado) => (
          <View key={dado.id} style={styles.dadoContainer}>
            <View style={styles.dadoHeader}>
              <View style={styles.statusIndicator}>
                {dado.status === 'confirmado' ? (
                  <CheckCircle size={14} color="#10b981" />
                ) : dado.status === 'revisao' ? (
                  <AlertCircle size={14} color="#f59e0b" />
                ) : (
                  <Clock size={14} color="#64748b" />
                )}
              </View>
              <Text style={styles.confidenceText}>
                Confiança: {Math.round((dado.confianca || 0) * 100)}%
              </Text>
            </View>
            <Text style={styles.dadoContent}>{dado.conteudo}</Text>
          </View>
        ))}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Carregando...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!consulta) {
    return null;
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#64748b" />
        </TouchableOpacity>
        
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>{consulta.paciente?.nome}</Text>
          <Text style={styles.headerSubtitle}>{formatDate(consulta.data_consulta)}</Text>
        </View>
        
        <TouchableOpacity 
          style={styles.shareButton}
          onPress={handleExportReport}
        >
          <Share size={24} color="#5CBDB2" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Consultation Info Card */}
        <View style={styles.consultaInfoCard}>
          <View style={styles.consultaInfoHeader}>
            <Text style={styles.consultaInfoTitle}>Informações da Consulta</Text>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(consulta.status) + '20' }]}>
              <Text style={[styles.statusText, { color: getStatusColor(consulta.status) }]}>
                {getStatusText(consulta.status)}
              </Text>
            </View>
          </View>
          
          <View style={styles.consultaInfoGrid}>
            <View style={styles.infoItem}>
              <Calendar size={16} color="#64748b" />
              <Text style={styles.infoLabel}>Data</Text>
              <Text style={styles.infoValue}>{formatDate(consulta.data_consulta)}</Text>
            </View>
            
            <View style={styles.infoItem}>
              <Clock size={16} color="#64748b" />
              <Text style={styles.infoLabel}>Duração</Text>
              <Text style={styles.infoValue}>
                {consulta.duracao_gravacao ? `${Math.floor(consulta.duracao_gravacao / 60)}min` : 'N/A'}
              </Text>
            </View>
            
            <View style={styles.infoItem}>
              <User size={16} color="#64748b" />
              <Text style={styles.infoLabel}>Paciente</Text>
              <Text style={styles.infoValue}>{consulta.paciente?.nome}</Text>
            </View>
          </View>
          
          {consulta.observacoes && (
            <View style={styles.observacoesContainer}>
              <Text style={styles.observacoesLabel}>Observações:</Text>
              <Text style={styles.observacoesText}>{consulta.observacoes}</Text>
            </View>
          )}
        </View>

        {/* Anamnesis Data */}
        <View style={styles.anamneseSection}>
          <Text style={styles.anamneseSectionTitle}>Dados da Anamnese</Text>
          
          {anamneseDados.length === 0 ? (
            <View style={styles.emptyAnamnese}>
              <FileText size={48} color="#94a3b8" />
              <Text style={styles.emptyAnamneseText}>Nenhum dado de anamnese encontrado</Text>
              <Text style={styles.emptyAnamneseSubtext}>
                Esta consulta não possui dados extraídos pela IA
              </Text>
            </View>
          ) : (
            categorias.map(renderAnamneseCategoria)
          )}
        </View>
      </ScrollView>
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
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#1e293b',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#64748b',
  },
  shareButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  content: {
    flex: 1,
  },
  consultaInfoCard: {
    backgroundColor: '#ffffff',
    margin: 24,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  consultaInfoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  consultaInfoTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#1e293b',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
  },
  consultaInfoGrid: {
    gap: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoLabel: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#64748b',
    minWidth: 80,
  },
  infoValue: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#1e293b',
    flex: 1,
  },
  observacoesContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  observacoesLabel: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#64748b',
    marginBottom: 8,
  },
  observacoesText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#1e293b',
    lineHeight: 20,
  },
  anamneseSection: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  anamneseSectionTitle: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#1e293b',
    marginBottom: 20,
  },
  categoriaContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  categoriaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  categoriaIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoriaTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1e293b',
  },
  dadoContainer: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#5CBDB2',
  },
  dadoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  confidenceText: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: '#64748b',
  },
  dadoContent: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#1e293b',
    lineHeight: 20,
  },
  emptyAnamnese: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  emptyAnamneseText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#64748b',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyAnamneseSubtext: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#94a3b8',
    textAlign: 'center',
  },
});
