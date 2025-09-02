import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Paciente } from '@/types/database';
import { User, Calendar, Phone } from 'lucide-react-native';

interface PatientHeaderProps {
  paciente: Paciente;
}

export default function PatientHeader({ paciente }: PatientHeaderProps) {
  const calcularIdade = (dataNascimento?: string) => {
    if (!dataNascimento) return null;
    const hoje = new Date();
    const nascimento = new Date(dataNascimento);
    let idade = hoje.getFullYear() - nascimento.getFullYear();
    const m = hoje.getMonth() - nascimento.getMonth();
    if (m < 0 || (m === 0 && hoje.getDate() < nascimento.getDate())) {
      idade--;
    }
    return idade;
  };

  const idade = paciente.idade || calcularIdade(paciente.data_nascimento);

  return (
    <View style={styles.container}>
      <View style={styles.avatarContainer}>
        <User size={32} color="#64748b" />
      </View>
      
      <View style={styles.infoContainer}>
        <Text style={styles.nome}>{paciente.nome}</Text>
        
        <View style={styles.detailsRow}>
          {idade && (
            <View style={styles.detailItem}>
              <Calendar size={14} color="#64748b" />
              <Text style={styles.detailText}>{idade} anos</Text>
            </View>
          )}
          
          {paciente.sexo && (
            <View style={styles.detailItem}>
              <User size={14} color="#64748b" />
              <Text style={styles.detailText}>
                {paciente.sexo === 'M' ? 'Masculino' : 
                 paciente.sexo === 'F' ? 'Feminino' : 'Outro'}
              </Text>
            </View>
          )}
          
          {paciente.telefone && (
            <View style={styles.detailItem}>
              <Phone size={14} color="#64748b" />
              <Text style={styles.detailText}>{paciente.telefone}</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    margin: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  avatarContainer: {
    width: 64,
    height: 64,
    backgroundColor: '#e3f2fd',
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  infoContainer: {
    flex: 1,
  },
  nome: {
    fontSize: 20,
    fontFamily: 'Inter-SemiBold',
    color: '#1e293b',
    marginBottom: 8,
  },
  detailsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#64748b',
  },
});