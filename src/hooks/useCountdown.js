import { useEffect, useState } from 'react';

function computeTimeLeft(targetMs) {
  const diff = Math.max(0, targetMs - Date.now());
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days: String(days),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
    isFinished: diff === 0,
  };
}

export function useCountdown(isoDate) {
  const targetMs = new Date(isoDate).getTime();
  const [timeLeft, setTimeLeft] = useState(() =>
    Number.isFinite(targetMs) ? computeTimeLeft(targetMs) : computeTimeLeft(Date.now())
  );

  useEffect(() => {
    if (!Number.isFinite(targetMs)) return undefined;
    setTimeLeft(computeTimeLeft(targetMs));

    const timerId = window.setInterval(() => {
      setTimeLeft(computeTimeLeft(targetMs));
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [targetMs]);

  return timeLeft;
}
