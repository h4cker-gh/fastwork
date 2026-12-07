import { useQuery } from "@tanstack/react-query";
import type {
  ContractListItem,
  ProposalListItem,
  ProjectListItem,
  WalletBalance,
} from "@fastwork/shared";
import { apiRequest } from "../../lib/api";

const ACTIVE_CONTRACT_STATUSES = new Set([
  "PENDING_ACCEPTANCE",
  "AWAITING_DEPOSIT",
  "FUNDED",
  "IN_PROGRESS",
  "DELIVERED",
  "REVISION",
  "DISPUTED",
]);

/** Loads the aggregate data shown on the signed-in dashboard. */
export function useDashboardSummary() {
  const projects = useQuery({
    queryKey: ["dashboard", "my-projects"],
    queryFn: async () => {
      const response = await apiRequest<{ items: ProjectListItem[] }>("/projects/my");
      return response.items;
    },
  });

  const proposals = useQuery({
    queryKey: ["dashboard", "my-proposals"],
    queryFn: async () => {
      const response = await apiRequest<{ proposals: ProposalListItem[] }>("/proposals/mine");
      return response.proposals;
    },
  });

  const contracts = useQuery({
    queryKey: ["dashboard", "my-contracts"],
    queryFn: async () => {
      const response = await apiRequest<{ contracts: ContractListItem[] }>(
        "/contracts?role=all",
      );
      return response.contracts;
    },
  });

  const wallet = useQuery({
    queryKey: ["dashboard", "wallet"],
    queryFn: () => apiRequest<WalletBalance>("/wallet/balance"),
  });

  const isLoading =
    projects.isLoading || proposals.isLoading || contracts.isLoading || wallet.isLoading;

  const error = projects.error ?? proposals.error ?? contracts.error ?? wallet.error;

  const activeContracts =
    contracts.data?.filter((contract) => ACTIVE_CONTRACT_STATUSES.has(contract.status))
      .length ?? 0;

  return {
    isLoading,
    error: error as Error | null,
    projectCount: projects.data?.length ?? 0,
    proposalCount: proposals.data?.length ?? 0,
    contractCount: contracts.data?.length ?? 0,
    contracts: contracts.data ?? [],
    activeContracts,
    balanceCents: wallet.data?.balanceCents ?? 0,
    refetch: () => {
      void projects.refetch();
      void proposals.refetch();
      void contracts.refetch();
      void wallet.refetch();
    },
  };
}
