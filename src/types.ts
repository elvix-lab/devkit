import { LucideIcon } from 'lucide-react';

export type ThemeMode = 'light' | 'dark';

export type ThemeColor = 'frost' | 'emerald' | 'gold' | 'rose' | 'blue' | 'violet';

export interface ThemePreset {
  id: ThemeColor;
  name: string;
  nameEn: string;
  color: string;
  description: string;
}

export type CategoryId = 'format' | 'encode' | 'crypto' | 'devops' | 'graphics';

export interface ToolCategory {
  id: CategoryId;
  name: string;
  nameEn: string;
  iconName: string;
  description: string;
}

export interface ToolItem {
  id: string;
  categoryId: CategoryId;
  name: string;
  nameEn: string;
  description: string;
  keywords: string[];
  icon: LucideIcon;
  badge?: string;
  sampleInput?: string;
}

export type LayoutMode = 'split' | 'vertical';

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'error' | 'warning';
  title?: string;
  message: string;
}

export interface ChangelogItem {
  version: string;
  date: string;
  title: string;
  items: string[];
  rawMarkdown: string;
}

export interface VersionData {
  version: string;
  buildTime: number;
  releaseDate: string;
  title: string;
  changelog: string[];
  history: ChangelogItem[];
}

