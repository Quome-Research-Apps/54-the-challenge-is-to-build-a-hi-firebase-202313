export function AppLogo(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
      <path d="M12 16a4 4 0 0 0 0-8" />
      <path d="M12 16v1" />
      <path d="M12 7V6" />
      <path d="m15 9 1-1" />
      <path d="m9 15 1-1" />
      <path d="m9 9-1-1" />
      <path d="m15 15 1 1" />
    </svg>
  );
}
