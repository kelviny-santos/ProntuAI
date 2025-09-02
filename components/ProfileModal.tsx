import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Linking,
} from 'react-native';
import PlansModal from './PlansModal';
import { User, LogOut, CreditCard } from 'lucide-react-native';
import { Alert } from 'react-native';

interface ProfileModalProps {
  visible: boolean;
  onClose: () => void;
  medico: {
    nome: string;
    email: string;
    crm?: string;
    especialidade?: string;
    statusAssinatura: 'free' | 'premium' | 'expirada';
    dataCadastro?: string;
  };
  onLogout: () => void;
  onPagar: () => void;
}

export default function ProfileModal({
  visible,
  onClose,
  medico,
  onLogout,
  onPagar,
}: ProfileModalProps) {
  const [showPlansModal, setShowPlansModal] = useState(false);

  const handleClosePlansModal = () => {
    setShowPlansModal(false);
  };

  const handleSelectPlan = (plan: 'free' | 'plus' | 'pro') => {
    setShowPlansModal(false);
    Alert.alert('Plano selecionado', `Você selecionou o plano: ${plan}`);
  };

  return (
    <>
    <Modal
      visible={visible && !showPlansModal}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
      statusBarTranslucent={true}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>Perfil do Médico</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeText}>Fechar</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.avatarContainer}>
            <User size={40} color="#5CBDB2" />
          </View>
          <Text style={styles.nome}>{medico.nome || 'Nome não informado'}</Text>
          <Text style={styles.email}>{medico.email || 'E-mail não informado'}</Text>
          <Text style={styles.info}>CRM: {medico.crm || 'Não informado'}</Text>
          <Text style={styles.info}>Especialidade: {medico.especialidade || 'Não informado'}</Text>
          <Text style={styles.info}>Desde: {medico.dataCadastro || 'Não informado'}</Text>

          <View style={styles.statusContainer}>
            <Text style={[
              styles.status,
              medico.statusAssinatura === 'premium' && styles.statusPremium,
              medico.statusAssinatura === 'expirada' && styles.statusExpirada,
            ]}>
              {medico.statusAssinatura === 'premium'
                ? 'Assinatura Ativa'
                : medico.statusAssinatura === 'expirada'
                ? 'Assinatura Expirada'
                : 'Usuário Free'}
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.payButton,
              medico.statusAssinatura === 'premium' && styles.payButtonPremium,
            ]}
            onPress={() => setShowPlansModal(true)}
            disabled={medico.statusAssinatura === 'premium'}
          >
            <CreditCard size={20} color="#fff" />
            <Text style={styles.payButtonText}>
              {medico.statusAssinatura === 'premium'
                ? 'Assinatura Ativa'
                : 'Assinar / Pagar'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.logoutButton}
            onPress={onLogout}
          >
            <LogOut size={20} color="#ef4444" />
            <Text style={styles.logoutText}>Sair</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
    <PlansModal
      visible={showPlansModal}
      onClose={() => setShowPlansModal(false)}
      onSelectPlan={(plan) => {
        setShowPlansModal(false);
        // Aqui você pode implementar a lógica de pagamento/assinatura
        Alert.alert('Plano selecionado', `Você selecionou o plano: ${plan}`);
      }}
      currentPlan={
        medico.statusAssinatura === 'premium'
          ? 'pro'
          : medico.statusAssinatura === 'expirada'
          ? 'free'
          : medico.statusAssinatura
      }
    />
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(30,41,59,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  modalContainer: {
    width: '90%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    elevation: 9,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    zIndex: 1000,
  },
  header: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#1e293b',
  },
  closeText: {
    fontSize: 16,
    color: '#5CBDB2',
    fontFamily: 'Inter-SemiBold',
  },
  avatarContainer: {
    width: 72,
    height: 72,
    backgroundColor: '#e0f2f1',
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  nome: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#1e293b',
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#64748b',
    marginBottom: 8,
  },
  info: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#64748b',
    marginBottom: 2,
  },
  statusContainer: {
    marginVertical: 12,
  },
  status: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#64748b',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statusPremium: {
    color: '#10b981',
    backgroundColor: '#d1fae5',
  },
  statusExpirada: {
    color: '#ef4444',
    backgroundColor: '#fee2e2',
  },
  payButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#5CBDB2',
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 8,
    marginBottom: 16,
    gap: 8,
  },
  payButtonPremium: {
    backgroundColor: '#10b981',
  },
  payButtonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  logoutText: {
    color: '#ef4444',
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
});
