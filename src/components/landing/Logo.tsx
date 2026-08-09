export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className="relative h-9 w-9 shrink-0 rounded-xl">
        <img
          src="/logo.png"
          alt="Shopora"
          width={36}
          height={36}
          className="h-9 w-9 rounded-xl object-contain"
        />
        <span className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-brand opacity-20 blur-md" />
      </div>
      <span className="text-lg font-bold tracking-tight">
        Shop<span className="text-gradient">ora</span>
      </span>
    </div>
  );
}
