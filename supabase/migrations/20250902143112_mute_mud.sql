/*
  # Create MedaBot Database Schema

  1. New Tables
    - `usuarios` - Medical professionals using the app
      - `id` (uuid, primary key)
      - `email` (text, unique)
      - `nome` (text, full name)
      - `crm` (text, optional medical license)
      - `especialidade` (text, optional specialty)
    - `pacientes` - Patients managed by doctors
      - `id` (uuid, primary key)
      - `medico_id` (uuid, references usuarios)
      - `nome` (text, patient name)
      - `idade` (integer, optional age)
      - `data_nascimento` (date, optional birth date)
      - `sexo` (text, M/F/O)
      - `telefone` (text, optional phone)
      - `observacoes` (text, optional notes)
    - `consultas` - Medical consultations
      - `id` (uuid, primary key)
      - `medico_id` (uuid, references usuarios)
      - `paciente_id` (uuid, references pacientes)
      - `data_consulta` (timestamp)
      - `status` (text, consultation status)
      - `duracao_gravacao` (integer, recording duration in seconds)
      - `arquivo_audio_url` (text, audio file URL)
      - `observacoes` (text, consultation notes)
    - `anamnese_dados` - Structured anamnesis data extracted from recordings
      - `id` (uuid, primary key)
      - `consulta_id` (uuid, references consultas)
      - `categoria` (text, anamnesis category)
      - `conteudo` (text, extracted content)
      - `status` (text, data validation status)
      - `confianca` (decimal, AI confidence score)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to access only their own data
    - Doctors can only access their own patients and consultations
*/

-- Create usuarios table
CREATE TABLE IF NOT EXISTS usuarios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  nome text NOT NULL,
  crm text,
  especialidade text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create pacientes table
CREATE TABLE IF NOT EXISTS pacientes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  medico_id uuid REFERENCES usuarios(id) NOT NULL,
  nome text NOT NULL,
  idade integer,
  data_nascimento date,
  sexo text CHECK (sexo IN ('M', 'F', 'O')),
  telefone text,
  observacoes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create consultas table
CREATE TABLE IF NOT EXISTS consultas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  medico_id uuid REFERENCES usuarios(id) NOT NULL,
  paciente_id uuid REFERENCES pacientes(id) NOT NULL,
  data_consulta timestamptz DEFAULT now(),
  status text DEFAULT 'em_andamento' CHECK (status IN ('em_andamento', 'finalizada', 'cancelada')),
  duracao_gravacao integer DEFAULT 0,
  arquivo_audio_url text,
  observacoes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create anamnese_dados table
CREATE TABLE IF NOT EXISTS anamnese_dados (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  consulta_id uuid REFERENCES consultas(id) NOT NULL,
  categoria text NOT NULL CHECK (categoria IN (
    'identificacao',
    'queixa_principal', 
    'hda',
    'hpp',
    'historia_familiar',
    'historia_social',
    'medicamentos',
    'alergias',
    'exame_fisico',
    'hipoteses',
    'conduta'
  )),
  conteudo text,
  status text DEFAULT 'pendente' CHECK (status IN ('pendente', 'confirmado', 'revisao')),
  confianca decimal(3,2) DEFAULT 0.00,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE pacientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE consultas ENABLE ROW LEVEL SECURITY;
ALTER TABLE anamnese_dados ENABLE ROW LEVEL SECURITY;

-- Create policies for usuarios
CREATE POLICY "Users can read own data"
  ON usuarios
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own data"
  ON usuarios
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own data"
  ON usuarios
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Create policies for pacientes
CREATE POLICY "Doctors can read own patients"
  ON pacientes
  FOR SELECT
  TO authenticated
  USING (medico_id = auth.uid());

CREATE POLICY "Doctors can insert own patients"
  ON pacientes
  FOR INSERT
  TO authenticated
  WITH CHECK (medico_id = auth.uid());

CREATE POLICY "Doctors can update own patients"
  ON pacientes
  FOR UPDATE
  TO authenticated
  USING (medico_id = auth.uid());

CREATE POLICY "Doctors can delete own patients"
  ON pacientes
  FOR DELETE
  TO authenticated
  USING (medico_id = auth.uid());

-- Create policies for consultas
CREATE POLICY "Doctors can read own consultations"
  ON consultas
  FOR SELECT
  TO authenticated
  USING (medico_id = auth.uid());

CREATE POLICY "Doctors can insert own consultations"
  ON consultas
  FOR INSERT
  TO authenticated
  WITH CHECK (medico_id = auth.uid());

CREATE POLICY "Doctors can update own consultations"
  ON consultas
  FOR UPDATE
  TO authenticated
  USING (medico_id = auth.uid());

CREATE POLICY "Doctors can delete own consultations"
  ON consultas
  FOR DELETE
  TO authenticated
  USING (medico_id = auth.uid());

-- Create policies for anamnese_dados
CREATE POLICY "Doctors can read own anamnesis data"
  ON anamnese_dados
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM consultas
      WHERE consultas.id = anamnese_dados.consulta_id
      AND consultas.medico_id = auth.uid()
    )
  );

CREATE POLICY "Doctors can insert own anamnesis data"
  ON anamnese_dados
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM consultas
      WHERE consultas.id = anamnese_dados.consulta_id
      AND consultas.medico_id = auth.uid()
    )
  );

CREATE POLICY "Doctors can update own anamnesis data"
  ON anamnese_dados
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM consultas
      WHERE consultas.id = anamnese_dados.consulta_id
      AND consultas.medico_id = auth.uid()
    )
  );

CREATE POLICY "Doctors can delete own anamnesis data"
  ON anamnese_dados
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM consultas
      WHERE consultas.id = anamnese_dados.consulta_id
      AND consultas.medico_id = auth.uid()
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_pacientes_medico_id ON pacientes(medico_id);
CREATE INDEX IF NOT EXISTS idx_consultas_medico_id ON consultas(medico_id);
CREATE INDEX IF NOT EXISTS idx_consultas_paciente_id ON consultas(paciente_id);
CREATE INDEX IF NOT EXISTS idx_anamnese_dados_consulta_id ON anamnese_dados(consulta_id);
CREATE INDEX IF NOT EXISTS idx_anamnese_dados_categoria ON anamnese_dados(categoria);