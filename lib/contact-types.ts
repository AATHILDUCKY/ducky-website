export type ContactState = {
  success?: boolean;
  threadId?: string;
  message?: string;
  errors?: Record<string, string[]>;
};
