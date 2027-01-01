import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Download } from 'lucide-react-native';
import {
  AppCard,
  AppModal,
  AppTextInput,
  Chip,
  DangerButton,
  IconButton,
  NoticeBanner,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SearchBar,
  StatusBadge,
  toneForStatus,
} from '../../components';
import { KYC_STATUSES, PAYMENT_STATES, SETTLEMENT_STATES } from '../../constants/strings';
import { billingApi } from '../../services/api/modules/billingApi';
import { saveAndShareTextFile } from '../../services/files/fileService';
import { showSnackbar, useAppDispatch } from '../../store';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { formatINR, getErrorMessage } from '../../utils';

interface LedgerRecord {
  id: string;
  projectId: string;
  milestoneId?: string;
  projectTitle: string;
  customer: string;
  seller: string;
  linkedAccountId: string;
  kycStatus: string;
  providerPaymentId: string;
  grossAmount: number;
  platformFee: number;
  sellerAmount: number;
  paymentStatus: string;
  settlementStatus: string;
  disputeReason?: string;
}

// Mirrors website Admin Payment.jsx reference dataset (clearly labeled as preview).
const SEED_RECORDS: LedgerRecord[] = [
  {
    id: 'TG-TXN-2026-000123',
    projectId: 'PRJ-1042',
    projectTitle: 'Enterprise Dashboard Build',
    customer: 'Acme Corp',
    seller: 'PixelCraft Studio',
    linkedAccountId: 'acc_preview_001',
    kycStatus: KYC_STATUSES.VERIFIED,
    providerPaymentId: 'pay_preview_123',
    grossAmount: 14700,
    platformFee: 700,
    sellerAmount: 14000,
    paymentStatus: PAYMENT_STATES.PAYMENT_CAPTURED,
    settlementStatus: SETTLEMENT_STATES.SELLER_PAYMENT_ON_HOLD,
  },
  {
    id: 'TG-TXN-2026-000122',
    projectId: 'PRJ-1031',
    projectTitle: 'Mobile Design System',
    customer: 'Nova Systems',
    seller: 'Aarav Menon',
    linkedAccountId: 'acc_preview_002',
    kycStatus: KYC_STATUSES.VERIFIED,
    providerPaymentId: 'pay_preview_122',
    grossAmount: 6400,
    platformFee: 400,
    sellerAmount: 6000,
    paymentStatus: PAYMENT_STATES.PAYMENT_CAPTURED,
    settlementStatus: SETTLEMENT_STATES.SELLER_SETTLED,
  },
  {
    id: 'TG-TXN-2026-000119',
    projectId: 'PRJ-1019',
    projectTitle: 'API Security Audit',
    customer: 'Vertex Labs',
    seller: 'SecureOps Guild',
    linkedAccountId: 'acc_preview_003',
    kycStatus: KYC_STATUSES.PENDING,
    providerPaymentId: 'pay_preview_119',
    grossAmount: 10500,
    platformFee: 500,
    sellerAmount: 10000,
    paymentStatus: PAYMENT_STATES.PAYMENT_CAPTURED,
    settlementStatus: SETTLEMENT_STATES.DISPUTE_OPEN,
    disputeReason: 'Deliverable scope clarification requested by client.',
  },
];

const EXCEPTIONS = [
  { id: 'EXC-01', title: 'Seller KYC Pending Hold', detail: 'TG-TXN-2026-000119 settlement blocked until KYC verified.' },
  { id: 'EXC-02', title: 'Webhook Retry Queue', detail: 'Monitor settlement webhook reconciliation.' },
];

const TABS = [
  { id: 'payments', label: 'All Payments' },
  { id: 'disputes', label: 'Disputes' },
  { id: 'reconciliation', label: 'Reconciliation' },
  { id: 'audit', label: 'Audit Log' },
] as const;

export const AdminEscrowLedgerScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const [tab, setTab] = useState<string>('payments');
  const [search, setSearch] = useState('');
  const [records, setRecords] = useState<LedgerRecord[]>(SEED_RECORDS);
  const [auditLog, setAuditLog] = useState<Array<{ id: string; action: string; detail: string; at: string }>>([
    { id: 'AUD-101', action: 'PAYMENT_CAPTURED', detail: 'TG-TXN-2026-000123 captured (preview)', at: new Date().toISOString() },
  ]);

  const [actionModal, setActionModal] = useState<{ type: 'release' | 'refund'; record: LedgerRecord } | null>(null);
  const [reason, setReason] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);

  const visibleRecords = records
    .filter((r) => (tab === 'disputes' ? r.settlementStatus === SETTLEMENT_STATES.DISPUTE_OPEN : true))
    .filter((r) => {
      if (!search.trim()) {
        return true;
      }
      const q = search.toLowerCase();
      return (
        r.id.toLowerCase().includes(q) ||
        r.projectTitle.toLowerCase().includes(q) ||
        r.customer.toLowerCase().includes(q) ||
        r.seller.toLowerCase().includes(q)
      );
    });

  const handleExportCsv = async () => {
    const header = 'id,projectId,projectTitle,customer,seller,kycStatus,grossAmount,platformFee,sellerAmount,paymentStatus,settlementStatus';
    const rows = records.map((r) =>
      [r.id, r.projectId, `"${r.projectTitle}"`, `"${r.customer}"`, `"${r.seller}"`, r.kycStatus, r.grossAmount, r.platformFee, r.sellerAmount, r.paymentStatus, r.settlementStatus].join(','),
    );
    try {
      await saveAndShareTextFile({
        filename: 'techguild-finance-reconciliation.csv',
        content: [header, ...rows].join('\n'),
        mimeType: 'text/csv',
        title: 'Export Escrow Ledger CSV',
      });
      setAuditLog((prev) => [
        { id: `AUD-${Date.now()}`, action: 'EXPORT_CSV', detail: 'Exported ledger CSV', at: new Date().toISOString() },
        ...prev,
      ]);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'CSV export failed.'), type: 'error' }));
    }
  };

  const handleExecuteAction = async () => {
    if (!actionModal || !reason.trim() || !confirmed) {
      dispatch(showSnackbar({ message: 'Provide a reason and confirm the action.', type: 'warning' }));
      return;
    }
    const { type, record } = actionModal;
    if (type === 'release' && record.kycStatus !== KYC_STATUSES.VERIFIED) {
      dispatch(showSnackbar({ message: 'Cannot release settlement while seller KYC is not VERIFIED.', type: 'error' }));
      return;
    }

    setBusy(true);
    try {
      if (type === 'release') {
        await billingApi.releaseMilestone(record.projectId, record.milestoneId || record.id, {
          note: reason.trim(),
        });
        setRecords((prev) =>
          prev.map((r) =>
            r.id === record.id
              ? { ...r, settlementStatus: SETTLEMENT_STATES.RELEASE_AUTHORIZED }
              : r,
          ),
        );
      } else {
        await billingApi.requestMilestoneRefund(record.projectId, record.milestoneId || record.id, {
          reason: reason.trim(),
        });
        setRecords((prev) =>
          prev.map((r) =>
            r.id === record.id
              ? { ...r, paymentStatus: PAYMENT_STATES.REFUND_PENDING }
              : r,
          ),
        );
      }
      setAuditLog((prev) => [
        { id: `AUD-${Date.now()}`, action: type.toUpperCase(), detail: `${record.id}: ${reason.trim()}`, at: new Date().toISOString() },
        ...prev,
      ]);
      dispatch(showSnackbar({ message: `Backend confirmed ${type} request.`, type: 'success' }));
      setActionModal(null);
      setReason('');
      setConfirmed(false);
    } catch (err) {
      // Honest error reporting: never fake settlement success when backend rejects/errors.
      dispatch(showSnackbar({ message: getErrorMessage(err, `Server rejected ${type} action.`), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScreenContainer scroll>
      <ScreenHeader
        title="Escrow Ledger"
        subtitle="Admin preview dataset"
        onBack={() => navigation.goBack()}
        right={
          <IconButton
            icon={<Download size={20} color={COLORS.brandBlue} />}
            onPress={handleExportCsv}
            accessibilityLabel="Export CSV"
          />
        }
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabRow}>
        {TABS.map((t) => (
          <Chip key={t.id} label={t.label} selected={tab === t.id} onPress={() => setTab(t.id)} />
        ))}
      </ScrollView>

      <View style={styles.body}>
        <NoticeBanner
          tone="warning"
          title="Reference Preview Dataset"
          message="No live admin ledger listing API exists on the website yet. Release/Refund buttons invoke live backend endpoints and will report errors honestly if the preview IDs are not present on the server."
        />

        {(tab === 'payments' || tab === 'disputes') ? (
          <>
            <SearchBar value={search} onChangeText={setSearch} placeholder="Search TXN ID, quest, client, seller..." />
            {visibleRecords.map((rec) => (
              <AppCard key={rec.id} style={{ gap: SPACING.xs }}>
                <View style={styles.topRow}>
                  <Text style={styles.txId}>{rec.id}</Text>
                  <StatusBadge label={rec.kycStatus} tone={toneForStatus(rec.kycStatus)} />
                </View>
                <Text style={styles.title}>{rec.projectTitle}</Text>
                <Text style={styles.meta}>
                  Client: {rec.customer} · Seller: {rec.seller}
                </Text>
                <Text style={styles.amount}>
                  Gross {formatINR(rec.grossAmount)} · Fee {formatINR(rec.platformFee)} · Net {formatINR(rec.sellerAmount)}
                </Text>
                <View style={styles.badges}>
                  <StatusBadge label={rec.paymentStatus} tone={toneForStatus(rec.paymentStatus)} />
                  <StatusBadge label={rec.settlementStatus} tone={toneForStatus(rec.settlementStatus)} />
                </View>
                {rec.disputeReason ? (
                  <Text style={styles.dispute}>Dispute: {rec.disputeReason}</Text>
                ) : null}
                <View style={styles.btnRow}>
                  {rec.settlementStatus === SETTLEMENT_STATES.SELLER_PAYMENT_ON_HOLD ||
                  rec.settlementStatus === SETTLEMENT_STATES.DISPUTE_OPEN ? (
                    <PrimaryButton
                      title="Inspect Release"
                      size="sm"
                      fullWidth={false}
                      style={{ flex: 1 }}
                      onPress={() => setActionModal({ type: 'release', record: rec })}
                    />
                  ) : null}
                  {rec.paymentStatus === PAYMENT_STATES.PAYMENT_CAPTURED ? (
                    <DangerButton
                      title="Inspect Refund"
                      size="sm"
                      fullWidth={false}
                      style={{ flex: 1 }}
                      onPress={() => setActionModal({ type: 'refund', record: rec })}
                    />
                  ) : null}
                </View>
              </AppCard>
            ))}
          </>
        ) : null}

        {tab === 'reconciliation' ? (
          EXCEPTIONS.map((exc) => (
            <AppCard key={exc.id} style={{ gap: 4 }}>
              <Text style={styles.title}>{exc.id} — {exc.title}</Text>
              <Text style={styles.meta}>{exc.detail}</Text>
            </AppCard>
          ))
        ) : null}

        {tab === 'audit' ? (
          auditLog.map((entry) => (
            <AppCard key={entry.id} style={{ gap: 4 }}>
              <Text style={styles.title}>{entry.action}</Text>
              <Text style={styles.meta}>{entry.detail}</Text>
              <Text style={styles.meta}>{entry.at}</Text>
            </AppCard>
          ))
        ) : null}
      </View>

      <AppModal
        visible={Boolean(actionModal)}
        title={actionModal?.type === 'release' ? 'Inspect & Release Funds' : 'Inspect & Refund Payment'}
        onClose={() => {
          setActionModal(null);
          setReason('');
          setConfirmed(false);
        }}
      >
        {actionModal ? (
          <View style={{ gap: SPACING.md }}>
            <Text style={styles.meta}>Record: {actionModal.record.id} ({actionModal.record.projectTitle})</Text>
            <Text style={styles.meta}>KYC Status: {actionModal.record.kycStatus}</Text>
            <AppTextInput
              label="Mandatory Inspection Reason"
              value={reason}
              onChangeText={setReason}
              multiline
              required
            />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.sm }}>
              <Switch
                value={confirmed}
                onValueChange={setConfirmed}
                trackColor={{ false: COLORS.slate200, true: COLORS.brandBlue }}
                thumbColor={COLORS.white}
              />
              <Text style={[styles.meta, { flex: 1 }]}>
                I reviewed KYC, payment status, and dispute details.
              </Text>
            </View>
            <PrimaryButton
              title={actionModal.type === 'release' ? 'Authorize Release' : 'Submit Refund'}
              onPress={handleExecuteAction}
              loading={busy}
            />
          </View>
        ) : null}
      </AppModal>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  tabRow: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, gap: SPACING.xsMd },
  body: { padding: SPACING.lg, gap: SPACING.md },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  txId: { fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
  title: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  meta: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
  amount: { fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading, marginTop: 4 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xsMd, marginTop: 4 },
  dispute: { fontSize: FONT_SIZE.xs, color: COLORS.error, marginTop: 4 },
  btnRow: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.sm },
});
