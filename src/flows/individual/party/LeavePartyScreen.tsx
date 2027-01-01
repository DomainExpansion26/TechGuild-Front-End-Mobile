import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  AppCard,
  AppTextInput,
  Chip,
  DangerButton,
  NoticeBanner,
  ScreenContainer,
  ScreenHeader,
} from '../../../components';
import { partyApi } from '../../../services/api/modules/partyApi';
import { showSnackbar, useAppDispatch } from '../../../store';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../theme';
import { getErrorMessage } from '../../../utils';

const REASONS = ['Workload', 'Schedule Conflict', 'New Opportunity', 'Other'];

export const LeavePartyScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const dispatch = useAppDispatch();
  const { partyId, partyName, isLead } = route.params || {};
  const [reason, setReason] = useState(REASONS[0]);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);

  const handleLeave = async () => {
    if (isLead) {
      // Mirrors website PartyExit.jsx: leadership transfer API is not yet integrated.
      dispatch(
        showSnackbar({
          message: 'Leadership transfer is not available yet — backend API is not integrated.',
          type: 'warning',
        }),
      );
      return;
    }
    setBusy(true);
    try {
      await partyApi.leaveParty(partyId, `${reason}${notes.trim() ? `: ${notes.trim()}` : ''}`);
      dispatch(showSnackbar({ message: 'You have left the party.', type: 'success' }));
      navigation.navigate('PartyFormation');
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not leave party.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScreenContainer scroll>
      <ScreenHeader
        title={isLead ? 'Transfer Leadership' : 'Leave Party'}
        subtitle={partyName}
        onBack={() => navigation.goBack()}
      />
      <View style={styles.body}>
        {isLead ? (
          <NoticeBanner
            tone="warning"
            title="Leadership Transfer Pending"
            message="Leadership transfer is not integrated in the backend API yet. Delete the party if no active quests remain, or wait for backend support."
          />
        ) : (
          <NoticeBanner
            tone="warning"
            message="Leaving this party revokes access to internal party discussions and future team quest assignments."
          />
        )}
        <AppCard style={{ gap: SPACING.md }}>
          <Text style={styles.label}>Reason</Text>
          <View style={styles.chipWrap}>
            {REASONS.map((r) => (
              <Chip key={r} label={r} selected={reason === r} onPress={() => setReason(r)} />
            ))}
          </View>
          <AppTextInput
            label="Additional Feedback (Optional)"
            value={notes}
            onChangeText={setNotes}
            multiline
            maxLength={300}
          />
          <DangerButton
            title={isLead ? 'Transfer & Leave (Unavailable)' : 'Confirm Leave Party'}
            onPress={handleLeave}
            loading={busy}
          />
        </AppCard>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  label: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xsMd },
});
