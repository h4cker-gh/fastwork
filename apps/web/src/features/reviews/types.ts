export type ContractReview = {
  id: string;
  contractId: string;
  authorId: string;
  targetId: string;
  rating: number;
  comment: string | null;
  createdAt: string;
};
