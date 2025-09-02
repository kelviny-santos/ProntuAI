import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { Consulta } from '@/types/database';
import {
  Calendar,
  Users,
  Clock,
  CheckCircle,
  Activity,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react-native';
import { Alert } from 'react-native';
import { router } from 'expo-router';

interface DashboardStats {
  consultasAgendadas: number;
  consultasRealizadas: number;
  pacientesAtivos: number;
  consultasEmAndamento: number;
}

interface CalendarDay {
  day: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  hasConsultas: boolean;
  consultasCount: number;
  date: Date;
}

import ProfileModal from '@/components/ProfileModal';
import AppointmentModal from '@/components/AppointmentModal';

export default function HomeScreen() {
  const [stats, setStats] = useState<DashboardStats>({
    consultasAgendadas: 0,
    consultasRealizadas: 0,
    pacientesAtivos: 0,
    consultasEmAndamento: 0,
  });
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarDays, setCalendarDays] = useState<CalendarDay[]>([]);
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { userProfile, signOut } = useAuth();
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const fetchDashboardData = async () => {
    try {
      // Fetch consultations
      const { data: consultasData, error: consultasError } = await supabase
        .from('consultas')
        .select(`
          *,
          paciente:pacientes(*)
        `)
        .order('data_consulta', { ascending: false });

      if (consultasError) throw consultasError;
      setConsultas(consultasData || []);

      // Fetch patients count
      const { count: pacientesCount, error: pacientesError } = await supabase
        .from('pacientes')
        .select('*', { count: 'exact', head: true });

      if (pacientesError) throw pacientesError;

      // Calculate stats
      const hoje = new Date();
      const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
      const fimMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);

      const consultasDoMes = consultasData?.filter(c => {
        const dataConsulta = new Date(c.data_consulta);
        return dataConsulta >= inicioMes && dataConsulta <= fimMes;
      }) || [];

      setStats({
        consultasAgendadas: consultasDoMes.filter(c => 
          c.status === 'em_andamento' && c.observacoes?.startsWith('AGENDAMENTO')
        ).length,
        consultasRealizadas: consultasDoMes.filter(c => c.status === 'finalizada').length,
        pacientesAtivos: pacientesCount || 0,
        consultasEmAndamento: consultasData?.filter(c => 
          c.status === 'em_andamento' && !c.observacoes?.startsWith('AGENDAMENTO')
        ).length || 0,
      });

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const generateCalendar = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    const days: CalendarDay[] = [];
    const today = new Date();

    for (let i = 0; i < 42; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      
      const consultasNoDia = consultas.filter(c => {
        const consultaDate = new Date(c.data_consulta);
        return consultaDate.toDateString() === date.toDateString();
      });

      days.push({
        day: date.getDate(),
        isCurrentMonth: date.getMonth() === month,
        isToday: date.toDateString() === today.toDateString(),
        hasConsultas: consultasNoDia.length > 0,
        consultasCount: consultasNoDia.length,
        date: new Date(date),
      });
    }

    setCalendarDays(days);
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    generateCalendar();
  }, [currentDate, consultas]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  const getMonthName = (date: Date) => {
    return date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    newDate.setMonth(currentDate.getMonth() + (direction === 'next' ? 1 : -1));
    setCurrentDate(newDate);
  };

  const handleDayPress = (day: CalendarDay) => {
    if (!day.isCurrentMonth) return;
    
    if (day.hasConsultas) {
      // Se tem consultas, mostrar opções: ver consultas ou agendar nova
      Alert.alert(
        'Opções',
        'O que você gostaria de fazer?',
        [
          {
            text: 'Ver Consultas',
            onPress: () => router.push('/(tabs)/history'),
          },
          {
            text: 'Agendar Nova',
            onPress: () => {
              setSelectedDate(day.date);
              setShowAppointmentModal(true);
            },
          },
          {
            text: 'Cancelar',
            style: 'cancel',
          },
        ]
      );
    } else {
      // Se não tem consultas, abrir diretamente o modal de agendamento
      setSelectedDate(day.date);
      setShowAppointmentModal(true);
    }
  };

  const renderStatCard = (title: string, value: number, icon: any, color: string) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={styles.statHeader}>
        <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
          {React.createElement(icon, { size: 20, color })}
        </View>
        <Text style={styles.statValue}>{value}</Text>
      </View>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );

  const renderCalendarDay = (day: CalendarDay, index: number) => (
    <TouchableOpacity
      key={index}
      style={[
        styles.calendarDay,
        !day.isCurrentMonth && styles.calendarDayInactive,
        day.isToday && styles.calendarDayToday,
        day.hasConsultas && styles.calendarDayWithConsultas,
      ]}
      onPress={() => handleDayPress(day)}
      disabled={!day.isCurrentMonth}
    >
      <Text style={[
        styles.calendarDayText,
        !day.isCurrentMonth && styles.calendarDayTextInactive,
        day.isToday && styles.calendarDayTextToday,
        day.hasConsultas && styles.calendarDayTextWithConsultas,
      ]}>
        {day.day}
      </Text>
      {day.hasConsultas && (
        <View style={styles.consultaIndicator}>
          <Text style={styles.consultaIndicatorText}>{day.consultasCount}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              {getGreeting()}, Dr. {userProfile?.nome?.split(' ')[0] || 'Doutor'}
            </Text>
            <Text style={styles.subtitle}>Painel de controle</Text>
          </View>
          <TouchableOpacity
            style={styles.profileAvatar}
            onPress={() => setShowProfileModal(true)}
            activeOpacity={0.7}
          >
            <Text style={styles.profileInitials}>
              {userProfile?.nome?.split(' ').map(n => n[0]).join('') || 'D'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Statistics Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statsRow}>
            {renderStatCard('Agendadas', stats.consultasAgendadas, Clock, '#f59e0b')}
            {renderStatCard('Realizadas', stats.consultasRealizadas, CheckCircle, '#10b981')}
          </View>
          <View style={styles.statsRow}>
            {renderStatCard('Pacientes', stats.pacientesAtivos, Users, '#5CBDB2')}
            {renderStatCard('Em Andamento', stats.consultasEmAndamento, Activity, '#ef4444')}
          </View>
        </View>

        {/* Calendar Section */}
        <View style={styles.calendarSection}>
          <View style={styles.calendarHeader}>
            <TouchableOpacity 
              style={styles.calendarNavButton}
              onPress={() => navigateMonth('prev')}
            >
              <ChevronLeft size={20} color="#64748b" />
            </TouchableOpacity>
            
            <Text style={styles.calendarTitle}>
              {getMonthName(currentDate)}
            </Text>
            
            <TouchableOpacity 
              style={styles.calendarNavButton}
              onPress={() => navigateMonth('next')}
            >
              <ChevronRight size={20} color="#64748b" />
            </TouchableOpacity>
          </View>

          {/* Calendar Grid */}
          <View style={styles.calendarContainer}>
            {/* Week Days Header */}
            <View style={styles.weekDaysContainer}>
              {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((day, index) => (
                <Text key={index} style={styles.weekDayText}>{day}</Text>
              ))}
            </View>

            {/* Calendar Days */}
            <View style={styles.calendarGrid}>
              {calendarDays.map(renderCalendarDay)}
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity 
            style={styles.quickActionButton}
            onPress={() => router.push('/(tabs)/new-consultation')}
          >
            <Activity size={20} color="#5CBDB2" />
            <Text style={styles.quickActionText}>Nova Consulta</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.quickActionButton}
            onPress={() => router.push('/(tabs)/patients')}
          >
            <Users size={20} color="#5CBDB2" />
            <Text style={styles.quickActionText}>Ver Pacientes</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      <ProfileModal
        visible={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        medico={{
          nome: userProfile?.nome || '',
          email: userProfile?.email || '',
          crm: userProfile?.crm,
          especialidade: userProfile?.especialidade,
          statusAssinatura: 'free', // TODO: buscar status real do banco
          dataCadastro: userProfile?.created_at
            ? new Date(userProfile.created_at).toLocaleDateString('pt-BR')
            : undefined,
        }}
        onLogout={signOut}
        onPagar={() => {
          // Redirecionar para checkout externo ou abrir modal de pagamento
          // Exemplo: Linking.openURL('https://pagamento.exemplo.com');
          Alert.alert('Pagamento', 'Redirecionar para checkout de pagamento');
        }}
      />
      <AppointmentModal
        visible={showAppointmentModal}
        onClose={() => setShowAppointmentModal(false)}
        selectedDate={selectedDate}
        onAppointmentCreated={() => {
          setShowAppointmentModal(false);
          fetchDashboardData(); // Recarregar dados para atualizar calendário
        }}
      />
    </SafeAreaView>
  );
}

const { width } = Dimensions.get('window');
const calendarDaySize = (width - 48 - 24) / 7; // 48 for margins, 24 for gaps

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  greeting: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#1e293b',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#64748b',
  },
  profileAvatar: {
    width: 48,
    height: 48,
    backgroundColor: '#5CBDB2',
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInitials: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: '#ffffff',
  },
  statsContainer: {
    padding: 24,
    gap: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: '#1e293b',
  },
  statTitle: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#64748b',
  },
  calendarSection: {
    backgroundColor: '#ffffff',
    marginHorizontal: 24,
    marginBottom: 24,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  calendarNavButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
  },
  calendarTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#1e293b',
    textTransform: 'capitalize',
  },
  calendarContainer: {
    gap: 8,
  },
  weekDaysContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8,
  },
  weekDayText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: '#64748b',
    textAlign: 'center',
    width: calendarDaySize,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 2,
  },
  calendarDay: {
    width: calendarDaySize,
    height: calendarDaySize,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    position: 'relative',
  },
  calendarDayInactive: {
    opacity: 0.3,
  },
  calendarDayToday: {
    backgroundColor: '#5CBDB2',
  },
  calendarDayWithConsultas: {
    backgroundColor: '#fef3c7',
    borderWidth: 1,
    borderColor: '#f59e0b',
  },
  calendarDayText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#1e293b',
  },
  calendarDayTextInactive: {
    color: '#94a3b8',
  },
  calendarDayTextToday: {
    color: '#ffffff',
    fontFamily: 'Inter-Bold',
  },
  calendarDayTextWithConsultas: {
    color: '#92400e',
    fontFamily: 'Inter-SemiBold',
  },
  consultaIndicator: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 16,
    height: 16,
    backgroundColor: '#f59e0b',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  consultaIndicatorText: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: '#ffffff',
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingBottom: 24,
    gap: 12,
  },
  quickActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 8,
  },
  quickActionText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#5CBDB2',
  },
});
