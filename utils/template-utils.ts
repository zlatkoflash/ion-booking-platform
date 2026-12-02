export const WIT_DEVICE = true;


export function tourPhotos(t: any) {
  const seen: any = {};
  const out: any[] = [];
  [t.image].concat(t.gallery || []).filter(Boolean).forEach(src => {
    if (!seen[src]) {
      seen[src] = 1;
      out.push(src);
    }
  });
  let i = 0;
  while (out.length && out.length < 7) {
    out.push(out[i % out.length]);
    i++;
  }
  return out.slice(0, 7);
}

/**
 * Enables mouse wheel horizontal scrolling and click-and-drag panning
 * for desktop horizontal scroll containers.
 */

export function setupHorizontalScroll(container: HTMLElement | null): () => void {
  if (!container) return () => {};

  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;

  // 1. Mouse Wheel -> Horizontal Scroll
  const handleWheel = (e: WheelEvent) => {
    if (e.deltaY !== 0) {
      e.preventDefault();
      container.scrollLeft += e.deltaY;
    }
  };

  // 2. Click & Drag (Mouse Down)
  const handleMouseDown = (e: MouseEvent) => {
    isDown = true;
    container.classList.add('active');
    startX = e.pageX - container.offsetLeft;
    scrollLeft = container.scrollLeft;
  };

  // 3. Mouse Leave / Up -> Stop Dragging
  const handleMouseLeaveOrUp = () => {
    isDown = false;
    container.classList.remove('active');
  };

  // 4. Mouse Move -> Perform Drag Scroll
  const handleMouseMove = (e: MouseEvent) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - container.offsetLeft;
    const walk = (x - startX) * 1.5; // Drag speed multiplier
    container.scrollLeft = scrollLeft - walk;
  };

  // Attach event listeners
  container.addEventListener('wheel', handleWheel, { passive: false });
  /*container.addEventListener('mousedown', handleMouseDown);
  container.addEventListener('mouseleave', handleMouseLeaveOrUp);
  container.addEventListener('mouseup', handleMouseLeaveOrUp);
  container.addEventListener('mousemove', handleMouseMove);*/

  // Return cleanup function to unbind listeners
  return () => {
    container.removeEventListener('wheel', handleWheel);
    /*container.removeEventListener('mousedown', handleMouseDown);
    container.removeEventListener('mouseleave', handleMouseLeaveOrUp);
    container.removeEventListener('mouseup', handleMouseLeaveOrUp);
    container.removeEventListener('mousemove', handleMouseMove);*/
  };
}