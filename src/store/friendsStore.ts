import { create } from 'zustand';
import type { User, FriendRequest } from '../types';
import { api } from '../lib/api';

interface FriendsState {
  allUsers: User[];
  friends: User[];
  incomingRequests: FriendRequest[];
  outgoingRequests: FriendRequest[];
  isLoadingUsers: boolean;
  isLoadingFriends: boolean;
  isLoadingRequests: boolean;
  searchQuery: string;

  setSearchQuery: (q: string) => void;
  fetchAllUsers: (q?: string) => Promise<void>;
  fetchFriends: () => Promise<void>;
  fetchIncomingRequests: () => Promise<void>;
  fetchOutgoingRequests: () => Promise<void>;
  sendRequest: (addresseeId: string) => Promise<void>;
  acceptRequest: (requestId: string) => Promise<void>;
  declineRequest: (requestId: string) => Promise<void>;
  unfriend: (userId: string) => Promise<void>;
  blockUser: (userId: string) => Promise<void>;
  refreshAll: () => Promise<void>;
  reset: () => void;
}

const initial = {
  allUsers: [] as User[],
  friends: [] as User[],
  incomingRequests: [] as FriendRequest[],
  outgoingRequests: [] as FriendRequest[],
  isLoadingUsers: false,
  isLoadingFriends: false,
  isLoadingRequests: false,
  searchQuery: '',
};

export const useFriendsStore = create<FriendsState>()((set, get) => ({
  ...initial,

  setSearchQuery: (q) => set({ searchQuery: q }),

  fetchAllUsers: async (q) => {
    set({ isLoadingUsers: true });
    try {
      const query = (q ?? get().searchQuery ?? '').trim();
      if (!query) {
        set({ allUsers: [], isLoadingUsers: false });
        return;
      }
      const users = await api.searchUsers(query);
      set({ allUsers: users, isLoadingUsers: false });
    } catch {
      set({ isLoadingUsers: false });
    }
  },

  fetchFriends: async () => {
    set({ isLoadingFriends: true });
    try {
      const friends = await api.getFriends();
      set({ friends, isLoadingFriends: false });
    } catch {
      set({ isLoadingFriends: false });
    }
  },

  fetchIncomingRequests: async () => {
    set({ isLoadingRequests: true });
    try {
      const incomingRequests = await api.getIncomingRequests();
      set({ incomingRequests, isLoadingRequests: false });
    } catch {
      set({ isLoadingRequests: false });
    }
  },

  fetchOutgoingRequests: async () => {
    try {
      const outgoingRequests = await api.getOutgoingRequests();
      set({ outgoingRequests });
    } catch {
      /* swallow */
    }
  },

  sendRequest: async (addresseeId) => {
    await api.sendFriendRequest(addresseeId);
    await get().fetchOutgoingRequests();
  },

  acceptRequest: async (requestId) => {
    await api.respondToRequest(requestId, 'ACCEPTED');
    await Promise.all([get().fetchIncomingRequests(), get().fetchFriends()]);
  },

  declineRequest: async (requestId) => {
    await api.respondToRequest(requestId, 'DECLINED');
    await get().fetchIncomingRequests();
  },

  unfriend: async (userId) => {
    await api.unfriend(userId);
    await get().fetchFriends();
  },

  blockUser: async (userId) => {
    await api.blockUser(userId);
    await Promise.all([get().fetchFriends(), get().fetchIncomingRequests()]);
  },

  refreshAll: async () => {
    await Promise.all([
      get().fetchFriends(),
      get().fetchIncomingRequests(),
      get().fetchOutgoingRequests(),
    ]);
  },

  reset: () => set(initial),
}));
