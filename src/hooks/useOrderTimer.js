import { useState, useEffect } from 'react';

// Returns live elapsed seconds from a given ISO date string
export const useOrderTimer = (createdAt) => {
  const [elapsed, setElapsed] = useState(
    () => Math.floor((Date.now() - new Date(createdAt).getTime()) / 1000)
  );

  useEffect(() => {
    const id = setInterval(() => {
      setElapsed(Math.floor((Date.now() - new Date(createdAt).getTime()) / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, [createdAt]);

  return elapsed;
};

export const formatElapsed = (seconds) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
};

// Returns urgency level based on elapsed time
export const getUrgencyLevel = (seconds) => {
  if (seconds >= 900) return 'critical';   // 15+ min
  if (seconds >= 600) return 'high';       // 10+ min
  if (seconds >= 300) return 'medium';     // 5+ min
  return 'low';
};