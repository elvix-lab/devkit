/**
 * Execute theme toggle with a visible circular diffusion effect expanding from the click coordinates.
 * Utilizes the browser's native View Transitions API with enhanced duration, easing,
 * and a visible luminous ripple boundary ring.
 */
export function executeThemeTransition(
  event: React.MouseEvent | MouseEvent | undefined | null,
  updateThemeFn: () => void
): void {
  // Determine the expansion origin (click position or theme toggle button)
  let x = window.innerWidth - 60;
  let y = 32;

  if (event && 'clientX' in event && typeof event.clientX === 'number' && event.clientX > 0) {
    x = event.clientX;
    y = event.clientY;
  } else if (typeof document !== 'undefined') {
    const toggleBtn = document.getElementById('theme-mode-toggle');
    if (toggleBtn) {
      const rect = toggleBtn.getBoundingClientRect();
      x = Math.round(rect.left + rect.width / 2);
      y = Math.round(rect.top + rect.height / 2);
    }
  }

  // Calculate the maximum distance from click point to screen corners
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  // Helper to spawn a visible expanding ripple ring at click origin
  const triggerRippleRing = () => {
    if (typeof document === 'undefined') return;

    const ring = document.createElement('div');
    ring.style.position = 'fixed';
    ring.style.left = `${x}px`;
    ring.style.top = `${y}px`;
    ring.style.width = '0px';
    ring.style.height = '0px';
    ring.style.borderRadius = '50%';
    ring.style.transform = 'translate(-50%, -50%)';
    ring.style.pointerEvents = 'none';
    ring.style.zIndex = '999999';
    ring.style.boxShadow = '0 0 0 2px var(--primary), 0 0 20px 4px var(--primary)';
    ring.style.opacity = '0.75';
    ring.style.transition = 'width 650ms cubic-bezier(0.4, 0, 0.2, 1), height 650ms cubic-bezier(0.4, 0, 0.2, 1), opacity 650ms ease-out';

    document.body.appendChild(ring);

    // Trigger expansion
    requestAnimationFrame(() => {
      ring.style.width = `${endRadius * 2.2}px`;
      ring.style.height = `${endRadius * 2.2}px`;
      ring.style.opacity = '0';
    });

    setTimeout(() => {
      ring.remove();
    }, 750);
  };

  // If browser doesn't support View Transitions API or user prefers reduced motion
  if (
    typeof document === 'undefined' ||
    !('startViewTransition' in document) ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    triggerRippleRing();
    updateThemeFn();
    return;
  }

  // Trigger ripple indicator alongside view transition
  triggerRippleRing();

  // Start the native View Transition
  try {
    const transition = (document as any).startViewTransition(() => {
      updateThemeFn();
    });

    transition.ready.then(() => {
      // Animate the incoming theme expanding outward from click point
      // Using 650ms with standard smooth cubic-bezier(0.4, 0, 0.2, 1)
      // so the small circle starting point is clearly visible and smoothly expands
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 650,
          easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
          pseudoElement: '::view-transition-new(root)',
        }
      );
    }).catch(() => {
      // Fallback in case transition ready rejects
      updateThemeFn();
    });
  } catch {
    updateThemeFn();
  }
}
