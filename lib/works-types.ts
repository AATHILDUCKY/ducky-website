export type WorkAsset = {
  id: string;
  work_id: string;
  filename: string;
  mime: 'image/webp' | string;
  alt: string;
  position: number;
  bytes: number;
};
export type WorkLink = { label: string; url: string };
export type PortfolioWork = {
  id: string;
  slug: string;
  categories: string[];
  title: string;
  category: string;
  description: string;
  outcome: string;
  skills: string[];
  links: WorkLink[];
  status: 'draft' | 'published';
  position: number;
  created_at: string;
  updated_at: string;
  assets: WorkAsset[];
};
