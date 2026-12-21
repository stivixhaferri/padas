import {
  BookOpen,
  Box,
  Calendar,
  File,
  FileText,
  Gift,
  Hash,
  Heart,
  HelpCircle,
  Image,
  Layers,
  MapPin,
  Megaphone,
  MessageSquare,
  Newspaper,
  Shirt,
  Star,
  Store,
  Tag,
  Users,
  type LucideIcon,
} from "lucide-react";

export const typeIcons: Record<string, LucideIcon> = {
  file: File,
  "file-text": FileText,
  shirt: Shirt,
  tag: Tag,
  layers: Layers,
  newspaper: Newspaper,
  hash: Hash,
  box: Box,
  book: BookOpen,
  calendar: Calendar,
  gift: Gift,
  heart: Heart,
  help: HelpCircle,
  image: Image,
  map: MapPin,
  megaphone: Megaphone,
  message: MessageSquare,
  star: Star,
  store: Store,
  users: Users,
};

export function TypeIcon({ name, className }: { name: string; className?: string }) {
  const Icon = typeIcons[name] ?? File;
  return <Icon className={className} />;
}
