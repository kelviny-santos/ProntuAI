import { Platform } from 'react-native';

const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY || '';

export interface ConsultationCard {
  type: 'sintomas' | 'sugestoes' | 'red_flags' | 'medicacoes' | 'alergias';
  data: any;
  timestamp: string;
}

export interface SintomaCard {
  nome: string;
  intensidade_0a10?: number;
  duracao_aproximada?: string;
  localizacao?: string;
  caracteristica?: string;
  estado: 'present' | 'absent' | 'uncertain';
  certeza: 'certain' | 'probable' | 'possible' | 'ruled_out';
}

export interface SugestaoCard {
  pergunta: string;
  categoria: string;
  prioridade: 'alta' | 'media' | 'baixa';
  justificativa: string;
}

export interface RedFlagCard {
  alerta: string;
  gravidade: 'critica' | 'alta' | 'media';
  acao_sugerida: string;
  justificativa: string;
}

export class OpenAIService {
  private static baseURL = 'https://api.openai.com/v1';

  static async transcribeAudio(audioUri: string): Promise<string> {
    try {
      const formData = new FormData();
      
      // Prepare audio file for upload
      const audioFile = {
        uri: audioUri,
        type: 'audio/m4a',
        name: 'recording.m4a',
      } as any;

      formData.append('file', audioFile);
      formData.append('model', 'whisper-1');
      formData.append('language', 'pt');

      const response = await fetch(`${this.baseURL}/audio/transcriptions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Whisper API error: ${response.status}`);
      }

      const result = await response.json();
      return result.text || '';
    } catch (error) {
      console.error('Error transcribing audio:', error);
      throw error;
    }
  }

  static async analyzeConsultationText(transcriptionText: string): Promise<ConsultationCard[]> {
    try {
      const prompt = `
Você é um agente clínico especializado em anamnese. Analise o texto da consulta médica e extraia informações para cards em tempo real.

REGRAS:
- Retorne apenas JSON válido
- Cada card representa informações específicas
- Use null quando informação não estiver disponível
- Normalize valores (intensidade dor 0-10, etc.)
- Não invente informações

TIPOS DE CARDS:
1. "sintomas" - Sintomas identificados
2. "sugestoes" - Perguntas sugeridas para o médico
3. "red_flags" - Alertas importantes
4. "medicacoes" - Medicamentos mencionados
5. "alergias" - Alergias identificadas

TEXTO DA CONSULTA:
${transcriptionText}

Retorne um array de cards no formato:
[
  {
    "type": "sintomas",
    "data": [
      {
        "nome": "cefaleia",
        "intensidade_0a10": 7,
        "duracao_aproximada": "3 dias",
        "localizacao": "frontal",
        "caracteristica": "pulsátil",
        "estado": "present",
        "certeza": "certain"
      }
    ]
  },
  {
    "type": "sugestoes",
    "data": [
      {
        "pergunta": "A dor piora com movimento ou luz?",
        "categoria": "caracterização_sintoma",
        "prioridade": "alta",
        "justificativa": "Importante para diferencial de enxaqueca"
      }
    ]
  },
  {
    "type": "red_flags",
    "data": [
      {
        "alerta": "Cefaleia súbita e intensa",
        "gravidade": "alta",
        "acao_sugerida": "Investigar causas secundárias",
        "justificativa": "Pode indicar patologia grave"
      }
    ]
  }
]`;

      const response = await fetch(`${this.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: prompt,
            },
          ],
          temperature: 0.3,
          max_tokens: 2000,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status}`);
      }

      const result = await response.json();
      const content = result.choices[0]?.message?.content;

      if (!content) {
        throw new Error('No content returned from OpenAI');
      }

      // Parse JSON response
      try {
        const cards = JSON.parse(content);
        return cards.map((card: any) => ({
          ...card,
          timestamp: new Date().toISOString(),
        }));
      } catch (parseError) {
        console.error('Error parsing OpenAI response:', parseError);
        console.log('Raw response:', content);
        return [];
      }
    } catch (error) {
      console.error('Error analyzing consultation text:', error);
      throw error;
    }
  }

  static async processAudioChunk(audioUri: string): Promise<{
    transcription: string;
    cards: ConsultationCard[];
  }> {
    try {
      // Step 1: Transcribe audio
      const transcription = await this.transcribeAudio(audioUri);
      
      // Step 2: Analyze transcription
      const cards = await this.analyzeConsultationText(transcription);
      
      return {
        transcription,
        cards,
      };
    } catch (error) {
      console.error('Error processing audio chunk:', error);
      throw error;
    }
  }

  // Mock function for development/testing
  static async mockProcessAudioChunk(): Promise<{
    transcription: string;
    cards: ConsultationCard[];
  }> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    const mockTranscription = "Doutor, estou com dor de cabeça há três dias que não passa. A dor é bem forte, tipo latejando na frente da cabeça.";
    
    const mockCards: ConsultationCard[] = [
      {
        type: 'sintomas',
        data: [
          {
            nome: 'cefaleia',
            intensidade_0a10: 7,
            duracao_aproximada: '3 dias',
            localizacao: 'frontal',
            caracteristica: 'pulsátil',
            estado: 'present',
            certeza: 'certain'
          }
        ],
        timestamp: new Date().toISOString(),
      },
      {
        type: 'sugestoes',
        data: [
          {
            pergunta: 'A dor piora com luz ou movimento?',
            categoria: 'caracterização_sintoma',
            prioridade: 'alta',
            justificativa: 'Importante para diferencial de enxaqueca'
          },
          {
            pergunta: 'Há náuseas ou vômitos associados?',
            categoria: 'sintomas_associados',
            prioridade: 'alta',
            justificativa: 'Sintomas típicos de enxaqueca'
          }
        ],
        timestamp: new Date().toISOString(),
      },
      {
        type: 'red_flags',
        data: [
          {
            alerta: 'Cefaleia persistente por 3 dias',
            gravidade: 'media',
            acao_sugerida: 'Investigar padrão e fatores desencadeantes',
            justificativa: 'Duração prolongada requer avaliação'
          }
        ],
        timestamp: new Date().toISOString(),
      }
    ];

    return {
      transcription: mockTranscription,
      cards: mockCards,
    };
  }
}
