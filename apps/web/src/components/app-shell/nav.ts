import type { ComponentType, SVGProps } from "react";
import {
  IconCli,
  IconDashboard,
  IconExam,
  IconFlashcards,
  IconPractice,
  IconProgress,
  IconSettings,
  IconSubnet,
} from "@/components/icons";

export interface NavItem {
  href: string;
  label: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  /** Not yet implemented — rendered but flagged as upcoming. */
  upcoming?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", Icon: IconDashboard },
  { href: "/practice", label: "Practice", Icon: IconPractice, upcoming: true },
  { href: "/exam", label: "Exam", Icon: IconExam, upcoming: true },
  { href: "/flashcards", label: "Flashcards", Icon: IconFlashcards, upcoming: true },
  { href: "/subnetting", label: "Subnetting", Icon: IconSubnet, upcoming: true },
  { href: "/cli", label: "CLI Lab", Icon: IconCli, upcoming: true },
  { href: "/progress", label: "Progress", Icon: IconProgress, upcoming: true },
  { href: "/settings", label: "Settings", Icon: IconSettings },
];
