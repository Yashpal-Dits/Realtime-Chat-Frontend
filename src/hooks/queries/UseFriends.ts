import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { friendsApi } from '@/api/friends';
import { queryKeys } from '@/lib/constant';

export function useFriends() {
  return useQuery({
    queryKey: queryKeys.friends.list,
    queryFn: () => friendsApi.list(),
  });
}

export function useIncomingFriendRequests() {
  return useQuery({
    queryKey: queryKeys.friends.incoming,
    queryFn: () => friendsApi.incomingRequests(),
  });
}

export function useOutgoingFriendRequests() {
  return useQuery({
    queryKey: queryKeys.friends.outgoing,
    queryFn: () => friendsApi.outgoingRequests(),
  });
}

export function useRespondToFriendRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'ACCEPTED' | 'DECLINED' }) =>
      friendsApi.respondToRequest(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.friends.incoming });
      qc.invalidateQueries({ queryKey: queryKeys.friends.list });
      qc.invalidateQueries({ queryKey: queryKeys.conversations.list });
    },
  });
}

export function useSendFriendRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (addresseeId: string) => friendsApi.sendRequest({ addresseeId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.friends.outgoing });
    },
  });
}
