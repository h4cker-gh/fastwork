import type { SVGProps } from "react";

export function NubankLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 30 30" fill="currentColor" {...props}>
      <path d="M24.2 14.2c0-1.1-.9-2-2-2h-2.6v-2.6c0-1.1-.9-2-2-2H15.4c-1.1 0-2 .9-2 2v2.6H9.8c-1.1 0-2 .9-2 2v6c0 1.1.9 2 2 2h12.4c1.1 0 2-.9 2-2v-6z" />
      <path d="M23.2 12.2h-2.6V9.6c0-1.1-.9-2-2-2H15.4c-1.1 0-2 .9-2 2v2.6H9.8c-1.1 0-2 .9-2 2v6c0 1.1.9 2 2 2h13.4c1.1 0 2-.9 2-2v-6c0-1.1-.9-2-2-2z" fill="none" />
      <circle cx="15" cy="15" r="10" fill="currentColor" />
      <path d="M11 15h8" stroke="white" strokeWidth="2" strokeLinecap="round" />
      <path d="M15 11v8" stroke="white" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
