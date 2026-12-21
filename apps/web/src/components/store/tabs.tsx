import { cn } from "@/lib/utils";

/** Row of pill toggles used to filter a list in place. */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  wrap,
  className,
}: {
  tabs: { value: T; label: string }[];
  value: T;
  onChange: (tab: T) => void;
  /** Wrap onto new lines on small screens instead of scrolling. */
  wrap?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("no-scrollbar flex gap-2.5", wrap ? "flex-wrap" : "overflow-x-auto", className)}>
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          aria-pressed={tab.value === value}
          onClick={() => onChange(tab.value)}
          className={cn(
            "h-[25px] shrink-0 cursor-pointer rounded-full px-3 text-base leading-none transition-[background-color,color,scale] active:scale-95 tab:h-[29px] tab:px-5",
            tab.value === value ? "bg-ink text-white" : "bg-mist hover:bg-[#e4e4e4]",
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
