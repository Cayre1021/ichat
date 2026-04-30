import { useRef, useCallback } from 'react';

export default function useLongPress(onLongPress, onClick, { delay = 400 } = {}) {
  const timerRef = useRef(null);
  const isLongPress = useRef(false);
  const moved = useRef(false);

  const start = useCallback((e) => {
    isLongPress.current = false;
    moved.current = false;
    timerRef.current = setTimeout(() => {
      isLongPress.current = true;
      onLongPress?.(e);
    }, delay);
  }, [onLongPress, delay]);

  const move = useCallback(() => {
    moved.current = true;
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const stop = useCallback((e) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (!isLongPress.current && !moved.current) onClick?.(e);
  }, [onClick]);

  return {
    onTouchStart: start,
    onTouchEnd: stop,
    onTouchMove: move,
    onMouseDown: start,
    onMouseUp: stop,
    onMouseLeave: stop,
  };
}
