/** Narrow column shared by the sign-in, sign-up and password pages. */
export default function AuthShell({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-[25rem] pt-6 pb-16 sm:pt-10">
      <h1 className="text-[2.375rem] leading-[1.05] font-medium">{title}</h1>
      {intro && <p className="mt-3 text-soft">{intro}</p>}
      {children}
    </div>
  );
}
