import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CheckCheck, Edit3, Paperclip, Pin, Send, Trash2, Users, Volume2, VolumeX } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AppModal,
  AppTextInput,
  Avatar,
  ConfirmModal,
  IconButton,
  LoadingView,
  PrimaryButton,
  ScreenHeader,
  SecondaryButton,
} from '../../../components';
import { useAuth } from '../../../context/AuthContext';
import { communicationApi } from '../../../services/api/modules/communicationApi';
import { pickDocumentFile } from '../../../services/files/fileService';
import { connectChannelRealtime } from '../../../services/realtime/centrifugoService';
import { showSnackbar, useAppDispatch } from '../../../store';
import { ChatMessage, CommunicationChannel } from '../../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SPACING } from '../../../theme';
import { formatTimeShort, getErrorMessage } from '../../../utils';

const QUICK_EMOJIS = ['👍', '❤️', '😂', '🎉', '🚀'];

export const ChatRoomScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const channel: CommunicationChannel = route.params.channel;
  const myId = String(user?.user_id || user?.id || user?.sub || '');

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [members, setMembers] = useState<Array<{ id?: string; name?: string; email?: string }>>([]);
  const [pinnedMessages, setPinnedMessages] = useState<ChatMessage[]>([]);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [cursor, setCursor] = useState<string | undefined>();
  const [hasMore, setHasMore] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [muted, setMuted] = useState(Boolean(channel.muted));
  const [realtimeStatus, setRealtimeStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('connecting');
  const [membersOpen, setMembersOpen] = useState(false);
  const [selectedMsg, setSelectedMsg] = useState<ChatMessage | null>(null);
  const [editTarget, setEditTarget] = useState<ChatMessage | null>(null);
  const [editText, setEditText] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ChatMessage | null>(null);
  const [deleting, setDeleting] = useState(false);

  const upsertMessage = useCallback((incoming: ChatMessage) => {
    setMessages((prev) => {
      const idx = prev.findIndex((m) => m.id === incoming.id);
      const next = idx >= 0
        ? prev.map((m, i) => (i === idx ? { ...m, ...incoming } : m))
        : [...prev, incoming];
      return next.sort((a, b) =>
        String(a.created_at || '').localeCompare(String(b.created_at || '')),
      );
    });
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [msgRes, detailRes] = await Promise.allSettled([
          communicationApi.getChannelMessages(channel.id),
          communicationApi.getChannelDetails(channel.id),
        ]);
        if (msgRes.status === 'fulfilled') {
          const res = msgRes.value;
          const list = Array.isArray(res?.messages)
            ? res.messages
            : Array.isArray(res?.items)
            ? res.items
            : [];
          if (active) {
            setMessages(
              list.sort((a, b) =>
                String(a.created_at || '').localeCompare(String(b.created_at || '')),
              ),
            );
            setCursor(res?.next_cursor);
            setHasMore(Boolean(res?.has_more && res?.next_cursor));
          }
        } else if (active) {
          dispatch(showSnackbar({ message: getErrorMessage(msgRes.reason, 'Failed to load messages.'), type: 'error' }));
        }
        if (detailRes.status === 'fulfilled' && active && detailRes.value) {
          if (typeof detailRes.value.muted === 'boolean') {
            setMuted(detailRes.value.muted);
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    })();

    let disconnect: (() => void) | undefined;
    if (myId) {
      connectChannelRealtime({
        userId: myId,
        channelId: channel.id,
        handlers: {
          onPublication: upsertMessage,
          onStatusChange: (status) => {
            if (active) {
              setRealtimeStatus(status);
            }
          },
        },
      })
        .then((handle) => {
          if (active) {
            disconnect = handle.disconnect;
          } else {
            handle.disconnect();
          }
        })
        .catch(() => {
          if (active) {
            setRealtimeStatus('error');
          }
        });
    }

    return () => {
      active = false;
      disconnect?.();
    };
  }, [channel.id, myId, upsertMessage, dispatch]);

  const handleSend = async () => {
    const text = draft.trim();
    if (!text) {
      return;
    }
    setSending(true);
    try {
      const sent = await communicationApi.sendChannelMessage(channel.id, text, 'text');
      if (sent?.id) {
        upsertMessage(sent);
      }
      setDraft('');
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Send failed.'), type: 'error' }));
    } finally {
      setSending(false);
    }
  };

  const handleUpload = async () => {
    try {
      const file = await pickDocumentFile({ allowImages: true });
      if (!file) {
        return;
      }
      await communicationApi.uploadChannelFile(channel.id, file);
      dispatch(showSnackbar({ message: `Uploaded ${file.name}`, type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Upload failed.'), type: 'error' }));
    }
  };

  const handleToggleMute = async () => {
    const next = !muted;
    setMuted(next);
    try {
      await communicationApi.setChannelMuted(channel.id, next);
    } catch {
      setMuted(!next);
    }
  };

  const openMembers = async () => {
    setMembersOpen(true);
    try {
      const res = await communicationApi.getChannelMembers(channel.id);
      const list = Array.isArray(res)
        ? res
        : (res as { members?: unknown[]; data?: unknown[] })?.members ||
          (res as { data?: unknown[] })?.data ||
          [];
      setMembers(list as Array<{ id?: string; name?: string; email?: string }>);
    } catch {
      // Keep empty state
    }
  };

  const openPinned = async () => {
    setPinnedOpen(true);
    try {
      const res = await communicationApi.getPinnedChannelMessages(channel.id);
      const list = Array.isArray(res) ? res : res?.messages || [];
      setPinnedMessages(list);
    } catch {
      setPinnedMessages(messages.filter((m) => m.pinned));
    }
  };

  const handleLoadOlder = async () => {
    if (!hasMore || !cursor || loadingMore) {
      return;
    }
    setLoadingMore(true);
    try {
      const res = await communicationApi.getChannelMessages(channel.id, { cursor });
      const older = Array.isArray(res?.messages)
        ? res.messages
        : Array.isArray(res?.items)
        ? res.items
        : [];
      setMessages((prev) => {
        const map = new Map<string, ChatMessage>();
        [...older, ...prev].forEach((m) => map.set(m.id, m));
        return Array.from(map.values()).sort((a, b) =>
          String(a.created_at || '').localeCompare(String(b.created_at || '')),
        );
      });
      setCursor(res?.next_cursor);
      setHasMore(Boolean(res?.has_more && res?.next_cursor));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not load older messages.'), type: 'error' }));
    } finally {
      setLoadingMore(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!editTarget || !editText.trim()) {
      return;
    }
    try {
      await communicationApi.updateChannelMessage(channel.id, editTarget.id, editText.trim());
      setMessages((prev) =>
        prev.map((m) =>
          m.id === editTarget.id
            ? { ...m, content_text: editText.trim(), content: editText.trim() }
            : m,
        ),
      );
      setEditTarget(null);
      setEditText('');
      dispatch(showSnackbar({ message: 'Message updated.', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not edit message.'), type: 'error' }));
    }
  };

  const handleRemoveReaction = async (msg: ChatMessage, reactionId?: string) => {
    if (!reactionId) {
      return;
    }
    try {
      await communicationApi.removeMessageReaction(channel.id, msg.id, reactionId);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === msg.id
            ? { ...m, reactions: (m.reactions || []).filter((r) => r.id !== reactionId) }
            : m,
        ),
      );
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not remove reaction.'), type: 'error' }));
    }
  };

  const handleDelete = async (msg: ChatMessage) => {
    setDeleting(true);
    try {
      await communicationApi.deleteChannelMessage(channel.id, msg.id);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === msg.id ? { ...m, tombstone: true, content_text: 'Message deleted' } : m,
        ),
      );
      setDeleteTarget(null);
      setSelectedMsg(null);
      dispatch(showSnackbar({ message: 'Message deleted.', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Delete failed.'), type: 'error' }));
    } finally {
      setDeleting(false);
    }
  };

  const handleReact = async (msg: ChatMessage, emoji: string) => {
    try {
      await communicationApi.addMessageReaction(channel.id, msg.id, emoji);
      setSelectedMsg(null);
      dispatch(showSnackbar({ message: `Reacted ${emoji}`, type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Reaction failed.'), type: 'error' }));
    }
  };

  const handlePinToggle = async (msg: ChatMessage) => {
    try {
      if (msg.pinned) {
        await communicationApi.unpinChannelMessage(channel.id, msg.id);
      } else {
        await communicationApi.pinChannelMessage(channel.id, msg.id);
      }
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, pinned: !msg.pinned } : m)),
      );
      setSelectedMsg(null);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Pin action failed.'), type: 'error' }));
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScreenHeader
        title={channel.name || channel.title || channel.id}
        subtitle={
          `${
            channel.type === 'quest'
              ? 'Quest Channel'
              : channel.type === 'party'
              ? 'Party Channel'
              : 'Direct Message'
          } · ${
            realtimeStatus === 'connected'
              ? 'Live'
              : realtimeStatus === 'connecting'
              ? 'Connecting...'
              : 'Offline fallback'
          }`
        }
        onBack={() => navigation.goBack()}
        right={
          <>
            <IconButton
              icon={<Pin size={18} color={COLORS.textHeading} />}
              onPress={openPinned}
              accessibilityLabel="View pinned messages"
            />
            <IconButton
              icon={muted ? <VolumeX size={18} color={COLORS.textSecondary} /> : <Volume2 size={18} color={COLORS.textHeading} />}
              onPress={handleToggleMute}
              accessibilityLabel={muted ? 'Unmute channel' : 'Mute channel'}
            />
            <IconButton
              icon={<Users size={18} color={COLORS.textHeading} />}
              onPress={openMembers}
              accessibilityLabel="View channel members"
            />
          </>
        }
      />

      {/* Inline Pinned Banner matching Figma 245:12581 */}
      {messages.some((m) => m.pinned && !m.tombstone) ? (
        <Pressable onPress={openPinned} style={styles.pinnedBanner}>
          <Pin size={14} color={COLORS.brandBlue} />
          <Text style={styles.pinnedBannerText} numberOfLines={1}>
            {messages.find((m) => m.pinned && !m.tombstone)?.content_text ||
              messages.find((m) => m.pinned && !m.tombstone)?.content ||
              'Pinned message'}
          </Text>
          <Text style={styles.pinnedBannerMeta}>Pinned →</Text>
        </Pressable>
      ) : null}

      {loading ? (
        <LoadingView text="Loading messages..." fullScreen />
      ) : (
        <FlatList
          data={messages}
          keyExtractor={(item, idx) => item.id || String(idx)}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            hasMore ? (
              <SecondaryButton
                title="Load Older Messages"
                size="sm"
                loading={loadingMore}
                onPress={handleLoadOlder}
                style={{ marginBottom: SPACING.sm }}
              />
            ) : undefined
          }
          renderItem={({ item }) => {
            const mine = Boolean(myId && item.sender_id === myId);
            const text = item.tombstone
              ? 'Message deleted'
              : item.content_text || item.content || '';
            return (
              <Pressable
                onLongPress={() => !item.tombstone && setSelectedMsg(item)}
                style={[styles.bubbleWrap, mine ? styles.bubbleRight : styles.bubbleLeft]}
              >
                {!mine ? (
                  <Avatar name={item.sender_name || 'M'} size={28} />
                ) : null}
                <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
                  {!mine && item.sender_name ? (
                    <Text style={styles.sender}>{item.sender_name}</Text>
                  ) : null}
                  <Text style={[styles.msgText, mine && styles.msgTextMine, item.tombstone && styles.tombstone]}>
                    {text}
                  </Text>
                  {item.attachment_url && !item.tombstone ? (
                    <Pressable
                      onPress={() => Linking.openURL(String(item.attachment_url)).catch(() => undefined)}
                      style={styles.attachCard}
                    >
                      <Paperclip size={13} color={COLORS.brandBlue} />
                      <Text style={styles.attachLink} numberOfLines={1}>
                        {item.file_name || 'View Attachment'}
                      </Text>
                    </Pressable>
                  ) : null}
                  {item.reactions && item.reactions.length > 0 && !item.tombstone ? (
                    <View style={styles.reactionRow}>
                      {item.reactions.map((r, rIdx) => (
                        <Pressable
                          key={r.id || `${r.emoji}-${rIdx}`}
                          style={styles.reactionPill}
                          onPress={() => r.user_id === myId && handleRemoveReaction(item, r.id)}
                        >
                          <Text style={styles.reactionText}>
                            {r.emoji}
                            {r.count && r.count > 1 ? ` ${r.count}` : ''}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  ) : null}
                  <View style={styles.metaRow}>
                    {item.pinned ? <Pin size={10} color={COLORS.brandBlue} /> : null}
                    <Text style={styles.time}>{formatTimeShort(item.created_at)}</Text>
                    {mine && !item.tombstone ? (
                      <CheckCheck size={12} color={COLORS.blue} />
                    ) : null}
                  </View>
                </View>
              </Pressable>
            );
          }}
        />
      )}

      <View style={[styles.composer, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        <IconButton
          icon={<Paperclip size={20} color={COLORS.slate600} />}
          onPress={handleUpload}
          accessibilityLabel="Attach file"
        />
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder={`Message ${channel.name || 'channel'}...`}
          placeholderTextColor={COLORS.textPlaceholder}
          style={styles.input}
          multiline
        />
        <Pressable
          onPress={handleSend}
          disabled={sending || !draft.trim()}
          accessibilityRole="button"
          accessibilityLabel="Send message"
          style={[styles.sendBtn, (!draft.trim() || sending) && { opacity: 0.5 }]}
        >
          <Send size={17} color={COLORS.white} />
        </Pressable>
      </View>

      <AppModal
        visible={Boolean(selectedMsg)}
        title="Message Actions"
        onClose={() => setSelectedMsg(null)}
      >
        {selectedMsg ? (
          <View style={{ gap: SPACING.md }}>
            <View style={styles.emojiRow}>
              {QUICK_EMOJIS.map((em) => (
                <Pressable
                  key={em}
                  onPress={() => handleReact(selectedMsg, em)}
                  style={styles.emojiBtn}
                >
                  <Text style={{ fontSize: 22 }}>{em}</Text>
                </Pressable>
              ))}
            </View>
            <Pressable style={styles.actionItem} onPress={() => handlePinToggle(selectedMsg)}>
              <Pin size={18} color={COLORS.brandBlue} />
              <Text style={styles.actionText}>
                {selectedMsg.pinned ? 'Unpin Message' : 'Pin Message'}
              </Text>
            </Pressable>
            {selectedMsg.sender_id === myId ? (
              <>
                <Pressable
                  style={styles.actionItem}
                  onPress={() => {
                    setEditTarget(selectedMsg);
                    setEditText(selectedMsg.content_text || selectedMsg.content || '');
                    setSelectedMsg(null);
                  }}
                >
                  <Edit3 size={18} color={COLORS.brandBlue} />
                  <Text style={styles.actionText}>Edit Message</Text>
                </Pressable>
                <Pressable
                  style={styles.actionItem}
                  onPress={() => {
                    setDeleteTarget(selectedMsg);
                    setSelectedMsg(null);
                  }}
                >
                  <Trash2 size={18} color={COLORS.error} />
                  <Text style={[styles.actionText, { color: COLORS.error }]}>Delete Message</Text>
                </Pressable>
              </>
            ) : null}
          </View>
        ) : null}
      </AppModal>

      <AppModal visible={Boolean(editTarget)} title="Edit Message" onClose={() => setEditTarget(null)}>
        <AppTextInput value={editText} onChangeText={setEditText} multiline />
        <PrimaryButton title="Save Message" onPress={handleSaveEdit} />
      </AppModal>

      {/* Dedicated Delete Confirmation Popup matching Figma 245:15512 */}
      <ConfirmModal
        visible={Boolean(deleteTarget)}
        title="Delete Message?"
        message="This will remove the message for everyone in this channel. This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        destructive
        loading={deleting}
        onConfirm={() => {
          if (deleteTarget) {
            handleDelete(deleteTarget);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />

      <AppModal visible={pinnedOpen} title="Pinned Messages" onClose={() => setPinnedOpen(false)}>
        {pinnedMessages.length === 0 ? (
          <Text style={styles.emptyText}>No pinned messages in this channel.</Text>
        ) : (
          pinnedMessages.map((pm) => (
            <View key={pm.id} style={styles.memberRow}>
              <Text style={styles.memberName}>{pm.content_text || pm.content || ''}</Text>
              <Text style={styles.emptyText}>{formatTimeShort(pm.created_at)}</Text>
            </View>
          ))
        )}
      </AppModal>

      <AppModal visible={membersOpen} title="Channel Members" onClose={() => setMembersOpen(false)}>
        {members.length === 0 ? (
          <Text style={styles.emptyText}>No member details returned.</Text>
        ) : (
          members.map((m, idx) => (
            <View key={m.id || String(idx)} style={styles.memberRow}>
              <Text style={styles.memberName}>{m.name || m.email || m.id}</Text>
            </View>
          ))
        )}
      </AppModal>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.figmaBg },
  pinnedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.smMd,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.figmaBorderSubtle,
  },
  pinnedBannerText: {
    flex: 1,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.textHeading,
  },
  pinnedBannerMeta: {
    fontSize: FONT_SIZE.caption,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.brandBlue,
  },
  list: { padding: SPACING.md, gap: SPACING.smMd },
  bubbleWrap: { flexDirection: 'row', alignItems: 'flex-end', gap: SPACING.xsMd },
  bubbleRight: { justifyContent: 'flex-end' },
  bubbleLeft: { justifyContent: 'flex-start' },
  bubble: { maxWidth: '78%', borderRadius: RADIUS.xxl, paddingHorizontal: SPACING.md, paddingVertical: SPACING.smMd },
  mine: {
    backgroundColor: COLORS.paleBlue,
    borderWidth: 1,
    borderColor: COLORS.borderBlue,
    borderBottomRightRadius: 4,
  },
  theirs: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.figmaBorderSubtle,
    borderBottomLeftRadius: 4,
  },
  sender: { fontSize: FONT_SIZE.caption, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading, marginBottom: 2 },
  msgText: { fontSize: FONT_SIZE.sm, color: COLORS.textPrimary, lineHeight: 19 },
  msgTextMine: { color: COLORS.textPrimary },
  tombstone: { fontStyle: 'italic', opacity: 0.7 },
  attachCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  attachLink: { fontSize: FONT_SIZE.xs, color: COLORS.brandBlue, fontWeight: FONT_WEIGHT.medium, flex: 1 },
  reactionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 4 },
  reactionPill: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  reactionText: { fontSize: 11, color: COLORS.textHeading },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4, marginTop: 4 },
  time: { fontSize: 10, color: COLORS.textMuted },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.figmaBorderSubtle,
    gap: SPACING.xs,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    backgroundColor: COLORS.slate50,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    fontSize: FONT_SIZE.md,
    color: COLORS.textPrimary,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.brandBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiRow: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: SPACING.sm },
  emojiBtn: { padding: SPACING.sm, borderRadius: RADIUS.pill, backgroundColor: COLORS.slate50 },
  actionItem: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, paddingVertical: SPACING.sm },
  actionText: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading },
  emptyText: { fontSize: FONT_SIZE.sm, color: COLORS.textSecondary },
  memberRow: { paddingVertical: SPACING.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: COLORS.borderSoft },
  memberName: { fontSize: FONT_SIZE.sm, color: COLORS.textHeading },
});
