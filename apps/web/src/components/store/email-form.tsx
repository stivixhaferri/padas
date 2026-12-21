"use client";

import { useI18n } from "@/i18n/provider";
import { submitForm } from "@/lib/store/submit-form";
import { cn } from "@/lib/utils";

import { SubmitIcon } from "./icons";

export function EmailForm({ variant }: { variant: "banner" | "footer" }) {
  const { t } = useI18n();
  const banner = variant === "banner";
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submitForm("newsletter", new FormData(e.currentTarget), t.forms.notConnected);
        e.currentTarget.reset();
      }}
      className={cn(
        "flex items-center rounded-full border-white",
        banner
          ? "h-[50px] border-[1.5px] bg-black/5 pr-1.5 pl-7 backdrop-blur-[1px] tab:h-[61px] tab:pr-2"
          : "h-[45px] max-w-[288px] border pr-5 pl-[26px]",
      )}
    >
      <input
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder={t.common.emailPlaceholder}
        aria-label={t.common.emailAddress}
        className={cn(
          "min-w-0 flex-1 bg-transparent font-gs tracking-[-0.02em] text-white outline-none placeholder:text-white",
          banner ? "text-sm font-medium tab:text-lg" : "text-base",
        )}
      />
      {banner ? (
        <button
          type="submit"
          className="h-[38px] cursor-pointer rounded-full bg-white px-[18px] text-sm tracking-[-0.02em] text-ink hover:opacity-85 tab:h-[45px] tab:text-lg"
        >
          {t.common.subscribe}
        </button>
      ) : (
        <button type="submit" aria-label={t.common.subscribe} className="cursor-pointer transition-transform hover:translate-x-1">
          <SubmitIcon className="size-2.5 rotate-45" />
        </button>
      )}
    </form>
  );
}
