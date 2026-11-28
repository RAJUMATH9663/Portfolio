import { useLayoutEffect, useRef, type ReactNode } from 'react';
import './ScrollScene.css';

interface ScrollSceneProps {
  id: string;
  children: ReactNode;
}

export default function ScrollScene({ id, children }: ScrollSceneProps) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const scene = track.current;
    const panel = stage.current;
    const header = document.querySelector<HTMLElement>('.portfolio-header');
    if (!scene || !panel || !header || !window.ResizeObserver || !window.IntersectionObserver) return;

    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    let visible = false;
    let pending = 0;
    let lead = 0;
    let approach = 1;
    let hold = 1;
    let navHeight = 0;
    let available = 1;

    // Keep the artwork and the real, interactive panel in the same camera space.
    // Only update transforms within the handoff; reading a settled panel is static.
    const placePortal = (bounds: DOMRect) => {
      const landing = navHeight + Math.min(20, available * .04);
      const travel = navHeight + available - bounds.top;
      const entering = travel > 0 && bounds.top > landing;
      const departure = navHeight + available - bounds.bottom;
      const leaving = departure > 0 && departure < available;
      scene.toggleAttribute('data-entering', entering);
      scene.toggleAttribute('data-leaving', leaving);
      if (entering) {
        const t = travel / (navHeight + available - landing);
        const eased = t * t * (3 - 2 * t);
        scene.style.setProperty('--portal-y', (landing - bounds.top).toFixed(2) + 'px');
        scene.style.setProperty('--portal-scale', (.16 + .84 * eased).toFixed(4));
        scene.style.setProperty('--portal-radius', (34 * (1 - eased)).toFixed(2) + 'px');
        scene.style.setProperty('--portal-ink', (Math.sin(Math.PI * t) ** .7).toFixed(4));
        scene.style.setProperty('--portal-opacity', Math.min(1, t * 9).toFixed(4));
      } else if (leaving) {
        scene.style.setProperty('--exit-y', departure.toFixed(2) + 'px');
        scene.style.setProperty('--exit-opacity', (1 - departure / available).toFixed(4));
      }
    };

    const paint = () => {
      pending = 0;
      if (!motion.matches) return;
      const bounds = scene.getBoundingClientRect();
      placePortal(bounds);
      const traveled = navHeight + lead - bounds.top;
      // Reserve the final two thirds for the hold, even when a very tall
      // article takes several viewports to reach its last line.
      const approaching = Math.max(0, Math.min(1, traveled / approach));
      const holding = Math.max(0, Math.min(1, (traveled - approach) / hold));
      const progress = ((approaching + holding * 2) / 3).toFixed(4);
      if (progress !== scene.style.getPropertyValue('--scene-progress')) {
        scene.style.setProperty('--scene-progress', progress);
      }
    };
    const requestPaint = () => {
      if (visible && motion.matches && !pending) pending = requestAnimationFrame(paint);
    };
    const measure = () => {
      scene.toggleAttribute('data-pinned', motion.matches);
      if (!motion.matches) {
        scene.removeAttribute('data-entering');
        scene.removeAttribute('data-leaving');
        scene.removeAttribute('style');
        return;
      }
      navHeight = header.getBoundingClientRect().height;
      available = Math.max(1, document.documentElement.clientHeight - navHeight);
      hold = Math.max(1, Math.round(Math.min(440, available * .48)));
      scene.style.setProperty('--scene-window', available + 'px');
      scene.style.setProperty('--scene-hold', hold + 'px');
      // A tall panel scrolls to its last line before it holds. Opening a paper
      // or switching projects can change this offset while the reader is here.
      const overflow = Math.max(0, panel.offsetHeight - available);
      scene.style.setProperty('--scene-top', (navHeight - overflow) + 'px');
      scene.style.setProperty('--portal-crop', overflow + 'px');
      lead = available * .36;
      approach = lead + overflow;
      paint();
    };

    const sizes = new ResizeObserver(measure);
    sizes.observe(panel);
    sizes.observe(header);
    const proximity = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) requestPaint();
      else paint();
    }, { rootMargin: '15% 0px' });
    proximity.observe(scene);
    window.addEventListener('scroll', requestPaint, { passive: true });
    window.addEventListener('resize', measure);
    motion.addEventListener('change', measure);
    measure();
    return () => {
      cancelAnimationFrame(pending);
      sizes.disconnect();
      proximity.disconnect();
      window.removeEventListener('scroll', requestPaint);
      window.removeEventListener('resize', measure);
      motion.removeEventListener('change', measure);
      scene.removeAttribute('data-pinned');
      scene.removeAttribute('data-entering');
      scene.removeAttribute('data-leaving');
      scene.removeAttribute('style');
    };
  }, []);

  return (
    <div id={id} className="scroll-scene" ref={track} onFocus={(event) => {
      const scene = event.currentTarget;
      if ((scene.hasAttribute('data-entering') || scene.hasAttribute('data-leaving'))
        && event.target.matches(':focus-visible')) {
        scene.scrollIntoView({ block: 'start', behavior: 'instant' });
        const control = event.target;
        requestAnimationFrame(() => {
          if (document.activeElement === control) {
            control.scrollIntoView({ block: 'nearest', behavior: 'instant' });
          }
        });
      }
    }}>
      <div className="scene-portal" aria-hidden="true"><i /><i /><i /></div>
      <div className="scene-stage" ref={stage}>{children}</div>
    </div>
  );
}
