import { apiClient } from '../apiClient';
import { ENDPOINTS } from '../endpoints';
import { GuildHallComment, GuildHallPost } from '../../../types/models';

export const guildHallApi = {
  getPosts: () =>
    apiClient.get<{ posts?: GuildHallPost[]; data?: GuildHallPost[] } | GuildHallPost[]>(
      ENDPOINTS.GUILDHALL.POSTS,
    ),

  createPost: (payload: {
    type: string;
    title: string;
    content: string;
    details?: { options?: string[] };
  }) => apiClient.post<GuildHallPost>(ENDPOINTS.GUILDHALL.POSTS, payload),

  updatePost: (postId: string, payload: { title: string; content: string }) =>
    apiClient.patch<GuildHallPost>(ENDPOINTS.GUILDHALL.POST_DETAIL(postId), payload),

  deletePost: (postId: string) => apiClient.delete(ENDPOINTS.GUILDHALL.POST_DETAIL(postId)),

  likePost: (postId: string) => apiClient.put(ENDPOINTS.GUILDHALL.POST_LIKE(postId)),

  unlikePost: (postId: string) => apiClient.delete(ENDPOINTS.GUILDHALL.POST_LIKE(postId)),

  votePoll: (postId: string, option: string) =>
    apiClient.post(ENDPOINTS.GUILDHALL.POST_VOTES(postId), { option }),

  getPollResults: (postId: string) =>
    apiClient.get<Record<string, unknown>>(ENDPOINTS.GUILDHALL.POST_RESULTS(postId)),

  getComments: (postId: string) =>
    apiClient.get<{ comments?: GuildHallComment[]; data?: GuildHallComment[] } | GuildHallComment[]>(
      ENDPOINTS.GUILDHALL.POST_COMMENTS(postId),
    ),

  createComment: (postId: string, content: string) =>
    apiClient.post<GuildHallComment>(ENDPOINTS.GUILDHALL.POST_COMMENTS(postId), { content }),

  updateComment: (commentId: string, content: string) =>
    apiClient.patch<GuildHallComment>(ENDPOINTS.GUILDHALL.COMMENT_DETAIL(commentId), { content }),

  deleteComment: (commentId: string) =>
    apiClient.delete(ENDPOINTS.GUILDHALL.COMMENT_DETAIL(commentId)),
};

export default guildHallApi;
