import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { AnamneseDados, CategoriaAnamnese } from '@/types/database';
import { FileText, Download, CheckCircle } from 'lucide-react-native';

interface ConsultationSummaryProps {
  dados: AnamneseDados[];
  pacienteNome: string;
  onExport: () => void;
}

const CATEGORIA_LABELS: Record<CategoriaAnamnese, string> = {
  identificacao: 'Identificação',
  queixa_principal: 'Queixa Principal',
  hda: 'História da Doença Atual',
  hpp: 'História Patológica Pregressa',
  historia_familiar: 'História Familiar',
  historia_social: 'História Social',
  medicamentos: 'Medicamentos',
  alergias: 'Alergias',
  exame_fisico: 'Exame Físico',
  hipoteses: 'Hipóteses Diagnósticas',
  conduta: 'Conduta/Plano',
};

export default function ConsultationSummary({
  dados,
  pacienteNome,
  onExport,
}: ConsultationSummaryProps) {
  const dadosConfirmados = dados.filter(d => d.status === 'confirmado' && d.conteudo);
  const completionRate = Math.round((dadosConfirmados.length / Object.keys(CATEGORIA_LABELS).length) * 100);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <FileText size={24} color="#1E88E5" />
          <View style={styles.headerText}>
            <Text style={styles.title}>Resumo da Consulta</Text>
            <Text style={styles.subtitle}>{pacienteNome}</Text>
          </View>
        </View>
        
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{dadosConfirmados.length}</Text>
            <Text style={styles.statLabel}>Seções</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{completionRate}%</Text>
            <Text style={styles.statLabel}>Completo</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.content}>
        {dadosConfirmados.map(item => (
          <View key={item.id} style={styles.summaryItem}>
            <View style={styles.summaryHeader}>
              <Text style={styles.categoryTitle}>
                {CATEGORIA_LABELS[item.categoria as CategoriaAnamnese]}
              </Text>
              <View style={styles.confirmedBadge}>
                <CheckCircle size={12} color="#10b981" />
                <Text style={styles.confirmedText}>Confirmado</Text>
              </View>
            </View>
            <Text style={styles.summaryContent}>{item.conteudo}</Text>
          </View>
        ))}
      </ScrollView>

      <TouchableOpacity style={styles.exportButton} onPress={onExport}>
        <Download size={20} color="#ffffff" />
        <Text style={styles.exportText}>Exportar Relatório</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    margin: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  header: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerText: {
    marginLeft: 12,
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#1e293b',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#64748b',
    marginTop: 2,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 24,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: '#1E88E5',
  },
  statLabel: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: '#64748b',
    marginTop: 2,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  summaryItem: {
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryTitle: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#374151',
  },
  confirmedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  confirmedText: {
    fontSize: 11,
    fontFamily: 'Inter-Medium',
    color: '#10b981',
  },
  summaryContent: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#1e293b',
    lineHeight: 20,
  },
  exportButton: {
    backgroundColor: '#1E88E5',
    borderRadius: 12,
    height: 48,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    margin: 20,
  },
  exportText: {
    color: '#ffffff',
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
});