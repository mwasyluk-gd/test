import { useRef, useEffect } from 'react';

export const useRenderCount = (label: string, enabled = true) => {
  const ref = useRef(0);
  ref.current += 1;
  useEffect(() => {
    if (enabled && process.env.NODE_ENV !== 'production') {
      console.debug(`[render:${label}] count=${ref.current}`);
    }
  });
  return ref.current;
};

export default useRenderCount;
