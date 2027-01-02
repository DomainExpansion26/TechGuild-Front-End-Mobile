import React, { useCallback, useEffect, useState } from 'react';
import { Linking, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Mail, Phone, ChevronDown, ChevronUp, LifeBuoy, Paperclip, Star } from 'lucide-react-native';
import {
  AppCard,
  AppTextInput,
  Chip,
  EmptyState,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
  StatusBadge,
  toneForStatus,
} from '../../components';
import { SUPPORT_CONTACT } from '../../constants/strings';
import { helpApi, SupportTicket } from '../../services/api/modules/helpApi';
import { pickDocumentFile } from '../../services/files/fileService';
import { showSnackbar, useAppDispatch } from '../../store';
import { UploadedFileAsset } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { formatDate, getErrorMessage } from '../../utils';

const FAQS = [
  {
    q: 'How does TechGuild milestone escrow work?',
    a: 'Clients fund each milestone via Razorpay. Funds are held safely until work is submitted, reviewed, and approved. Server-side verification protects both parties.',
  },
  {
    q: 'What documents are accepted for KYC verification?',
    a: 'Individuals can submit Aadhaar, PAN, Passport, or Driving License with a selfie plus bank details. Businesses submit GST, Incorporation, PAN, Registration, cancelled cheque, and bank details.',
  },
  {
    q: 'How do Trust Points affect my rank?',
    a: 'Ranks run from F (0 TP) through SSS (20,000 TP). You earn points by verifying your email, completing your profile, passing KYC, and delivering quests successfully.',
  },
  {
    q: 'How do I withdraw earnings?',
    a: 'Verify a payout bank account or UPI ID under Finance → Payout Accounts, then submit an idempotent withdrawal request from Withdraw Funds.',
  },
];

/**
 * Help & Support screen wired to live OpenAPI 3.1.0 endpoints:
 * - POST /v1/help/ticket (multipart: subject, description, files?)
 * - GET /v1/help/tickets
 * - POST /v1/help/feedback ({ feedback, stars })
 */
export const HelpSupportScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [refreshing, setRefreshing] = useState(false);

  // Ticket creation
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [attachment, setAttachment] = useState<UploadedFileAsset | null>(null);
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);

  // Feedback
  const [stars, setStars] = useState(5);
  const [feedback, setFeedback] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const loadTickets = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const res = await helpApi.listMyTickets({ page: 1, limit: 20 });
      const list = Array.isArray(res)
        ? res
        : res?.tickets || res?.items || res?.data || [];
      setTickets(list);
    } catch {
      // Fail gracefully if endpoint rejects for role/empty state
      setTickets([]);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const handleAttach = async () => {
    try {
      const file = await pickDocumentFile({ allowImages: true });
      if (file) setAttachment(file);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not pick file.'), type: 'error' }));
    }
  };

  const handleCreateTicket = async () => {
    if (!subject.trim() || description.trim().length < 10) {
      dispatch(showSnackbar({ message: 'Enter a subject and description (min 10 chars).', type: 'warning' }));
      return;
    }
    setSubmittingTicket(true);
    try {
      await helpApi.createTicket({
        subject: subject.trim(),
        description: description.trim(),
        files: attachment ? [attachment] : undefined,
      });
      setSubject('');
      setDescription('');
      setAttachment(null);
      dispatch(showSnackbar({ message: 'Support ticket submitted!', type: 'success' }));
      loadTickets(true);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not submit ticket.'), type: 'error' }));
    } finally {
      setSubmittingTicket(false);
    }
  };

  const handleSubmitFeedback = async () => {
    if (feedback.trim().length < 5) {
      dispatch(showSnackbar({ message: 'Please enter feedback (min 5 chars).', type: 'warning' }));
      return;
    }
    setSubmittingFeedback(true);
    try {
      await helpApi.submitFeedback({ stars, feedback: feedback.trim() });
      setFeedback('');
      dispatch(showSnackbar({ message: 'Thank you for your feedback!', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not submit feedback.'), type: 'error' }));
    } finally {
      setSubmittingFeedback(false);
    }
  };

  return (
    <ScreenContainer
      scroll
      style={{ backgroundColor: COLORS.figmaBg }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadTickets(true)} />}
    >
      <ScreenHeader title="Help & Support" onBack={() => navigation.goBack()} />
      <View style={styles.body}>
        <AppCard style={{ gap: SPACING.md, borderColor: COLORS.figmaBorderSubtle }}>
          <Text style={styles.heading}>Contact Support</Text>
          <SecondaryButton
            title={`Email: ${SUPPORT_CONTACT.EMAIL}`}
            icon={<Mail size={16} color={COLORS.brandBlue} />}
            onPress={() => Linking.openURL(`mailto:${SUPPORT_CONTACT.EMAIL}`).catch(() => undefined)}
          />
          <SecondaryButton
            title={`Call: ${SUPPORT_CONTACT.PHONE}`}
            icon={<Phone size={16} color={COLORS.brandBlue} />}
            onPress={() => Linking.openURL(`tel:${SUPPORT_CONTACT.PHONE}`).catch(() => undefined)}
          />
        </AppCard>

        {/* Live Support Ticket Form */}
        <AppCard style={{ gap: SPACING.md, borderColor: COLORS.figmaBorderSubtle }}>
          <View style={styles.row}>
            <LifeBuoy size={18} color={COLORS.brandBlue} />
            <Text style={styles.heading}>Submit Support Ticket</Text>
          </View>
          <AppTextInput label="Subject" placeholder="Brief summary of your issue" value={subject} onChangeText={setSubject} required />
          <AppTextInput
            label="Description"
            placeholder="Describe what happened and any quest or transaction ID..."
            value={description}
            onChangeText={setDescription}
            multiline
            required
          />
          <SecondaryButton
            title={attachment ? `Attached: ${attachment.name}` : 'Attach Screenshot / File (Optional)'}
            icon={<Paperclip size={15} color={COLORS.brandBlue} />}
            size="sm"
            onPress={handleAttach}
          />
          <PrimaryButton title="Submit Ticket" onPress={handleCreateTicket} loading={submittingTicket} />
        </AppCard>

        {/* My Tickets */}
        <Text style={styles.heading}>My Support Tickets ({tickets.length})</Text>
        {tickets.length === 0 ? (
          <EmptyState title="No tickets yet" message="Any support tickets you submit will appear here." />
        ) : (
          tickets.map((t, idx) => (
            <AppCard key={t.id || t.ticket_id || idx} style={{ gap: 4, borderColor: COLORS.figmaBorderSubtle }}>
              <View style={styles.ticketTop}>
                <Text style={styles.faqQ} numberOfLines={1}>{t.subject || 'Support Ticket'}</Text>
                <StatusBadge label={t.status || 'Pending'} tone={toneForStatus(t.status || 'pending')} />
              </View>
              <Text style={styles.meta} numberOfLines={2}>{t.description || ''}</Text>
              {t.created_at ? <Text style={styles.time}>{formatDate(t.created_at)}</Text> : null}
            </AppCard>
          ))
        )}

        {/* Feedback */}
        <AppCard style={{ gap: SPACING.md, borderColor: COLORS.figmaBorderSubtle }}>
          <View style={styles.row}>
            <Star size={18} color={COLORS.warning} />
            <Text style={styles.heading}>Share Feedback</Text>
          </View>
          <View style={styles.chipRow}>
            {[1, 2, 3, 4, 5].map((s) => (
              <Chip key={s} label={`${s} ★`} selected={stars === s} onPress={() => setStars(s)} />
            ))}
          </View>
          <AppTextInput
            label="Feedback"
            placeholder="How can we improve TechGuild?"
            value={feedback}
            onChangeText={setFeedback}
            multiline
          />
          <SecondaryButton title="Send Feedback" onPress={handleSubmitFeedback} loading={submittingFeedback} />
        </AppCard>

        <Text style={styles.heading}>Frequently Asked Questions</Text>
        {FAQS.map((faq, idx) => {
          const open = openIndex === idx;
          return (
            <AppCard key={faq.q} style={{ padding: 0, borderColor: COLORS.figmaBorderSubtle }}>
              <Pressable
                onPress={() => setOpenIndex(open ? null : idx)}
                style={styles.faqHeader}
              >
                <Text style={styles.faqQ}>{faq.q}</Text>
                {open ? (
                  <ChevronUp size={18} color={COLORS.textSecondary} />
                ) : (
                  <ChevronDown size={18} color={COLORS.textSecondary} />
                )}
              </Pressable>
              {open ? <Text style={styles.faqA}>{faq.a}</Text> : null}
            </AppCard>
          );
        })}
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  ticketTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: SPACING.sm },
  heading: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xsMd },
  meta: { fontSize: FONT_SIZE.xs, color: COLORS.textBody },
  time: { fontSize: FONT_SIZE.caption, color: COLORS.textSecondary },
  faqHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SPACING.lg, gap: SPACING.md },
  faqQ: { flex: 1, fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading },
  faqA: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.lg, fontSize: FONT_SIZE.xs, color: COLORS.textBody, lineHeight: 19 },
});
