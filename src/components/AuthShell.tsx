/** Narrow column shared by the sign-in, sign-up and password pages. */
export default function AuthShell({
  title,
  intro,
  headingLevel: Heading = "h1",
  children,
}: {
  title: string;
  intro?: React.ReactNode;
  /** "h2" when the form sits inside a page that already has a main heading. */
  headingLevel?: "h1" | "h2";
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-[25rem] pt-6 pb-16 sm:pt-10">
      <Heading className="text-[2.375rem] leading-[1.05] display">{title}</Heading>
      {intro && <p className="mt-3 text-soft">{intro}</p>}
      {children}
    </div>
  );
}
