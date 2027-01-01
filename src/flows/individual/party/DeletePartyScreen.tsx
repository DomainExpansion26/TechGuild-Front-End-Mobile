import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  AppCard,
  AppTextInput,
  DangerButton,
  NoticeBanner,
  ScreenContainer,
  ScreenHeader,
} from '../../../components';
import { partyApi } from '../../../services/api/modules/partyApi';
import { verificationApi } from '../../../services/api/modules/verificationApi';
import { showSnackbar, useAppDispatch } from '../../../store';
import { COLORS, FONT_SIZE, SPACING } from '../../../theme';
import { getErrorMessage } from '../../../utils';

export const DeletePartyScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const dispatch = useAppDispatch();
  const { partyId, partyName = '' } = route.params || {};
  const [activeQuestsCount, setActiveQuestsCount] = useState(0);
  const [kycStatus, setKycStatus] = useState<string>('not_started');
  const [typedName, setTypedName] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.allSettled([partyApi.getActiveQuests(), verificationApi.getStatus()]).then(([qRes, vRes]) => {
      if (qRes.status === 'fulfilled') {
        const res = qRes.value;
        const list = Array.isArray(res)
          ? res
          : Array.isArray((res as { quests?: unknown[] })?.quests)
          ? (res as { quests: unknown[] }).quests
          : [];
        setActiveQuestsCount(list.length);
      }
      if (vRes.status === 'fulfilled') {
        setKycStatus(String(vRes.value.status ?? vRes.value.verification_status ?? 'not_started'));
      }
    });
  }, []);

  const canDelete = typedName.trim() === partyName.trim() && activeQuestsCount === 0;

  const handleDelete = async () => {
    if (!canDelete) {
      return;
    }
    setBusy(true);
    try {
      await partyApi.deleteParty(partyId);
      dispatch(showSnackbar({ message: 'Party deleted.', type: 'success' }));
      navigation.navigate('PartyFormation');
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not delete party.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScreenContainer scroll>
      <ScreenHeader title="Delete Party" subtitle={partyName} onBack={() => navigation.goBack()} />
      <View style={styles.body}>
        <NoticeBanner
          tone="error"
          title="Permanent Action"
          message="Deleting your party removes its profile, skills, portfolio, and member roster permanently."
        />
        <AppCard style={{ gap: SPACING.md }}>
          <Text style={styles.meta}>
            Active Quests: {activeQuestsCount} {activeQuestsCount === 0 ? '✓' : '(Must be 0)'}
          </Text>
          <Text style={styles.meta}>
            Verification Status: {kycStatus.replace(/_/g, ' ')}
          </Text>
          <AppTextInput
            label={`Type "${partyName}" to confirm`}
            value={typedName}
            onChangeText={setTypedName}
            placeholder={partyName}
          />
          <DangerButton
            title="Permanently Delete Party"
            onPress={handleDelete}
            disabled={!canDelete}
            loading={busy}
          />
        </AppCard>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  meta: { fontSize: FONT_SIZE.sm, color: COLORS.textBody },
});
