import type { Messages } from "@/i18n/messages/en";
import { brand } from "@/lib/store/brand";
import type { Store } from "@/lib/store/data";
import { cn } from "@/lib/utils";

import { EmailForm } from "./email-form";
import { InstagramIcon } from "./icons";
import { LanguageSwitcher } from "./language-switcher";
import { PadasLogo } from "./logo";
import { PaymentIcons } from "./payment-icons";
import { Reveal } from "./reveal";
import { CoverImage, Marquee, PillLink, SectionTitle, StoreLink } from "./ui";


const posts = [
  { image: "RAbxLERWjB7Ep1afXpX04h7te4", position: "50% 50%" },
  { image: "1uAtXN5ElYg2SO1XEmtxkVLtD3o", position: "17.4% 22%" },
  { image: "qVBzzhw0q9OVQJ5Y2fsh5uFDI", position: "50% 50%" },
  { image: "0GgZqZEvOcWUPld2LxlNBnPAyKM", position: "50% 33.2%" },
  { image: "2Ov9AWslDuXwplH5crscxYv1I", position: "50% 50%" },
  { image: "nIbc02Cny4vQkZ5NMys2AEc1WA", position: "52.5% 13.9%" },
];

type Column = { title: string; width: string; links: [label: string, href: string][] };

const getColumns = (t: Messages, store: Store): Column[] => [
  {
    title: t.footer.pages,
    width: "desk:w-[200px]",
    links: [
      [t.common.home, "/"],
      [t.nav.shop, "/shop/category/all"],
      [t.nav.journal, "/journal"],
      [t.nav.about, "/about"],
      [t.footer.faq, "/contact#faqs"],
      [t.nav.contact, "/contact"],
    ],
  },
  {
    title: t.footer.collections,
    width: "desk:w-[260px]",
    links: store.collections.map((c) => [
      ["men", "women", "kid"].includes(c.slug) ? c.hero : c.name,
      `/shop/collection/${c.slug}`,
    ]),
  },
  {
    title: t.footer.legals,
    width: "desk:w-[280px]",
    links: store.pages.filter((p) => p.showInFooter).map((p) => [p.title, `/${p.slug}`]),
  },
  {
    title: t.footer.socials,
    width: "",
    links: [
      ["Instagram", brand.instagram.url],
      ["Facebook", brand.facebook],
    ],
  },
];

export function InstagramSection({ t }: { t: Messages }) {
  return (
    <section className="section-y">
      <Reveal>
        <SectionTitle
          center
          title={t.instagram.title}
          text={t.instagram.text}
          className="px-4"
        />
      </Reveal>
      <Marquee duration={60} gap={20} className="edge-fade mt-14 tab:mt-[72px]">
        {posts.map((p) => (
          <a
            key={p.image}
            href={brand.instagram.url}
            target="_blank"
            rel="noreferrer"
            aria-label={t.instagram.view}
            className="group relative h-[346px] w-[260px] overflow-hidden rounded-xl tab:h-[386px] tab:w-[335px]"
          >
            <CoverImage
              eager
              src={`/store/images/${p.image}.webp`}
              position={p.position}
              sizes="335px"
              className="transition-transform duration-700 group-hover:scale-105"
            />
            <span className="absolute inset-0 grid place-items-center bg-black/15 text-white opacity-0 transition-opacity group-hover:opacity-100">
              <InstagramIcon className="size-[38px]" />
            </span>
          </a>
        ))}
      </Marquee>
      <div className="mt-9 text-center">
        <PillLink tone="outline" href={brand.instagram.url} target="_blank" rel="noreferrer">
          {brand.instagram.handle}
        </PillLink>
      </div>
    </section>
  );
}

export function NewsletterSection({ t }: { t: Messages }) {
  return (
    <section className="wrap pt-[68px] pb-[68px] tab:pt-[84px] tab:pb-[120px] desk:pb-[168px]">
      <Reveal
        variant="clip"
        className="relative flex min-h-[422px] items-center overflow-hidden rounded-xl px-[22px] text-white tab:min-h-[500px] tab:px-10 desk:min-h-[620px] desk:px-[50px]">
        <CoverImage
          eager
          src="/store/images/8X55HKy8hxlKhNEFVWraASQIlhE.webp"
          sizes="(min-width: 1440px) 1260px, 100vw"
          className="brightness-75"
        />
        <div className="relative w-full max-w-[486px]">
          <h2 className="max-w-60 text-4xl leading-[1.1] tracking-[-0.03em] tab:max-w-none tab:text-[48px] desk:text-[56px]">
            {t.newsletter.title}
          </h2>
          <p className="mt-4 mb-10 font-gs text-sm leading-[1.2] font-medium tracking-[-0.02em] tab:text-lg">
            {t.newsletter.text}
          </p>
          <EmailForm variant="banner" />
        </div>
      </Reveal>
    </section>
  );
}

export function StoreFooter({ t, store }: { t: Messages; store: Store }) {
  return (
    <footer className="bg-ink text-white">
      <div className="wrap pt-[72px] pb-10 desk:pb-[72px]">
        <div className="flex flex-col gap-[72px] desk:flex-row desk:gap-0">
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 tab:flex tab:gap-0 tab:justify-between desk:w-[904px] desk:justify-start">
            {getColumns(t, store).map((col) => (
              <div key={col.title} className={col.width}>
                <p className="text-xs leading-[1.2] tracking-[-0.02em]">{col.title}</p>
                <ul className="mt-3.5 space-y-2">
                  {col.links.map(([label, href]) => (
                    <li key={label} className="leading-[1.2]">
                      <StoreLink
                        href={href}
                        {...(href.startsWith("http") && { target: "_blank", rel: "noreferrer" })}
                        className={cn(
                          "relative font-gs text-base leading-[1.2] font-medium tracking-[-0.03em]",
                          "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform hover:after:scale-x-100",
                        )}
                      >
                        {label}
                      </StoreLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="w-[288px] shrink-0 desk:pt-5">
            <p className="text-base leading-[1.2] tracking-[-0.02em]">{t.footer.subscribe}</p>
            <p className="mt-3 mb-6 w-[260px] text-sm leading-[1.2] tracking-[-0.02em]">
              {t.footer.subscribeText}
            </p>
            <EmailForm variant="footer" />
            <p className="mt-9 mb-2 text-xs leading-[1.2] tracking-[-0.02em] desk:mt-12">
              {t.footer.payment}
            </p>
            <PaymentIcons className="gap-2" />
          </div>
        </div>
        <div className="mt-[136px] desk:mt-28 desk:pr-[100px] desk:pl-[101px]">
          <div className="mb-3 flex flex-wrap items-center gap-x-9 gap-y-3 text-xs leading-[1.2] tracking-[-0.02em]">
            <span>{t.footer.rights}</span>
            <span>Design by Soyeb</span>
            <LanguageSwitcher full className="ml-auto" />
          </div>
          <Reveal>
            <PadasLogo className="mx-auto h-auto w-full max-w-[720px] [mask-image:linear-gradient(0deg,transparent_0%,#000_81%)]" />
          </Reveal>
        </div>
      </div>
    </footer>
  );
}
