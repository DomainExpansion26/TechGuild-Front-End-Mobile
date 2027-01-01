import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Plus, Star, Trash2 } from 'lucide-react-native';
import {
  AppCard,
  AppModal,
  AppTextInput,
  Chip,
  ConfirmModal,
  EmptyState,
  IconButton,
  LoadingView,
  NoticeBanner,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
  StatusBadge,
} from '../../../components';
import { billingApi } from '../../../services/api/modules/billingApi';
import { showSnackbar, useAppDispatch } from '../../../store';
import { BillingMethod } from '../../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../theme';
import {
  detectCardBrand,
  getErrorMessage,
  isValidAccountNumber,
  isValidIfsc,
  isValidUpi,
  validateCardExpiry,
} from '../../../utils';

export const BillingPaymentsScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const dispatch = useAppDispatch();
  const scope: 'individual' | 'client' = route.params?.scope === 'client' ? 'client' : 'individual';
  const isClient = scope === 'client';

  const [methods, setMethods] = useState<BillingMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [kind, setKind] = useState<'bank' | 'upi' | 'card'>('bank');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BillingMethod | null>(null);

  // Bank fields
  const [holder, setHolder] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [bankName, setBankName] = useState('');
  const [ifscLookupMsg, setIfscLookupMsg] = useState<string | null>(null);

  // UPI
  const [upiId, setUpiId] = useState('');

  // Card
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    try {
      const list = isClient
        ? await billingApi.listClientPaymentMethods()
        : await billingApi.listPayoutMethods();
      setMethods(list);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not load methods.'), type: 'error' }));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isClient, dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  const handleIfscBlur = async () => {
    const clean = ifsc.trim().toUpperCase();
    if (!isValidIfsc(clean)) {
      return;
    }
    try {
      const info = await billingApi.lookupIfsc(clean);
      if (info?.BANK) {
        setBankName(info.BANK);
        setIfscLookupMsg(`${info.BANK}${info.BRANCH ? ` — ${info.BRANCH}` : ''}`);
      }
    } catch {
      setIfscLookupMsg('Could not verify IFSC automatically.');
    }
  };

  const handleAdd = async () => {
    setError(null);
    let payload: Record<string, unknown>;
    const ts = Date.now();

    if (kind === 'upi') {
      if (!isValidUpi(upiId)) {
        setError('Enter a valid UPI ID (e.g. name@okhdfc).');
        return;
      }
      payload = isClient
        ? {
            provider: 'razorpay',
            provider_method_id: `pm_rzp_upi_${ts}`,
            type: 'upi',
            set_primary: methods.length === 0,
            vpa_masked: upiId.trim(),
          }
        : {
            provider: 'razorpay',
            type: 'upi',
            purpose: 'payout',
            set_primary: methods.length === 0,
            vpa: upiId.trim(),
          };
    } else if (kind === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 15) {
        setError('Enter a valid card number.');
        return;
      }
      if (!validateCardExpiry(expiry)) {
        setError('Enter a valid future expiry (MM/YY).');
        return;
      }
      const [mm, yy] = expiry.split('/');
      const last4 = digits.slice(-4);
      const brand = detectCardBrand(digits);
      payload = isClient
        ? {
            provider: 'razorpay',
            provider_method_id: `pm_rzp_card_${last4}_${ts}`,
            type: 'card',
            set_primary: methods.length === 0,
            brand,
            exp_month: Number(mm),
            exp_year: 2000 + Number(yy),
            last4,
          }
        : {
            provider: 'razorpay',
            type: 'card',
            purpose: 'payout',
            set_primary: methods.length === 0,
            brand,
            last4,
          };
    } else {
      const cleanAcc = accountNumber.replace(/\D/g, '');
      const cleanIfsc = ifsc.trim().toUpperCase();
      if (!holder.trim() || !isValidAccountNumber(cleanAcc) || !isValidIfsc(cleanIfsc)) {
        setError('Enter valid holder name, 9–18 digit account number, and 11-char IFSC.');
        return;
      }
      payload = isClient
        ? {
            provider: 'razorpay',
            provider_method_id: `pm_rzp_nb_${cleanAcc.slice(-4)}_${ts}`,
            type: 'netbanking',
            set_primary: methods.length === 0,
            last4: cleanAcc.slice(-4),
          }
        : {
            provider: 'razorpay',
            type: 'bank',
            purpose: 'payout',
            set_primary: methods.length === 0,
            account_holder: holder.trim(),
            account_number: cleanAcc,
            bank_name: bankName.trim() || `${cleanIfsc.slice(0, 4)} Bank`,
            ifsc: cleanIfsc,
          };
    }

    setBusy(true);
    try {
      if (isClient) {
        await billingApi.addClientPaymentMethod(payload);
      } else {
        await billingApi.addPayoutMethod(payload);
      }
      setAddOpen(false);
      setHolder('');
      setAccountNumber('');
      setIfsc('');
      setBankName('');
      setIfscLookupMsg(null);
      setUpiId('');
      setCardNumber('');
      setExpiry('');
      dispatch(showSnackbar({ message: 'Method added!', type: 'success' }));
      load(true);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not add method.'));
    } finally {
      setBusy(false);
    }
  };

  const handleSetPrimary = async (id: string) => {
    try {
      if (isClient) {
        await billingApi.setPrimaryClientPaymentMethod(id);
      } else {
        await billingApi.setPrimaryPayoutMethod(id);
      }
      dispatch(showSnackbar({ message: 'Primary method updated.', type: 'success' }));
      load(true);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not set primary.'), type: 'error' }));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) {
      return;
    }
    setBusy(true);
    try {
      if (isClient) {
        await billingApi.deleteClientPaymentMethod(deleteTarget.id);
      } else {
        await billingApi.deletePayoutMethod(deleteTarget.id);
      }
      setMethods((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      dispatch(showSnackbar({ message: 'Method removed.', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Delete failed.'), type: 'error' }));
    } finally {
      setBusy(false);
      setDeleteTarget(null);
    }
  };

  return (
    <ScreenContainer
      scroll
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <ScreenHeader
        title={isClient ? 'Payment Methods' : 'Payout Methods'}
        onBack={() => navigation.goBack()}
        right={
          <IconButton
            icon={<Plus size={22} color={COLORS.brandBlue} />}
            onPress={() => setAddOpen(true)}
            accessibilityLabel="Add method"
          />
        }
      />
      <View style={styles.body}>
        {loading ? (
          <LoadingView text="Loading methods..." />
        ) : methods.length === 0 ? (
          <EmptyState
            title={isClient ? 'No payment methods' : 'No payout methods'}
            message={
              isClient
                ? 'Add a card, UPI, or netbanking account to fund quest milestones.'
                : 'Add a verified bank account or UPI ID to withdraw your earnings.'
            }
            actionLabel="Add Method"
            onAction={() => setAddOpen(true)}
          />
        ) : (
          methods.map((m) => (
            <AppCard key={m.id} style={styles.card}>
              <View style={styles.topRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{m.title}</Text>
                  <Text style={styles.value}>{m.displayValue}</Text>
                  {m.subtitle ? <Text style={styles.sub}>{m.subtitle}</Text> : null}
                </View>
                <View style={{ alignItems: 'flex-end', gap: 4 }}>
                  {m.primary ? <StatusBadge label="Primary" tone="primary" /> : null}
                  <StatusBadge label={m.verified ? 'Verified' : 'Pending'} tone={m.verified ? 'success' : 'warning'} />
                </View>
              </View>
              <View style={styles.actions}>
                {!m.primary ? (
                  <SecondaryButton
                    title="Set Primary"
                    icon={<Star size={14} color={COLORS.brandBlue} />}
                    size="sm"
                    fullWidth={false}
                    onPress={() => handleSetPrimary(m.id)}
                  />
                ) : null}
                <IconButton
                  icon={<Trash2 size={16} color={COLORS.error} />}
                  onPress={() => setDeleteTarget(m)}
                  accessibilityLabel="Remove method"
                />
              </View>
            </AppCard>
          ))
        )}
      </View>

      <AppModal
        visible={addOpen}
        title={isClient ? 'Add Payment Method' : 'Add Payout Method'}
        onClose={() => setAddOpen(false)}
      >
        <View style={styles.chipRow}>
          {(['bank', 'upi', 'card'] as const).map((k) => (
            <Chip key={k} label={k.toUpperCase()} selected={kind === k} onPress={() => setKind(k)} />
          ))}
        </View>
        {error ? <NoticeBanner tone="error" message={error} /> : null}
        {kind === 'bank' ? (
          <>
            <AppTextInput label="Account Holder Name" value={holder} onChangeText={setHolder} required />
            <AppTextInput label="Account Number" value={accountNumber} onChangeText={(v) => setAccountNumber(v.replace(/\D/g, ''))} keyboardType="number-pad" required />
            <AppTextInput
              label="IFSC Code"
              value={ifsc}
              onChangeText={(v) => setIfsc(v.toUpperCase())}
              onBlur={handleIfscBlur}
              maxLength={11}
              autoCapitalize="characters"
              helperText={ifscLookupMsg || undefined}
              required
            />
            <AppTextInput label="Bank Name" value={bankName} onChangeText={setBankName} />
          </>
        ) : null}
        {kind === 'upi' ? (
          <AppTextInput label="UPI ID" placeholder="name@okhdfc" value={upiId} onChangeText={setUpiId} autoCapitalize="none" required />
        ) : null}
        {kind === 'card' ? (
          <>
            <AppTextInput label="Card Number" value={cardNumber} onChangeText={(v) => setCardNumber(v.replace(/\D/g, ''))} keyboardType="number-pad" maxLength={16} required />
            <AppTextInput label="Expiry (MM/YY)" placeholder="08/29" value={expiry} onChangeText={setExpiry} maxLength={5} required />
          </>
        ) : null}
        <PrimaryButton title="Save Method" onPress={handleAdd} loading={busy} />
      </AppModal>

      <ConfirmModal
        visible={Boolean(deleteTarget)}
        title="Remove Method"
        message={`Remove ${deleteTarget?.title || 'this method'}?`}
        confirmLabel="Remove"
        destructive
        loading={busy}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  card: { gap: SPACING.sm },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: SPACING.sm },
  title: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  value: { fontSize: FONT_SIZE.sm, color: COLORS.brandBlue, marginTop: 2 },
  sub: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary, marginTop: 2 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: SPACING.sm },
  chipRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md },
});
