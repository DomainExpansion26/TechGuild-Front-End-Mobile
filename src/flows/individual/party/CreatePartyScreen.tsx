import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import { CheckCircle2, Copy, ImagePlus } from 'lucide-react-native';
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
} from '../../../components';
import { APP_CONFIG, SKILL_SUGGESTIONS } from '../../../constants/strings';
import { partyApi } from '../../../services/api/modules/partyApi';
import { profileApi } from '../../../services/api/modules/profileApi';
import { pickImageFromLibrary, validatePickedFile } from '../../../services/files/fileService';
import { asyncStorage } from '../../../services/storage';
import { showSnackbar, useAppDispatch } from '../../../store';
import { UploadedFileAsset } from '../../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../theme';
import {
  getErrorMessage,
  isUuid,
  validatePartyDescription,
  validatePartyName,
  validatePartyTag,
} from '../../../utils';

const STEPS = ['Details', 'Members', 'Skills', 'Review', 'Done'];
const CATEGORIES = ['development', 'design', 'marketing', 'writing', 'ai-ml', 'other'];

interface PartyDraft {
  name: string;
  tag: string;
  description: string;
  categories: string[];
  skills: string[];
}

export const CreatePartyScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<PartyDraft>({
    name: '',
    tag: '',
    description: '',
    categories: ['development'],
    skills: [],
  });
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);
  const [slugAlternatives, setSlugAlternatives] = useState<string[]>([]);
  const [logoFile, setLogoFile] = useState<UploadedFileAsset | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdPartyId, setCreatedPartyId] = useState<string | null>(null);

  useEffect(() => {
    asyncStorage
      .getJson<Partial<PartyDraft>>(APP_CONFIG.STORAGE_KEYS.PARTY_DRAFT)
      .then((saved) => {
        if (saved) {
          setDraft((prev) => ({ ...prev, ...saved }));
        }
      });
  }, []);

  // Debounced slug check against GET /v1/profile/check-slug
  useEffect(() => {
    const clean = draft.tag.trim().replace(/^@/, '');
    if (!clean || validatePartyTag(clean)) {
      setSlugAvailable(null);
      setSlugAlternatives([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await profileApi.checkSlug(clean);
        setSlugAvailable(res.available ?? null);
        setSlugAlternatives(res.alternatives || []);
      } catch {
        setSlugAvailable(null);
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [draft.tag]);

  const update = <K extends keyof PartyDraft>(key: K, val: PartyDraft[K]) => {
    setDraft((prev) => {
      const next = { ...prev, [key]: val };
      asyncStorage.setJson(APP_CONFIG.STORAGE_KEYS.PARTY_DRAFT, next);
      return next;
    });
  };

  const toggleCategory = (cat: string) => {
    const next = draft.categories.includes(cat)
      ? draft.categories.filter((c) => c !== cat)
      : [...draft.categories, cat];
    update('categories', next);
  };

  const handleNext = () => {
    setError(null);
    if (step === 0) {
      const err =
        validatePartyName(draft.name) ||
        validatePartyTag(draft.tag) ||
        validatePartyDescription(draft.description);
      if (err) {
        setError(err);
        return;
      }
      if (slugAvailable === false) {
        setError('That party tag is already taken. Try one of the suggested alternatives.');
        return;
      }
    }
    if (step === 2 && draft.skills.length === 0) {
      setError('Add at least one skill for your party positions.');
      return;
    }
    setStep((s) => Math.min(4, s + 1));
  };

  const handlePickLogo = async () => {
    try {
      const file = await pickImageFromLibrary();
      if (!file) {
        return;
      }
      const err = validatePickedFile(file, {
        maxBytes: APP_CONFIG.FILE_LIMITS.PARTY_LOGO_MAX_BYTES,
        allowedMimePrefixes: ['image/'],
      });
      if (err) {
        setError(err);
        return;
      }
      setError(null);
      setLogoFile(file);
    } catch (e) {
      setError(getErrorMessage(e, 'Could not pick party logo.'));
    }
  };

  const handleCreate = async () => {
    setError(null);
    setSubmitting(true);
    try {
      let logoUrl = '';
      if (logoFile) {
        const up = await profileApi.uploadLogo(logoFile);
        logoUrl = up.logo_url || '';
      }
      const slug = draft.tag.trim().replace(/^@/, '').toLowerCase();
      const created = await partyApi.createParty({
        name: draft.name.trim(),
        slug,
        description: draft.description.trim(),
        logo_url: logoUrl,
        is_hiring: true,
      });
      const partyId = created?.id || (created as { data?: { id?: string } })?.data?.id || '';

      if (isUuid(partyId)) {
        await Promise.allSettled(
          draft.skills.map((skill) =>
            partyApi.addSkill(partyId, { skill_name: skill, experience_level: 'mid' }),
          ),
        );
      }

      await asyncStorage.removeItem(APP_CONFIG.STORAGE_KEYS.PARTY_DRAFT);
      setCreatedPartyId(partyId);
      setStep(4);
      dispatch(showSnackbar({ message: 'Party created successfully!', type: 'success' }));
    } catch (e) {
      setError(getErrorMessage(e, 'Could not create party.'));
    } finally {
      setSubmitting(false);
    }
  };

  const inviteUrl = `techguild://party-formation/join/${draft.tag.trim().replace(/^@/, '').toLowerCase() || 'party'}`;

  return (
    <ScreenContainer scroll>
      <ScreenHeader
        title="Create Party"
        onBack={() => (step > 0 && step < 4 ? setStep(step - 1) : navigation.goBack())}
      />
      <View style={styles.body}>
        <Stepper steps={STEPS} currentStep={step} />
        {error ? <NoticeBanner tone="error" message={error} /> : null}

        <AppCard>
          {step === 0 ? (
            <>
              <SecondaryButton
                title={logoFile ? `Logo: ${logoFile.name}` : 'Upload Party Logo (Optional)'}
                icon={<ImagePlus size={16} color={COLORS.brandBlue} />}
                onPress={handlePickLogo}
                style={{ marginBottom: SPACING.md }}
              />
              <AppTextInput
                label="Party Name"
                placeholder="e.g. PixelCraft Guild"
                value={draft.name}
                onChangeText={(v) => update('name', v)}
                maxLength={50}
                required
              />
              <AppTextInput
                label="Party Tag / Slug"
                placeholder="e.g. pixelcraft"
                value={draft.tag}
                onChangeText={(v) => update('tag', v.replace(/^@/, ''))}
                autoCapitalize="none"
                maxLength={20}
                required
                helperText={
                  slugAvailable === true
                    ? '✓ Tag is available'
                    : slugAvailable === false
                    ? 'Tag unavailable'
                    : 'Letters, numbers, and underscores only'
                }
              />
              {slugAlternatives.length > 0 && slugAvailable === false ? (
                <View style={styles.chipWrap}>
                  {slugAlternatives.slice(0, 3).map((alt) => (
                    <Chip key={alt} label={alt} onPress={() => update('tag', alt)} />
                  ))}
                </View>
              ) : null}
              <AppTextInput
                label="Description"
                placeholder="Describe your party's mission and specialties..."
                value={draft.description}
                onChangeText={(v) => update('description', v)}
                multiline
                maxLength={250}
                required
              />
              <Text style={styles.label}>Categories</Text>
              <View style={styles.chipWrap}>
                {CATEGORIES.map((c) => (
                  <Chip
                    key={c}
                    label={c}
                    selected={draft.categories.includes(c)}
                    onPress={() => toggleCategory(c)}
                  />
                ))}
              </View>
            </>
          ) : null}

          {step === 1 ? (
            <View style={{ gap: SPACING.md }}>
              <NoticeBanner
                tone="warning"
                title="Member Search Pending"
                message="User search is not available yet — the backend API isn't integrated. Share your invite link below or invite members after creating the party."
              />
              <Text style={styles.label}>Shareable Invite Link</Text>
              <Text style={styles.linkBox}>{inviteUrl}</Text>
              <SecondaryButton
                title="Copy Invite Link"
                icon={<Copy size={16} color={COLORS.brandBlue} />}
                onPress={() => {
                  Clipboard.setString(inviteUrl);
                  dispatch(showSnackbar({ message: 'Invite link copied!', type: 'success' }));
                }}
              />
            </View>
          ) : null}

          {step === 2 ? (
            <TagInput
              label="Party Skills & Positions"
              tags={draft.skills}
              onChangeTags={(t) => update('skills', t)}
              suggestions={SKILL_SUGGESTIONS}
              required
            />
          ) : null}

          {step === 3 ? (
            <View style={{ gap: SPACING.sm }}>
              <Text style={styles.reviewTitle}>Review Party</Text>
              <Text style={styles.meta}>Name: {draft.name}</Text>
              <Text style={styles.meta}>Tag: @{draft.tag}</Text>
              <Text style={styles.meta}>Description: {draft.description}</Text>
              <Text style={styles.meta}>Categories: {draft.categories.join(', ')}</Text>
              <Text style={styles.meta}>Skills: {draft.skills.join(', ')}</Text>
              <NoticeBanner
                tone="info"
                message="Draft is automatically saved locally until you submit."
                style={{ marginTop: SPACING.sm }}
              />
            </View>
          ) : null}

          {step === 4 ? (
            <View style={{ alignItems: 'center', gap: SPACING.md }}>
              <CheckCircle2 size={48} color={COLORS.success} />
              <Text style={styles.reviewTitle}>Party Created!</Text>
              <Text style={styles.meta}>ID: {createdPartyId || 'Created'}</Text>
              <PrimaryButton
                title="Open Party Lead Dashboard"
                onPress={() =>
                  navigation.replace('PartyLeadDashboard', { partyId: createdPartyId || undefined })
                }
              />
            </View>
          ) : null}
        </AppCard>

        {step < 4 ? (
          <View style={styles.navRow}>
            {step > 0 ? (
              <SecondaryButton
                title="Back"
                onPress={() => setStep(step - 1)}
                fullWidth={false}
                style={{ flex: 1 }}
              />
            ) : null}
            {step < 3 ? (
              <PrimaryButton
                title="Continue"
                onPress={handleNext}
                fullWidth={false}
                style={{ flex: 1 }}
              />
            ) : (
              <PrimaryButton
                title="Create Party"
                onPress={handleCreate}
                loading={submitting}
                fullWidth={false}
                style={{ flex: 1 }}
              />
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
  linkBox: {
    backgroundColor: COLORS.slate50,
    padding: SPACING.md,
    borderRadius: 8,
    fontSize: FONT_SIZE.xs,
    color: COLORS.brandBlue,
  },
  reviewTitle: { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  meta: { fontSize: FONT_SIZE.sm, color: COLORS.textBody, lineHeight: 20 },
  navRow: { flexDirection: 'row', gap: SPACING.md },
});
