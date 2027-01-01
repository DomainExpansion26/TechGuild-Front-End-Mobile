import React, { useEffect, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { FileUp, ImagePlus, CheckCircle2 } from 'lucide-react-native';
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
import {
  APP_CONFIG,
  AVAILABILITY_OPTIONS,
  EXPERIENCE_LEVELS,
  SERVICE_CATEGORIES,
  SKILL_SUGGESTIONS,
  TIMEZONES,
} from '../../constants/strings';
import { profileApi } from '../../services/api/modules/profileApi';
import { settingsApi } from '../../services/api/modules/settingsApi';
import { pickDocumentFile, pickImageFromLibrary, validatePickedFile } from '../../services/files/fileService';
import { asyncStorage } from '../../services/storage';
import { showSnackbar, useAppDispatch } from '../../store';
import { UploadedFileAsset } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { getErrorMessage, isValidUrl } from '../../utils';

const STEPS = ['Basic', 'Pro', 'Skills', 'Portfolio', 'Review'];

interface DraftState {
  phone: string;
  date_of_birth: string;
  gender: string;
  bio: string;
  country: string;
  city: string;
  timezone: string;
  preferred_language: string;
  headline: string;
  experience_level: string;
  availability: string;
  skills: string[];
  tools_technologies: string[];
  service_categories: string[];
  portfolio_url: string;
  github_url: string;
  linkedin_url: string;
  avatar_url: string;
  resume_url: string;
  terms_confirmed: boolean;
}

const DEFAULT_DRAFT: DraftState = {
  phone: '',
  date_of_birth: '',
  gender: '',
  bio: '',
  country: 'India',
  city: '',
  timezone: 'Asia/Kolkata',
  preferred_language: 'English',
  headline: '',
  experience_level: 'mid',
  availability: 'full-time',
  skills: [],
  tools_technologies: [],
  service_categories: [],
  portfolio_url: '',
  github_url: '',
  linkedin_url: '',
  avatar_url: '',
  resume_url: '',
  terms_confirmed: false,
};

export const IndividualProfileWizardScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const dispatch = useAppDispatch();
  const [step, setStep] = useState<number>(route?.params?.initialStep ?? 0);
  const [draft, setDraft] = useState<DraftState>(DEFAULT_DRAFT);
  const [avatarFile, setAvatarFile] = useState<UploadedFileAsset | null>(null);
  const [resumeFile, setResumeFile] = useState<UploadedFileAsset | null>(null);
  const [profileExists, setProfileExists] = useState(false);
  const [citySuggestions, setCitySuggestions] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const savedDraft = await asyncStorage.getJson<Partial<DraftState>>(
        APP_CONFIG.STORAGE_KEYS.INDIVIDUAL_PROFILE_DRAFT,
      );
      if (savedDraft) {
        setDraft((prev) => ({ ...prev, ...savedDraft }));
      }
      try {
        const res = await profileApi.getMyProfile();
        if (res.individual) {
          setProfileExists(true);
          const p = res.individual;
          setDraft((prev) => ({
            ...prev,
            phone: p.phone || prev.phone,
            date_of_birth: p.date_of_birth || prev.date_of_birth,
            gender: p.gender || prev.gender,
            bio: p.bio || prev.bio,
            country: p.country || prev.country,
            city: p.city || prev.city,
            timezone: p.timezone || prev.timezone,
            preferred_language: p.preferred_language || prev.preferred_language,
            headline: p.headline || prev.headline,
            experience_level: p.experience_level || prev.experience_level,
            availability: p.availability || prev.availability,
            skills: p.skills?.length ? p.skills : prev.skills,
            tools_technologies: p.tools_technologies?.length ? p.tools_technologies : prev.tools_technologies,
            service_categories: p.service_categories?.length ? p.service_categories : prev.service_categories,
            portfolio_url: p.portfolio_url || prev.portfolio_url,
            github_url: p.github_url || prev.github_url,
            linkedin_url: p.linkedin_url || prev.linkedin_url,
            avatar_url: p.avatar_url || prev.avatar_url,
            resume_url: p.resume_url || prev.resume_url,
            terms_confirmed: Boolean(p.terms_confirmed ?? prev.terms_confirmed),
          }));
        }
      } catch {
        // Ignore prefill errors
      }
    })();
  }, []);

  useEffect(() => {
    if (step !== 0 || draft.city.trim().length < 2) {
      setCitySuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await settingsApi.searchCities({
          country: draft.country.trim() || undefined,
          q: draft.city.trim(),
          limit: 6,
        });
        const obj = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
        const rawList = Array.isArray(res)
          ? res
          : Array.isArray(obj.cities)
          ? obj.cities
          : Array.isArray(obj.data)
          ? obj.data
          : [];
        const names = rawList
          .map((item: unknown) =>
            typeof item === 'string'
              ? item
              : typeof item === 'object' && item !== null
              ? String((item as Record<string, unknown>).name || (item as Record<string, unknown>).city || '')
              : '',
          )
          .filter(Boolean)
          .slice(0, 6);
        setCitySuggestions(names);
      } catch {
        setCitySuggestions([]);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [step, draft.country, draft.city]);

  const updateField = <K extends keyof DraftState>(key: K, val: DraftState[K]) => {
    setDraft((prev) => {
      const next = { ...prev, [key]: val };
      asyncStorage.setJson(APP_CONFIG.STORAGE_KEYS.INDIVIDUAL_PROFILE_DRAFT, next);
      return next;
    });
  };

  const handlePickAvatar = async () => {
    try {
      const file = await pickImageFromLibrary();
      if (!file) {
        return;
      }
      const err = validatePickedFile(file, {
        maxBytes: APP_CONFIG.FILE_LIMITS.AVATAR_MAX_BYTES,
        allowedMimePrefixes: ['image/'],
      });
      if (err) {
        setError(err);
        return;
      }
      setAvatarFile(file);
    } catch (e) {
      setError(getErrorMessage(e, 'Could not pick avatar.'));
    }
  };

  const handlePickResume = async () => {
    try {
      const file = await pickDocumentFile({ pdfOnly: true });
      if (!file) {
        return;
      }
      const err = validatePickedFile(file, {
        maxBytes: APP_CONFIG.FILE_LIMITS.RESUME_MAX_BYTES,
      });
      if (err) {
        setError(err);
        return;
      }
      setResumeFile(file);
    } catch (e) {
      setError(getErrorMessage(e, 'Could not pick resume PDF.'));
    }
  };

  const validateCurrentStep = (): string | null => {
    if (step === 0) {
      if (!draft.country.trim() || !draft.city.trim()) {
        return 'Country and City are required.';
      }
      if (!draft.bio.trim()) {
        return 'Please add a short bio.';
      }
    }
    if (step === 1) {
      if (!draft.headline.trim()) {
        return 'Professional headline is required.';
      }
    }
    if (step === 2) {
      if (draft.skills.length === 0) {
        return 'Add at least one skill.';
      }
    }
    if (step === 3) {
      if (!isValidUrl(draft.portfolio_url) || !isValidUrl(draft.github_url) || !isValidUrl(draft.linkedin_url)) {
        return 'Please enter valid URLs starting with http:// or https://.';
      }
    }
    if (step === 4 && !draft.terms_confirmed) {
      return 'Please confirm that your profile details are accurate.';
    }
    return null;
  };

  const handleNext = () => {
    const err = validateCurrentStep();
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setStep((s) => Math.min(4, s + 1));
  };

  const handleSubmit = async () => {
    const err = validateCurrentStep();
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      let avatarUrl = draft.avatar_url;
      let resumeUrl = draft.resume_url;
      if (avatarFile) {
        const up = await profileApi.uploadAvatar(avatarFile);
        avatarUrl = up.avatar_url || avatarUrl;
      }
      if (resumeFile) {
        const up = await profileApi.uploadResume(resumeFile);
        resumeUrl = up.resume_url || resumeUrl;
      }

      await profileApi.saveIndividualProfile(
        {
          phone: draft.phone || undefined,
          date_of_birth: draft.date_of_birth || null,
          gender: draft.gender || null,
          bio: draft.bio.trim(),
          country: draft.country.trim(),
          city: draft.city.trim(),
          timezone: draft.timezone,
          preferred_language: draft.preferred_language,
          headline: draft.headline.trim(),
          experience_level: draft.experience_level,
          availability: draft.availability,
          skills: draft.skills,
          tools_technologies: draft.tools_technologies,
          service_categories: draft.service_categories,
          portfolio_url: draft.portfolio_url.trim() || null,
          github_url: draft.github_url.trim() || null,
          linkedin_url: draft.linkedin_url.trim() || null,
          avatar_url: avatarUrl || null,
          resume_url: resumeUrl || null,
          terms_confirmed: draft.terms_confirmed,
        },
        profileExists,
      );

      await asyncStorage.removeItem(APP_CONFIG.STORAGE_KEYS.INDIVIDUAL_PROFILE_DRAFT);
      dispatch(showSnackbar({ message: 'Profile saved successfully!', type: 'success' }));
      navigation.replace('IndividualProfile');
    } catch (e) {
      setError(getErrorMessage(e, 'Could not save profile. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenContainer scroll>
      <ScreenHeader
        title="Profile Wizard"
        subtitle={`Step ${step + 1} of 5`}
        onBack={() => (step > 0 ? setStep(step - 1) : navigation.goBack())}
      />
      <View style={styles.body}>
        <Stepper steps={STEPS} currentStep={step} />
        {error ? <NoticeBanner tone="error" message={error} /> : null}

        <AppCard>
          {step === 0 ? (
            <>
              <SecondaryButton
                title={avatarFile ? `Avatar: ${avatarFile.name}` : 'Pick Profile Avatar'}
                icon={<ImagePlus size={18} color={COLORS.brandBlue} />}
                onPress={handlePickAvatar}
                style={{ marginBottom: SPACING.md }}
              />
              <AppTextInput
                label="Phone"
                placeholder="+91 9876543210"
                value={draft.phone}
                onChangeText={(v) => updateField('phone', v)}
                keyboardType="phone-pad"
              />
              <AppTextInput
                label="Date of Birth"
                placeholder="YYYY-MM-DD"
                value={draft.date_of_birth}
                onChangeText={(v) => updateField('date_of_birth', v)}
              />
              <AppTextInput
                label="Gender"
                placeholder="Optional"
                value={draft.gender}
                onChangeText={(v) => updateField('gender', v)}
              />
              <AppTextInput
                label="Bio"
                placeholder="Tell clients about your expertise (max 300 chars)"
                value={draft.bio}
                onChangeText={(v) => updateField('bio', v)}
                multiline
                maxLength={300}
                required
              />
              <AppTextInput
                label="Country"
                value={draft.country}
                onChangeText={(v) => updateField('country', v)}
                required
              />
              <AppTextInput
                label="City"
                placeholder="e.g. Pune"
                value={draft.city}
                onChangeText={(v) => updateField('city', v)}
                required
              />
              {citySuggestions.length > 0 ? (
                <View style={[styles.chipRow, { marginBottom: SPACING.sm }]}>
                  {citySuggestions.map((city) => (
                    <Chip
                      key={city}
                      label={city}
                      selected={draft.city === city}
                      onPress={() => {
                        updateField('city', city);
                        setCitySuggestions([]);
                      }}
                    />
                  ))}
                </View>
              ) : null}
              <AppTextInput
                label="Preferred Language"
                placeholder="e.g. English, Hindi"
                value={draft.preferred_language}
                onChangeText={(v) => updateField('preferred_language', v)}
              />
              <Text style={styles.groupLabel}>Timezone</Text>
              <View style={styles.chipRow}>
                {TIMEZONES.map((tz) => (
                  <Chip
                    key={tz.value}
                    label={tz.value}
                    selected={draft.timezone === tz.value}
                    onPress={() => updateField('timezone', tz.value)}
                  />
                ))}
              </View>
            </>
          ) : null}

          {step === 1 ? (
            <>
              <AppTextInput
                label="Professional Headline"
                placeholder="e.g. Senior React Native & TypeScript Engineer"
                value={draft.headline}
                onChangeText={(v) => updateField('headline', v)}
                required
              />
              <Text style={styles.groupLabel}>Experience Level</Text>
              <View style={styles.chipRow}>
                {EXPERIENCE_LEVELS.map((opt) => (
                  <Chip
                    key={opt.value}
                    label={opt.label}
                    selected={draft.experience_level === opt.value}
                    onPress={() => updateField('experience_level', opt.value)}
                  />
                ))}
              </View>
              <Text style={[styles.groupLabel, { marginTop: SPACING.md }]}>Availability</Text>
              <View style={styles.chipRow}>
                {AVAILABILITY_OPTIONS.map((opt) => (
                  <Chip
                    key={opt.value}
                    label={opt.label}
                    selected={draft.availability === opt.value}
                    onPress={() => updateField('availability', opt.value)}
                  />
                ))}
              </View>
            </>
          ) : null}

          {step === 2 ? (
            <>
              <TagInput
                label="Core Skills"
                tags={draft.skills}
                onChangeTags={(t) => updateField('skills', t)}
                suggestions={SKILL_SUGGESTIONS}
                required
              />
              <TagInput
                label="Tools & Technologies"
                tags={draft.tools_technologies}
                onChangeTags={(t) => updateField('tools_technologies', t)}
                placeholder="e.g. Figma, Docker, Git"
              />
              <TagInput
                label="Service Categories"
                tags={draft.service_categories}
                onChangeTags={(t) => updateField('service_categories', t)}
                suggestions={SERVICE_CATEGORIES}
              />
            </>
          ) : null}

          {step === 3 ? (
            <>
              <AppTextInput
                label="Portfolio URL"
                placeholder="https://yourportfolio.dev"
                value={draft.portfolio_url}
                onChangeText={(v) => updateField('portfolio_url', v)}
                autoCapitalize="none"
                keyboardType="url"
              />
              <AppTextInput
                label="GitHub URL"
                placeholder="https://github.com/username"
                value={draft.github_url}
                onChangeText={(v) => updateField('github_url', v)}
                autoCapitalize="none"
                keyboardType="url"
              />
              <AppTextInput
                label="LinkedIn URL"
                placeholder="https://linkedin.com/in/username"
                value={draft.linkedin_url}
                onChangeText={(v) => updateField('linkedin_url', v)}
                autoCapitalize="none"
                keyboardType="url"
              />
              <SecondaryButton
                title={resumeFile ? `Resume: ${resumeFile.name}` : 'Upload Resume (PDF)'}
                icon={<FileUp size={18} color={COLORS.brandBlue} />}
                onPress={handlePickResume}
              />
            </>
          ) : null}

          {step === 4 ? (
            <View style={styles.reviewBox}>
              <Text style={styles.reviewTitle}>Review Your Profile</Text>
              <Text style={styles.reviewItem}>Location: {draft.city}, {draft.country} ({draft.timezone})</Text>
              <Text style={styles.reviewItem}>Headline: {draft.headline || '—'}</Text>
              <Text style={styles.reviewItem}>Experience: {draft.experience_level} · {draft.availability}</Text>
              <Text style={styles.reviewItem}>Skills: {draft.skills.join(', ') || '—'}</Text>
              <Text style={styles.reviewItem}>Portfolio: {draft.portfolio_url || '—'}</Text>
              <Text style={styles.reviewItem}>Resume: {resumeFile?.name || draft.resume_url || 'Not uploaded'}</Text>

              <View style={styles.confirmRow}>
                <Switch
                  value={draft.terms_confirmed}
                  onValueChange={(v) => updateField('terms_confirmed', v)}
                  trackColor={{ false: COLORS.slate200, true: COLORS.brandBlue }}
                  thumbColor={COLORS.white}
                />
                <Text style={styles.confirmText}>I confirm these details are accurate and complete.</Text>
              </View>
            </View>
          ) : null}
        </AppCard>

        <View style={styles.navRow}>
          {step > 0 ? (
            <SecondaryButton
              title="Back"
              onPress={() => setStep(step - 1)}
              fullWidth={false}
              style={{ flex: 1 }}
            />
          ) : null}
          {step < 4 ? (
            <PrimaryButton
              title="Continue"
              onPress={handleNext}
              fullWidth={false}
              style={{ flex: 1 }}
            />
          ) : (
            <PrimaryButton
              title="Submit Profile"
              icon={<CheckCircle2 size={18} color={COLORS.white} />}
              onPress={handleSubmit}
              loading={submitting}
              fullWidth={false}
              style={{ flex: 1 }}
            />
          )}
        </View>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  groupLabel: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.textHeading,
    marginBottom: SPACING.xsMd,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xsMd },
  reviewBox: { gap: SPACING.sm },
  reviewTitle: { fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading, marginBottom: 4 },
  reviewItem: { fontSize: FONT_SIZE.sm, color: COLORS.textBody, lineHeight: 20 },
  confirmRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginTop: SPACING.md },
  confirmText: { flex: 1, fontSize: FONT_SIZE.xs, color: COLORS.textHeading },
  navRow: { flexDirection: 'row', gap: SPACING.md },
});
