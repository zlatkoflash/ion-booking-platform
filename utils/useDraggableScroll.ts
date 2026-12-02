import { useRef, useState, useEffect, MouseEvent } from 'react';

export function useDraggableScroll<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const startX = useRef(0);
  const scrollLeft = useRef(0);
  const hasDragged = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handleMouseMove = (e: globalThis.MouseEvent) => {
      if (!isDragging) return;
      e.preventDefault();
      
      const x = e.clientX - el.getBoundingClientRect().left;
      const walk = (x - startX.current) * 1.5;

      if (Math.abs(walk) > 3) { // Lower threshold to catch small drags immediately
        hasDragged.current = true;
      }

      el.scrollLeft = scrollLeft.current - walk;
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isDragging]);

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (isDragging) {
        setIsDragging(false);
        // Keep hasDragged true for a brief moment so the upcoming click event is blocked, 
        // then reset it on the next tick.
        setTimeout(() => {
          hasDragged.current = false;
        }, 50);
      }
    };
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => {
      window.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [isDragging]);

  const onMouseDown = (e: MouseEvent<T>) => {
    const el = ref.current;
    if (!el) return;

    e.preventDefault();
    setIsDragging(true);
    hasDragged.current = false;
    
    startX.current = e.clientX - el.getBoundingClientRect().left;
    scrollLeft.current = el.scrollLeft;
  };

  const onClickCapture = (e: MouseEvent<T>) => {
    // If the user dragged even a tiny bit, completely kill the click event on children
    if (hasDragged.current) {
      e.stopPropagation();
      e.preventDefault();
    }
  };

  return {
    ref,
    isDragging,
    events: {
      onMouseDown,
      onClickCapture,
    },
  };
}