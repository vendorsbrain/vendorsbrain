import {
  Bot,
  Cable,
  Code2,
  Cpu,
  Globe,
  Layers,
  MessageSquareCode,
  SearchCheck,
  TrendingUp,
  Workflow,
  type LucideProps,
} from 'lucide-react';

const ICON_MAP = {
  Workflow,
  MessageSquareCode,
  Cable,
  Layers,
  TrendingUp,
  SearchCheck,
  Bot,
  Cpu,
  Code2,
  Globe,
} as const;

export function ServiceIcon({ name, ...props }: { name?: string } & LucideProps) {
  const Icon = (name && name in ICON_MAP ? ICON_MAP[name as keyof typeof ICON_MAP] : Workflow);
  return <Icon {...props} aria-hidden="true" />;
}
