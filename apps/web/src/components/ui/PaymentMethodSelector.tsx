// Made by Hexo
import { QrCode, CreditCard, Wallet } from "lucide-react";
import { cn } from "../../lib/cn";

const methods = [
  {
    value: "pix",
    label: "PIX",
    description: "Instantâneo, zero taxas",
    icon: QrCode,
  },
  {
    value: "cartao",
    label: "Cartão de crédito",
    description: "Parcelado em até 12x",
    icon: CreditCard,
  },
  {
    value: "picpay",
    label: "PicPay",
    description: "Saldo PicPay",
    icon: Wallet,
  },
] as const;

type PaymentMethodSelectorProps = {
  selected: string;
  onChange: (method: string) => void;
  className?: string;
};

/**
 * Three-card selectable payment method picker.
 * Selected method gets a ring highlight and subtle background tint.
 */
export function PaymentMethodSelector({
  selected,
  onChange,
  className,
}: PaymentMethodSelectorProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-3 sm:grid-cols-3",
        className,
      )}
    >
      {methods.map((method) => {
        const isSelected = selected === method.value;
        const Icon = method.icon;

        return (
          <button
            key={method.value}
            type="button"
            onClick={() => onChange(method.value)}
            className={cn(
              "flex flex-col items-start gap-2 rounded-xl border-border bg-card p-4 text-left transition-all cursor-pointer hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isSelected && "border-ring bg-surface ring-2 ring-2 ring-ring",
            )}
            aria-pressed={isSelected}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface text-muted-foreground ring-1 ring-border">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                {method.label}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {method.description}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
