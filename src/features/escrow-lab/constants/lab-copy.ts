import type { LucideIcon } from "lucide-react";
import {
  FilePlus2Icon,
  RadioIcon,
  SearchIcon,
  WrenchIcon,
} from "lucide-react";
import type { EscrowType, LabTab } from "@/types";

export interface LabHeaderCopy {
  title: string;
  description: string;
  icon: LucideIcon;
}

export function getLabHeaderCopy(
  tab: LabTab,
  type: EscrowType,
): LabHeaderCopy {
  if (tab === "deploy") {
    return {
      icon: FilePlus2Icon,
      title:
        type === "single-release"
          ? "Deploy Single-Release"
          : "Deploy Multi-Release",
      description:
        type === "single-release"
          ? "Set terms, roles, and milestones. After deploy you land in Operate to fund and release."
          : "Configure tranches and roles. After deploy you land in Operate to fund each milestone.",
    };
  }

  if (tab === "info") {
    return {
      icon: SearchIcon,
      title: "Escrow Information",
      description:
        "Pick a read endpoint, inspect its docs and request shape, run it, and read the JSON response — scoped to the active API key.",
    };
  }

  if (tab === "webhooks") {
    return {
      icon: RadioIcon,
      title: "Webhook Events",
      description:
        "Incoming Standard Webhooks deliveries to /events. Open an event to inspect the verified payload.",
    };
  }

  return {
    icon: WrenchIcon,
    title: "Operate Escrow",
    description:
      "Fund, approve, release, or dispute the escrow you just deployed. Lifecycle actions unlock by role and stage.",
  };
}
