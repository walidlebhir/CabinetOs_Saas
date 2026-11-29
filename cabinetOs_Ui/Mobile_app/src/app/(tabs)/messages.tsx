import { useFocusEffect } from 'expo-router';
import { Bell, FileCheck2 } from 'lucide-react-native';
import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator, Alert, AppState, RefreshControl, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MedosButton } from '@/components/medos-button';
import { Colors, MedosColors } from '@/constants/theme';
import { useTabContentBottomPadding } from '@/hooks/use-tab-content-padding';
import { getApiErrorMessage } from '@/lib/api';
import {
  deciderDemande, getDemandesDossiers, getNotifications, lireNotification,
  type DemandeDossier, type PatientNotification,
} from '@/services/dossier/api';
import { useThemeStore } from '@/store/theme-store';

export default function MessagesScreen() {
  const colors = Colors[useThemeStore((state) => state.mode)];
  const bottomPadding = useTabContentBottomPadding();
  const [demandes, setDemandes] = useState<DemandeDossier[]>([]);
  const [notifications, setNotifications] = useState<PatientNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const sequence = useRef(0);

  const charger = useCallback(async () => {
    const current = ++sequence.current;
    try {
      const [requests, notices] = await Promise.all([getDemandesDossiers(), getNotifications()]);
      if (current === sequence.current) {
        setDemandes(requests);
        setNotifications(notices);
        setError(null);
      }
    } catch (cause) {
      if (current === sequence.current) setError(getApiErrorMessage(cause));
    } finally {
      if (current === sequence.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useFocusEffect(useCallback(() => {
    void charger();
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') void charger();
    }, 30000);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void charger();
    });
    return () => {
      sequence.current++;
      clearInterval(timer);
      subscription.remove();
    };
  }, [charger]));

  async function decider(demande: DemandeDossier, accepter: boolean) {
    if (busy !== null) return;
    setBusy(demande.id);
    try {
      const result = await deciderDemande(demande.id, accepter);
      // Remove the actions immediately, even if refreshing the list subsequently fails.
      sequence.current++;
      setDemandes((items) => items.map((item) => item.id === result.id ? result : item));
      Alert.alert(accepter ? 'Dossier confirmé' : 'Demande refusée',
        accepter ? 'Le dossier est rattaché à votre compte patient.' : 'Le dossier ne sera pas rattaché à votre compte.');
      await charger();
    } catch (cause) {
      Alert.alert('Demande non traitée', getApiErrorMessage(cause));
      await charger();
    } finally {
      setBusy(null);
    }
  }

  async function marquerLue(notification: PatientNotification) {
    setBusy(String(notification.id));
    try {
      await lireNotification(notification.id);
      setNotifications((items) => items.map((item) => item.id === notification.id ? { ...item, lu: true } : item));
    } catch (cause) {
      Alert.alert('Erreur', getApiErrorMessage(cause));
    } finally {
      setBusy(null);
    }
  }

  const pending = demandes.filter((item) => item.statut === 'EN_ATTENTE');
  const finished = demandes.filter((item) => item.statut !== 'EN_ATTENTE');

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: bottomPadding }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => {
          setRefreshing(true);
          void charger();
        }} tintColor={MedosColors.teal} />}>
        <View style={styles.heading}>
          <Bell size={25} color={colors.text} />
          <Text style={[styles.title, { color: colors.text }]}>Notifications</Text>
        </View>
        <Text style={{ color: colors.textSecondary }}>
          Confirmez les dossiers proposés par votre médecin depuis votre compte patient.
        </Text>
        {loading && <ActivityIndicator color={MedosColors.teal} />}
        {error && <View accessibilityRole="alert" style={styles.error}>
          <Text style={{ color: '#B42318' }}>{error}</Text>
          <MedosButton title="Réessayer" size="small" variant="outline" onPress={() => void charger()} />
        </View>}

        <Text style={[styles.section, { color: colors.text }]}>Demandes à confirmer ({pending.length})</Text>
        {!loading && !error && pending.length === 0 && (
          <Text style={{ color: colors.textSecondary }}>Aucune demande en attente.</Text>
        )}
        {pending.map((demande) => (
          <View key={demande.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <FileCheck2 size={22} color={MedosColors.teal} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>Dr {demande.medecin}</Text>
            <Text style={{ color: colors.textSecondary }}>{demande.cabinet ?? 'Cabinet médical'}</Text>
            <Text style={[styles.body, { color: colors.textSecondary }]}>
              Ce médecin souhaite rattacher un dossier médical à votre compte. Vérifiez son identité avant de confirmer.
            </Text>
            <View style={styles.actions}>
              <MedosButton title="Accepter" size="small" disabled={busy !== null}
                loading={busy === demande.id} onPress={() => void decider(demande, true)} style={styles.action} />
              <MedosButton title="Refuser" size="small" variant="outline" disabled={busy !== null}
                onPress={() => void decider(demande, false)} style={styles.action} />
            </View>
          </View>
        ))}

        {finished.length > 0 && <Text style={[styles.section, { color: colors.text }]}>Demandes traitées</Text>}
        {finished.map((demande) => (
          <View key={demande.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Dr {demande.medecin}</Text>
            <Text style={{ color: colors.textSecondary }}>
              {demande.statut === 'ACCEPTEE' ? 'Rattachement accepté' : 'Rattachement refusé'}
            </Text>
          </View>
        ))}

        <Text style={[styles.section, { color: colors.text }]}>Vos notifications</Text>
        {!loading && !error && notifications.length === 0 && <Text style={{ color: colors.textSecondary }}>Aucune notification.</Text>}
        {notifications.map((notification) => (
          <View key={notification.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              {!notification.lu ? '• ' : ''}{notification.titre}
            </Text>
            <Text style={[styles.body, { color: colors.textSecondary }]}>{notification.message}</Text>
            {notification.dateEnvoi && <Text style={[styles.date, { color: colors.textSecondary }]}>
              {new Date(notification.dateEnvoi).toLocaleString('fr-FR')}
            </Text>}
            {!notification.lu && <MedosButton title="Marquer comme lue" size="small" variant="soft"
              disabled={busy !== null} onPress={() => void marquerLue(notification)} />}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, gap: 14 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { fontSize: 27, fontWeight: '800' },
  section: { fontSize: 17, fontWeight: '700', marginTop: 12 },
  card: { padding: 18, gap: 9, borderWidth: 1, borderRadius: 18 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  body: { fontSize: 14, lineHeight: 21 },
  date: { fontSize: 12 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 6 },
  action: { flex: 1 },
  error: { gap: 12, padding: 16, borderRadius: 12, backgroundColor: '#FEF3F2' },
});
