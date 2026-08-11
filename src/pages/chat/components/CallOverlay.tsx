import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Phone,
} from 'lucide-react';
import { useCallStore } from '../../../store/callStore';
import { socketManager } from '../../../lib/socket';
import { createPeerConnection, getUserMedia, hangupActiveCall } from '../../../lib/webrtc';
import toast from 'react-hot-toast';

// ─── Ringtone (Web Audio beep loop — no asset file required) ────────────────
function CallRingtone({ kind }: { kind: 'outgoing' | 'incoming' }) {
  useEffect(() => {
    let ctx: AudioContext | null = null;
    let timer: number | null = null;
    try {
      const AC = (window.AudioContext || (window as any).webkitAudioContext) as typeof AudioContext;
      ctx = new AC();
      const beep = (freq: number, dur = 0.15) => {
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = freq;
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
        osc.connect(gain).connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + dur + 0.02);
      };
      const playRing = () => {
        if (kind === 'incoming') {
          beep(520); setTimeout(() => beep(520), 200); setTimeout(() => beep(520), 400);
        } else {
          beep(440); setTimeout(() => beep(440), 450);
        }
      };
      playRing();
      timer = window.setInterval(playRing, kind === 'incoming' ? 1800 : 2500);
    } catch {
      /* audio blocked */
    }
    return () => {
      if (timer) clearInterval(timer);
      ctx?.close().catch(() => {});
    };
  }, [kind]);
  return null;
}

function formatElapsed(sec: number) {
  const m = Math.floor(sec / 60).toString().padStart(2, '0');
  const s = (sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

// ─── Tiny elapsed-timer hook ────────────────────────────────────────────────
function useElapsed(active: boolean) {
  const [sec, setSec] = useState(0);
  useEffect(() => {
    if (!active) { setSec(0); return; }
    const id = window.setInterval(() => setSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [active]);
  return sec;
}

// ─── Main overlay ──────────────────────────────────────────────────────────
export default function CallOverlay() {
  const {
    status,
    type,
    remoteUser,
    localStream,
    remoteStream,
    micEnabled,
    cameraEnabled,
    callId,
    remoteUserId,
    setLocalStream,
    setPeerConnection,
    setConnected,
    toggleMic,
    toggleCamera,
    endCall,
  } = useCallStore();

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const offerSentRef = useRef(false);
  const answerSentRef = useRef(false);
  const elapsed = useElapsed(status === 'connected');

  const visible = status !== 'idle';

  // Reset refs on new call
  useEffect(() => {
    if (!visible) {
      offerSentRef.current = false;
      answerSentRef.current = false;
    }
  }, [visible, callId]);

  // Attach local stream to PiP
  useEffect(() => {
    if (!visible) return;
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream, visible]);

  // Attach remote stream (video) or audio
  useEffect(() => {
    if (!visible) return;
    if (!remoteStream) return;
    if (type === 'video' && remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
    if (type === 'voice' && audioRef.current) {
      audioRef.current.srcObject = remoteStream;
    }
  }, [remoteStream, type, visible]);

  // BOTH sides: listen for offer/answer/ice/ended/rejected as soon as callId is known.
  useEffect(() => {
    if (!visible || !callId) return;
    const socket = socketManager.getSocket();
    if (!socket) return;

    // ── CALLEE side: SDP offer arrives from caller ───────────────────
    const onOffer = async (data: any) => {
      if (data.callId !== callId) return;
      if (answerSentRef.current) return; // already answered
      try {
        // Local stream should already exist because handleAccept() asked for it
        // inside the user-gesture. If not (race), ask now.
        let stream = useCallStore.getState().localStream;
        if (!stream) {
          stream = await getUserMedia(type === 'video');
          setLocalStream(stream);
        }
        const pc = createPeerConnection(callId, data.from, stream);
        setPeerConnection(pc);
        await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socketManager.callSendAnswer(callId, answer);
        answerSentRef.current = true;
        setConnected();
      } catch (e: any) {
        toast.error(e?.message || 'Could not connect call');
        hangupActiveCall();
      }
    };

    // ── CALLER side: SDP answer arrives from callee ─────────────────
    const onAnswer = async (data: any) => {
      if (data.callId !== callId) return;
      const pc = useCallStore.getState().peerConnection;
      if (!pc) return;
      try {
        await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
      } catch { /* ignore */ }
    };

    // ── BOTH sides: trickle ICE candidates ──────────────────────────
    const onIce = async (data: any) => {
      if (data.callId !== callId) return;
      const pc = useCallStore.getState().peerConnection;
      if (!pc || !data.candidate) return;
      try { await pc.addIceCandidate(new RTCIceCandidate(data.candidate)); } catch { /* ignore */ }
    };

    const onRejected = (data: any) => {
      if (data?.callId !== callId) return;
      toast('Call declined');
      endCall();
    };

    const onEnded = (data: any) => {
      if (data?.callId !== callId) return;
      const reason = data.reason || 'ended';
      if (reason === 'timeout') toast('No answer');
      else if (reason === 'declined') toast('Call declined');
      else if (reason === 'busy') toast.error('User is busy');
      else if (reason === 'peer-disconnected') toast('Call disconnected');
      endCall();
    };

    socket.on('call:offer', onOffer);
    socket.on('call:answer', onAnswer);
    socket.on('call:ice-candidate', onIce);
    socket.on('call:rejected', onRejected);
    socket.on('call:ended', onEnded);
    return () => {
      socket.off('call:offer', onOffer);
      socket.off('call:answer', onAnswer);
      socket.off('call:ice-candidate', onIce);
      socket.off('call:rejected', onRejected);
      socket.off('call:ended', onEnded);
    };
  }, [visible, callId, type, setLocalStream, setPeerConnection, setConnected, endCall]);

  // ── Actions ────────────────────────────────────────────────────────

  // CALLEE clicks Accept — request mic/camera HERE (inside user gesture!)
  // then tell the server we accepted; the server will relay `call:accepted`
  // to the caller, who will send an SDP offer — which our onOffer handler answers.
  const handleAccept = useCallback(async () => {
    if (!callId) return;
    try {
      const stream = await getUserMedia(type === 'video');
      setLocalStream(stream);
    } catch (e: any) {
      toast.error(e?.message || 'Microphone/camera permission denied');
      socketManager.callReject(callId, 'declined');
      endCall();
      return;
    }
    socketManager.callAccept(callId);
  }, [callId, type, setLocalStream, endCall]);

  // Called from ChatArea when the caller first taps Phone/Video — this is the
  // right moment (user gesture) to request mic/camera BEFORE sending the invite,
  // so when callee accepts we already have media ready to offer.
  // Exposed via a small imperative helper attached to the store so ChatArea can call it.
  useEffect(() => {
    if (status !== 'outgoing' || !callId || !remoteUserId) return;
    if (offerSentRef.current) return;

    let cancelled = false;

    (async () => {
      try {
        const stream = await getUserMedia(type === 'video');
        if (cancelled) {
          // User hung up while permission prompt was open — clean up
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        setLocalStream(stream);

        // Wait for the callee to accept via the server signal.
        const socket = socketManager.getSocket();
        if (!socket) return;

        const onAccepted = async () => {
          if (offerSentRef.current) return;
          try {
            const pc = createPeerConnection(callId, remoteUserId, stream);
            setPeerConnection(pc);
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            socketManager.callSendOffer(callId, offer);
            offerSentRef.current = true;
            setConnected();
          } catch (e: any) {
            toast.error(e?.message || 'Could not connect call');
            hangupActiveCall();
          }
        };

        socket.on('call:accepted', onAccepted);
        // Clean this listener when call ends
        const unsub = () => socket.off('call:accepted', onAccepted);
        (CallOverlay as any)._cleanupOutgoing = unsub;
      } catch (e: any) {
        if (!cancelled) {
          toast.error(e?.message || 'Could not access microphone/camera');
          hangupActiveCall();
        }
      }
    })();

    return () => {
      cancelled = true;
      const unsub = (CallOverlay as any)._cleanupOutgoing;
      if (unsub) { unsub(); (CallOverlay as any)._cleanupOutgoing = null; }
    };
  }, [status, callId, remoteUserId, type, setLocalStream, setPeerConnection, setConnected]);

  const handleReject = () => { if (callId) socketManager.callReject(callId, 'declined'); endCall(); };
  const handleHangup = () => hangupActiveCall();

  const showVideoFull = type === 'video' && status === 'connected' && !!remoteStream;
  const initials = remoteUser?.displayName?.charAt(0).toUpperCase() || '?';

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] bg-app flex flex-col"
        >
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[#5eead4]/10 rounded-full blur-[150px] animate-pulse-glow" />
            <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[#a78bfa]/10 rounded-full blur-[150px] animate-pulse-glow" style={{ animationDelay: '1.5s' }} />
          </div>

          {showVideoFull && (
            <video ref={remoteVideoRef} autoPlay playsInline className="absolute inset-0 w-full h-full object-cover bg-black" />
          )}
          {showVideoFull && (
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60 pointer-events-none" />
          )}

          <audio ref={audioRef} autoPlay playsInline />

          {type === 'video' && localStream && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute top-4 right-4 w-28 md:w-40 aspect-[3/4] rounded-2xl overflow-hidden border border-default shadow-2xl z-10 bg-surface"
            >
              <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover mirror" />
              {!cameraEnabled && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/70 text-white">
                  <VideoOff className="w-8 h-8" />
                </div>
              )}
            </motion.div>
          )}

          <div className="relative z-10 pt-10 md:pt-14 px-6 text-center">
            <div
              className={`mx-auto w-28 h-28 rounded-full flex items-center justify-center text-4xl font-bold shadow-2xl ${
                showVideoFull
                  ? 'bg-surface/30 backdrop-blur text-primary ring-2 ring-white/20'
                  : 'gradient-funky text-on-funky'
              }`}
            >
              {initials}
            </div>
            <h2 className={`mt-5 text-2xl font-bold ${showVideoFull ? 'text-white drop-shadow-lg' : 'text-primary'}`}>
              {remoteUser?.displayName || 'User'}
            </h2>
            <p className={`mt-1 text-sm ${showVideoFull ? 'text-white/80' : 'text-muted'}`}>
              {status === 'outgoing' && (type === 'video' ? 'Video calling…' : 'Calling…')}
              {status === 'incoming' && (type === 'video' ? 'Incoming video call…' : 'Incoming voice call…')}
              {status === 'connected' && (elapsed > 0 ? formatElapsed(elapsed) : 'Connecting…')}
            </p>
          </div>

          {(type === 'voice' || !remoteStream) && (
            <div className="relative z-10 flex-1 flex items-center justify-center">
              <motion.div
                animate={{ scale: [1, 1.08, 1], opacity: [0.5, 0.9, 0.5] }}
                transition={{ duration: 1.8, repeat: Infinity }}
                className="absolute w-56 h-56 rounded-full bg-gradient-to-br from-[#5eead4]/20 via-[#a78bfa]/15 to-[#fbbf9a]/20 blur-xl"
              />
            </div>
          )}

          <div className="relative z-10 mt-auto pb-10 md:pb-14 px-6 flex items-center justify-center gap-4 md:gap-6">
            {status === 'incoming' ? (
              <>
                <button
                  onClick={handleReject}
                  className="p-4 md:p-5 rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors shadow-lg shadow-red-500/30"
                  aria-label="Decline"
                >
                  <PhoneOff className="w-6 h-6 md:w-7 md:h-7 rotate-[135deg]" />
                </button>
                <button
                  onClick={handleAccept}
                  className="p-4 md:p-5 rounded-full bg-emerald-500 text-white hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-500/30 animate-pulse"
                  aria-label="Accept"
                >
                  <Phone className="w-6 h-6 md:w-7 md:h-7 rotate-[135deg]" />
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={toggleMic}
                  className={`p-4 rounded-full transition-colors shadow-lg ${
                    micEnabled ? 'bg-card text-primary hover:bg-hover' : 'bg-red-500 text-white'
                  }`}
                  aria-label={micEnabled ? 'Mute' : 'Unmute'}
                >
                  {micEnabled ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
                </button>
                {type === 'video' && (
                  <button
                    onClick={toggleCamera}
                    className={`p-4 rounded-full transition-colors shadow-lg ${
                      cameraEnabled ? 'bg-card text-primary hover:bg-hover' : 'bg-red-500 text-white'
                    }`}
                    aria-label={cameraEnabled ? 'Turn camera off' : 'Turn camera on'}
                  >
                    {cameraEnabled ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
                  </button>
                )}
                <button
                  onClick={handleHangup}
                  className="p-4 md:p-5 rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors shadow-lg"
                  aria-label="Hang up"
                >
                  <PhoneOff className="w-6 h-6 md:w-7 md:h-7" />
                </button>
              </>
            )}
          </div>

          {status === 'incoming' && <CallRingtone kind="incoming" />}
          {status === 'outgoing' && <CallRingtone kind="outgoing" />}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
