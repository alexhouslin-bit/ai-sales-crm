export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen place-items-center bg-background px-4 py-10">
      <div className="absolute inset-x-0 top-0 h-64 bg-[linear-gradient(180deg,hsl(var(--primary)/0.14),transparent)]" />
      <div className="relative w-full">{children}</div>
    </main>
  );
}
