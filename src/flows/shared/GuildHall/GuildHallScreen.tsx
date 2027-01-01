import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Heart, MessageSquare, Plus, Building2, Edit3, Trash2, BarChart2 } from 'lucide-react-native';
import {
  AppCard,
  AppModal,
  AppTextInput,
  Avatar,
  Chip,
  ConfirmModal,
  EmptyState,
  ErrorState,
  IconButton,
  LoadingView,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
  StatusBadge,
} from '../../../components';
import { useAuth } from '../../../context/AuthContext';
import { guildHallApi } from '../../../services/api/modules/guildHallApi';
import { showSnackbar, useAppDispatch } from '../../../store';
import { GuildHallPost } from '../../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, RADIUS, SPACING } from '../../../theme';
import { formatRelativeTime, getErrorMessage } from '../../../utils';

const POST_FORMATS = [
  { id: 'discussion', label: 'Discussion' },
  { id: 'question', label: 'Ask a Question' },
  { id: 'project', label: 'Share Project' },
  { id: 'poll', label: 'Create Poll' },
  { id: 'photo', label: 'Photo / Media' },
  { id: 'opportunity', label: 'Share Resource' },
] as const;

export const GuildHallScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const myId = String(user?.user_id || user?.id || user?.sub || '');
  const [posts, setPosts] = useState<GuildHallPost[]>([]);
  const [filterType, setFilterType] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<GuildHallPost | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GuildHallPost | null>(null);
  const [pollResultsMap, setPollResultsMap] = useState<Record<string, Record<string, number>>>({});
  const [format, setFormat] = useState('discussion');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [pollOptionsText, setPollOptionsText] = useState('Yes\nNo');
  const [creating, setCreating] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const res = await guildHallApi.getPosts();
      const list = Array.isArray(res)
        ? res
        : Array.isArray(res?.posts)
        ? res.posts
        : Array.isArray(res?.data)
        ? res.data
        : [];
      setPosts(list);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load Guild Hall feed.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSavePost = async () => {
    if (!title.trim() || !content.trim()) {
      dispatch(showSnackbar({ message: 'Title and content are required.', type: 'warning' }));
      return;
    }
    setCreating(true);
    try {
      if (editingPost) {
        await guildHallApi.updatePost(editingPost.id, {
          title: title.trim(),
          content: content.trim(),
        });
        setPosts((prev) =>
          prev.map((p) =>
            p.id === editingPost.id ? { ...p, title: title.trim(), content: content.trim() } : p,
          ),
        );
        dispatch(showSnackbar({ message: 'Post updated!', type: 'success' }));
      } else {
        const options =
          format === 'poll'
            ? pollOptionsText
                .split('\n')
                .map((o) => o.trim())
                .filter(Boolean)
            : undefined;
        await guildHallApi.createPost({
          type: format,
          title: title.trim(),
          content: content.trim(),
          ...(options && options.length >= 2 ? { details: { options } } : {}),
        });
        dispatch(showSnackbar({ message: 'Post published to Guild Hall!', type: 'success' }));
        load(true);
      }
      setCreateOpen(false);
      setEditingPost(null);
      setTitle('');
      setContent('');
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Failed to save post.'), type: 'error' }));
    } finally {
      setCreating(false);
    }
  };

  const handleDeletePost = async () => {
    if (!deleteTarget) {
      return;
    }
    try {
      await guildHallApi.deletePost(deleteTarget.id);
      setPosts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      dispatch(showSnackbar({ message: 'Post deleted.', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not delete post.'), type: 'error' }));
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleLoadPollResults = async (postId: string) => {
    try {
      const res = await guildHallApi.getPollResults(postId);
      const raw = (res?.results ?? res?.votes ?? res?.data ?? res) as Record<string, unknown>;
      const counts: Record<string, number> = {};
      if (raw && typeof raw === 'object') {
        Object.entries(raw).forEach(([k, v]) => {
          const n = Number(v);
          if (Number.isFinite(n)) {
            counts[k] = n;
          }
        });
      }
      setPollResultsMap((prev) => ({ ...prev, [postId]: counts }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not load poll results.'), type: 'error' }));
    }
  };

  const handleToggleLike = async (post: GuildHallPost) => {
    const liked = Boolean(post.liked ?? post.is_liked);
    const nextLikes = Math.max(0, Number(post.likes_count ?? 0) + (liked ? -1 : 1));
    setPosts((prev) =>
      prev.map((p) =>
        p.id === post.id ? { ...p, liked: !liked, is_liked: !liked, likes_count: nextLikes } : p,
      ),
    );
    try {
      if (liked) {
        await guildHallApi.unlikePost(post.id);
      } else {
        await guildHallApi.likePost(post.id);
      }
    } catch (err) {
      setPosts((prev) => prev.map((p) => (p.id === post.id ? post : p)));
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Like update failed.'), type: 'error' }));
    }
  };

  const handleVote = async (postId: string, option: string) => {
    try {
      await guildHallApi.votePoll(postId, option);
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, user_vote: option } : p)),
      );
      dispatch(showSnackbar({ message: 'Vote recorded!', type: 'success' }));
      handleLoadPollResults(postId);
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not submit vote.'), type: 'error' }));
    }
  };

  const visiblePosts = posts.filter((p) =>
    filterType === 'all' ? true : (p.type || 'discussion').toLowerCase() === filterType,
  );

  return (
    <ScreenContainer>
      <ScreenHeader
        title="Guild Hall"
        subtitle="Community feed"
        onBack={() => navigation.goBack()}
        right={
          <>
            <IconButton
              icon={<Building2 size={20} color={COLORS.textHeading} />}
              onPress={() => navigation.navigate('HallsDirectory')}
              accessibilityLabel="Open Halls Directory"
            />
            <IconButton
              icon={<Plus size={22} color={COLORS.brandBlue} />}
              onPress={() => {
                setEditingPost(null);
                setTitle('');
                setContent('');
                setFormat('discussion');
                setCreateOpen(true);
              }}
              accessibilityLabel="Create post"
            />
          </>
        }
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        <Chip label="All" selected={filterType === 'all'} onPress={() => setFilterType('all')} />
        {POST_FORMATS.map((f) => (
          <Chip
            key={f.id}
            label={f.label}
            selected={filterType === f.id}
            onPress={() => setFilterType(f.id)}
          />
        ))}
      </ScrollView>

      {loading ? (
        <LoadingView text="Loading Guild Hall..." fullScreen />
      ) : error ? (
        <View style={styles.pad}>
          <ErrorState message={error} onRetry={() => load()} />
        </View>
      ) : (
        <FlatList
          data={visiblePosts}
          keyExtractor={(item, idx) => item.id || String(idx)}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
          ListEmptyComponent={
            <EmptyState
              title="No posts yet"
              message="Start a discussion, ask a question, or launch a poll for the TechGuild community."
              actionLabel="Create Post"
              onAction={() => setCreateOpen(true)}
            />
          }
          renderItem={({ item }) => {
            const liked = Boolean(item.liked ?? item.is_liked);
            const options = item.details?.options || [];
            const isOwner = Boolean(myId && (item.author_id === myId || item.user_id === myId));
            const results = pollResultsMap[item.id] || item.poll_results;
            const totalVotes = results
              ? Object.values(results).reduce((sum, n) => sum + Number(n || 0), 0)
              : 0;
            return (
              <AppCard style={{ gap: SPACING.sm }}>
                <View style={styles.authorRow}>
                  <Avatar name={item.author_name || 'Member'} uri={item.author_avatar} size={36} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.authorName}>{item.author_name || 'Guild Member'}</Text>
                    <Text style={styles.time}>{formatRelativeTime(item.created_at)}</Text>
                  </View>
                  <StatusBadge label={item.type || 'discussion'} tone="primary" />
                  {isOwner ? (
                    <>
                      <IconButton
                        icon={<Edit3 size={15} color={COLORS.brandBlue} />}
                        onPress={() => {
                          setEditingPost(item);
                          setFormat(item.type || 'discussion');
                          setTitle(item.title || '');
                          setContent(item.content || '');
                          setCreateOpen(true);
                        }}
                        accessibilityLabel="Edit post"
                      />
                      <IconButton
                        icon={<Trash2 size={15} color={COLORS.error} />}
                        onPress={() => setDeleteTarget(item)}
                        accessibilityLabel="Delete post"
                      />
                    </>
                  ) : null}
                </View>

                {item.title ? <Text style={styles.title}>{item.title}</Text> : null}
                <Text style={styles.content}>{item.content}</Text>

                {item.type === 'poll' && options.length > 0 ? (
                  <View style={{ gap: SPACING.xs }}>
                    {options.map((opt, idx) => {
                      const label = typeof opt === 'string' ? opt : opt.label || opt.text || `Option ${idx + 1}`;
                      const voted = item.user_vote === label;
                      const voteCount = results?.[label] ?? (typeof opt === 'object' ? opt.votes ?? 0 : undefined);
                      const pct =
                        totalVotes > 0 && typeof voteCount === 'number'
                          ? Math.round((voteCount / totalVotes) * 100)
                          : null;
                      return (
                        <Pressable
                          key={label}
                          onPress={() => handleVote(item.id, label)}
                          style={[styles.pollOpt, voted && styles.pollOptActive]}
                        >
                          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                            <Text style={[styles.pollText, voted && { color: COLORS.brandBlue, fontWeight: FONT_WEIGHT.bold }]}>
                              {label}
                            </Text>
                            {results && typeof voteCount === 'number' ? (
                              <Text style={styles.time}>
                                {voteCount} votes{pct !== null ? ` (${pct}%)` : ''}
                              </Text>
                            ) : null}
                          </View>
                        </Pressable>
                      );
                    })}
                    <SecondaryButton
                      title="View Results"
                      icon={<BarChart2 size={14} color={COLORS.brandBlue} />}
                      size="sm"
                      fullWidth={false}
                      onPress={() => handleLoadPollResults(item.id)}
                    />
                  </View>
                ) : null}

                <View style={styles.actionsRow}>
                  <Pressable onPress={() => handleToggleLike(item)} style={styles.actionBtn}>
                    <Heart
                      size={18}
                      color={liked ? COLORS.error : COLORS.textSecondary}
                      fill={liked ? COLORS.error : 'none'}
                    />
                    <Text style={styles.actionLabel}>{item.likes_count ?? 0}</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => navigation.navigate('PostComments', { post: item })}
                    style={styles.actionBtn}
                  >
                    <MessageSquare size={18} color={COLORS.textSecondary} />
                    <Text style={styles.actionLabel}>{item.comments_count ?? 0} Comments</Text>
                  </Pressable>
                </View>
              </AppCard>
            );
          }}
        />
      )}

      <AppModal
        visible={createOpen}
        title={editingPost ? 'Edit Post' : 'Create Post'}
        onClose={() => {
          setCreateOpen(false);
          setEditingPost(null);
        }}
      >
        {!editingPost ? (
          <>
            <Text style={styles.label}>Post Format</Text>
            <View style={styles.chipWrap}>
              {POST_FORMATS.map((f) => (
                <Chip key={f.id} label={f.label} selected={format === f.id} onPress={() => setFormat(f.id)} />
              ))}
            </View>
          </>
        ) : null}
        <AppTextInput label="Title" value={title} onChangeText={setTitle} required />
        <AppTextInput label="Content" value={content} onChangeText={setContent} multiline required />
        {!editingPost && format === 'poll' ? (
          <AppTextInput
            label="Poll Options (one per line)"
            value={pollOptionsText}
            onChangeText={setPollOptionsText}
            multiline
          />
        ) : null}
        <PrimaryButton
          title={editingPost ? 'Save Changes' : 'Publish Post'}
          onPress={handleSavePost}
          loading={creating}
        />
      </AppModal>

      <ConfirmModal
        visible={Boolean(deleteTarget)}
        title="Delete Post"
        message="This post will be permanently deleted from Guild Hall."
        confirmLabel="Delete"
        destructive
        onConfirm={handleDeletePost}
        onCancel={() => setDeleteTarget(null)}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  pad: { padding: SPACING.lg },
  filterRow: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm, gap: SPACING.xsMd },
  list: { padding: SPACING.lg, gap: SPACING.md },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  authorName: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  time: { fontSize: FONT_SIZE.caption, color: COLORS.textSecondary },
  title: { fontSize: FONT_SIZE.base, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading },
  content: { fontSize: FONT_SIZE.sm, color: COLORS.textBody, lineHeight: 20 },
  pollOpt: {
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.slate50,
  },
  pollOptActive: { borderColor: COLORS.brandBlue, backgroundColor: COLORS.iceBlue },
  pollText: { fontSize: FONT_SIZE.sm, color: COLORS.textPrimary },
  actionsRow: {
    flexDirection: 'row',
    gap: SPACING.xl,
    paddingTop: SPACING.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.borderSoft,
  },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actionLabel: { fontSize: FONT_SIZE.xs, color: COLORS.textSecondary, fontWeight: FONT_WEIGHT.medium },
  label: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold, color: COLORS.textHeading, marginBottom: SPACING.xs },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xsMd, marginBottom: SPACING.md },
});
