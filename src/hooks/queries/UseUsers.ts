import { useQuery } from '@tanstack/react-query';
import { usersApi } from '@/api/users';
import { queryKeys } from '@/lib/constant';

export function useUserSearch(q: string) {
  return useQuery({
    queryKey: queryKeys.users.search(q),
    queryFn: () => usersApi.search(q),
    enabled: q.trim().length > 0,
  });
}

export function useUserById(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.users.byId(id ?? ''),
    queryFn: () => usersApi.byId(id!),
    enabled: Boolean(id),
  });
}
