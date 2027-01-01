import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Edit3, ImagePlus, Plus, Trash2, UserPlus } from 'lucide-react-native';
import {
  AppCard,
  AppModal,
  AppTextInput,
  Avatar,
  Chip,
  ConfirmModal,
  DangerButton,
  IconButton,
  LoadingView,
  NoticeBanner,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
  SectionHeader,
  StatusBadge,
} from '../../../components';
import { APP_CONFIG } from '../../../constants/strings';
import { partyApi } from '../../../services/api/modules/partyApi';
import { profileApi } from '../../../services/api/modules/profileApi';
import { pickImageFromLibrary, validatePickedFile } from '../../../services/files/fileService';
import { showSnackbar, useAppDispatch } from '../../../store';
import {
  Milestone,
  Party,
  PartyMember,
  PartyPortfolioItem,
  PartySkillItem,
  Quest,
} from '../../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../theme';
import { getErrorMessage } from '../../../utils';

interface InvitationItem {
  id: string;
  user_id?: string;
  invitee_name?: string;
  invitee_email?: string;
  status?: string;
  message?: string;
}

export const PartyLeadDashboardScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const dispatch = useAppDispatch();
  const [partyId, setPartyId] = useState<string>(route.params?.partyId || '');
  const [party, setParty] = useState<Party | null>(null);
  const [members, setMembers] = useState<PartyMember[]>([]);
  const [invitations, setInvitations] = useState<InvitationItem[]>([]);
  const [skills, setSkills] = useState<PartySkillItem[]>([]);
  const [portfolio, setPortfolio] = useState<PartyPortfolioItem[]>([]);
  const [activeQuests, setActiveQuests] = useState<Quest[]>([]);
  const [questMilestones, setQuestMilestones] = useState<Record<string, Milestone[]>>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteUserId, setInviteUserId] = useState('');
  const [inviteMsg, setInviteMsg] = useState('');

  const [skillModal, setSkillModal] = useState(false);
  const [editingSkill, setEditingSkill] = useState<PartySkillItem | null>(null);
  const [newSkill, setNewSkill] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState('mid');

  const [pfModal, setPfModal] = useState(false);
  const [editingPf, setEditingPf] = useState<PartyPortfolioItem | null>(null);
  const [pfTitle, setPfTitle] = useState('');
  const [pfDesc, setPfDesc] = useState('');
  const [pfUrl, setPfUrl] = useState('');
  const [pfGithub, setPfGithub] = useState('');

  const [assignTarget, setAssignTarget] = useState<Milestone | null>(null);
  const [assignMemberIds, setAssignMemberIds] = useState<string[]>([]);
  const [assignNote, setAssignNote] = useState('');

  const [removeMemberTarget, setRemoveMemberTarget] = useState<PartyMember | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      try {
        let id = partyId;
        if (!id) {
          const myRes = await partyApi.getMyParties();
          const list = Array.isArray(myRes) ? myRes : myRes?.parties || myRes?.data || [];
          id = list[0]?.id || '';
          setPartyId(id);
        }
        if (!id) {
          setParty(null);
          return;
        }
        const [pRes, mRes, invRes, sRes, pfRes, qRes] = await Promise.allSettled([
          partyApi.getPartyById(id),
          partyApi.getPartyMembers(id),
          partyApi.getPartyInvitations(id),
          partyApi.getPartySkills(id),
          partyApi.getPartyPortfolio(id),
          partyApi.getActiveQuests(),
        ]);
        if (pRes.status === 'fulfilled') {
          setParty(pRes.value);
          setEditName(pRes.value.name || '');
          setEditDesc(pRes.value.description || '');
        }
        if (mRes.status === 'fulfilled') {
          const v = mRes.value;
          setMembers(Array.isArray(v) ? v : v.members || v.data || []);
        }
        if (invRes.status === 'fulfilled') {
          const v = invRes.value as { invitations?: InvitationItem[]; data?: InvitationItem[] } | InvitationItem[];
          setInvitations(Array.isArray(v) ? v : v?.invitations || v?.data || []);
        }
        if (sRes.status === 'fulfilled') {
          const v = sRes.value;
          setSkills(Array.isArray(v) ? v : v.skills || v.data || []);
        }
        if (pfRes.status === 'fulfilled') {
          const v = pfRes.value;
          setPortfolio(Array.isArray(v) ? v : v.portfolio || v.data || []);
        }
        if (qRes.status === 'fulfilled') {
          const v = qRes.value as { quests?: Quest[]; data?: Quest[] } | Quest[];
          const quests = Array.isArray(v) ? v : v?.quests || v?.data || [];
          setActiveQuests(quests);

          const msMap: Record<string, Milestone[]> = {};
          const dashResults = await Promise.allSettled(
            quests.slice(0, 5).map(async (q) => {
              const qId = q.quest_id || q.id;
              const dash = await partyApi.getQuestDashboard(qId);
              const d = (dash && typeof dash === 'object' ? dash : {}) as Record<string, unknown>;
              const msList = Array.isArray(d.milestones)
                ? (d.milestones as Milestone[])
                : Array.isArray((d.data as Record<string, unknown>)?.milestones)
                ? ((d.data as Record<string, unknown>).milestones as Milestone[])
                : [];
              return [qId, msList] as const;
            }),
          );
          dashResults.forEach((r) => {
            if (r.status === 'fulfilled') {
              msMap[r.value[0]] = r.value[1];
            }
          });
          setQuestMilestones(msMap);
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [partyId],
  );

  useEffect(() => {
    load();
  }, [load]);

  const handleUpdateParty = async () => {
    if (!party) {
      return;
    }
    setBusy(true);
    try {
      await partyApi.updateParty(party.id, {
        name: editName,
        description: editDesc,
        is_hiring: party.is_hiring,
        logo_url: party.logo_url || '',
        banner_url: party.banner_url || '',
      });
      setEditOpen(false);
      dispatch(showSnackbar({ message: 'Party updated!', type: 'success' }));
      load(true);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Update failed.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  const handleUploadPartyLogo = async () => {
    if (!party) {
      return;
    }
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
        dispatch(showSnackbar({ message: err, type: 'error' }));
        return;
      }
      const up = await profileApi.uploadLogo(file);
      if (up.logo_url) {
        await partyApi.updateParty(party.id, {
          name: party.name,
          description: party.description,
          is_hiring: party.is_hiring,
          logo_url: up.logo_url,
          banner_url: party.banner_url || '',
        });
        dispatch(showSnackbar({ message: 'Party logo updated!', type: 'success' }));
        load(true);
      }
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Logo upload failed.'), type: 'error' }));
    }
  };

  const handleInviteMember = async () => {
    if (!party || !inviteUserId.trim()) {
      dispatch(showSnackbar({ message: 'Enter the invitee user ID.', type: 'warning' }));
      return;
    }
    setBusy(true);
    try {
      await partyApi.inviteMember(party.id, {
        user_id: inviteUserId.trim(),
        message: inviteMsg.trim(),
      });
      setInviteOpen(false);
      setInviteUserId('');
      setInviteMsg('');
      dispatch(showSnackbar({ message: 'Invitation sent!', type: 'success' }));
      load(true);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not send invitation.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSkill = async () => {
    if (!party || !newSkill.trim()) {
      return;
    }
    setBusy(true);
    try {
      if (editingSkill) {
        await partyApi.updateSkill(editingSkill.id, {
          skill_name: newSkill.trim(),
          experience_level: newSkillLevel,
        });
        dispatch(showSnackbar({ message: 'Skill updated.', type: 'success' }));
      } else {
        await partyApi.addSkill(party.id, {
          skill_name: newSkill.trim(),
          experience_level: newSkillLevel,
        });
        dispatch(showSnackbar({ message: 'Skill added.', type: 'success' }));
      }
      setNewSkill('');
      setNewSkillLevel('mid');
      setEditingSkill(null);
      setSkillModal(false);
      load(true);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not save skill.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSkill = async (skillId: string) => {
    try {
      await partyApi.deleteSkill(skillId);
      setSkills((prev) => prev.filter((s) => s.id !== skillId));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not delete skill.'), type: 'error' }));
    }
  };

  const handleSavePortfolio = async () => {
    if (!party || !pfTitle.trim()) {
      return;
    }
    setBusy(true);
    try {
      const payload = {
        title: pfTitle.trim(),
        description: pfDesc.trim(),
        project_url: pfUrl.trim() || null,
        github_url: pfGithub.trim() || null,
      };
      if (editingPf) {
        await partyApi.updatePortfolio(editingPf.id, payload);
        dispatch(showSnackbar({ message: 'Portfolio updated.', type: 'success' }));
      } else {
        await partyApi.addPortfolio(party.id, payload);
        dispatch(showSnackbar({ message: 'Portfolio item added.', type: 'success' }));
      }
      setPfTitle('');
      setPfDesc('');
      setPfUrl('');
      setPfGithub('');
      setEditingPf(null);
      setPfModal(false);
      load(true);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not save portfolio item.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  const handleAssignMilestone = async () => {
    if (!assignTarget || assignMemberIds.length === 0) {
      dispatch(showSnackbar({ message: 'Select at least one party member.', type: 'warning' }));
      return;
    }
    setBusy(true);
    try {
      await partyApi.assignMilestone(assignTarget.id, {
        member_ids: assignMemberIds,
        note: assignNote.trim(),
      });
      setAssignTarget(null);
      setAssignMemberIds([]);
      setAssignNote('');
      dispatch(showSnackbar({ message: 'Milestone assigned!', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not assign milestone.'), type: 'error' }));
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveMember = async () => {
    if (!party || !removeMemberTarget) {
      return;
    }
    setBusy(true);
    try {
      await partyApi.removeMember(party.id, removeMemberTarget.id);
      setMembers((prev) => prev.filter((m) => m.id !== removeMemberTarget.id));
      dispatch(showSnackbar({ message: 'Member removed.', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not remove member.'), type: 'error' }));
    } finally {
      setBusy(false);
      setRemoveMemberTarget(null);
    }
  };

  const toggleAssignMember = (memberId: string) => {
    setAssignMemberIds((prev) =>
      prev.includes(memberId) ? prev.filter((x) => x !== memberId) : [...prev, memberId],
    );
  };

  return (
    <ScreenContainer
      scroll
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <ScreenHeader
        title="Party Lead Dashboard"
        onBack={() => navigation.goBack()}
        right={
          party ? (
            <IconButton
              icon={<Edit3 size={18} color={COLORS.brandBlue} />}
              onPress={() => setEditOpen(true)}
              accessibilityLabel="Edit party"
            />
          ) : undefined
        }
      />

      {loading ? (
        <LoadingView text="Loading party dashboard..." />
      ) : !party ? (
        <View style={styles.body}>
          <NoticeBanner tone="info" message="You don't lead an active party yet." />
        </View>
      ) : (
        <View style={styles.body}>
          <AppCard>
            <View style={styles.topRow}>
              <Text style={styles.title}>{party.name}</Text>
              <StatusBadge label="Lead" tone="primary" />
            </View>
            <Text style={styles.slug}>@{party.slug}</Text>
            <Text style={styles.desc}>{party.description || 'No description.'}</Text>
          </AppCard>

          <SectionHeader
            title={`Members (${members.length})`}
            actionLabel="+ Invite"
            onAction={() => setInviteOpen(true)}
          />
          <AppCard>
            {members.length === 0 ? (
              <Text style={styles.muted}>No members yet.</Text>
            ) : (
              members.map((m) => (
                <View key={m.id} style={styles.memberRow}>
                  <Avatar name={m.name || m.display_name || m.email} uri={m.avatar_url} size={36} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.memberName}>{m.name || m.display_name || m.email || 'Member'}</Text>
                    <Text style={styles.muted}>{m.role || 'member'}</Text>
                  </View>
                  {!/(lead|leader|owner)/i.test(m.role || '') ? (
                    <IconButton
                      icon={<Trash2 size={16} color={COLORS.error} />}
                      onPress={() => setRemoveMemberTarget(m)}
                      accessibilityLabel={`Remove ${m.name || 'member'}`}
                    />
                  ) : null}
                </View>
              ))
            )}
          </AppCard>

          {invitations.length > 0 ? (
            <>
              <SectionHeader title={`Pending Invitations (${invitations.length})`} />
              <AppCard style={{ gap: SPACING.xsMd }}>
                {invitations.map((inv) => (
                  <View key={inv.id} style={styles.pfRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.memberName}>{inv.invitee_name || inv.invitee_email || inv.user_id || inv.id}</Text>
                      {inv.message ? <Text style={styles.muted}>{inv.message}</Text> : null}
                    </View>
                    <StatusBadge label={inv.status || 'pending'} tone="warning" />
                  </View>
                ))}
              </AppCard>
            </>
          ) : null}

          <SectionHeader
            title="Skills"
            actionLabel="+ Add"
            onAction={() => {
              setEditingSkill(null);
              setNewSkill('');
              setNewSkillLevel('mid');
              setSkillModal(true);
            }}
          />
          <AppCard>
            <View style={styles.chipWrap}>
              {skills.length === 0 ? (
                <Text style={styles.muted}>No skills added yet.</Text>
              ) : (
                skills.map((s) => (
                  <Chip
                    key={s.id}
                    label={`${s.skill_name} (${s.experience_level || 'mid'})`}
                    selected
                    onPress={() => {
                      setEditingSkill(s);
                      setNewSkill(s.skill_name);
                      setNewSkillLevel(s.experience_level || 'mid');
                      setSkillModal(true);
                    }}
                  />
                ))
              )}
            </View>
          </AppCard>

          <SectionHeader
            title="Portfolio"
            actionLabel="+ Add"
            onAction={() => {
              setEditingPf(null);
              setPfTitle('');
              setPfDesc('');
              setPfUrl('');
              setPfGithub('');
              setPfModal(true);
            }}
          />
          <AppCard style={{ gap: SPACING.sm }}>
            {portfolio.length === 0 ? (
              <Text style={styles.muted}>No portfolio items yet.</Text>
            ) : (
              portfolio.map((item) => (
                <View key={item.id} style={styles.pfRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.memberName}>{item.title}</Text>
                    {item.description ? <Text style={styles.muted}>{item.description}</Text> : null}
                  </View>
                  <IconButton
                    icon={<Edit3 size={15} color={COLORS.brandBlue} />}
                    onPress={() => {
                      setEditingPf(item);
                      setPfTitle(item.title);
                      setPfDesc(item.description || '');
                      setPfUrl(item.project_url || '');
                      setPfGithub(item.github_url || '');
                      setPfModal(true);
                    }}
                    accessibilityLabel={`Edit ${item.title}`}
                  />
                  <IconButton
                    icon={<Trash2 size={16} color={COLORS.error} />}
                    onPress={() =>
                      partyApi
                        .deletePortfolio(item.id)
                        .then(() => setPortfolio((p) => p.filter((x) => x.id !== item.id)))
                        .catch((e) =>
                          dispatch(showSnackbar({ message: getErrorMessage(e), type: 'error' })),
                        )
                    }
                    accessibilityLabel={`Delete ${item.title}`}
                  />
                </View>
              ))
            )}
          </AppCard>

          <SectionHeader title={`Active Quests & Assignments (${activeQuests.length})`} />
          {activeQuests.length === 0 ? (
            <AppCard>
              <Text style={styles.muted}>No active team quests to assign yet.</Text>
            </AppCard>
          ) : (
            activeQuests.map((q) => {
              const qId = q.quest_id || q.id;
              const msList = questMilestones[qId] || [];
              return (
                <AppCard key={qId} style={{ gap: SPACING.sm }}>
                  <Text style={styles.memberName}>{q.title}</Text>
                  {msList.length === 0 ? (
                    <Text style={styles.muted}>No milestones returned for this quest.</Text>
                  ) : (
                    msList.map((ms) => (
                      <View key={ms.id} style={styles.pfRow}>
                        <Text style={[styles.muted, { flex: 1, color: COLORS.textPrimary }]}>{ms.title}</Text>
                        <SecondaryButton
                          title="Assign"
                          size="sm"
                          fullWidth={false}
                          onPress={() => {
                            setAssignTarget(ms);
                            setAssignMemberIds([]);
                            setAssignNote('');
                          }}
                        />
                      </View>
                    ))
                  )}
                </AppCard>
              );
            })
          )}

          <SectionHeader title="Danger Zone" />
          <View style={styles.btnRow}>
            <SecondaryButton
              title="Leave / Transfer"
              onPress={() =>
                navigation.navigate('LeaveParty', {
                  partyId: party.id,
                  partyName: party.name,
                  isLead: true,
                })
              }
              fullWidth={false}
              size="sm"
              style={{ flex: 1 }}
            />
            <DangerButton
              title="Delete Party"
              onPress={() =>
                navigation.navigate('DeleteParty', {
                  partyId: party.id,
                  partyName: party.name,
                })
              }
              fullWidth={false}
              size="sm"
              style={{ flex: 1 }}
            />
          </View>
        </View>
      )}

      <AppModal visible={editOpen} title="Edit Party" onClose={() => setEditOpen(false)}>
        <SecondaryButton
          title="Upload Party Logo"
          icon={<ImagePlus size={16} color={COLORS.brandBlue} />}
          onPress={handleUploadPartyLogo}
          style={{ marginBottom: SPACING.md }}
        />
        <AppTextInput label="Party Name" value={editName} onChangeText={setEditName} />
        <AppTextInput label="Description" value={editDesc} onChangeText={setEditDesc} multiline />
        <PrimaryButton title="Save Changes" onPress={handleUpdateParty} loading={busy} />
      </AppModal>

      <AppModal visible={inviteOpen} title="Invite Member" onClose={() => setInviteOpen(false)}>
        <NoticeBanner
          tone="info"
          message="User search API is not integrated yet. Paste the invitee's User ID UUID to send an invitation."
        />
        <AppTextInput label="User ID (UUID)" value={inviteUserId} onChangeText={setInviteUserId} autoCapitalize="none" required />
        <AppTextInput label="Message (Optional)" value={inviteMsg} onChangeText={setInviteMsg} multiline />
        <PrimaryButton title="Send Invite" icon={<UserPlus size={16} color={COLORS.white} />} onPress={handleInviteMember} loading={busy} />
      </AppModal>

      <AppModal visible={skillModal} title={editingSkill ? 'Edit Skill' : 'Add Skill'} onClose={() => setSkillModal(false)}>
        <AppTextInput label="Skill Name" placeholder="e.g. React Native" value={newSkill} onChangeText={setNewSkill} />
        <View style={[styles.chipWrap, { marginBottom: SPACING.md }]}>
          {['junior', 'mid', 'senior', 'expert'].map((lvl) => (
            <Chip key={lvl} label={lvl} selected={newSkillLevel === lvl} onPress={() => setNewSkillLevel(lvl)} />
          ))}
        </View>
        <View style={styles.btnRow}>
          {editingSkill ? (
            <DangerButton
              title="Delete"
              fullWidth={false}
              style={{ flex: 1 }}
              onPress={() => {
                handleDeleteSkill(editingSkill.id);
                setSkillModal(false);
                setEditingSkill(null);
              }}
            />
          ) : null}
          <PrimaryButton
            title={editingSkill ? 'Save Skill' : 'Add Skill'}
            icon={editingSkill ? undefined : <Plus size={16} color={COLORS.white} />}
            onPress={handleSaveSkill}
            loading={busy}
            fullWidth={false}
            style={{ flex: 1 }}
          />
        </View>
      </AppModal>

      <AppModal visible={pfModal} title={editingPf ? 'Edit Portfolio Item' : 'Add Portfolio Item'} onClose={() => setPfModal(false)}>
        <AppTextInput label="Title" value={pfTitle} onChangeText={setPfTitle} required />
        <AppTextInput label="Description" value={pfDesc} onChangeText={setPfDesc} multiline />
        <AppTextInput label="Project URL" value={pfUrl} onChangeText={setPfUrl} autoCapitalize="none" />
        <AppTextInput label="GitHub URL" value={pfGithub} onChangeText={setPfGithub} autoCapitalize="none" />
        <PrimaryButton title={editingPf ? 'Save Changes' : 'Add Portfolio'} onPress={handleSavePortfolio} loading={busy} />
      </AppModal>

      <AppModal visible={Boolean(assignTarget)} title={`Assign: ${assignTarget?.title || ''}`} onClose={() => setAssignTarget(null)}>
        <View style={[styles.chipWrap, { marginBottom: SPACING.md }]}>
          {members.map((m) => {
            const id = String(m.user_id || m.id);
            return (
              <Chip
                key={id}
                label={m.name || m.display_name || m.email || id}
                selected={assignMemberIds.includes(id)}
                onPress={() => toggleAssignMember(id)}
              />
            );
          })}
        </View>
        <AppTextInput label="Assignment Note" value={assignNote} onChangeText={setAssignNote} multiline />
        <PrimaryButton title="Assign Milestone" onPress={handleAssignMilestone} loading={busy} />
      </AppModal>

      <ConfirmModal
        visible={Boolean(removeMemberTarget)}
        title="Remove Member"
        message={`Remove ${removeMemberTarget?.name || 'this member'} from the party?`}
        confirmLabel="Remove"
        destructive
        loading={busy}
        onConfirm={handleRemoveMember}
        onCancel={() => setRemoveMemberTarget(null)}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  body: { padding: SPACING.lg, gap: SPACING.md },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: FONT_SIZE.xl, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading, flex: 1 },
  slug: { fontSize: FONT_SIZE.xs, color: COLORS.brandBlue, marginTop: 2 },
  desc: { fontSize: FONT_SIZE.sm, color: COLORS.textBody, marginTop: SPACING.sm },
  memberRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, paddingVertical: SPACING.xsMd },
  pfRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  memberName: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading },
  muted: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xsMd },
  btnRow: { flexDirection: 'row', gap: SPACING.md },
});
