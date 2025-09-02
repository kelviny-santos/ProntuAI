import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { CreditCard, CheckCircle } from 'lucide-react-native';

interface PlansModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectPlan: (plan: 'free' | 'plus' | 'pro') => void;
  currentPlan: 'free' | 'plus' | 'pro';
}

const plans = [
  {
    key: 'free',
    title: 'Free',
    price: 'R$ 0/mês',
    consultas: 20,
    description: 'Acesso a até 20 consultas mensais. Ideal para quem está começando.',
    color: '#64748b',
  },
  {
    key: 'plus',
    title: 'Plus',
    price: 'R$ 250/mês',
    consultas: 40,
    description: 'Acesso a até 40 consultas mensais. Para consultórios em crescimento.',
    color: '#5CBDB2',
  },
  {
    key: 'pro',
    title: 'Pro',
    price: 'R$ 500/mês',
    consultas: 80,
    description: 'Acesso a até 80 consultas mensais. Para clínicas de alto volume.',
    color: '#10b981',
  },
];

export default function PlansModal({
  visible,
  onClose,
  onSelectPlan,
  currentPlan,
}: PlansModalProps) {
  const handleSelectPlan = (plan: 'free' | 'plus' | 'pro') => {
    onSelectPlan(plan);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
      statusBarTranslucent={true}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>Escolha seu Plano</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeText}>Fechar</Text>
            </TouchableOpacity>
          </View>

          {plans.map(plan => (
            <TouchableOpacity
              key={plan.key}
              style={[
                styles.planCard,
                currentPlan === plan.key && styles.planCardSelected,
                { borderColor: plan.color },
              ]}
              activeOpacity={0.9}
              onPress={() => onSelectPlan(plan.key as 'free' | 'plus' | 'pro')}
              disabled={currentPlan === plan.key}
            >
              <View style={styles.planHeader}>
                <Text style={[styles.planTitle, { color: plan.color }]}>{plan.title}</Text>
                {currentPlan === plan.key && (
                  <CheckCircle size={20} color={plan.color} />
                )}
              </View>
              <Text style={styles.planPrice}>{plan.price}</Text>
              <Text style={styles.planConsultas}>
                {plan.consultas} consultas/mês
              </Text>
              <Text style={styles.planDescription}>{plan.description}</Text>
              {plan.key !== 'free' && (
                <TouchableOpacity
                  style={[styles.payButton, { backgroundColor: plan.color }]}
                  onPress={() => onSelectPlan(plan.key as 'free' | 'plus' | 'pro')}
                  disabled={currentPlan === plan.key}
                >
                  <CreditCard size={18} color="#fff" />
                  <Text style={styles.payButtonText}>
                    {currentPlan === plan.key ? 'Assinatura Ativa' : 'Assinar'}
                  </Text>
                </TouchableOpacity>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(30,41,59,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContainer: {
    width: '95%',
    maxHeight: '80%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    zIndex: 1001,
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
  planCard: {
    width: '100%',
    borderWidth: 2,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    backgroundColor: '#f8fafc',
    alignItems: 'flex-start',
  },
  planCardSelected: {
    backgroundColor: '#e0f2f1',
    borderWidth: 3,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  planTitle: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
  },
  planPrice: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1e293b',
    marginBottom: 4,
  },
  planConsultas: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#64748b',
    marginBottom: 4,
  },
  planDescription: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: '#64748b',
    marginBottom: 12,
  },
  payButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginTop: 8,
    gap: 8,
  },
  payButtonText: {
    color: '#fff',
    fontSize: 15,
    fontFamily: 'Inter-SemiBold',
  },
});
