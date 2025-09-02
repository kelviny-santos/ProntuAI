import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import {
  Activity,
  AlertTriangle,
  HelpCircle,
  Pill,
  Shield,
  Clock,
  MapPin,
  TrendingUp,
} from 'lucide-react-native';
import { ConsultationCard, SintomaCard, SugestaoCard, RedFlagCard } from '@/services/openaiService';

interface ConsultationCardsProps {
  cards: ConsultationCard[];
  onSuggestionPress?: (suggestion: string) => void;
}

export default function ConsultationCards({ cards, onSuggestionPress }: ConsultationCardsProps) {
  const renderSintomasCard = (data: SintomaCard[]) => (
    <View style={[styles.card, styles.sintomasCard]}>
      <View style={styles.cardHeader}>
        <View style={styles.cardIcon}>
          <Activity size={20} color="#ef4444" />
        </View>
        <Text style={styles.cardTitle}>Sintomas Identificados</Text>
      </View>
      
      {data.map((sintoma, index) => (
        <View key={index} style={styles.sintomaItem}>
          <View style={styles.sintomaHeader}>
            <Text style={styles.sintomaName}>{sintoma.nome}</Text>
            {sintoma.intensidade_0a10 && (
              <View style={styles.intensityBadge}>
                <Text style={styles.intensityText}>{sintoma.intensidade_0a10}/10</Text>
              </View>
            )}
          </View>
          
          <View style={styles.sintomaDetails}>
            {sintoma.duracao_aproximada && (
              <View style={styles.detailItem}>
                <Clock size={12} color="#64748b" />
                <Text style={styles.detailText}>{sintoma.duracao_aproximada}</Text>
              </View>
            )}
            {sintoma.localizacao && (
              <View style={styles.detailItem}>
                <MapPin size={12} color="#64748b" />
                <Text style={styles.detailText}>{sintoma.localizacao}</Text>
              </View>
            )}
          </View>
          
          {sintoma.caracteristica && (
            <Text style={styles.sintomaCharacteristic}>{sintoma.caracteristica}</Text>
          )}
        </View>
      ))}
    </View>
  );

  const renderSugestoesCard = (data: SugestaoCard[]) => (
    <View style={[styles.card, styles.sugestoesCard]}>
      <View style={styles.cardHeader}>
        <View style={styles.cardIcon}>
          <HelpCircle size={20} color="#5CBDB2" />
        </View>
        <Text style={styles.cardTitle}>Sugestões de Perguntas</Text>
      </View>
      
      {data.map((sugestao, index) => (
        <TouchableOpacity 
          key={index} 
          style={[
            styles.sugestaoItem,
            sugestao.prioridade === 'alta' && styles.sugestaoAlta,
            sugestao.prioridade === 'media' && styles.sugestaoMedia,
          ]}
          onPress={() => onSuggestionPress?.(sugestao.pergunta)}
        >
          <View style={styles.sugestaoHeader}>
            <Text style={styles.sugestaoPergunta}>{sugestao.pergunta}</Text>
            <View style={[
              styles.prioridadeBadge,
              sugestao.prioridade === 'alta' && styles.prioridadeAlta,
              sugestao.prioridade === 'media' && styles.prioridadeMedia,
              sugestao.prioridade === 'baixa' && styles.prioridadeBaixa,
            ]}>
              <Text style={[
                styles.prioridadeText,
                sugestao.prioridade === 'alta' && styles.prioridadeTextAlta,
              ]}>
                {sugestao.prioridade.toUpperCase()}
              </Text>
            </View>
          </View>
          <Text style={styles.sugestaoJustificativa}>{sugestao.justificativa}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderRedFlagsCard = (data: RedFlagCard[]) => (
    <View style={[styles.card, styles.redFlagsCard]}>
      <View style={styles.cardHeader}>
        <View style={styles.cardIcon}>
          <AlertTriangle size={20} color="#dc2626" />
        </View>
        <Text style={styles.cardTitle}>Red Flags</Text>
      </View>
      
      {data.map((redFlag, index) => (
        <View key={index} style={[
          styles.redFlagItem,
          redFlag.gravidade === 'critica' && styles.redFlagCritica,
          redFlag.gravidade === 'alta' && styles.redFlagAlta,
        ]}>
          <View style={styles.redFlagHeader}>
            <Text style={styles.redFlagAlerta}>{redFlag.alerta}</Text>
            <View style={[
              styles.gravidadeBadge,
              redFlag.gravidade === 'critica' && styles.gravidadeCritica,
              redFlag.gravidade === 'alta' && styles.gravidadeAlta,
              redFlag.gravidade === 'media' && styles.gravidadeMedia,
            ]}>
              <Text style={styles.gravidadeText}>
                {redFlag.gravidade.toUpperCase()}
              </Text>
            </View>
          </View>
          <Text style={styles.redFlagAcao}>{redFlag.acao_sugerida}</Text>
          <Text style={styles.redFlagJustificativa}>{redFlag.justificativa}</Text>
        </View>
      ))}
    </View>
  );

  const renderMedicacoesCard = (data: any[]) => (
    <View style={[styles.card, styles.medicacoesCard]}>
      <View style={styles.cardHeader}>
        <View style={styles.cardIcon}>
          <Pill size={20} color="#f97316" />
        </View>
        <Text style={styles.cardTitle}>Medicações</Text>
      </View>
      
      {data.map((medicacao, index) => (
        <View key={index} style={styles.medicacaoItem}>
          <Text style={styles.medicacaoNome}>{medicacao.nome}</Text>
          <View style={styles.medicacaoDetails}>
            {medicacao.dose && (
              <Text style={styles.medicacaoDetail}>Dose: {medicacao.dose}</Text>
            )}
            {medicacao.frequencia && (
              <Text style={styles.medicacaoDetail}>Freq: {medicacao.frequencia}</Text>
            )}
          </View>
        </View>
      ))}
    </View>
  );

  const renderAlergiasCard = (data: any[]) => (
    <View style={[styles.card, styles.alergiasCard]}>
      <View style={styles.cardHeader}>
        <View style={styles.cardIcon}>
          <Shield size={20} color="#dc2626" />
        </View>
        <Text style={styles.cardTitle}>Alergias</Text>
      </View>
      
      {data.map((alergia, index) => (
        <View key={index} style={styles.alergiaItem}>
          <Text style={styles.alergiaNome}>{alergia.substancia}</Text>
          <View style={styles.alergiaDetails}>
            <Text style={styles.alergiaClasse}>{alergia.classe}</Text>
            {alergia.reacao && (
              <Text style={styles.alergiaReacao}>Reação: {alergia.reacao}</Text>
            )}
          </View>
        </View>
      ))}
    </View>
  );

  const renderCard = (card: ConsultationCard) => {
    switch (card.type) {
      case 'sintomas':
        return renderSintomasCard(card.data);
      case 'sugestoes':
        return renderSugestoesCard(card.data);
      case 'red_flags':
        return renderRedFlagsCard(card.data);
      case 'medicacoes':
        return renderMedicacoesCard(card.data);
      case 'alergias':
        return renderAlergiasCard(card.data);
      default:
        return null;
    }
  };

  if (cards.length === 0) {
    return (
      <View style={styles.emptyState}>
        <TrendingUp size={48} color="#94a3b8" />
        <Text style={styles.emptyText}>Aguardando dados da consulta</Text>
        <Text style={styles.emptySubtext}>
          Inicie a gravação para ver informações em tempo real
        </Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      {cards.map((card, index) => (
        <View key={`${card.type}-${index}`}>
          {renderCard(card)}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },
  emptyState: {
    flex: 1,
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
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  sintomasCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#ef4444',
  },
  sugestoesCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#5CBDB2',
  },
  redFlagsCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#dc2626',
  },
  medicacoesCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#f97316',
  },
  alergiasCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#dc2626',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  cardIcon: {
    width: 32,
    height: 32,
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1e293b',
  },
  sintomaItem: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  sintomaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sintomaName: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1e293b',
    textTransform: 'capitalize',
  },
  intensityBadge: {
    backgroundColor: '#fef2f2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  intensityText: {
    fontSize: 12,
    fontFamily: 'Inter-Bold',
    color: '#dc2626',
  },
  sintomaDetails: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 8,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#64748b',
  },
  sintomaCharacteristic: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#475569',
    fontStyle: 'italic',
  },
  sugestaoItem: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  sugestaoAlta: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
  },
  sugestaoMedia: {
    backgroundColor: '#fefbf2',
    borderColor: '#fed7aa',
  },
  sugestaoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
    gap: 8,
  },
  sugestaoPergunta: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#1e293b',
    flex: 1,
  },
  prioridadeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: '#f1f5f9',
  },
  prioridadeAlta: {
    backgroundColor: '#fef2f2',
  },
  prioridadeMedia: {
    backgroundColor: '#fefbf2',
  },
  prioridadeBaixa: {
    backgroundColor: '#f0fdf4',
  },
  prioridadeText: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: '#64748b',
  },
  prioridadeTextAlta: {
    color: '#dc2626',
  },
  sugestaoJustificativa: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#64748b',
    lineHeight: 16,
  },
  redFlagItem: {
    backgroundColor: '#fef2f2',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  redFlagCritica: {
    backgroundColor: '#7f1d1d',
    borderColor: '#dc2626',
  },
  redFlagAlta: {
    backgroundColor: '#fef2f2',
    borderColor: '#f87171',
  },
  redFlagHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
    gap: 8,
  },
  redFlagAlerta: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#dc2626',
    flex: 1,
  },
  gravidadeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: '#fecaca',
  },
  gravidadeCritica: {
    backgroundColor: '#dc2626',
  },
  gravidadeAlta: {
    backgroundColor: '#f87171',
  },
  gravidadeMedia: {
    backgroundColor: '#fbbf24',
  },
  gravidadeText: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: '#ffffff',
  },
  redFlagAcao: {
    fontSize: 13,
    fontFamily: 'Inter-SemiBold',
    color: '#991b1b',
    marginBottom: 4,
  },
  redFlagJustificativa: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#64748b',
    lineHeight: 16,
  },
  medicacaoItem: {
    backgroundColor: '#fefbf2',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#fed7aa',
  },
  medicacaoNome: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#ea580c',
    marginBottom: 4,
  },
  medicacaoDetails: {
    flexDirection: 'row',
    gap: 12,
  },
  medicacaoDetail: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#64748b',
  },
  alergiaItem: {
    backgroundColor: '#fef2f2',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  alergiaNome: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#dc2626',
    marginBottom: 4,
  },
  alergiaDetails: {
    flexDirection: 'row',
    gap: 12,
  },
  alergiaClasse: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: '#991b1b',
    textTransform: 'capitalize',
  },
  alergiaReacao: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#64748b',
  },
});
