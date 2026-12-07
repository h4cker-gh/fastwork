// Made by Hexo

/** Every notification type the API can emit. */
export const NOTIFICATION_TYPES = [
  "PROPOSAL_RECEIVED",
  "PROPOSAL_ACCEPTED",
  "PROPOSAL_REJECTED",
  "CONTRACT_STATUS",
  "MESSAGE_RECEIVED",
  "DELIVERY_SUBMITTED",
  "PAYMENT_RELEASED",
  "REVIEW_RECEIVED",
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export type NotificationItem = {
  id: string;
  type: NotificationType;
  message: string;
  readAt: string | null;
  createdAt: string;
};

export type NotificationList = {
  notifications: NotificationItem[];
  unreadCount: number;
};
