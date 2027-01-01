import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import { Copy, Download } from 'lucide-react-native';
import {
  AppCard,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
  StatusBadge,
  toneForStatus,
} from '../../../components';
import { saveAndShareTextFile } from '../../../services/files/fileService';
import { showSnackbar, useAppDispatch } from '../../../store';
import { WalletTransaction } from '../../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../theme';
import { buildReceiptText, formatCurrency, formatDate, getErrorMessage } from '../../../utils';

export const TransactionDetailScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const dispatch = useAppDispatch();
  const tx: WalletTransaction = route.params.transaction;
  const kind: 'customer' | 'seller' = route.params.kind || 'customer';

  const handleCopyId = () => {
    Clipboard.setString(tx.reference || tx.id);
    dispatch(showSnackbar({ message: 'Transaction ID copied!', type: 'success' }));
  };

  const handleDownload = async () => {
    try {
      const content = buildReceiptText(
        {
          id: tx.id,
          title: tx.title,
          reference: tx.reference,
          grossAmount: tx.amount,
          platformFee: 0,
          netAmount: tx.amount,
          currency: tx.currency,
          paymentStatus: tx.status || tx.type,
          date: tx.createdAt,
        },
        kind,
      );
      await saveAndShareTextFile({
        filename: `techguild-${kind}-${tx.id}.txt`,
        content,
        title: kind === 'seller' ? 'Seller Statement' : 'Payment Receipt',
      });
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not export receipt.'), type: 'error' }));
    }
  };

  return (
    <ScreenContainer scroll>
      <ScreenHeader title="Transaction Details" onBack={() => navigation.goBack()} />
      <View style={styles.body}>
        <AppCard style={{ gap: SPACING.sm }}>
          <StatusBadge label={tx.status || tx.type} tone={toneForStatus(tx.status || tx.type)} />
          <Text style={styles.amount}>{formatCurrency(tx.amount, tx.currency)}</Text>
          <Text style={styles.title}>{tx.title}</Text>
          <View style={styles.divider} />
          <Row label="Transaction ID" value={tx.id} />
          <Row label="Reference" value={tx.reference || '—'} />
          <Row label="Type" value={tx.type} />
          <Row label="Date" value={formatDate(tx.createdAt)} />
        </AppCard>
        <SecondaryButton
          title="Copy Transaction ID"
          icon={<Copy size={16} color={COLORS.brandBlue} />}
          onPress={handleCopyId}
        />
        <PrimaryButton
          title={kind === 'seller' ? 'Download Seller Statement' : 'Download Receipt'}
          icon={<Download size={16} color={COLORS.white} />}
          onPress={handleDownload}
        />
      </View>
    </ScreenContainer>
  );
};

const Row = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.row}>
    <Text style={styles.rowLabel}>{label}</Text>
    <Text style={styles.rowVal} numberOfLines={1}>
      {value}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  amount: { fontSize: FONT_SIZE.heading, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue },
  title: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading },
  divider: { height: 1, backgroundColor: COLORS.borderSoft, marginVertical: SPACING.xs },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4, gap: SPACING.md },
  rowLabel: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
  rowVal: { fontSize: FONT_SIZE.xs, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading, flex: 1, textAlign: 'right' },
});
