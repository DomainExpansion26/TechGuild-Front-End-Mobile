import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Bookmark, Send } from 'lucide-react-native';
import {
  AppCard,
  AppModal,
  AppTextInput,
  AuthCheckbox,
  Chip,
  ErrorState,
  IconButton,
  LoadingView,
  NoticeBanner,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  StatusBadge,
  toneForStatus,
} from '../../components';
import { questsApi } from '../../services/api/modules/questsApi';
import { showSnackbar, useAppDispatch } from '../../store';
import { Quest } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { extractQuestBudget, getErrorMessage } from '../../utils';

export const QuestDetailScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const dispatch = useAppDispatch();
  const questId: string = route.params?.questId;
  const [quest, setQuest] = useState<Quest | null>(route.params?.quest || null);
  const [loading, setLoading] = useState(!route.params?.quest);
  const [error, setError] = useState<string | null>(null);

  const [applyOpen, setApplyOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [proposedBudget, setProposedBudget] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [estimatedDuration, setEstimatedDuration] = useState('14 days');
  const [paymentType, setPaymentType] = useState<'milestone_wise' | 'advance_plus_completion'>('milestone_wise');
  const [commitmentAccepted, setCommitmentAccepted] = useState(false);
  const [applyLoading, setApplyLoading] = useState(false);
  const [applyError, setApplyError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await questsApi.getQuestById(questId);
        const unwrapped =
          (res as { quest?: Quest; data?: Quest })?.quest ||
          (res as { data?: Quest })?.data ||
          (res as Quest);
        if (active && unwrapped) {
          setQuest(unwrapped);
          if (unwrapped.currency) {
            setCurrency(unwrapped.currency);
          }
        }
      } catch (err) {
        if (active && !quest) {
          setError(getErrorMessage(err, 'Could not load quest details.'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [questId]);

  const handleToggleSave = async () => {
    if (!quest) {
      return;
    }
    const next = !(quest.is_saved ?? quest.saved);
    setQuest({ ...quest, is_saved: next, saved: next });
    try {
      await questsApi.toggleSaveQuest(quest.id);
    } catch (err) {
      setQuest({ ...quest, is_saved: !next, saved: !next });
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not update bookmark.'), type: 'error' }));
    }
  };

  // Wired to live OpenAPI POST /v1/quests/{id}/apply (requires commitment_accepted)
  const handleApply = async () => {
    setApplyError(null);
    if (coverLetter.trim().length < 10) {
      setApplyError('Please write a cover letter of at least 10 characters.');
      return;
    }
    const budgetNum = Number(proposedBudget);
    if (!Number.isFinite(budgetNum) || budgetNum <= 0) {
      setApplyError('Please enter a valid proposed budget.');
      return;
    }
    if (!commitmentAccepted) {
      setApplyError('Please confirm your commitment to the quest timeline and deliverables.');
      return;
    }
    setApplyLoading(true);
    try {
      await questsApi.applyToQuest(questId, {
        cover_letter: coverLetter.trim(),
        proposed_budget: budgetNum,
        currency,
        estimated_duration: estimatedDuration.trim() || '14 days',
        commitment_accepted: true,
        payment_type: paymentType,
        ...(paymentType === 'advance_plus_completion' ? { advance_percentage: 30 } : {}),
      });
      setApplyOpen(false);
      setCoverLetter('');
      setProposedBudget('');
      setCommitmentAccepted(false);
      dispatch(showSnackbar({ message: 'Application submitted successfully!', type: 'success' }));
    } catch (err) {
      setApplyError(getErrorMessage(err, 'Could not submit application.'));
    } finally {
      setApplyLoading(false);
    }
  };

  const skills = quest?.skills || quest?.required_skills || [];

  return (
    <ScreenContainer scroll>
      <ScreenHeader
        title="Quest Details"
        onBack={() => navigation.goBack()}
        right={
          quest ? (
            <IconButton
              icon={
                <Bookmark
                  size={20}
                  color={quest.is_saved || quest.saved ? COLORS.brandBlue : COLORS.textSecondary}
                  fill={quest.is_saved || quest.saved ? COLORS.brandBlue : 'none'}
                />
              }
              onPress={handleToggleSave}
              accessibilityLabel="Bookmark quest"
            />
          ) : undefined
        }
      />

      {loading ? (
        <LoadingView text="Loading quest..." />
      ) : error || !quest ? (
        <View style={styles.pad}>
          <ErrorState message={error || 'Quest not found.'} onRetry={() => navigation.goBack()} />
        </View>
      ) : (
        <View style={styles.body}>
          <AppCard>
            <StatusBadge label={quest.status || 'open'} tone={toneForStatus(quest.status || 'open')} />
            <Text style={styles.title}>{quest.title}</Text>
            <Text style={styles.budget}>{extractQuestBudget(quest)}</Text>
            <View style={styles.metaGrid}>
              <Text style={styles.meta}>Category: {quest.category || 'General'}</Text>
              <Text style={styles.meta}>Type: {quest.quest_type || 'Standard'}</Text>
              <Text style={styles.meta}>Timeline: {quest.timeline_days ? `${quest.timeline_days} days` : quest.duration || 'Flexible'}</Text>
              <Text style={styles.meta}>Complexity: {quest.complexity || '—'}</Text>
            </View>
          </AppCard>

          <AppCard>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.desc}>{quest.description || 'No description provided.'}</Text>
          </AppCard>

          {skills.length > 0 ? (
            <AppCard>
              <Text style={styles.sectionTitle}>Required Skills</Text>
              <View style={styles.chipWrap}>
                {skills.map((s) => (
                  <Chip key={s} label={s} selected />
                ))}
              </View>
            </AppCard>
          ) : null}

          <PrimaryButton
            title="Apply for Quest"
            icon={<Send size={18} color={COLORS.white} />}
            onPress={() => setApplyOpen(true)}
            size="lg"
          />
        </View>
      )}

      <AppModal visible={applyOpen} title="Submit Proposal" onClose={() => setApplyOpen(false)}>
        {applyError ? <NoticeBanner tone="error" message={applyError} /> : null}
        <AppTextInput
          label="Cover Letter"
          placeholder="Explain why you're a strong fit and your approach..."
          value={coverLetter}
          onChangeText={setCoverLetter}
          multiline
          maxLength={1000}
          required
        />
        <AppTextInput
          label={`Proposed Budget (${currency})`}
          placeholder="e.g. 25000"
          value={proposedBudget}
          onChangeText={setProposedBudget}
          keyboardType="numeric"
          required
        />
        <Text style={styles.currLabel}>Currency</Text>
        <View style={[styles.chipWrap, { marginBottom: SPACING.md }]}>
          {['INR', 'USD', 'EUR'].map((c) => (
            <Chip key={c} label={c} selected={currency === c} onPress={() => setCurrency(c)} />
          ))}
        </View>
        <AppTextInput
          label="Estimated Duration"
          placeholder="e.g. 14 days"
          value={estimatedDuration}
          onChangeText={setEstimatedDuration}
          required
        />
        <Text style={styles.currLabel}>Payment Schedule</Text>
        <View style={[styles.chipWrap, { marginBottom: SPACING.md }]}>
          <Chip
            label="Milestone-wise"
            selected={paymentType === 'milestone_wise'}
            onPress={() => setPaymentType('milestone_wise')}
          />
          <Chip
            label="30% Advance + 70% Completion"
            selected={paymentType === 'advance_plus_completion'}
            onPress={() => setPaymentType('advance_plus_completion')}
          />
        </View>
        <View style={{ marginBottom: SPACING.md }}>
          <AuthCheckbox
            checked={commitmentAccepted}
            onToggle={() => setCommitmentAccepted((prev) => !prev)}
            accessibilityLabel="Confirm quest delivery commitment"
            label="I commit to delivering the agreed scope, quality, and timeline for this quest."
          />
        </View>
        <PrimaryButton title="Submit Application" onPress={handleApply} loading={applyLoading} />
      </AppModal>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  pad: { padding: SPACING.lg },
  body: { padding: SPACING.lg, gap: SPACING.md },
  title: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading, marginTop: SPACING.sm },
  budget: { fontSize: FONT_SIZE.xxl, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue, marginTop: SPACING.xs },
  metaGrid: { marginTop: SPACING.md, gap: 4 },
  meta: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
  sectionTitle: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading, marginBottom: SPACING.sm },
  desc: { fontSize: FONT_SIZE.sm, color: COLORS.textBody, lineHeight: 21 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xsMd },
  currLabel: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading, marginBottom: SPACING.xs },
});
