import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Edit3, Trash2 } from 'lucide-react-native';
import {
  AppCard,
  AppModal,
  AppTextInput,
  IconButton,
  LoadingView,
  NoticeBanner,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
} from '../../../components';
import { useAuth } from '../../../context/AuthContext';
import { guildHallApi } from '../../../services/api/modules/guildHallApi';
import { showSnackbar, useAppDispatch } from '../../../store';
import { GuildHallComment, GuildHallPost } from '../../../types/models';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../theme';
import { formatRelativeTime, getErrorMessage } from '../../../utils';

export const PostCommentsScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const myId = String(user?.user_id || user?.id || user?.sub || '');
  const post: GuildHallPost = route.params.post;
  const [comments, setComments] = useState<GuildHallComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [editing, setEditing] = useState<GuildHallComment | null>(null);
  const [editText, setEditText] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await guildHallApi.getComments(post.id);
      const list = Array.isArray(res) ? res : res?.comments || res?.data || [];
      setComments(list);
    } catch {
      setComments([]);
    } finally {
      setLoading(false);
    }
  }, [post.id]);

  useEffect(() => {
    load();
  }, [load]);

  const handlePost = async () => {
    if (!text.trim()) {
      return;
    }
    setSending(true);
    try {
      await guildHallApi.createComment(post.id, text.trim());
      setText('');
      load();
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not add comment.'), type: 'error' }));
    } finally {
      setSending(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!editing || !editText.trim()) {
      return;
    }
    try {
      await guildHallApi.updateComment(editing.id, editText.trim());
      setComments((prev) =>
        prev.map((c) => (c.id === editing.id ? { ...c, content: editText.trim() } : c)),
      );
      setEditing(null);
      setEditText('');
      dispatch(showSnackbar({ message: 'Comment updated.', type: 'success' }));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not update comment.'), type: 'error' }));
    }
  };

  const handleDelete = async (commentId: string) => {
    try {
      await guildHallApi.deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch (err) {
      dispatch(showSnackbar({ message: getErrorMessage(err, 'Could not delete comment.'), type: 'error' }));
    }
  };

  return (
    <ScreenContainer>
      <ScreenHeader title="Comments" subtitle={post.title} onBack={() => navigation.goBack()} />
      {loading ? (
        <LoadingView text="Loading comments..." fullScreen />
      ) : (
        <FlatList
          data={comments}
          keyExtractor={(item, idx) => item.id || String(idx)}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <NoticeBanner
              tone="info"
              message="Top-level comments sync with the live backend. Nested comment likes/replies are not yet backed by API endpoints."
            />
          }
          renderItem={({ item }) => {
            const isOwner = !item.author_id && !item.user_id ? true : Boolean(myId && (item.author_id === myId || item.user_id === myId));
            return (
              <AppCard style={styles.commentCard}>
                <View style={styles.row}>
                  <Text style={styles.author}>{item.author_name || 'Member'}</Text>
                  <Text style={styles.time}>{formatRelativeTime(item.created_at)}</Text>
                  {isOwner ? (
                    <>
                      <IconButton
                        icon={<Edit3 size={14} color={COLORS.brandBlue} />}
                        onPress={() => {
                          setEditing(item);
                          setEditText(item.content);
                        }}
                        accessibilityLabel="Edit comment"
                      />
                      <IconButton
                        icon={<Trash2 size={14} color={COLORS.error} />}
                        onPress={() => handleDelete(item.id)}
                        accessibilityLabel="Delete comment"
                      />
                    </>
                  ) : null}
                </View>
                <Text style={styles.body}>{item.content}</Text>
              </AppCard>
            );
          }}
        />
      )}
      <View style={styles.composer}>
        <AppTextInput
          placeholder="Write a comment..."
          value={text}
          onChangeText={setText}
          containerStyle={{ flex: 1, marginBottom: 0 }}
        />
        <PrimaryButton
          title="Post"
          onPress={handlePost}
          loading={sending}
          fullWidth={false}
          size="md"
        />
      </View>

      <AppModal visible={Boolean(editing)} title="Edit Comment" onClose={() => setEditing(null)}>
        <AppTextInput value={editText} onChangeText={setEditText} multiline />
        <PrimaryButton title="Save Comment" onPress={handleSaveEdit} />
      </AppModal>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  list: { padding: SPACING.lg, gap: SPACING.sm },
  commentCard: { gap: 4, padding: SPACING.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  author: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.bold, color: COLORS.textHeading, flex: 1 },
  time: { fontSize: FONT_SIZE.caption, color: COLORS.textSecondary },
  body: { fontSize: FONT_SIZE.sm, color: COLORS.textBody, lineHeight: 20 },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.md,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSoft,
  },
});
