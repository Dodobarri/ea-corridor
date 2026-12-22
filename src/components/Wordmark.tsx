/**
 * Brand wordmark for EA-Corridor: Meridian Chain mark paired with two
 * typographic lines. Brackets follow --foreground, nodes use --brand-lift.
 */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <div
      className={`wordmark ${className}`}
      role="img"
      aria-label="EA-Corridor — Edoardo Barca, from CORRIDOR Project"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 256 256"
        width="34"
        height="34"
        className="wordmark-mark"
        aria-hidden="true"
      >
        <path fill="var(--foreground)" d="M 24 124 V 24 H 124 V 52 H 52 V 124 Z" />
        <path fill="var(--foreground)" d="M 232 132 V 232 H 132 V 204 H 204 V 132 Z" />
        <path fill="var(--brand-lift)" d="M 68 164 L 92 188 L 68 212 L 44 188 Z" />
        <path fill="var(--brand-lift)" d="M 128 84 L 172 128 L 128 172 L 84 128 Z" />
        <path fill="var(--brand-lift)" d="M 188 44 L 212 68 L 188 92 L 164 68 Z" />
      </svg>
      <span className="wordmark-text" aria-hidden="true">
        <span className="wordmark-name">EA-Corridor</span>
        <span className="wordmark-role">Edoardo Barca, from CORRIDOR Project</span>
      </span>
    </div>
  );
}
