import { useEffect, useRef } from 'react';
import { getSocket }          from '../services/socketClient';

// Plays a beep when a new kitchen order arrives
export const useKitchenAlert = () => {
  const ctxRef = useRef(null);

  const playBeep = () => {
    try {
      if (!ctxRef.current) {
        ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = ctxRef.current;

      // Two-tone beep
      [0, 0.25].forEach((delay) => {
        const osc  = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.3, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.2);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + 0.2);
      });
    } catch { /* audio blocked */ }
  };

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    socket.on('kitchen:new_order', playBeep);
    return () => socket.off('kitchen:new_order', playBeep);
  }, []);
};