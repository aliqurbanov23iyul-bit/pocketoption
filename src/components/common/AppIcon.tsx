import React from "react";
import { ICON_REGISTRY } from "../../assets/icons/iconRegistry";

const icons = import.meta.glob("../../../assets/icons/**/*.svg", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;
interface AppIconProps {
  name: string;
  size?: number;
  className?: string;
  color?: string;
  filled?: boolean;
}

const IconView: React.FC<AppIconProps> = ({
  name,
  size = 20,
  className = "",
  color,
  filled = false,
}) => {
  const svg = icons["../../../assets/icons/" + name + ".svg"];
  if (svg)
    return (
      <span
        aria-hidden="true"
        className={"inline-flex shrink-0 transition-colors " + className}
        style={{ width: size, height: size, color }}
        dangerouslySetInnerHTML={{
          __html: svg
            .replace(
              /width="[^"]+" height="[^"]+"/,
              'width="100%" height="100%"',
            )
            .replace(/style="color:[^"]+"/, "")
            .replace(
              'fill="none"',
              filled ? 'fill="currentColor"' : 'fill="none"',
            ),
        }}
      />
    );
  const spec = ICON_REGISTRY[name];
  if (!spec) {
    return null;
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={spec.viewBox ?? "0 0 24 24"}
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={spec.strokeWidth ?? 1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 transition-colors duration-150 ${className}`}
      style={color ? { color } : { color: "var(--icon, currentColor)" }}
    >
      {spec.circles?.map((c, idx) => (
        <circle
          key={`c-${idx}`}
          cx={c.cx}
          cy={c.cy}
          r={c.r}
          fill={c.fill ?? (filled ? "currentColor" : "none")}
          fillOpacity={c.opacity}
          stroke={c.fill ? "none" : "currentColor"}
        />
      ))}
      {spec.rects?.map((r, idx) => (
        <rect
          key={`r-${idx}`}
          x={r.x}
          y={r.y}
          width={r.width}
          height={r.height}
          rx={r.rx ?? 0}
        />
      ))}
      {spec.paths.map((d, idx) => (
        <path key={`p-${idx}`} d={d} />
      ))}
    </svg>
  );
};

export const AppIcon = React.memo(IconView);
