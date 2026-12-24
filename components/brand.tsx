import React from "react";

interface BrandProps {
  dark?: boolean;
  compact?: boolean;
  className?: string;
  width?: number;
}

export function Brand({ dark = false, compact = false, className, width }: BrandProps) {
  const defaultWidth = compact ? 40 : 212;
  return (
    <img
      src={`/ry/logos/${compact ? "mark" : "header"}-${dark ? "dark" : "light"}.svg`}
      alt="Rynetic Systems"
      width={width ?? defaultWidth}
      className={className}
      style={{ height: "auto", maxWidth: "100%" }}
    />
  );
}

interface LoaderProps {
  dark?: boolean;
  pulse?: boolean;
  className?: string;
}

export function Loader({ dark = false, pulse = false, className }: LoaderProps) {
  return (
    <span role="status" className={className}>
      <img
        width={48}
        height={52}
        alt="Loading"
        src={`/ry/loaders/${pulse ? "pulse" : "build"}-${dark ? "dark" : "light"}.svg`}
      />
    </span>
  );
}
