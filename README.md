# ProntuAI - Copiloto Médico Inteligente

Um aplicativo móvel desenvolvido em React Native/Expo que funciona como um copiloto inteligente para médicos durante consultas, utilizando IA para transcrição em tempo real e análise de anamnese.

## 🚀 Funcionalidades Principais

### 📱 Dashboard do Médico
- **Painel personalizado** com saudação e estatísticas
- **Indicadores em tempo real**: consultas agendadas, realizadas, pacientes ativos
- **Calendário visual** com consultas marcadas
- **Ações rápidas** para nova consulta e gerenciamento de pacientes

### 👥 Gerenciamento de Pacientes
- **CRUD completo** de pacientes
- **Busca em tempo real** por nome
- **Validação de dados** (telefone, data de nascimento)
- **Histórico de consultas** por paciente

### 🩺 Consulta Inteligente em Tempo Real
- **Gravação contínua** durante a consulta
- **Transcrição automática** com OpenAI Whisper
- **Análise em tempo real** com GPT-4o mini
- **Cards dinâmicos** que evoluem durante a conversa:
  - **Sintomas**: Identificação automática com intensidade e localização
  - **Sugestões**: Perguntas relevantes para o médico
  - **Red Flags**: Alertas importantes de saúde
  - **Medicações**: Medicamentos mencionados
  - **Alergias**: Alergias identificadas

### 📋 Histórico e Relatórios
- **Histórico completo** de consultas
- **Visualização detalhada** de anamnese por categorias
- **Geração de relatórios** automática
- **Exportação e compartilhamento** de dados

## 🛠️ Tecnologias Utilizadas

### Frontend
- **React Native** com Expo
- **TypeScript** para tipagem segura
- **Expo Router** para navegação
- **Lucide React Native** para ícones
- **React Native Safe Area Context** para layout

### Backend & Database
- **Supabase** para backend-as-a-service
- **PostgreSQL** com Row Level Security (RLS)
- **Autenticação** integrada com Supabase Auth
- **Migrações** automatizadas

### Inteligência Artificial
- **OpenAI Whisper** para transcrição de áudio
- **GPT-4o mini** para análise de texto e extração de dados
- **Processamento em tempo real** a cada 3 segundos
- **Análise incremental** com contexto completo

## 📊 Arquitetura do Banco de Dados

```sql
usuarios (médicos)
├── id (uuid, PK)
├── email (text, unique)
├── nome (text)
├── crm (text, optional)
└── especialidade (text, optional)

pacientes
├── id (uuid, PK)
├── medico_id (uuid, FK → usuarios.id)
├── nome (text)
├── idade (integer, optional)
├── data_nascimento (date, optional)
├── sexo (text, M/F/O)
├── telefone (text, optional)
└── observacoes (text, optional)

consultas
├── id (uuid, PK)
├── medico_id (uuid, FK → usuarios.id)
├── paciente_id (uuid, FK → pacientes.id)
├── data_consulta (timestamp)
├── status (text: em_andamento/finalizada/cancelada)
├── duracao_gravacao (integer)
├── arquivo_audio_url (text, optional)
└── observacoes (text, optional)

anamnese_dados
├── id (uuid, PK)
├── consulta_id (uuid, FK → consultas.id)
├── categoria (text: identificacao/queixa_principal/hda/hpp/etc.)
├── conteudo (text)
├── status (text: pendente/confirmado/revisao)
└── confianca (decimal, 0.00-1.00)
```

## 🔧 Configuração do Projeto

### Pré-requisitos
- Node.js 18+
- Expo CLI
- Conta Supabase
- Conta OpenAI

### Instalação

1. **Clone o repositório**
```bash
git clone https://github.com/kelviny-santos/ProntuAI.git
cd ProntuAI
```

2. **Instale as dependências**
```bash
npm install
```

3. **Configure as variáveis de ambiente**
```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas credenciais:
```env
EXPO_PUBLIC_SUPABASE_URL=sua_url_supabase
EXPO_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anonima_supabase
OPENAI_API_KEY=sua_chave_openai
```

4. **Configure o banco de dados**
```bash
# Execute a migração no Supabase
# Arquivo: supabase/migrations/20250902143112_mute_mud.sql
```

5. **Execute o projeto**
```bash
npx expo start
```

## 📱 Estrutura do Aplicativo

### Navegação Principal
- **Consultas** (Home) - Dashboard com estatísticas e calendário
- **Pacientes** - Gerenciamento de pacientes
- **Nova Consulta** - Seleção de paciente e início de consulta
- **Histórico** - Consultas realizadas

### Telas Especiais
- **Consulta Ativa** (`/consultation`) - Copiloto em tempo real
- **Detalhes da Consulta** (`/consultation-details`) - Visualização completa

## 🤖 Integração com IA

### OpenAI Whisper
- **Transcrição em tempo real** de áudio para texto
- **Suporte ao português** brasileiro
- **Processamento contínuo** a cada 3 segundos

### GPT-4o mini
- **Análise incremental** do texto da consulta
- **Extração estruturada** de dados médicos
- **Geração de sugestões** contextuais
- **Identificação de red flags** automática

### Prompt
