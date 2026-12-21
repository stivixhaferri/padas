"use client";

import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";

import { fill } from "@/i18n/format";
import { useI18n } from "@/i18n/provider";
import { cart, useCart } from "@/lib/store/state";
import type { Product } from "@/lib/store/types";

import { useCatalog } from "./catalog-provider";
import { Drawer } from "./drawer";
import { CartIcon, ChevronIcon, CloseIcon, PlusIcon } from "./icons";
import { PaymentIcons } from "./payment-icons";
import { QuantityStepper } from "./quantity-stepper";
import { StoreLink } from "./ui";

type Props = { open: boolean; onOpenChange: (open: boolean) => void };

export function CartDrawer({ open, onOpenChange }: Props) {
  const { lines, count, subtotal } = useCart();
  const { t, price } = useI18n();
  const { products } = useCatalog();
  const close = () => onOpenChange(false);
  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      title={count ? fill(count === 1 ? t.cart.titleOne : t.cart.titleMany, { n: count }) : t.cart.titleEmpty}
    >
      {lines.length ? (
        <>
          <ul className="flex-1 space-y-4 overflow-y-auto p-4">
            {lines.map((line) => (
              <li key={`${line.slug}/${line.color}/${line.size}`} className="animate-rise flex gap-4">
                <StoreLink
                  href={`/product/${line.slug}`}
                  onClick={close}
                  className="relative size-[140px] shrink-0 overflow-hidden rounded-lg bg-mist"
                >
                  <Image
                    src={line.colorInfo.images[0]!}
                    alt={line.product.name}
                    fill
                    sizes="140px"
                    className="object-cover"
                  />
                </StoreLink>
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div className="flex justify-between gap-2">
                    <div className="font-gs text-xs leading-[1.2]">
                      <p className="font-medium">{line.product.name}</p>
                      <p className="mt-1.5">
                        {t.common.color} : <span className="font-medium text-soft">{line.colorInfo.label}</span>
                      </p>
                      <p className="mt-1">
                        {t.common.size} : <span className="font-medium text-soft">{line.size}</span>
                      </p>
                    </div>
                    <div className="text-right font-gs text-sm leading-none">
                      <p>{price(line.product.price)}</p>
                      {line.product.compareAt && (
                        <p className="mt-1 text-[13px] text-soft line-through">{price(line.product.compareAt)}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <QuantityStepper
                      small
                      value={line.qty}
                      max={line.product.stock}
                      onChange={(qty) => cart.setQty(line, qty, line.product.stock)}
                    />
                    <button
                      type="button"
                      aria-label={fill(t.cart.remove, { name: line.product.name })}
                      onClick={() => cart.remove(line)}
                      className="grid size-6 cursor-pointer place-items-center rounded-full bg-black/8"
                    >
                      <CloseIcon className="size-2.5" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="border-t border-black/8 p-4 pb-6">
            <div className="mb-4 flex justify-between text-base leading-[1.2] tracking-[-0.02em]">
              <span>{t.cart.subtotal}</span>
              <span className="font-gs font-medium">{price(subtotal)}</span>
            </div>
            <button
              type="button"
              onClick={() => toast.info(t.cart.checkoutNotConnected)}
              className="h-12 w-full cursor-pointer rounded-full bg-ink text-sm tracking-[-0.02em] text-white hover:opacity-85"
            >
              {t.cart.checkout}
            </button>
            <button
              type="button"
              onClick={cart.clear}
              className="mt-2 h-[46px] w-full cursor-pointer text-xs tracking-[-0.02em]"
            >
              {t.cart.clear}
            </button>
            <PaymentIcons className="mt-3.5 justify-center gap-2.5" />
          </div>
        </>
      ) : (
        <div className="pb-8">
          <div className="flex flex-col items-center gap-2 py-12 text-center">
            <CartIcon className="size-12" />
            <p className="w-32 text-lg leading-[1.2] tracking-[-0.03em]">{t.cart.empty}</p>
          </div>
          <p className="px-4 pt-4 pb-9 text-lg leading-[1.2] tracking-[-0.02em]">{t.cart.popular}</p>
          <ul className="space-y-5 px-3.5">
            {products.slice(0, 5).map((p) => (
              <PopularItem key={p.slug} product={p} onNavigate={close} />
            ))}
          </ul>
        </div>
      )}
    </Drawer>
  );
}

function PopularItem({ product, onNavigate }: { product: Product; onNavigate: () => void }) {
  const { t, price } = useI18n();
  const { name } = product;
  const [color, setColor] = useState("");
  const [size, setSize] = useState("");
  const shown = product.colors.find((c) => c.name === color) ?? product.colors[0]!;
  return (
    <li className="flex gap-4">
      <StoreLink
        href={`/product/${product.slug}`}
        onClick={onNavigate}
        className="relative size-[110px] shrink-0 overflow-hidden rounded-lg bg-mist"
      >
        <Image src={shown.images[0]!} alt={name} fill sizes="110px" className="object-cover" />
      </StoreLink>
      <div className="flex-1 pt-1 font-gs">
        <p className="text-sm leading-[1.2] font-medium">{name}</p>
        <p className="mt-1.5 text-xs leading-none font-medium">
          {price(product.price)}{" "}
          {product.compareAt && <span className="text-soft line-through">{price(product.compareAt)}</span>}
        </p>
        <MiniSelect
          label={t.common.color}
          value={color}
          onChange={setColor}
          options={product.colors.map((c) => ({ value: c.name, label: c.label }))}
        />
        <MiniSelect
          label={t.common.size}
          value={size}
          onChange={setSize}
          options={product.sizes.map((s) => ({ value: s, label: s }))}
        />
      </div>
      <button
        type="button"
        aria-label={fill(t.cart.add, { name })}
        onClick={() => {
          if (color && size) cart.add({ slug: product.slug, color, size, qty: 1 }, product.stock);
          else toast.info(t.cart.chooseFirst);
        }}
        className="grid size-5 cursor-pointer place-items-center rounded-full bg-ink text-white"
      >
        <PlusIcon className="size-3" />
      </button>
    </li>
  );
}

function MiniSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <span className="relative mt-2 flex w-[110px] items-center">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-[21px] w-full cursor-pointer appearance-none rounded-full border border-[#dbdbdb] bg-white pr-5 pl-1.5 text-[10px] text-soft"
      >
        <option value="" disabled>
          {label}
        </option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronIcon className="pointer-events-none absolute right-1.5 size-2.5" />
    </span>
  );
}
