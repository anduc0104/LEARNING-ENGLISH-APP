interface StreakFireProps {
  streakCount?: number;
  completed: boolean;
  size?: number;
  className?: string;
}

export function StreakFire({ completed, size = 40, className = "" }: StreakFireProps) {
  // Unique gradient and filter IDs to prevent conflicts
  const idPrefix = completed ? "active" : "inactive";
  const outerGradId = `${idPrefix}-flame-outer`;
  const midGradId = `${idPrefix}-flame-mid`;
  const innerGradId = `${idPrefix}-flame-inner`;

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${
        completed ? "animate-float-flame" : ""
      } ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Scoped CSS Animations */}
      <style>{`
        @keyframes flicker {
          0%, 100% {
            transform: scale(1) rotate(-0.5deg);
          }
          20% {
            transform: scale(1.04, 0.96) rotate(1deg);
          }
          40% {
            transform: scale(0.97, 1.03) rotate(-1deg);
          }
          60% {
            transform: scale(1.03, 1.05) rotate(0.5deg);
          }
          80% {
            transform: scale(0.96, 0.98) rotate(-0.5deg);
          }
        }
        @keyframes float-flame {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-4px);
          }
        }
        .animate-flicker {
          animation: flicker 1.8s ease-in-out infinite;
          transform-origin: bottom center;
        }
        .animate-float-flame {
          animation: float-flame 3s ease-in-out infinite;
        }
      `}</style>

      {/* SVG Flame */}
      <svg
        viewBox="0 0 100 110"
        className="w-full h-full"
        style={{
          filter: completed
            ? "drop-shadow(0 4px 8px rgba(249, 115, 22, 0.45)) drop-shadow(0 8px 20px rgba(239, 68, 68, 0.3))"
            : "drop-shadow(0 2px 4px rgba(148, 163, 184, 0.15))"
        }}
      >
        <defs>
          {completed ? (
            <>
              {/* Vibrant fire gradients for active state */}
              <linearGradient id={outerGradId} x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#ea580c" />
                <stop offset="60%" stopColor="#dc2626" />
                <stop offset="100%" stopColor="#ef4444" stopOpacity="0.1" />
              </linearGradient>
              <linearGradient id={midGradId} x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#ea580c" />
                <stop offset="50%" stopColor="#f97316" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
              <linearGradient id={innerGradId} x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#fbbf24" />
                <stop offset="70%" stopColor="#fef08a" />
                <stop offset="100%" stopColor="#ffffff" />
              </linearGradient>
            </>
          ) : (
            <>
              {/* Cool slate / gray gradients for inactive state */}
              <linearGradient id={outerGradId} x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#475569" />
                <stop offset="65%" stopColor="#64748b" />
                <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.15" />
              </linearGradient>
              <linearGradient id={midGradId} x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#64748b" />
                <stop offset="60%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#cbd5e1" />
              </linearGradient>
              <linearGradient id={innerGradId} x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#94a3b8" />
                <stop offset="70%" stopColor="#cbd5e1" />
                <stop offset="100%" stopColor="#e2e8f0" />
              </linearGradient>
            </>
          )}
        </defs>

        {/* 3D Layered Flame Elements */}
        <g className={completed ? "animate-flicker" : ""}>
          {/* Outer Layer */}
          <path
            d="M50 5C50 5 57 20 65 30C73 40 78 50 78 64C78 81 65.5 95 50 95C34.5 95 22 81 22 64C22 49 28 35 34 25C40 15 45 5 45 5C45 5 43 15 39 23C35 31 33 39 37 45C41 51 47 51 47 41C47 31 45 15 50 5Z"
            fill={`url(#${outerGradId})`}
            opacity="0.85"
          />

          {/* Middle Layer */}
          <path
            d="M50 20C50 20 56 32 62 40C68 48 71 55 71 66C71 79 59.5 89 50 89C40.5 89 31 79 31 66C31 55 35 45 40 37C45 29 47 20 47 20C47 20 45 29 42 35C39 41 38 47 41 51C44 55 48 55 48 47C48 39 47 29 50 20Z"
            fill={`url(#${midGradId})`}
            opacity="0.9"
          />

          {/* Inner Core */}
          <path
            d="M50 40C50 40 53 49 57 55C61 61 63 66 63 74C63 83 56.5 89 50 89C43.5 89 37 83 37 74C37 66 40 60 44 54C48 48 49 40 49 40C49 40 47 48 45 52C43 56 42 60 44 63C46 66 49 66 49 60C49 54 48 48 50 40Z"
            fill={`url(#${innerGradId})`}
          />
        </g>
      </svg>
    </div>
  );
}
