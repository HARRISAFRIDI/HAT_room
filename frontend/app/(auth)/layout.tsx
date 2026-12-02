import { Logo, LogoBadge } from "@/components/shared/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <aside className="hidden border-r border-forest-100 bg-forest-50 p-10 text-forest-950 lg:flex lg:flex-col lg:justify-between">
        <Logo />
        <div>
          <LogoBadge className="h-48 w-48" />
          <h2 className="mt-4 text-4xl font-extrabold leading-tight text-forest-950">Your next step starts here.</h2>
          <p className="mt-4 max-w-md text-ink-soft">
            Official HAT and USAT weightage, timed mocks, essays and detailed solutions in one calm, focused place.
          </p>
        </div>
        <p className="text-sm text-muted">Free HAT &amp; USAT preparation for every student in Pakistan.</p>
      </aside>
      <main className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
