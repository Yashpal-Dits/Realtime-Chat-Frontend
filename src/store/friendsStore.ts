import { create } from 'zustand';
import type { User, FriendRequest, Friend } from '../types';
import { api } from '../lib/api';

interface FriendsState {
  allUsers: User[];
  friends: Friend[];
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
  reset: () => void;
}

const initial = {
  allUsers: [] as User[],
  friends: [] as Friend[],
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
      const users = await api.searchUsers(q ?? get().searchQuery ?? '');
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
      // swallow
    }
  },

  sendRequest: async (addresseeId) => {
    await api.sendFriendRequest(addresseeId);
    // Refresh outgoing list
    get().fetchOutgoingRequests();
  },

  acceptRequest: async (requestId) => {
    await api.respondToRequest(requestId, 'accepted');
    // Refresh both lists
    get().fetchIncomingRequests();
    get().fetchFriends();
  },

  declineRequest: async (requestId) => {
    await api.respondToRequest(requestId, 'declined');
    get().fetchIncomingRequests();
  },

  unfriend: async (userId) => {
    await api.unfriend(userId);
    get().fetchFriends();
  },

  blockUser: async (userId) => {
    await api.blockUser(userId);
    get().fetchFriends();
    get().fetchIncomingRequests();
  },

  reset: () => set(initial),
}));
