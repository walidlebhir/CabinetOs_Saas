import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  FileText,
  FolderOpen,
  Paperclip,
  ShieldCheck,
  X,
} from 'lucide-react-native';

import { ScreenStatusBar } from '@/components/screen-status-bar';
import { API_BASE_URL } from '@/config/api';
import { Colors, MedosColors, Radius, Shadows } from '@/constants/theme';
import { getApiErrorMessage } from '@/lib/api';
import { goBackOrReplace } from '@/lib/navigation';
import {
  deciderDemande,
  getDemandesDossiers,
  getMesDossiers,
  type DemandeDossier,
} from '@/services/dossier/api';
import { useThemeStore } from '@/store/theme-store';
import type { DocumentMedical, DossierMedical } from '@/types/dossier';

const PAGE_SIZE = 10;

const STATUS_LABELS: Record<DemandeDossier['statut'], string> = {
  EN_ATTENTE: 'En attente de votre décision',
  ACCEPTEE: 'Acceptée',
  REFUSEE: 'Refusée',
};

function formatDate(value: string | null): string {
  if (!value) return 'Date non renseignée';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatSize(bytes: number | null): string {
  if (bytes === null || bytes === undefined) return '';
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

function resolveUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

async function openDocument(document: DocumentMedical) {
  try {
    await Linking.openURL(resolveUrl(document.url));
  } catch {
    Alert.alert('Document indisponible', 'Impossible d’ouvrir ce document.');
  }
}

function doctorName(dossier: DossierMedical): string {
  const parts = [dossier.prenomMedecin, dossier.nomMedecin].filter(Boolean);
  return parts.length > 0 ? `Dr ${parts.join(' ')}` : 'Consultation médicale';
}

function InfoBlock({ label, value }: { label: string; value: string | null }) {
  const mode = useThemeStore((state) => state.mode);
  const colors = Colors[mode];

  return (
    <View style={styles.infoBlock}>
      <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[styles.infoValue, { color: colors.text }]}>{value || 'Non renseigné'}</Text>
    </View>
  );
}

export default function MesDossiersScreen() {
  const mode = useThemeStore((state) => state.mode);
  const isDark = mode === 'dark';
  const colors = Colors[mode];

  const [demandes, setDemandes] = useState<DemandeDossier[]>([]);
  const [dossiers, setDossiers] = useState<DossierMedical[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  const load = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const [demandesData, dossiersData] = await Promise.all([
        getDemandesDossiers(),
        getMesDossiers(0, PAGE_SIZE),
      ]);
      setDemandes(demandesData);
      setDossiers(dossiersData.content);
      setPage(dossiersData.page);
      setTotalPages(dossiersData.totalPages);
    } catch (cause) {
      setError(getApiErrorMessage(cause));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([getDemandesDossiers(), getMesDossiers(0, PAGE_SIZE)])
      .then(([demandesData, dossiersData]) => {
        if (!active) return;
        setDemandes(demandesData);
        setDossiers(dossiersData.content);
        setPage(dossiersData.page);
        setTotalPages(dossiersData.totalPages);
      })
      .catch((cause: unknown) => {
        if (active) setError(getApiErrorMessage(cause));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function loadMore() {
    if (loadingMore || page + 1 >= totalPages) return;
    setLoadingMore(true);
    try {
      const data = await getMesDossiers(page + 1, PAGE_SIZE);
      setDossiers((current) => [...current, ...data.content]);
      setPage(data.page);
      setTotalPages(data.totalPages);
    } catch (cause) {
      Alert.alert('Erreur', getApiErrorMessage(cause));
    } finally {
      setLoadingMore(false);
    }
  }

  async function decider(demande: DemandeDossier, accepter: boolean) {
    setBusy(demande.id);
    try {
      await deciderDemande(demande.id, accepter);
      setDemandes(await getDemandesDossiers());
      if (accepter) await load(true);
      Alert.alert(
        'Demande traitée',
        accepter
          ? 'Le dossier est maintenant rattaché à votre compte.'
          : 'La demande a été refusée.'
      );
    } catch (cause) {
      Alert.alert('Erreur', getApiErrorMessage(cause));
    } finally {
      setBusy(null);
    }
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <ScreenStatusBar style={isDark ? 'light' : 'dark'} />
      <View style={styles.hero}>
        <View style={styles.heroGlow} />
        <View style={styles.heroTop}>
          <Pressable
            onPress={() => goBackOrReplace('/accueil')}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
            hitSlop={8}>
            <ArrowLeft size={20} color="#FFFFFF" strokeWidth={2.2} />
          </Pressable>
          <Text style={styles.heroTitle}>Mes dossiers médicaux</Text>
          <View style={styles.backButton} />
        </View>
        <View style={styles.heroCopy}>
          <View style={styles.heroIcon}>
            <FolderOpen size={22} color="#FFFFFF" strokeWidth={1.9} />
          </View>
          <Text style={styles.heroSubtitle}>
            Retrouvez vos consultations, vos documents et les demandes de rattachement de vos médecins.
          </Text>
        </View>
      </View>

      <ScrollView
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void load(true)}
            tintColor={MedosColors.teal}
          />
        }>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
            !isDark && Shadows.card,
          ]}>
          <View style={styles.cardHeader}>
            <View>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Demandes de rattachement</Text>
              <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
                Vérifiez le nom du médecin avant de répondre.
              </Text>
            </View>
            <View style={[styles.countBadge, { backgroundColor: colors.backgroundElement }]}>
              <Text style={[styles.countText, { color: colors.textSecondary }]}>{demandes.length}</Text>
            </View>
          </View>

          {demandes.length === 0 ? (
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Vous n’avez aucune demande en attente.
            </Text>
          ) : (
            demandes.map((demande) => (
              <View
                key={demande.id}
                style={[styles.demandeRow, { borderTopColor: colors.border }]}>
                <View style={styles.demandeCopy}>
                  <Text style={[styles.demandeName, { color: colors.text }]} numberOfLines={1}>
                    Dr {demande.medecin}
                  </Text>
                  <Text style={[styles.demandeMeta, { color: colors.textSecondary }]} numberOfLines={1}>
                    {demande.cabinet ?? 'Cabinet médical'} · {formatDate(demande.createdAt)}
                  </Text>
                  <Text
                    style={[
                      styles.demandeStatus,
                      {
                        color:
                          demande.statut === 'ACCEPTEE'
                            ? MedosColors.success
                            : demande.statut === 'REFUSEE'
                              ? MedosColors.danger
                              : MedosColors.tealDark,
                      },
                    ]}>
                    {STATUS_LABELS[demande.statut]}
                  </Text>
                </View>
                {demande.statut === 'EN_ATTENTE' ? (
                  <View style={styles.demandeActions}>
                    <Pressable
                      onPress={() => void decider(demande, false)}
                      disabled={busy !== null}
                      style={({ pressed }) => [
                        styles.actionButton,
                        styles.refuseButton,
                        { borderColor: colors.border },
                        pressed && styles.pressed,
                        busy !== null && styles.disabled,
                      ]}>
                      <X size={14} color={MedosColors.danger} strokeWidth={2.4} />
                    </Pressable>
                    <Pressable
                      onPress={() => void decider(demande, true)}
                      disabled={busy !== null}
                      style={({ pressed }) => [
                        styles.actionButton,
                        styles.acceptButton,
                        pressed && styles.pressed,
                        busy !== null && styles.disabled,
                      ]}>
                      {busy === demande.id ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <Check size={15} color="#FFFFFF" strokeWidth={2.6} />
                      )}
                    </Pressable>
                  </View>
                ) : null}
              </View>
            ))
          )}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Dossiers rattachés</Text>
          {!loading ? (
            <Text style={[styles.sectionCount, { color: colors.textSecondary }]}>
              {dossiers.length} dossier{dossiers.length > 1 ? 's' : ''}
            </Text>
          ) : null}
        </View>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color={MedosColors.teal} />
            <Text style={[styles.centerText, { color: colors.textSecondary }]}>
              Chargement de vos dossiers…
            </Text>
          </View>
        ) : error && dossiers.length === 0 ? (
          <View style={styles.loadingBox}>
            <Text style={[styles.centerText, { color: MedosColors.danger }]}>{error}</Text>
            <Pressable onPress={() => void load(true)} style={styles.retryButton}>
              <Text style={styles.retryText}>Réessayer</Text>
            </Pressable>
          </View>
        ) : dossiers.length === 0 ? (
          <View
            style={[
              styles.card,
              styles.emptyCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.backgroundElement }]}>
              <FileText size={24} color={MedosColors.teal} strokeWidth={1.8} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>Aucun dossier disponible</Text>
            <Text style={[styles.centerText, { color: colors.textSecondary }]}>
              Les dossiers apparaîtront ici après acceptation d’une demande de rattachement.
            </Text>
          </View>
        ) : (
          dossiers.map((dossier) => {
            const isOpen = expanded === dossier.id;
            const documents = dossier.documents ?? [];
            return (
              <View
                key={dossier.id}
                style={[
                  styles.card,
                  { backgroundColor: colors.card, borderColor: colors.border },
                  !isDark && Shadows.card,
                ]}>
                <Pressable
                  onPress={() => setExpanded(isOpen ? null : dossier.id)}
                  style={({ pressed }) => [styles.dossierHeader, pressed && styles.pressed]}>
                  <View style={[styles.dossierIcon, { backgroundColor: colors.backgroundElement }]}>
                    <FileText size={18} color={MedosColors.teal} strokeWidth={2} />
                  </View>
                  <View style={styles.dossierCopy}>
                    <Text style={[styles.dossierTitle, { color: colors.text }]} numberOfLines={1}>
                      {doctorName(dossier)}
                    </Text>
                    <Text style={[styles.dossierDate, { color: colors.textSecondary }]}>
                      {formatDate(dossier.dateConsultation)}
                      {documents.length > 0 ? ` · ${documents.length} document${documents.length > 1 ? 's' : ''}` : ''}
                    </Text>
                  </View>
                  <ChevronDown
                    size={18}
                    color={colors.textSecondary}
                    style={isOpen ? styles.chevronOpen : undefined}
                  />
                </Pressable>

                {isOpen ? (
                  <View style={[styles.dossierBody, { borderTopColor: colors.border }]}>
                    <InfoBlock label="Diagnostic" value={dossier.diagnostic} />
                    <InfoBlock label="Observations" value={dossier.observation} />
                    <InfoBlock label="Traitement" value={dossier.traitement} />

                    <View style={styles.documentsHeader}>
                      <Paperclip size={14} color={MedosColors.tealDark} strokeWidth={2} />
                      <Text style={styles.documentsTitle}>Documents du dossier</Text>
                    </View>
                    {documents.length === 0 ? (
                      <Text style={[styles.centerText, { color: colors.textSecondary }]}>
                        Aucun document ajouté à ce dossier.
                      </Text>
                    ) : (
                      documents.map((document) => (
                        <Pressable
                          key={document.id}
                          onPress={() => void openDocument(document)}
                          style={({ pressed }) => [
                            styles.documentRow,
                            { backgroundColor: colors.backgroundElement },
                            pressed && styles.pressed,
                          ]}>
                          <View style={styles.documentIcon}>
                            <FileText size={15} color={MedosColors.tealDark} strokeWidth={2} />
                          </View>
                          <View style={styles.documentCopy}>
                            <Text style={[styles.documentName, { color: colors.text }]} numberOfLines={1}>
                              {document.nom}
                            </Text>
                            <Text style={[styles.documentMeta, { color: colors.textSecondary }]}>
                              {formatSize(document.taille)}
                              {document.createdAt ? ` · ${formatDate(document.createdAt)}` : ''}
                            </Text>
                          </View>
                          <ChevronRight size={16} color={colors.textSecondary} />
                        </Pressable>
                      ))
                    )}
                  </View>
                ) : null}
              </View>
            );
          })
        )}

        {page + 1 < totalPages ? (
          <Pressable
            onPress={() => void loadMore()}
            disabled={loadingMore}
            style={({ pressed }) => [
              styles.loadMoreButton,
              { borderColor: colors.border, backgroundColor: colors.card },
              pressed && styles.pressed,
            ]}>
            {loadingMore ? (
              <ActivityIndicator size="small" color={MedosColors.teal} />
            ) : (
              <Text style={[styles.loadMoreText, { color: MedosColors.tealDark }]}>
                Afficher plus de dossiers
              </Text>
            )}
          </Pressable>
        ) : null}

        <View style={styles.footer}>
          <ShieldCheck size={15} color={MedosColors.tealDark} strokeWidth={2} />
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            Vos dossiers et documents restent protégés et accessibles depuis votre compte.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  hero: {
    backgroundColor: MedosColors.tealDark,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: MedosColors.cyan,
    opacity: 0.16,
    top: -110,
    right: -60,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.13)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  heroCopy: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroIcon: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroSubtitle: {
    flex: 1,
    color: '#C8E8DF',
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '500',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 36,
    gap: 12,
  },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  cardSubtitle: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '500',
    marginTop: 2,
  },
  countBadge: {
    minWidth: 26,
    height: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 7,
  },
  countText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  demandeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderTopWidth: 1,
    paddingTop: 12,
    marginTop: 10,
  },
  demandeCopy: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  demandeName: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  demandeMeta: {
    fontSize: 10,
    fontWeight: '500',
  },
  demandeStatus: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 3,
  },
  demandeActions: {
    flexDirection: 'row',
    gap: 6,
  },
  actionButton: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  refuseButton: {
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  acceptButton: {
    backgroundColor: MedosColors.teal,
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.985 }],
  },
  disabled: {
    opacity: 0.5,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 2,
    paddingHorizontal: 3,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  sectionCount: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  loadingBox: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 36,
  },
  centerText: {
    fontSize: 11.5,
    lineHeight: 17,
    fontWeight: '500',
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: Radius.pill,
    backgroundColor: MedosColors.teal,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '800',
  },
  emptyCard: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 26,
  },
  emptyIcon: {
    width: 50,
    height: 50,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  emptyText: {
    fontSize: 11.5,
    lineHeight: 17,
    fontWeight: '500',
  },
  dossierHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  dossierIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dossierCopy: {
    flex: 1,
    gap: 3,
    minWidth: 0,
  },
  dossierTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  dossierDate: {
    fontSize: 10,
    fontWeight: '500',
  },
  chevronOpen: {
    transform: [{ rotate: '180deg' }],
  },
  dossierBody: {
    borderTopWidth: 1,
    marginTop: 14,
    paddingTop: 14,
    gap: 12,
  },
  infoBlock: {
    gap: 3,
  },
  infoLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '500',
  },
  documentsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  documentsTitle: {
    color: MedosColors.tealDark,
    fontSize: 10.5,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  documentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    borderRadius: Radius.sm,
    padding: 10,
  },
  documentIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: MedosColors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  documentCopy: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  documentName: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  documentMeta: {
    fontSize: 9.5,
    fontWeight: '500',
  },
  loadMoreButton: {
    minHeight: 44,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadMoreText: {
    fontSize: 12,
    fontWeight: '800',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
    marginTop: 4,
  },
  footerText: {
    flex: 1,
    fontSize: 9.5,
    lineHeight: 14,
    fontWeight: '500',
  },
});
