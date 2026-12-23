const S = ({ children, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
export const CloseIcon = (p) => <S {...p}><path d="M6 6l12 12M18 6 6 18" /></S>;
export const CheckIcon = (p) => <S {...p}><path d="m5 12 5 5 9-10" /></S>;
export const ArrowRight = (p) => <S {...p}><path d="M5 12h14M13 6l6 6-6 6" /></S>;
