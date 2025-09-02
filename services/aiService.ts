// AI Service for audio processing and anamnesis extraction
// In production, integrate with OpenAI, Google Speech-to-Text, or similar services

import { CategoriaAnamnese } from '@/types/database';

export interface ProcessedAudioData {
  categoria: CategoriaAnamnese;
  conteudo: string;
  confianca: number;
}

export class AIService {
  static async processAudio(audioUri: string): Promise<ProcessedAudioData[]> {
    // Simulate processing delay for realistic UX
    await new Promise(resolve => setTimeout(resolve, 3000));

    // Enhanced mock data with more realistic medical content
    const mockResults: ProcessedAudioData[] = [
      {
        categoria: 'identificacao',
        conteudo: `Paciente presente à consulta, consciente, orientado, colaborativo para anamnese.`,
        confianca: 0.95,
      },
      {
        categoria: 'queixa_principal',
        conteudo: 'Paciente relata cefaleia frontal persistente há 3 dias, intensidade 7/10, pulsátil.',
        confianca: 0.92,
      },
      {
        categoria: 'hda',
        conteudo: 'Dor iniciou gradualmente após período de estresse no trabalho. Piora pela manhã ao acordar e melhora parcialmente com repouso. Não apresenta náuseas ou vômitos associados. Nega sintomas visuais.',
        confianca: 0.88,
      },
      {
        categoria: 'hpp',
        conteudo: 'Histórico de enxaqueca desde os 20 anos. Nega hipertensão arterial, diabetes mellitus ou outras comorbidades. Não relata cirurgias prévias.',
        confianca: 0.85,
      },
      {
        categoria: 'historia_familiar',
        conteudo: 'Mãe com histórico de enxaqueca. Pai hipertenso. Avós maternos: diabetes. Nega histórico familiar de AVC ou cardiopatias.',
        confianca: 0.78,
      },
      {
        categoria: 'medicamentos',
        conteudo: 'Faz uso de Dipirona 500mg quando necessário para dor (últimas 48h). Nega uso de medicamentos contínuos.',
        confianca: 0.94,
      },
      {
        categoria: 'alergias',
        conteudo: 'Nega alergias medicamentosas, alimentares ou ambientais conhecidas.',
        confianca: 0.90,
      },
      {
        categoria: 'historia_social',
        conteudo: 'Trabalha como advogado, nega tabagismo, etilismo social esporádico, nega uso de drogas ilícitas. Pratica exercícios 2x/semana.',
        confianca: 0.82,
      },
    ];

    return mockResults;
  }

  static async transcribeAudio(audioUri: string): Promise<string> {
    // Mock transcription - in production this would use speech-to-text services
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    return `Doutor, estou com dor de cabeça há três dias que não passa. 
    A dor é mais na parte da frente da cabeça, bem forte, tipo latejando sabe? 
    Começou depois que tive muito estresse no trabalho essa semana. 
    Pela manhã quando acordo está pior, durante o dia melhora um pouco se eu descanso. 
    Já tomei dipirona algumas vezes e alivia um pouco mas volta depois. 
    Minha mãe também tem enxaqueca, não sei se pode ser isso. 
    Não estou sentindo enjoo nem vomitando. A vista está normal também. 
    Não tenho pressão alta nem diabetes. Nunca fiz cirurgia. 
    Trabalho como advogado, não fumo, bebo só às vezes no final de semana. 
    Faço academia duas vezes na semana quando dá tempo.`;
  }

  static categorizeContent(transcription: string): ProcessedAudioData[] {
    // Enhanced categorization logic for demo
    const categories: ProcessedAudioData[] = [];
    const text = transcription.toLowerCase();

    // Queixa Principal
    if (text.includes('dor') || text.includes('dói') || text.includes('problema')) {
      categories.push({
        categoria: 'queixa_principal',
        conteudo: this.extractRelevantText(transcription, ['dor', 'problema', 'sintoma', 'queixa']),
        confianca: 0.88,
      });
    }

    // Medicamentos
    if (text.includes('remédio') || text.includes('medicamento') || text.includes('dipirona') || text.includes('tomei')) {
      categories.push({
        categoria: 'medicamentos',
        conteudo: this.extractRelevantText(transcription, ['remédio', 'medicamento', 'dipirona', 'tomei', 'uso']),
        confianca: 0.92,
      });
    }

    // História Familiar
    if (text.includes('mãe') || text.includes('pai') || text.includes('família') || text.includes('familiar')) {
      categories.push({
        categoria: 'historia_familiar',
        conteudo: this.extractRelevantText(transcription, ['mãe', 'pai', 'família', 'familiar', 'enxaqueca']),
        confianca: 0.80,
      });
    }

    // História Social
    if (text.includes('trabalho') || text.includes('fumo') || text.includes('bebo') || text.includes('exercício')) {
      categories.push({
        categoria: 'historia_social',
        conteudo: this.extractRelevantText(transcription, ['trabalho', 'fumo', 'bebo', 'exercício', 'academia']),
        confianca: 0.85,
      });
    }

    return categories;
  }

  private static extractRelevantText(text: string, keywords: string[]): string {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim());
    const relevantSentences = sentences.filter(sentence =>
      keywords.some(keyword => sentence.toLowerCase().includes(keyword))
    );
    
    let result = relevantSentences.join('. ').trim();
    if (result && !result.endsWith('.')) {
      result += '.';
    }
    
    return result || 'Dados extraídos do áudio da consulta.';
  }

  // Advanced processing methods for production use
  static async processWithOpenAI(transcription: string): Promise<ProcessedAudioData[]> {
    // This would integrate with OpenAI GPT for structured extraction
    // const response = await openai.chat.completions.create({...});
    return [];
  }

  static async processWithGoogleSpeech(audioBlob: Blob): Promise<string> {
    // This would integrate with Google Speech-to-Text API
    // const response = await speechClient.recognize({...});
    return '';
  }
}