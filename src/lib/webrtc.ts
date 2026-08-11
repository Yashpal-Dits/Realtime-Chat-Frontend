import { socketManager } from './socket';
import { useCallStore } from '../store/callStore';
import toast from 'react-hot-toast';

// STUN servers – works out of the box for dev. Add TURN servers here for production.
export const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

/** Attach incoming remote tracks from the peer connection to the store's remoteStream. */
function bindRemoteTracks(pc: RTCPeerConnection) {
  pc.ontrack = (ev) => {
    const stream = ev.streams[0];
    if (!stream) return;
    const existing = useCallStore.getState().remoteStream;
    if (existing?.id === stream.id) return;
    useCallStore.getState().setRemoteStream(stream);
  };
}

/** Create a peer connection, bind ICE candidate forwarding to the socket, and attach local tracks. */
export function createPeerConnection(
  callId: string,
  _remoteUserId: string,
  localStream: MediaStream,
): RTCPeerConnection {
  const pc = new RTCPeerConnection(RTC_CONFIG);

  // Add local mic/camera tracks
  localStream.getTracks().forEach((track) => pc.addTrack(track, localStream));

  // Trickle ICE -> relay to peer via server
  pc.onicecandidate = (e) => {
    if (e.candidate) {
      socketManager.callSendIceCandidate(callId, e.candidate.toJSON());
    }
  };

  pc.oniceconnectionstatechange = () => {
    const state = pc.iceConnectionState;
    if (state === 'failed' || state === 'disconnected' || state === 'closed') {
      if (state === 'failed') toast.error('Call connection failed');
      if (useCallStore.getState().status !== 'idle') {
        socketManager.callHangup(callId);
        useCallStore.getState().endCall();
      }
    }
  };

  bindRemoteTracks(pc);
  return pc;
}

/** Request mic/camera permissions and return a MediaStream. */
export async function getUserMedia(video: boolean): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({
    audio: true,
    video: video ? { width: { ideal: 1280 }, height: { ideal: 720 } } : false,
  });
}

/** End an active or outgoing/incoming call cleanly (socket + local state). */
export function hangupActiveCall() {
  const state = useCallStore.getState();
  if (state.callId && state.status !== 'idle') {
    socketManager.callHangup(state.callId);
  }
  state.endCall();
}
