import { ArrowDownLeft, ArrowUpRight, Wallet, type LucideIcon } from "lucide-react";

type TransactionMeta = {
  label: string;
  icon: LucideIcon;
  isCredit: boolean;
};

const metaByType: Record<string, TransactionMeta> = {
  DEPOSIT: { label: "Depósito", icon: ArrowDownLeft, isCredit: true },
  RELEASE: { label: "Liberação recebida", icon: ArrowUpRight, isCredit: true },
  PAYMENT: { label: "Pagamento enviado", icon: ArrowUpRight, isCredit: false },
  ESCROW: { label: "Valor bloqueado", icon: ArrowUpRight, isCredit: false },
  REFUND: { label: "Reembolso", icon: ArrowDownLeft, isCredit: true },
};

/** Maps a wallet transaction type to its label, icon and sign. */
export function transactionMeta(type: string): TransactionMeta {
  return metaByType[type] ?? { label: type, icon: Wallet, isCredit: true };
}
