import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Edit3, Paperclip, Send, RotateCcw, CheckCircle2 } from 'lucide-react-native';
import {
  AppCard,
  AppModal,
  AppTextInput,
  ConfirmModal,
  DangerButton,
  IconButton,
  NoticeBanner,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
  StatusBadge,
  toneForStatus,
} from '../../components';
import { APP_CONFIG } from '../../constants/strings';
import { submissionsApi, taskManagementApi } from '../../services/api/modules';
import { pickDocumentFile, validatePickedFile } from '../../services/files/fileService';
import { showSnackbar, useAppDispatch } from '../../store';
import { Milestone } from '../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../theme';
import { formatDate, formatINR, getErrorMessage } from '../../utils';

export const MilestoneDetailScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const dispatch = useAppDispatch();
  const questId: string = route.params.questId;
  const initialMilestone: Milestone = route.params.milestone;
  const [milestone, setMilestone] = useState<Milestone>(initialMilestone);
  const [revisions, setRevisions] = useState<Array<{ note?: string; created_at?: string }>>([]);
  const [submissions, setSubmissions] = useState<Array<{ id?: string; message?: string; submission_url?: string; status?: string; created_at?: string }>>([]);
  const [workUrl, setWorkUrl] = useState('');
  const [workNote, setWorkNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState(initialMilestone.title || '');
  const [editDesc, setEditDesc] = useState(initialMilestone.description || '');
  const [editAmount, setEditAmount] = useState(
    String(initialMilestone.amount ?? (initialMilestone.amount_minor ? initialMilestone.amount_minor / 100 : '')),
  );
  const [editDueDate, setEditDueDate] = useState(initialMilestone.due_date?.slice(0, 10) || '');

  useEffect(() => {
    taskManagementApi
      .getQuestMilestone(questId, initialMilestone.id)
      .then((res) => {
        const obj = (res as { milestone?: Milestone; data?: Milestone })?.milestone ||
          (res as { data?: Milestone })?.data ||
          (res as Milestone);
        if (obj?.id) {
          setMilestone(obj);
        }
      })
      .catch(() => undefined);

    taskManagementApi
      .getQuestMilestoneRevisions(questId, initialMilestone.id)
      .then((res) => {
        const list = Array.isArray(res)
          ? res
          : Array.isArray((res as { revisions?: unknown[] })?.revisions)
          ? ((res as { revisions: unknown[] }).revisions)
          : [];
        setRevisions(list as Array<{ note?: string; created_at?: string }>);
      })
      .catch(() => undefined);

    submissionsApi
      .getSubmissionsByMilestone(initialMilestone.id)
      .then((res) => {
        const obj = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
        const list = Array.isArray(res)
          ? res
          : Array.isArray(obj.submissions)
          ? obj.submissions
          : Array.isArray(obj.data)
          ? obj.data
          : [];
        setSubmissions(list as Array<{ id?: string; message?: string; submission_url?: string; status?: string; created_at?: string }>);
      })
      .catch(() => undefined);
  }, [questId, initialMilestone.id]);

  const status = (milestone.status || 'draft').toLowerCase();

  const handleSendForReview = async () => {
    setBusy(true);
    try {
      await taskManagementApi.sendQuestMilestoneForReview(questId, milestone.id, {
        note: 'Here is the complete project roadmap. Please review.',
      });
      setMilestone((m) => ({ ...m, status: 'in_review' }));
      dispatch(showSnackbar({ message: 'Sent for client review!', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not send for review.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  const handleResubmit = async () => {
    setBusy(true);
    try {
      await taskManagementApi.resubmitQuestMilestone(questId, milestone.id, {
        note: workNote.trim() || 'Updated milestone after requested revisions.',
      });
      setMilestone((m) => ({ ...m, status: 'in_review' }));
      dispatch(showSnackbar({ message: 'Resubmitted for review!', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not resubmit.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  const handleUploadAttachment = async () => {
    try {
      const file = await pickDocumentFile({ allowImages: true });
      if (!file) {
        return;
      }
      const err = validatePickedFile(file, {
        maxBytes: APP_CONFIG.FILE_LIMITS.MILESTONE_ATTACHMENT_MAX_BYTES,
      });
      if (err) {
        dispatch(showSnackbar({ message: err, type: 'error' }));
        return;
      }
      setBusy(true);
      await taskManagementApi.uploadQuestMilestoneAttachment(questId, milestone.id, file);
      dispatch(showSnackbar({ message: 'Attachment uploaded!', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Attachment upload failed.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitWork = async () => {
    if (!workNote.trim() && !workUrl.trim()) {
      dispatch(showSnackbar({ message: 'Provide a deliverable link or submission message.', type: 'warning' }));
      return;
    }
    setBusy(true);
    try {
      await submissionsApi.createSubmission({
        milestone_id: milestone.id,
        submission_url: workUrl.trim() || undefined,
        message: workNote.trim() || undefined,
      });
      setWorkUrl('');
      setWorkNote('');
      dispatch(showSnackbar({ message: 'Work submitted successfully!', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Work submission failed.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitForRelease = async () => {
    setBusy(true);
    try {
      await taskManagementApi.submitQuestMilestoneForRelease(questId, milestone.id, {});
      setMilestone((m) => ({ ...m, status: 'pending_release' }));
      dispatch(showSnackbar({ message: 'Submitted for escrow release!', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not submit for release.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!editTitle.trim()) {
      dispatch(showSnackbar({ message: 'Title is required.', type: 'warning' }));
      return;
    }
    const amt = Number(editAmount);
    setBusy(true);
    try {
      await taskManagementApi.updateQuestMilestone(questId, milestone.id, {
        title: editTitle.trim(),
        description: editDesc.trim(),
        ...(Number.isFinite(amt) && amt > 0 ? { amount: amt } : {}),
        ...(editDueDate.trim() ? { due_date: editDueDate.trim() } : {}),
      });
      setMilestone((m) => ({
        ...m,
        title: editTitle.trim(),
        description: editDesc.trim(),
        amount: Number.isFinite(amt) && amt > 0 ? amt : m.amount,
        due_date: editDueDate.trim() || m.due_date,
      }));
      setEditOpen(false);
      dispatch(showSnackbar({ message: 'Milestone updated!', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not update milestone.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      await taskManagementApi.deleteQuestMilestone(questId, milestone.id);
      dispatch(showSnackbar({ message: 'Milestone deleted.', type: 'success' }));
      navigation.goBack();
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Delete failed.'), type: 'error' }));
    } finally {
      setBusy(false);
      setConfirmDelete(false);
    }
  };

  return (
    <ScreenContainer scroll>
      <ScreenHeader
        title="Milestone"
        subtitle={route.params.questTitle}
        onBack={() => navigation.goBack()}
        right={
          <IconButton
            icon={<Edit3 size={18} color={COLORS.brandBlue} />}
            onPress={() => setEditOpen(true)}
            accessibilityLabel="Edit milestone"
          />
        }
      />
      <View style={styles.body}>
        <AppCard>
          <View style={styles.topRow}>
            <Text style={styles.title}>{milestone.title}</Text>
            <StatusBadge label={status} tone={toneForStatus(status)} />
          </View>
          <Text style={styles.amount}>
            {formatINR(milestone.amount ?? (milestone.amount_minor ? milestone.amount_minor / 100 : 0))}
          </Text>
          {milestone.description ? <Text style={styles.desc}>{milestone.description}</Text> : null}
          <Text style={styles.meta}>
            Start: {formatDate(milestone.start_date)} · Due: {formatDate(milestone.due_date)}
          </Text>
        </AppCard>

        {(milestone.tasks?.length ?? 0) > 0 ? (
          <AppCard>
            <Text style={styles.sectionTitle}>Tasks</Text>
            {milestone.tasks?.map((t) => (
              <View key={t.id} style={styles.taskRow}>
                <Text style={styles.taskTitle}>{t.title}</Text>
                <StatusBadge label={t.status || 'pending'} tone={toneForStatus(t.status)} />
              </View>
            ))}
          </AppCard>
        ) : null}

        {revisions.length > 0 ? (
          <AppCard>
            <Text style={styles.sectionTitle}>Revision History</Text>
            {revisions.map((r, i) => (
              <NoticeBanner
                key={i}
                tone="warning"
                title={formatDate(r.created_at)}
                message={r.note || 'Revision requested.'}
              />
            ))}
          </AppCard>
        ) : null}

        {submissions.length > 0 ? (
          <AppCard style={{ gap: SPACING.xs }}>
            <Text style={styles.sectionTitle}>Previous Submissions ({submissions.length})</Text>
            {submissions.map((sub, i) => (
              <View key={sub.id || i} style={styles.taskRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.taskTitle}>{sub.message || 'Deliverable submission'}</Text>
                  <Text style={styles.meta}>
                    {sub.submission_url ? `${sub.submission_url} · ` : ''}
                    {formatDate(sub.created_at)}
                  </Text>
                </View>
                <StatusBadge label={sub.status || 'submitted'} tone={toneForStatus(sub.status)} />
              </View>
            ))}
          </AppCard>
        ) : null}

        <AppCard>
          <Text style={styles.sectionTitle}>Deliverables & Actions</Text>
          <AppTextInput
            label="Deliverable URL"
            placeholder="https://github.com/... or Figma link"
            value={workUrl}
            onChangeText={setWorkUrl}
            autoCapitalize="none"
          />
          <AppTextInput
            label="Notes / Message"
            placeholder="Describe what you delivered or updated..."
            value={workNote}
            onChangeText={setWorkNote}
            multiline
          />
          <View style={styles.actions}>
            <SecondaryButton
              title="Upload Attachment (≤ 2 MB)"
              icon={<Paperclip size={16} color={COLORS.brandBlue} />}
              onPress={handleUploadAttachment}
              loading={busy}
            />
            {status === 'draft' ? (
              <PrimaryButton
                title="Send Roadmap for Review"
                icon={<Send size={16} color={COLORS.white} />}
                onPress={handleSendForReview}
                loading={busy}
              />
            ) : null}
            {['revision_requested', 'revision_required', 'changes_requested'].includes(status) ? (
              <PrimaryButton
                title="Resubmit Milestone"
                icon={<RotateCcw size={16} color={COLORS.white} />}
                onPress={handleResubmit}
                loading={busy}
              />
            ) : null}
            <PrimaryButton
              title="Submit Deliverable Work"
              onPress={handleSubmitWork}
              loading={busy}
            />
            {['approved', 'completed', 'in_progress', 'funded'].includes(status) ? (
              <SecondaryButton
                title="Submit for Escrow Release"
                icon={<CheckCircle2 size={16} color={COLORS.brandBlue} />}
                onPress={handleSubmitForRelease}
                loading={busy}
              />
            ) : null}
            {status === 'draft' ? (
              <DangerButton
                title="Delete Draft Milestone"
                onPress={() => setConfirmDelete(true)}
                disabled={busy}
              />
            ) : null}
          </View>
        </AppCard>
      </View>

      <AppModal visible={editOpen} title="Edit Milestone" onClose={() => setEditOpen(false)}>
        <AppTextInput label="Title" value={editTitle} onChangeText={setEditTitle} required />
        <AppTextInput label="Description" value={editDesc} onChangeText={setEditDesc} multiline />
        <AppTextInput label="Amount (INR)" value={editAmount} onChangeText={setEditAmount} keyboardType="numeric" />
        <AppTextInput label="Due Date (YYYY-MM-DD)" value={editDueDate} onChangeText={setEditDueDate} placeholder="2027-01-15" />
        <PrimaryButton title="Save Changes" onPress={handleSaveEdit} loading={busy} />
      </AppModal>

      <ConfirmModal
        visible={confirmDelete}
        title="Delete Milestone"
        message="This draft milestone will be permanently removed."
        confirmLabel="Delete"
        destructive
        loading={busy}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: SPACING.sm },
  title: { flex: 1, fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  amount: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold, color: COLORS.brandBlue, marginTop: SPACING.xs },
  desc: { fontSize: FONT_SIZE.sm, color: COLORS.textBody, marginTop: SPACING.xs },
  meta: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary, marginTop: SPACING.sm },
  sectionTitle: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading, marginBottom: SPACING.sm },
  taskRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: SPACING.xsMd, gap: SPACING.sm },
  taskTitle: { flex: 1, fontSize: FONT_SIZE.sm, color: COLORS.textPrimary },
  actions: { gap: SPACING.sm },
});
