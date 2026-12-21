import type { Metadata } from "next";

import { Accordion } from "@/components/store/accordion";
import { ContactForm } from "@/components/store/contact-form";
import { Reveal } from "@/components/store/reveal";
import { PlainHeading } from "@/components/store/sections";
import { CoverImage, RiseWords } from "@/components/store/ui";
import { getI18n, pageMetadata } from "@/i18n/server";
import { brand } from "@/lib/store/brand";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, t } = await getI18n(params);
  return pageMetadata(locale, "/contact", { title: t.nav.contact, description: t.contact.text });
}

export default async function ContactPage({ params }: Props) {
  const { locale, t } = await getI18n(params);
  const details = [
    { label: t.contact.phoneNumber, value: brand.phone, href: `tel:${brand.phone.replaceAll(" ", "")}` },
    { label: "Instagram", value: brand.instagram.handle, href: brand.instagram.url },
    { label: t.contact.location, value: new Intl.DisplayNames(locale, { type: "region" }).of(brand.country)! },
  ];
  return (
    <>
      <section className="wrap pt-[130px] pb-[68px] desk:pt-[170px] desk:pb-[84px]">
        <PlainHeading
          title={t.contact.title}
          text={t.contact.text}
        />
        <div className="mt-12 grid gap-10 desk:mt-[72px] desk:grid-cols-2">
          <div className="order-2 desk:order-none">
            <Reveal variant="clip" className="relative h-[420px] overflow-hidden rounded-xl tab:h-[614px]">
              <CoverImage
                src="/store/images/20ZkRn7fXr7v8CwHM2RyP4iPkBY.webp"
                sizes="(min-width: 1200px) 610px, 100vw"
              />
            </Reveal>
            <dl className="mt-9 grid grid-cols-2 gap-5 tab:grid-cols-3">
              {details.map((d) => (
                <div key={d.label}>
                  <dt className="t-body text-soft">{d.label}</dt>
                  <dd className="mt-1.5 text-lg leading-[1.2] tracking-[-0.02em]">
                    {d.href ? (
                      <a href={d.href} className="hover:underline">
                        {d.value}
                      </a>
                    ) : (
                      d.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <ContactForm />
        </div>
      </section>
      <section id="faqs" className="wrap section-y scroll-mt-20">
        <Reveal>
          <h2 className="text-[40px] leading-[1.1] tracking-[-0.03em] tab:text-[64px]">
            <RiseWords text={t.contact.faqTitle} />
          </h2>
          <p className="mt-3.5 mb-9 max-w-[400px] text-base leading-[1.2] tracking-[-0.02em] text-soft tab:text-xl">
            {t.contact.faqText}
          </p>
        </Reveal>
        <Accordion items={t.contact.faqs} defaultOpen={0} faq />
      </section>
    </>
  );
}
