/** Announced by screen readers as soon as it appears. */
export default function FormError({ id, children }: { id?: string; children: React.ReactNode }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="mt-2 text-sm font-medium text-alert">
      {children}
    </p>
  );
}
