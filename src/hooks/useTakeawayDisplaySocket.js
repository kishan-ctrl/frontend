import { useEffect, useRef, useCallback } from 'react';
import { useDispatch }                     from 'react-redux';
import { getSocket, connectSocket }        from '../services/socketClient';
import { apiSlice }                        from '../services/apiSlice';

export const useTakeawayDisplaySocket = (branchId, onOrderReady) => {
  const dispatch    = useDispatch();
  const announcedRef= useRef(new Set());

  const invalidate = useCallback(() => {
    dispatch(apiSlice.util.invalidateTags(['TakeawayDisplay']));
  }, [dispatch]);

  // ── Voice announcement ────────────────────────────
  const announce = useCallback((tokenNumber) => {
    if (announcedRef.current.has(tokenNumber)) return;
    announcedRef.current.add(tokenNumber);

    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(
        `Token ${tokenNumber.split('').join(' ')} is ready for pickup`
      );
      utterance.lang  = 'en-US';
      utterance.rate  = 0.85;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }

    // Clear from announced set after 30s (allow re-announcement)
    setTimeout(() => announcedRef.current.delete(tokenNumber), 30000);
  }, []);

  // ── Notification sound ────────────────────────────
  const playSound = useCallback(() => {
    try {
      const ctx  = new (window.AudioContext || window.webkitAudioContext)();
      const play = (freq, start, dur) => {
        const osc  = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = freq;
        osc.type            = 'sine';
        gain.gain.setValueAtTime(0.4, ctx.currentTime + start);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
        osc.start(ctx.currentTime + start);
        osc.stop(ctx.currentTime  + start + dur);
      };
      // Three-tone chime
      play(880, 0,    0.2);
      play(1100, 0.25, 0.2);
      play(1320, 0.5,  0.3);
    } catch { /* audio blocked — user hasn't interacted yet */ }
  }, []);

  useEffect(() => {
    if (!branchId) return;

    // For public display — connect without auth token
    let socket = getSocket();
    if (!socket) socket = connectSocket();
    if (!socket) return;

    // Join display room
    socket.emit('display:join', { branchId });

    const handleOrderReceived = (data) => {
      if (data.branchId === branchId) invalidate();
    };

    const handleOrderPreparing = (data) => {
      if (data.branchId === branchId) invalidate();
    };

    const handleOrderReady = (data) => {
      if (data.branchId !== branchId) return;
      invalidate();
      playSound();
      if (data.tokenNumber) announce(data.tokenNumber);
      onOrderReady?.(data);
    };

    const handleOrderCompleted = (data) => {
      if (data.branchId === branchId) invalidate();
    };

    const handleDisplayRefresh = () => {
      invalidate();
    };

    socket.on('ORDER_RECEIVED',  handleOrderReceived);
    socket.on('ORDER_PREPARING', handleOrderPreparing);
    socket.on('ORDER_READY',     handleOrderReady);
    socket.on('ORDER_COMPLETED', handleOrderCompleted);
    socket.on('DISPLAY_REFRESH', handleDisplayRefresh);

    // Reconnect sync
    socket.on('connect', () => {
      socket.emit('display:join',    { branchId });
      socket.emit('display:refresh', { branchId });
    });

    return () => {
      socket.off('ORDER_RECEIVED',  handleOrderReceived);
      socket.off('ORDER_PREPARING', handleOrderPreparing);
      socket.off('ORDER_READY',     handleOrderReady);
      socket.off('ORDER_COMPLETED', handleOrderCompleted);
      socket.off('DISPLAY_REFRESH', handleDisplayRefresh);
    };
  }, [branchId, invalidate, playSound, announce, onOrderReady]);
};