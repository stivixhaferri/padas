/** Remounts on every navigation, which replays the page fade-in. */
export default function StoreTemplate({ children }: { children: React.ReactNode }) {
  return <div className="animate-page">{children}</div>;
}
