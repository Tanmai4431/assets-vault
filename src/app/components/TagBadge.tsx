"use client";

interface TagBadgeProps {
  tag: string;
  onRemove?: () => void;
  color?: "blue" | "green" | "purple" | "orange" | "red" | "gray";
}

const COLORS = {
  blue: "bg-blue-100 text-blue-700",
  green: "bg-green-100 text-green-700",
  purple: "bg-purple-100 text-purple-700",
  orange: "bg-orange-100 text-orange-700",
  red: "bg-red-100 text-red-700",
  gray: "bg-gray-100 text-gray-600",
};

// Deterministic color based on tag string
function getTagColor(tag: string): keyof typeof COLORS {
  const colors: (keyof typeof COLORS)[] = ["blue", "green", "purple", "orange", "red", "gray"];
  let hash = 0;
  for (let i = 0; i < tag.length; i++) {
    hash = tag.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

export function TagBadge({ tag, onRemove, color }: TagBadgeProps) {
  const resolvedColor = color || getTagColor(tag);

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded ${COLORS[resolvedColor]}`}>
      {tag}
      {onRemove && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          className="ml-0.5 hover:opacity-70 transition-opacity cursor-pointer"
          aria-label={`Remove tag ${tag}`}
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M2.5 2.5l5 5M7.5 2.5l-5 5" />
          </svg>
        </button>
      )}
    </span>
  );
}
