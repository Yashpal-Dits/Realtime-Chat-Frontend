import { create } from 'zustand';
import type { User } from '../types';

export type CallStatus = 'idle' | 'outgoing' | 'incoming' | 'connected';
export type CallType = 'voice' | 'video';

interface CallState {
  status: CallStatus;
  callId: string | null;
  type: CallType;
  remoteUserId: string | null;
  remoteUser: User | null;
  conversationId: string | null;

  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  peerConnection: RTCPeerConnection | null;

  micEnabled: boolean;
  cameraEnabled: boolean;

  // Actions
  startOutgoing: (p: {
    callId: string;
    remoteUserId: string;
    remoteUser: User;
    conversationId: string;
    type: CallType;
    localStream?: MediaStream | null;
  }) => void;
  setIncoming: (p: {
    callId: string;
    remoteUserId: string;
    remoteUser: User;
    conversationId: string;
    type: CallType;
  }) => void;
  setConnected: () => void;

  setLocalStream: (s: MediaStream | null) => void;
  setRemoteStream: (s: MediaStream | null) => void;
  setPeerConnection: (pc: RTCPeerConnection | null) => void;

  toggleMic: () => void;
  toggleCamera: () => void;

  endCall: () => void;
}

export const useCallStore = create<CallState>((set, get) => ({
  status: 'idle',
  callId: null,
  type: 'voice',
  remoteUserId: null,
  remoteUser: null,
  conversationId: null,
  localStream: null,
  remoteStream: null,
  peerConnection: null,
  micEnabled: true,
  cameraEnabled: true,

  startOutgoing: ({ callId, remoteUserId, remoteUser, conversationId, type, localStream = null }) =>
    set({
      status: 'outgoing',
      callId,
      type,
      remoteUserId,
      remoteUser,
      conversationId,
      micEnabled: true,
      cameraEnabled: type === 'video',
      localStream,
      remoteStream: null,
      peerConnection: null,
    }),

  setIncoming: ({ callId, remoteUserId, remoteUser, conversationId, type }) =>
    set({
      status: 'incoming',
      callId,
      type,
      remoteUserId,
      remoteUser,
      conversationId,
      micEnabled: true,
      cameraEnabled: type === 'video',
      localStream: null,
      remoteStream: null,
      peerConnection: null,
    }),

  setConnected: () => set({ status: 'connected' }),

  setLocalStream: (s) => set({ localStream: s }),
  setRemoteStream: (s) => set({ remoteStream: s }),
  setPeerConnection: (pc) => set({ peerConnection: pc }),

  toggleMic: () => {
    const { localStream, micEnabled } = get();
    if (localStream) {
      localStream.getAudioTracks().forEach((t) => (t.enabled = !micEnabled));
    }
    set({ micEnabled: !micEnabled });
  },

  toggleCamera: () => {
    const { localStream, cameraEnabled } = get();
    if (localStream) {
      localStream.getVideoTracks().forEach((t) => (t.enabled = !cameraEnabled));
    }
    set({ cameraEnabled: !cameraEnabled });
  },

  endCall: () => {
    const { localStream, peerConnection } = get();
    localStream?.getTracks().forEach((t) => t.stop());
    peerConnection?.close();
    set({
      status: 'idle',
      callId: null,
      remoteUserId: null,
      remoteUser: null,
      conversationId: null,
      localStream: null,
      remoteStream: null,
      peerConnection: null,
      micEnabled: true,
      cameraEnabled: true,
    });
  },
}));
