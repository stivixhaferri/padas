"use client";

import type { Messages } from "@/i18n/messages/en";
import { useI18n } from "@/i18n/provider";
import { submitForm } from "@/lib/store/submit-form";

const field =
  "mt-3 block w-full border border-[#b5b5b5] bg-white px-5 text-base tracking-[-0.02em] transition-colors outline-none placeholder:text-soft focus:border-ink";

const getFields = ({ contact: c }: Messages) => [
  { name: "name", label: c.name, type: "text", autoComplete: "name", placeholder: c.namePlaceholder, required: true },
  { name: "email", label: c.email, type: "email", autoComplete: "email", placeholder: c.emailPlaceholder, required: true },
  { name: "phone", label: c.phone, type: "tel", autoComplete: "tel", placeholder: c.phonePlaceholder, required: false },
];

export function ContactForm() {
  const { t } = useI18n();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submitForm("contact", new FormData(e.currentTarget), t.forms.notConnected);
      }}
      className="space-y-[30px]"
    >
      {getFields(t).map(({ label, ...input }) => (
        <label key={input.name} className="block text-base leading-[1.2] tracking-[-0.02em]">
          {label}
          <input {...input} className={`${field} h-[50px] rounded-full`} />
        </label>
      ))}
      <label className="block text-base leading-[1.2] tracking-[-0.02em]">
        {t.contact.message}
        <textarea name="message" required placeholder={t.contact.messagePlaceholder} className={`${field} h-[134px] resize-y rounded-xl py-3.5`} />
      </label>
      <button
        type="submit"
        className="h-12 w-full cursor-pointer rounded-full bg-ink text-base tracking-[-0.02em] text-white transition-[opacity,scale] duration-300 hover:opacity-85 active:scale-[.98]"
      >
        {t.contact.submit}
      </button>
    </form>
  );
}
