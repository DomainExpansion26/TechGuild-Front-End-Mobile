import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Camera, FileUp, ShieldCheck, CheckCircle2 } from 'lucide-react-native';
import {
  AppCard,
  LoadingView,
  NoticeBanner,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
  StatusBadge,
  Stepper,
  toneForStatus,
} from '../../components';
import { APP_CONFIG } from '../../constants/strings';
import { verificationApi, VerificationStatusResponse } from '../../services/api/modules/verificationApi';
import {
  captureSelfieWithCamera,
  pickDocumentFile,
  validatePickedFile,
} from '../../services/files/fileService';
import { showSnackbar, useAppDispatch } from '../../store';
import { UploadedFileAsset } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SPACING } from '../../theme';
import { getErrorMessage } from '../../utils';

const DOC_TYPES = [
  { id: 'aadhaar', label: 'Aadhaar Card' },
  { id: 'pan', label: 'PAN Card' },
  { id: 'passport', label: 'Passport' },
  { id: 'driving_license', label: 'Driving License' },
] as const;

const STEPS = ['Document', 'Upload', 'Selfie', 'Review'];

export const IndividualVerificationScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [statusData, setStatusData] = useState<VerificationStatusResponse | null>(null);
  const [step, setStep] = useState(0);
  const [docType, setDocType] = useState<string>('aadhaar');
  const [frontFile, setFrontFile] = useState<UploadedFileAsset | null>(null);
  const [backFile, setBackFile] = useState<UploadedFileAsset | null>(null);
  const [selfieFile, setSelfieFile] = useState<UploadedFileAsset | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStatus = useCallback(async () => {
    setLoadingStatus(true);
    try {
      const res = await verificationApi.getStatus();
      setStatusData(res);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to check verification status.'));
    } finally {
      setLoadingStatus(false);
    }
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const currentStatus = (statusData?.status || statusData?.verification_status || 'not_started').toLowerCase();
  const isVerified = currentStatus === 'verified' || currentStatus === 'approved' || Boolean(statusData?.is_verified);
  const isPending = currentStatus === 'pending' || currentStatus === 'under_review';
  const isRejected = currentStatus === 'rejected';

  const pickSide = async (side: 'front' | 'back') => {
    try {
      const file = await pickDocumentFile({ allowImages: true });
      if (!file) {
        return;
      }
      const err = validatePickedFile(file, {
        maxBytes: APP_CONFIG.FILE_LIMITS.KYC_ID_MAX_BYTES,
      });
      if (err) {
        setError(err);
        return;
      }
      setError(null);
      if (side === 'front') {
        setFrontFile(file);
      } else {
        setBackFile(file);
      }
    } catch (e) {
      setError(getErrorMessage(e, 'Could not pick document.'));
    }
  };

  const handleCaptureSelfie = async () => {
    try {
      const file = await captureSelfieWithCamera();
      if (!file) {
        return;
      }
      setError(null);
      setSelfieFile(file);
    } catch (e) {
      setError(getErrorMessage(e, 'Could not open camera. Please check camera permission.'));
    }
  };

  const handleSubmit = async () => {
    if (!frontFile || !selfieFile) {
      setError('Front document and selfie are required.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const payload: Record<string, string | UploadedFileAsset | undefined> = {
        document_type: docType,
        document_front: frontFile,
        document_back: backFile ?? undefined,
        selfie: selfieFile,
      };
      if (isRejected && (statusData?.verification_record_id || statusData?.record_id)) {
        await verificationApi.resubmit(
          String(statusData.verification_record_id || statusData.record_id),
          payload,
        );
      } else {
        await verificationApi.submitIdentity(payload);
      }
      dispatch(showSnackbar({ message: 'Verification submitted for review!', type: 'success' }));
      await loadStatus();
    } catch (err) {
      setError(getErrorMessage(err, 'Verification submission failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenContainer scroll>
      <ScreenHeader title="Identity Verification (KYC)" onBack={() => navigation.goBack()} />
      {loadingStatus ? (
        <LoadingView text="Checking verification status..." />
      ) : (
        <View style={styles.body}>
          {(isVerified || isPending) ? (
            <AppCard style={styles.statusCard}>
              <ShieldCheck
                size={44}
                color={isVerified ? COLORS.success : COLORS.warningStrong}
              />
              <Text style={styles.statusTitle}>
                {isVerified ? 'Identity Verified' : 'Verification Under Review'}
              </Text>
              <StatusBadge
                label={isVerified ? 'verified' : currentStatus}
                tone={toneForStatus(isVerified ? 'verified' : currentStatus)}
              />
              <Text style={styles.statusDesc}>
                {isVerified
                  ? 'Your identity is verified. Your Guild Card displays the verified badge and you unlocked +40 Trust Points.'
                  : 'Our compliance team is reviewing your documents. Typical review takes 24–48 hours.'}
              </Text>
            </AppCard>
          ) : (
            <>
              {isRejected ? (
                <NoticeBanner
                  tone="error"
                  title="Previous submission rejected"
                  message={statusData?.rejection_reason || 'Please review your documents and resubmit clearly.'}
                />
              ) : null}
              <Stepper steps={STEPS} currentStep={step} />
              {error ? <NoticeBanner tone="error" message={error} /> : null}

              <AppCard>
                {step === 0 ? (
                  <View style={styles.stack}>
                    <Text style={styles.heading}>Select ID Document</Text>
                    {DOC_TYPES.map((d) => {
                      const active = docType === d.id;
                      return (
                        <Pressable
                          key={d.id}
                          onPress={() => setDocType(d.id)}
                          style={[styles.docCard, active && styles.docCardActive]}
                        >
                          <Text style={[styles.docLabel, active && { color: COLORS.brandBlue }]}>{d.label}</Text>
                          {active ? <CheckCircle2 size={18} color={COLORS.brandBlue} /> : null}
                        </Pressable>
                      );
                    })}
                  </View>
                ) : null}

                {step === 1 ? (
                  <View style={styles.stack}>
                    <Text style={styles.heading}>Upload Document (PNG, JPG, PDF ≤ 10 MB)</Text>
                    <SecondaryButton
                      title={frontFile ? `Front: ${frontFile.name}` : 'Upload Front Side *'}
                      icon={<FileUp size={18} color={COLORS.brandBlue} />}
                      onPress={() => pickSide('front')}
                    />
                    <SecondaryButton
                      title={backFile ? `Back: ${backFile.name}` : 'Upload Back Side (Optional)'}
                      icon={<FileUp size={18} color={COLORS.brandBlue} />}
                      onPress={() => pickSide('back')}
                    />
                  </View>
                ) : null}

                {step === 2 ? (
                  <View style={styles.stack}>
                    <Text style={styles.heading}>Live Selfie Verification</Text>
                    <Text style={styles.hint}>Take a clear, well-lit front-facing photo matching your ID.</Text>
                    <PrimaryButton
                      title={selfieFile ? `Captured: ${selfieFile.name}` : 'Open Camera & Take Selfie'}
                      icon={<Camera size={18} color={COLORS.white} />}
                      onPress={handleCaptureSelfie}
                    />
                  </View>
                ) : null}

                {step === 3 ? (
                  <View style={styles.stack}>
                    <Text style={styles.heading}>Review Submission</Text>
                    <Text style={styles.meta}>Document Type: {docType.toUpperCase()}</Text>
                    <Text style={styles.meta}>Front File: {frontFile?.name || 'Missing'}</Text>
                    <Text style={styles.meta}>Back File: {backFile?.name || 'Not provided'}</Text>
                    <Text style={styles.meta}>Selfie: {selfieFile?.name || 'Missing'}</Text>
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
                {step < 3 ? (
                  <PrimaryButton
                    title="Continue"
                    onPress={() => {
                      if (step === 1 && !frontFile) {
                        setError('Please upload the front side of your document.');
                        return;
                      }
                      if (step === 2 && !selfieFile) {
                        setError('Please capture a selfie to continue.');
                        return;
                      }
                      setError(null);
                      setStep(step + 1);
                    }}
                    fullWidth={false}
                    style={{ flex: 1 }}
                  />
                ) : (
                  <PrimaryButton
                    title={isRejected ? 'Resubmit KYC' : 'Submit Verification'}
                    onPress={handleSubmit}
                    loading={submitting}
                    fullWidth={false}
                    style={{ flex: 1 }}
                  />
                )}
              </View>
            </>
          )}
        </View>
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  statusCard: { alignItems: 'center', gap: SPACING.sm, padding: SPACING.xl },
  statusTitle: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  statusDesc: { fontSize: FONT_SIZE.sm, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 },
  stack: { gap: SPACING.md },
  heading: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  hint: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
  docCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.lg,
    padding: SPACING.mdLg,
  },
  docCardActive: { borderColor: COLORS.brandBlue, backgroundColor: COLORS.iceBlue },
  docLabel: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading },
  meta: { fontSize: FONT_SIZE.sm, color: COLORS.textBody },
  navRow: { flexDirection: 'row', gap: SPACING.md },
});
