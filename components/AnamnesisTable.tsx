import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { AnamneseDados, CategoriaAnamnese } from '@/types/database';
import { CreditCard as Edit } from 'lucide-react-native';
import StatusBadge from './StatusBadge';
import ConfidenceIndicator from './ConfidenceIndicator';

interface AnamnesisTableProps {
  dados: AnamneseDados[];
  onEditItem: (item: AnamneseDados) => void;
  onConfirmItem: (item: AnamneseDados) => void;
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

export default function AnamnesisTable({
  dados,
  onEditItem,
  onConfirmItem,
}: AnamnesisTableProps) {
  const renderDataItem = (item: AnamneseDados) => (
    <View key={item.id} style={styles.tableRow}>
      <View style={styles.categoryCell}>
        <Text style={styles.categoryText}>
          {CATEGORIA_LABELS[item.categoria as CategoriaAnamnese]}
        </Text>
      </View>
      
      <View style={styles.contentCell}>
        {item.conteudo ? (
          <>
            <Text style={styles.contentText} numberOfLines={3}>
              {item.conteudo}
            </Text>
            
            <View style={styles.metaInfo}>
              <StatusBadge status={item.status as any} size="small" />
              <ConfidenceIndicator confidence={item.confianca} size="small" />
            </View>
          </>
        ) : (
          <Text style={styles.emptyContent}>Aguardando dados...</Text>
        )}
      </View>

      <View style={styles.actionsCell}>
        {item.conteudo && (
          <>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => onEditItem(item)}
            >
              <Edit size={16} color="#64748b" />
            </TouchableOpacity>
            
            {item.status !== 'confirmado' && (
              <TouchableOpacity
                style={[styles.actionButton, styles.confirmButton]}
                onPress={() => onConfirmItem(item)}
              >
                <Text style={styles.confirmText}>✓</Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </View>
    </View>
  );

  // Group data by category for display
  const categoriasPrincipais = Object.keys(CATEGORIA_LABELS) as CategoriaAnamnese[];
  const dadosCompletos = categoriasPrincipais.map(categoria => {
    const dadoExistente = dados.find(d => d.categoria === categoria);
    return dadoExistente || {
      id: `empty-${categoria}`,
      consulta_id: '',
      categoria,
      conteudo: '',
      status: 'pendente',
      confianca: 0,
      created_at: '',
      updated_at: '',
    } as AnamneseDados;
  });

  const dadosConfirmados = dados.filter(d => d.status === 'confirmado').length;
  const totalCategorias = categoriasPrincipais.length;

  return (
    <View style={styles.container}>
      <View style={styles.tableHeader}>
        <Text style={styles.tableTitle}>Dados da Anamnese</Text>
        <Text style={styles.tableSubtitle}>
          {dadosConfirmados} de {totalCategorias} seções confirmadas
        </Text>
        
        <View style={styles.progressBarContainer}>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { width: `${(dadosConfirmados / totalCategorias) * 100}%` }
              ]} 
            />
          </View>
          <Text style={styles.progressText}>
            {Math.round((dadosConfirmados / totalCategorias) * 100)}%
          </Text>
        </View>
      </View>

      <ScrollView style={styles.tableContainer}>
        <View style={styles.tableHeaderRow}>
          <Text style={styles.headerText}>Categoria</Text>
          <Text style={styles.headerText}>Dados Extraídos</Text>
          <Text style={styles.headerText}>Ações</Text>
        </View>
        
        {dadosCompletos.map(renderDataItem)}
      </ScrollView>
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
  tableHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  tableTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#1e293b',
    marginBottom: 4,
  },
  tableSubtitle: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#64748b',
    marginBottom: 12,
  },
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#e2e8f0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#1E88E5',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: '#1E88E5',
  },
  tableContainer: {
    flex: 1,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  headerText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    flex: 1,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    minHeight: 72,
  },
  categoryCell: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingRight: 8,
  },
  categoryText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#374151',
    lineHeight: 20,
  },
  contentCell: {
    flex: 2,
    paddingHorizontal: 8,
  },
  contentText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#1e293b',
    lineHeight: 20,
    marginBottom: 8,
  },
  emptyContent: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#94a3b8',
    fontStyle: 'italic',
  },
  metaInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  actionsCell: {
    flex: 0.5,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    width: 32,
    height: 32,
    backgroundColor: '#f1f5f9',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  confirmButton: {
    backgroundColor: '#dcfce7',
    borderColor: '#bbf7d0',
  },
  confirmText: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    color: '#10b981',
  },
});