import { useState, useEffect } from 'react';

export const useDisplayTimer = (createdAt) => {
  const [elapsed, setElapsed] = useState(
    () => Math.floor((Date.now() - new Date(createdAt).getTime()) / 1000)
  );

  useEffect(() => {
    const id = setInterval(() => {
      setElapsed(
        Math.floor((Date.now() - new Date(createdAt).getTime()) / 1000)
      );
    }, 1000);
    return () => clearInterval(id);
  }, [createdAt]);

  return elapsed;
};

export const formatWaitTime = (seconds) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s}s`;
  return `${m}m ${s < 10 ? '0' : ''}${s}s`;
};

export const getWaitColor = (seconds) => {
  const mins = Math.floor(seconds / 60);
  if (mins < 5)  return { text: '#16a34a', bg: 'rgba(22,163,74,0.1)',   label: 'On time' };
  if (mins < 10) return { text: '#d97706', bg: 'rgba(217,119,6,0.1)',   label: 'Waiting' };
  return           { text: '#dc2626', bg: 'rgba(220,38,38,0.1)',   label: 'Delayed' };
};