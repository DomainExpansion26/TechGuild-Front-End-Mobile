import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CheckCircle2 } from 'lucide-react-native';
import {
  AppCard,
  AppTextInput,
  Chip,
  NoticeBanner,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
  Stepper,
  TagInput,
} from '../../components';
import { SERVICE_CATEGORIES, SKILL_SUGGESTIONS } from '../../constants/strings';
import { questsApi } from '../../services/api/modules/questsApi';
import { showSnackbar, useAppDispatch } from '../../store';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { formatINR, getErrorMessage, rupeesToPaise } from '../../utils';

const STEPS = ['Basic', 'Budget', 'Review', 'Published'];
const COMPLEXITIES = ['beginner', 'intermediate', 'advanced', 'enterprise'];
const QUEST_TYPES = [
  { label: 'Standard', value: 'standard' },
  { label: 'Emergency', value: 'emergency' },
  { label: 'Long-term', value: 'long_term' },
];

export const CreateQuestWizardScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const dispatch = useAppDispatch();
  const initialId: string | undefined = route.params?.questId;
  const duplicateQuest = route.params?.duplicate;
  const [step, setStep] = useState(0);
  const [draftId, setDraftId] = useState<string | undefined>(initialId);
  const [title, setTitle] = useState(duplicateQuest?.title || '');
  const [description, setDescription] = useState(duplicateQuest?.description || '');
  const [category, setCategory] = useState<string>(
    route.params?.category || duplicateQuest?.category || SERVICE_CATEGORIES[0],
  );
  const [complexity, setComplexity] = useState(duplicateQuest?.complexity || 'intermediate');
  const [skills, setSkills] = useState<string[]>(duplicateQuest?.skills || []);
  const [budgetInr, setBudgetInr] = useState(
    duplicateQuest?.budget_minor
      ? String(Math.round(duplicateQuest.budget_minor / 100))
      : duplicateQuest?.budget_inr
      ? String(duplicateQuest.budget_inr)
      : '50000',
  );
  const [timelineDays, setTimelineDays] = useState(
    duplicateQuest?.timeline_days ? String(duplicateQuest.timeline_days) : '20',
  );
  const [questType, setQuestType] = useState(duplicateQuest?.quest_type || 'standard');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!initialId) {
      return;
    }
    let active = true;
    questsApi
      .getQuestById(initialId)
      .then((res) => {
        const q = (res as { quest?: Record<string, unknown>; data?: Record<string, unknown> })?.quest ||
          (res as { data?: Record<string, unknown> })?.data ||
          (res as Record<string, unknown>);
        if (!active || !q) {
          return;
        }
        if (typeof q.title === 'string') setTitle(q.title);
        if (typeof q.description === 'string') setDescription(q.description);
        if (typeof q.category === 'string') setCategory(q.category);
        if (typeof q.complexity === 'string') setComplexity(q.complexity);
        if (Array.isArray(q.skills)) setSkills(q.skills as string[]);
        if (typeof q.budget_minor === 'number') setBudgetInr(String(Math.round(q.budget_minor / 100)));
        else if (typeof q.budget_inr === 'number') setBudgetInr(String(q.budget_inr));
        if (typeof q.timeline_days === 'number') setTimelineDays(String(q.timeline_days));
        if (typeof q.quest_type === 'string') setQuestType(q.quest_type);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [initialId]);

  const buildPayload = () => ({
    title: title.trim(),
    description: description.trim(),
    category,
    complexity,
    skills,
    budget_minor: rupeesToPaise(budgetInr),
    timeline_days: Math.max(1, Math.min(365, Math.round(Number(timelineDays) || 14))),
    quest_type: questType,
  });

  const validateStep = (): string | null => {
    if (step === 0) {
      if (title.trim().length < 5 || title.trim().length > 100) {
        return 'Title must be between 5 and 100 characters.';
      }
      if (description.trim().length < 20) {
        return 'Description must be at least 20 characters.';
      }
    }
    if (step === 1) {
      const b = Number(budgetInr);
      if (!Number.isFinite(b) || b < 1000 || b > 10000000) {
        return 'Budget must be between ₹1,000 and ₹1,00,00,000.';
      }
      const d = Number(timelineDays);
      if (!Number.isFinite(d) || d < 1 || d > 365) {
        return 'Timeline must be between 1 and 365 days.';
      }
    }
    return null;
  };

  const handleSaveDraft = async () => {
    setError(null);
    setBusy(true);
    try {
      const payload = buildPayload();
      const res = draftId
        ? await questsApi.updateQuestDraft(draftId, payload)
        : await questsApi.createQuestDraft(payload);
      const id = res?.id || (res as { data?: { id?: string } })?.data?.id;
      if (id) {
        setDraftId(id);
      }
      dispatch(showSnackbar({ message: 'Draft saved!', type: 'success' }));
    } catch (e) {
      setError(getErrorMessage(e, 'Could not save draft.'));
    } finally {
      setBusy(false);
    }
  };

  const handlePublish = async () => {
    setError(null);
    setBusy(true);
    try {
      const payload = buildPayload();
      let targetId = draftId;
      if (targetId) {
        await questsApi.updateQuestDraft(targetId, payload);
      } else {
        const created = await questsApi.createQuestDraft(payload);
        targetId = created?.id || (created as { data?: { id?: string } })?.data?.id;
        setDraftId(targetId);
      }
      if (!targetId) {
        throw new Error('Server did not return a quest ID.');
      }
      await questsApi.publishQuest(targetId);
      setStep(3);
      dispatch(showSnackbar({ message: 'Quest published!', type: 'success' }));
    } catch (e) {
      setError(getErrorMessage(e, 'Could not publish quest.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScreenContainer scroll>
      <ScreenHeader
        title="Create Quest"
        onBack={() => (step > 0 && step < 3 ? setStep(step - 1) : navigation.goBack())}
      />
      <View style={styles.body}>
        <Stepper steps={STEPS} currentStep={step} />
        {error ? <NoticeBanner tone="error" message={error} /> : null}

        <AppCard>
          {step === 0 ? (
            <>
              <AppTextInput label="Quest Title" placeholder="5–100 characters" value={title} onChangeText={setTitle} maxLength={100} required />
              <AppTextInput label="Description" placeholder="Describe deliverables & expectations (min 20 chars)" value={description} onChangeText={setDescription} multiline maxLength={2000} required />
              <Text style={styles.label}>Category</Text>
              <View style={styles.chipWrap}>
                {SERVICE_CATEGORIES.map((c) => (
                  <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(c)} />
                ))}
              </View>
              <Text style={[styles.label, { marginTop: SPACING.sm }]}>Complexity</Text>
              <View style={styles.chipWrap}>
                {COMPLEXITIES.map((c) => (
                  <Chip key={c} label={c} selected={complexity === c} onPress={() => setComplexity(c)} />
                ))}
              </View>
              <TagInput label="Required Skills" tags={skills} onChangeTags={setSkills} suggestions={SKILL_SUGGESTIONS} />
            </>
          ) : null}

          {step === 1 ? (
            <>
              <AppTextInput label="Budget (INR)" placeholder="e.g. 50000" value={budgetInr} onChangeText={setBudgetInr} keyboardType="numeric" helperText="Sent to backend in paise minor units" required />
              <AppTextInput label="Timeline (Days)" placeholder="e.g. 20" value={timelineDays} onChangeText={setTimelineDays} keyboardType="number-pad" required />
              <Text style={styles.label}>Quest Type</Text>
              <View style={styles.chipWrap}>
                {QUEST_TYPES.map((q) => (
                  <Chip key={q.value} label={q.label} selected={questType === q.value} onPress={() => setQuestType(q.value)} />
                ))}
              </View>
            </>
          ) : null}

          {step === 2 ? (
            <View style={{ gap: SPACING.sm }}>
              <Text style={styles.heading}>Review Quest</Text>
              <Text style={styles.meta}>Title: {title}</Text>
              <Text style={styles.meta}>Category: {category} ({complexity})</Text>
              <Text style={styles.meta}>Budget: {formatINR(budgetInr)}</Text>
              <Text style={styles.meta}>Timeline: {timelineDays} days · {questType}</Text>
              <Text style={styles.meta}>Skills: {skills.join(', ') || 'Any'}</Text>
              <Text style={styles.meta}>{description}</Text>
            </View>
          ) : null}

          {step === 3 ? (
            <View style={{ alignItems: 'center', gap: SPACING.md }}>
              <CheckCircle2 size={48} color={COLORS.success} />
              <Text style={styles.heading}>Quest Published!</Text>
              <Text style={styles.meta}>{title} is now live for TechGuild talent.</Text>
              <PrimaryButton
                title="View Quest"
                onPress={() =>
                  draftId
                    ? navigation.replace('ClientQuestDetail', { questId: draftId })
                    : navigation.goBack()
                }
              />
            </View>
          ) : null}
        </AppCard>

        {step < 3 ? (
          <View style={styles.navRow}>
            {step === 2 ? (
              <SecondaryButton title="Save Draft" onPress={handleSaveDraft} loading={busy} fullWidth={false} style={{ flex: 1 }} />
            ) : step > 0 ? (
              <SecondaryButton title="Back" onPress={() => setStep(step - 1)} fullWidth={false} style={{ flex: 1 }} />
            ) : null}
            {step < 2 ? (
              <PrimaryButton
                title="Continue"
                onPress={() => {
                  const err = validateStep();
                  if (err) {
                    setError(err);
                    return;
                  }
                  setError(null);
                  setStep(step + 1);
                }}
                fullWidth={false}
                style={{ flex: 1 }}
              />
            ) : (
              <PrimaryButton title="Publish Quest" onPress={handlePublish} loading={busy} fullWidth={false} style={{ flex: 1 }} />
            )}
          </View>
        ) : null}
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  label: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading, marginBottom: SPACING.xs },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xsMd, marginBottom: SPACING.sm },
  heading: { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  meta: { fontSize: FONT_SIZE.sm, color: COLORS.textBody, lineHeight: 20 },
  navRow: { flexDirection: 'row', gap: SPACING.md },
});
