import React, { createContext, useContext, useState } from 'react';
import { Paciente, Consulta, AnamneseDados } from '@/types/database';
import { supabase } from '@/lib/supabase';
import { useAuth } from './AuthContext';

interface ConsultaContextType {
  pacienteAtual: Paciente | null;
  consultaAtiva: Consulta | null;
  dadosAnamnese: AnamneseDados[];
  isGravando: boolean;
  setPacienteAtual: (paciente: Paciente | null) => void;
  iniciarConsulta: (paciente: Paciente) => Promise<void>;
  finalizarConsulta: () => Promise<void>;
  setIsGravando: (gravando: boolean) => void;
  adicionarDadoAnamnese: (dado: Partial<AnamneseDados>) => Promise<void>;
  atualizarDadoAnamnese: (id: string, dado: Partial<AnamneseDados>) => Promise<void>;
}

const ConsultaContext = createContext<ConsultaContextType | undefined>(undefined);

export function ConsultaProvider({ children }: { children: React.ReactNode }) {
  const [pacienteAtual, setPacienteAtual] = useState<Paciente | null>(null);
  const [consultaAtiva, setConsultaAtiva] = useState<Consulta | null>(null);
  const [dadosAnamnese, setDadosAnamnese] = useState<AnamneseDados[]>([]);
  const [isGravando, setIsGravando] = useState(false);
  const { user } = useAuth();

  const iniciarConsulta = async (paciente: Paciente) => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('consultas')
        .insert([
          {
            medico_id: user.id,
            paciente_id: paciente.id,
            status: 'em_andamento',
          },
        ])
        .select()
        .single();

      if (error) throw error;

      setConsultaAtiva(data);
      setPacienteAtual(paciente);
      setDadosAnamnese([]);
    } catch (error) {
      console.error('Error starting consultation:', error);
      throw error;
    }
  };

  const finalizarConsulta = async () => {
    if (!consultaAtiva) return;

    try {
      const { error } = await supabase
        .from('consultas')
        .update({ status: 'finalizada' })
        .eq('id', consultaAtiva.id);

      if (error) throw error;

      setConsultaAtiva(null);
      setPacienteAtual(null);
      setDadosAnamnese([]);
      setIsGravando(false);
    } catch (error) {
      console.error('Error finishing consultation:', error);
      throw error;
    }
  };

  const adicionarDadoAnamnese = async (dado: Partial<AnamneseDados>) => {
    if (!consultaAtiva) return;

    try {
      const { data, error } = await supabase
        .from('anamnese_dados')
        .insert([
          {
            consulta_id: consultaAtiva.id,
            ...dado,
          },
        ])
        .select()
        .single();

      if (error) throw error;

      setDadosAnamnese(prev => [...prev, data]);
    } catch (error) {
      console.error('Error adding anamnesis data:', error);
      throw error;
    }
  };

  const atualizarDadoAnamnese = async (id: string, dado: Partial<AnamneseDados>) => {
    try {
      const { data, error } = await supabase
        .from('anamnese_dados')
        .update(dado)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setDadosAnamnese(prev => 
        prev.map(item => item.id === id ? { ...item, ...data } : item)
      );
    } catch (error) {
      console.error('Error updating anamnesis data:', error);
      throw error;
    }
  };

  const value = {
    pacienteAtual,
    consultaAtiva,
    dadosAnamnese,
    isGravando,
    setPacienteAtual,
    iniciarConsulta,
    finalizarConsulta,
    setIsGravando,
    adicionarDadoAnamnese,
    atualizarDadoAnamnese,
  };

  return <ConsultaContext.Provider value={value}>{children}</ConsultaContext.Provider>;
}

export function useConsulta() {
  const context = useContext(ConsultaContext);
  if (context === undefined) {
    throw new Error('useConsulta must be used within a ConsultaProvider');
  }
  return context;
}