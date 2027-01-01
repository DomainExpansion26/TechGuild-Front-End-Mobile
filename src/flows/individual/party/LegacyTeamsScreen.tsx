import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  AppCard,
  AppModal,
  AppTextInput,
  EmptyState,
  LoadingView,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
} from '../../../components';
import { teamsApi } from '../../../services/api/modules/teamsApi';
import { showSnackbar, useAppDispatch } from '../../../store';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../theme';
import { getErrorMessage } from '../../../utils';

interface TeamItem {
  id: string;
  name: string;
  description?: string;
}

export const LegacyTeamsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const [teams, setTeams] = useState<TeamItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await teamsApi.getMyTeams();
      const list = Array.isArray(res)
        ? (res as TeamItem[])
        : ((res as { teams?: TeamItem[]; data?: TeamItem[] })?.teams ||
            (res as { data?: TeamItem[] })?.data ||
            []);
      setTeams(list);
    } catch {
      setTeams([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async () => {
    if (!name.trim()) {
      return;
    }
    setBusy(true);
    try {
      await teamsApi.createTeam({ name: name.trim(), description: description.trim() });
      setCreateOpen(false);
      setName('');
      setDescription('');
      dispatch(showSnackbar({ message: 'Team created!', type: 'success' }));
      load();
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not create team.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScreenContainer scroll>
      <ScreenHeader
        title="Teams (Legacy)"
        onBack={() => navigation.goBack()}
        right={
          <SecondaryButton
            title="New"
            size="sm"
            fullWidth={false}
            onPress={() => setCreateOpen(true)}
          />
        }
      />
      <View style={styles.body}>
        {loading ? (
          <LoadingView text="Loading teams..." />
        ) : teams.length === 0 ? (
          <EmptyState
            title="No legacy teams"
            message="We recommend using Parties for new multi-skill collaborations."
            actionLabel="Create Team"
            onAction={() => setCreateOpen(true)}
          />
        ) : (
          teams.map((t) => (
            <AppCard key={t.id}>
              <Text style={styles.title}>{t.name}</Text>
              {t.description ? <Text style={styles.desc}>{t.description}</Text> : null}
            </AppCard>
          ))
        )}
      </View>

      <AppModal visible={createOpen} title="Create Legacy Team" onClose={() => setCreateOpen(false)}>
        <AppTextInput label="Team Name" value={name} onChangeText={setName} required />
        <AppTextInput label="Description" value={description} onChangeText={setDescription} multiline />
        <PrimaryButton title="Create Team" onPress={handleCreate} loading={busy} />
      </AppModal>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  title: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  desc: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary, marginTop: 4 },
});
