export interface Usuario {
  id: string;
  email: string;
  nome: string;
  crm?: string;
  especialidade?: string;
  created_at: string;
  updated_at: string;
}

export interface Paciente {
  id: string;
  medico_id: string;
  nome: string;
  idade?: number;
  data_nascimento?: string;
  sexo?: 'M' | 'F' | 'O';
  telefone?: string;
  observacoes?: string;
  created_at: string;
  updated_at: string;
}

export interface Consulta {
  id: string;
  medico_id: string;
  paciente_id: string;
  data_consulta: string;
  status: 'agendada' | 'em_andamento' | 'finalizada' | 'cancelada';
  duracao_gravacao?: number;
  arquivo_audio_url?: string;
  observacoes?: string;
  // Novos campos para agendamento
  data_agendada?: string;
  duracao_minutos?: number;
  tipo_consulta?: string;
  notas?: string;
  created_at: string;
  updated_at: string;
  paciente?: Paciente;
}

export interface AnamneseDados {
  id: string;
  consulta_id: string;
  categoria: string;
  conteudo: string;
  status: 'pendente' | 'confirmado' | 'revisao';
  confianca: number;
  created_at: string;
  updated_at: string;
}

export type CategoriaAnamnese = 
  | 'identificacao'
  | 'queixa_principal'
  | 'hda'
  | 'hpp'
  | 'historia_familiar'
  | 'historia_social'
  | 'medicamentos'
  | 'alergias'
  | 'exame_fisico'
  | 'hipoteses'
  | 'conduta';
