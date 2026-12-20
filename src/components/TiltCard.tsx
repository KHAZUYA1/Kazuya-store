import React, { useRef, useState, useEffect } from "react";

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glare?: boolean;
}

const TiltCard = ({
  children,
  className = "",
  maxTilt = 9,
  glare = true,
}: TiltCardProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number>(0);

  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50 });
  const [isHovering, setIsHovering] = useState(false);
  const [disabled, setDisabled] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const checkCapabilities = () => {
      setDisabled(window.innerWidth < 768 || mediaQuery.matches);
    };

    checkCapabilities();
    window.addEventListener("resize", checkCapabilities, { passive: true });
    mediaQuery.addEventListener("change", checkCapabilities);

    return () => {
      window.removeEventListener("resize", checkCapabilities);
      mediaQuery.removeEventListener("change", checkCapabilities);
      if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
    };
  }, []);

  if (disabled) {
    return <div className={className}>{children}</div>;
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const { left, top, width, height } = ref.current.getBoundingClientRect();
    if (width <= 0 || height <= 0) return;

    const normX = (e.clientX - left) / width;
    const normY = (e.clientY - top) / height;

    if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
    frameRef.current = window.requestAnimationFrame(() => {
      setRotate({
        x: (0.5 - normY) * maxTilt * 2,
        y: (normX - 0.5) * maxTilt * 2,
      });
      setGlarePos({
        x: Math.round(normX * 100),
        y: Math.round(normY * 100),
      });
    });
  };

  const handleMouseLeave = () => {
    if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
    setIsHovering(false);
    setRotate({ x: 0, y: 0 });
    setGlarePos({ x: 50, y: 50 });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={handleMouseLeave}
      className={`tc-font-clean relative rounded-2xl transition-transform duration-200 ease-out will-change-transform ${className}`}
      style={{
        perspective: "1100px",
        transform: isHovering
          ? `perspective(1100px) rotateX(${rotate.x.toFixed(2)}deg) rotateY(${rotate.y.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`
          : "perspective(1100px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
        transformStyle: "preserve-3d",
      }}
    >
      <style>{`
        .tc-font-clean {
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        }
      `}</style>

      {glare && isHovering && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-2xl opacity-75 transition-opacity duration-200 mix-blend-screen"
          style={{
            background: `radial-gradient(circle at ${glarePos.x}% ${glarePos.y}%, rgba(34, 211, 238, 0.24), rgba(16, 185, 129, 0.1) 38%, transparent 72%)`,
          }}
        />
      )}

      <div
        className="relative z-10 h-full"
        style={{
          transform: isHovering ? "translateZ(18px)" : "translateZ(0px)",
          backfaceVisibility: "hidden",
          transition: "transform 200ms ease-out",
        }}
      >
        {children}
      </div>
    </div>
  );
};

export default TiltCard;
