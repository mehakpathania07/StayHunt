import { useEffect, useRef } from "react";

export default function InteractiveBackdrop() {
  const spotlightRef = useRef(null);
  const ringRef = useRef(null);
  const dotRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (prefersReduced || !finePointer) {
      return undefined;
    }

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.35;
    let currentX = targetX;
    let currentY = targetY;
    let ringX = targetX;
    let ringY = targetY;
    let visible = false;
    let interactiveHover = false;
    let rafId = 0;

    function updateVisibility(isVisible) {
      visible = isVisible;
      const opacity = isVisible ? "1" : "0";
      if (spotlightRef.current) spotlightRef.current.style.opacity = opacity;
      if (ringRef.current) ringRef.current.style.opacity = opacity;
      if (dotRef.current) dotRef.current.style.opacity = opacity;
    }

    function handlePointerMove(event) {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) updateVisibility(true);

      const hoveredInteractive = Boolean(
        event.target?.closest?.("a, button, select, input, textarea, [role='button'], .stay-card")
      );
      if (hoveredInteractive !== interactiveHover) {
        interactiveHover = hoveredInteractive;
        if (ringRef.current) {
          ringRef.current.dataset.active = hoveredInteractive ? "true" : "false";
        }
      }
    }

    function handlePointerLeave() {
      updateVisibility(false);
    }

    function animate() {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      ringX += (targetX - ringX) * 0.22;
      ringY += (targetY - ringY) * 0.22;

      if (spotlightRef.current) {
        spotlightRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
      }

      rafId = window.requestAnimationFrame(animate);
    }

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
    };
  }, []);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {/* Subtle modern dot matrix */}
        <div className="ambient-dot-grid absolute inset-0" />

        {/* Animated warm aurora blobs */}
        <div className="ambient-orb ambient-orb-1" />
        <div className="ambient-orb ambient-orb-2" />
        <div className="ambient-orb ambient-orb-3" />

        {/* Smooth mouse-following warm radial glow */}
        <div
          ref={spotlightRef}
          className="cursor-spotlight hidden md:block"
        />
      </div>

      {/* Subtle reactive cursor ring & dot (fine pointer desktop only) */}
      <div
        ref={ringRef}
        aria-hidden="true"
        data-active="false"
        className="cursor-ring pointer-events-none fixed left-0 top-0 z-[190] hidden md:block"
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="cursor-dot pointer-events-none fixed left-0 top-0 z-[190] hidden md:block"
      />
    </>
  );
}
