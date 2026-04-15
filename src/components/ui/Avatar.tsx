export default function Avatar({ name, email, size = 32 }: { name?: string | null; email?: string | null; size?: number }) {
  const label = (name || email || "?").trim();
  const initials = label
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
  return (
    <div
      className="rounded-full bg-brand-200 text-brand-700 flex items-center justify-center font-semibold select-none"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {initials || "?"}
    </div>
  );
}
