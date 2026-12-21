import { Marquee } from "./ui";

export function AnnouncementBar({ items }: { items: string[] }) {
  return (
    <div className="fixed inset-x-0 top-0 z-40 flex h-8 items-center bg-ink text-xs leading-[1.2] tracking-[-0.02em] text-white">
      <Marquee duration={60} gap={117} className="w-full">
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} className="flex gap-[117px] whitespace-nowrap">
            {items.map((text) => (
              <span key={text}>{text}</span>
            ))}
          </span>
        ))}
      </Marquee>
    </div>
  );
}
