export function LogoMark() {
  return (
    <span aria-hidden="true" className="brand-mark logo-mark">
      <svg fill="none" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <circle className="logo-secondary" cx="32" cy="32" r="22" />
        <g className="logo-bars">
          <path d="M13 43 20 38V24l-7 4.5V43ZM25 39l7-4.5V18l-7 4.5V39ZM37 35.5l7-4.5V12l-7 4.5v23.5Z" />
          <path d="M13 47h38" />
        </g>
      </svg>
    </span>
  );
}
