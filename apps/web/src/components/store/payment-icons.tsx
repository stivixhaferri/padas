import { cn } from "@/lib/utils";

const names = ["Visa", "Mastercard", "American Express", "PayPal", "Diners Club", "Discover"];

export function PaymentIcons({ className }: { className?: string }) {
  return (
    <ul className={cn("flex", className)}>
      {names.map((name, i) => (
        <li key={name}>
          <img src={`/store/pay-${i + 1}.svg`} alt={name} width={38} height={24} />
        </li>
      ))}
    </ul>
  );
}
