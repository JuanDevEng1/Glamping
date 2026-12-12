import type { ReactNode } from "react";

export type NombreIconoTDesign =
  | "add"
  | "arrow-left"
  | "arrow-right"
  | "chat"
  | "check"
  | "check-circle"
  | "chevron-left"
  | "chevron-right"
  | "close"
  | "copy"
  | "creditcard"
  | "error-circle"
  | "error-triangle"
  | "home"
  | "info-circle"
  | "map-location"
  | "map-route-planning"
  | "menu"
  | "remove"
  | "time"
  | "upload"
  | "usergroup"
  | "vehicle";

const iconos: Record<NombreIconoTDesign, ReactNode> = {
  add: <path d="M12 5v14m7-7H5" />,
  "arrow-left": <path d="M11 6.5 5.5 12l5.5 5.5M6.75 12h13" />,
  "arrow-right": <path d="m13 17.5 5.5-5.5L13 6.5m4.25 5.5h-13" />,
  chat: <path d="M2.5 4h19v15h-15l-4 3z" />,
  check: <path d="m19.57 7.378-9.191 9.193-4.95-4.95" />,
  "check-circle": (
    <>
      <path d="M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10S2 17.523 2 12Z" />
      <path d="m16.5 9-6 6-3-3" />
    </>
  ),
  "chevron-left": <path d="m14.5 17.5-5.5-5.5 5.5-5.5" />,
  "chevron-right": <path d="m9.5 17.5 5.5-5.5-5.5-5.5" />,
  close: <path d="m16.95 7.05-4.95 4.95m0 0-4.95 4.95M12 12l4.95 4.95M12 12 7.05 7.05" />,
  copy: (
    <>
      <path d="M10 10h11v11H10z" />
      <path d="M14 6.5V3H3v11h3.5" />
    </>
  ),
  creditcard: <path d="M22 4H2m20 0v16H2V4m20 0v6H2V4m7 11H6" />,
  "error-circle": (
    <>
      <path d="M22 12c0 5.523-4.477 10-10 10S2 17.523 2 12S6.477 2 12 2s10 4.477 10 10Z" />
      <path d="M12 7.5V13m0 3.5h.004v.004H12" />
    </>
  ),
  "error-triangle": (
    <>
      <path d="m12 3 10.22 17.7H1.78L12 3Z" />
      <path d="M12 10.5V14m0 3.5h.004v.004H12" />
    </>
  ),
  home: (
    <>
      <path d="M3 10 12 2.5 21 10v11H3z" />
      <path d="M9 14h6v7H9z" />
    </>
  ),
  "info-circle": (
    <>
      <path d="M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10S2 17.523 2 12Z" />
      <path d="M12 16.5V11m0-3.5h-.004v-.004H12" />
    </>
  ),
  "map-location": (
    <>
      <path d="M15 6.5 9 3 3 6.5V20l6-2.5m6-11L21 4v6m-6-3.5V10m-6 7.5v-14m0 14 1.5.875M17.75 17h.5m3.5-.25c0 3.253-3.75 5.75-3.75 5.75s-3.75-2.497-3.75-5.75a3.75 3.75 0 1 1 7.5 0Z" />
    </>
  ),
  "map-route-planning": (
    <>
      <path d="M16 7c0 3.25-4 6-4 6S8 10.25 8 7a4 4 0 1 1 8 0Z" />
      <path d="M12.75 7a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
      <path d="M5 11H3v10h18V11h-2M3.5 12.5l.36.588m2.634 2.146q.598.35 1.234.62m3.481.851q.69.053 1.381.018m3.455-.74q.645-.252 1.253-.583m2.522-1.885L20.5 13" />
    </>
  ),
  menu: <path d="M3 10.5V21h18V10.5m-18 0h18m-18 0V3h18v7.5M17 7h-6M7 7h-.004v.004" />,
  remove: <path d="M19 12H5" />,
  time: (
    <>
      <path d="M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10S2 17.523 2 12Z" />
      <path d="M12 6.5V12l3 3" />
    </>
  ),
  upload: <path d="m16.5 8.5-4.5-4.5-4.5 4.5M12 5.25V15m8.5 0v5h-17v-5" />,
  usergroup: (
    <path d="M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM5 19a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2H5zM7 4a4 4 0 1 0 0 8 6 6 0 0 0-6 6v3m22 0v-3a6 6 0 0 0-6-6 4 4 0 1 0-1-8" />
  ),
  vehicle: (
    <path d="M23 19H10m13 0v-5l-2-5h-9l-2.05 4.975L10 19m13 0v1.5M10 19v1.5M21.85 13h-10.7M20 16.004h.004V16H20zm-7 0h.004V16H13zM1 13v5a1 1 0 0 0 1 1h5m-6-6V5a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v1M1 13h6m-2.5 6.5-1 1m.5-4.496h.004V16H4z" />
  ),
};

export function IconoTDesign({
  name,
  size = 24,
  strokeWidth = 2,
  className,
}: {
  name: NombreIconoTDesign;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="square"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {iconos[name]}
    </svg>
  );
}
