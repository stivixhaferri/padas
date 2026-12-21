import { useI18n } from "@/i18n/provider";
import { cn } from "@/lib/utils";

import { MinusIcon, PlusIcon } from "./icons";

export function QuantityStepper({
  value,
  max,
  onChange,
  small,
}: {
  value: number;
  max: number;
  onChange: (value: number) => void;
  small?: boolean;
}) {
  const { t } = useI18n();
  const button = cn(
    "grid h-full cursor-pointer place-items-center disabled:cursor-default disabled:opacity-40",
    small ? "w-6" : "w-9",
  );
  const icon = small ? "size-2.5" : "size-3.5";
  return (
    <div
      className={cn(
        "flex w-fit items-center rounded-full border border-[#e3e3e3]",
        small ? "h-7" : "h-9",
      )}
    >
      <button
        type="button"
        aria-label={t.product.decrease}
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
        className={button}
      >
        <MinusIcon className={icon} />
      </button>
      <span className="min-w-3 text-center font-gs text-[15px] leading-none font-medium">{value}</span>
      <button
        type="button"
        aria-label={t.product.increase}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className={button}
      >
        <PlusIcon className={icon} />
      </button>
    </div>
  );
}
