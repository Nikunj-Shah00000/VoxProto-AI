export enum UserTier {
  FREE = 'FREE',
  PRO = 'PRO',
  MAX = 'MAX',
  ELITE = 'ELITE'
}

export interface PlanDetails {
  name: string;
  price: string;
  features: string[];
  tier: UserTier;
}

export interface GeneratedPrototype {
  id: string;
  title: string;
  description: string;
  code: string;
  explanation: string;
  createdAt: number;
}
