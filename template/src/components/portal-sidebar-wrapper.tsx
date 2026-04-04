"use client";

import { LayoutDashboard, Settings } from "lucide-react";
import SidebarCollapsible from "@/components/portal-sidebar";
import { navItems } from "@/config/nav-items";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  label: string | null;
  items: NavItem[];
}

// Map string icon names from config to actual components
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  Settings,
};

function buildNavGroups(): NavGroup[] {
  const groups: NavGroup[] = [
    {
      label: null,
      items: [{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }],
    },
  ];

  // Add items from feature config
  if (navItems.length > 0) {
    const grouped = new Map<string, NavItem[]>();
    for (const item of navItems) {
      const group = (item as { group?: string }).group ?? "Main";
      const existing = grouped.get(group) ?? [];
      existing.push({
        href: (item as { href: string }).href,
        label: (item as { label: string }).label,
        icon: iconMap[(item as { icon: string }).icon] ?? LayoutDashboard,
      });
      grouped.set(group, existing);
    }
    for (const [label, items] of grouped) {
      groups.push({ label, items });
    }
  }

  // System group always last
  groups.push({
    label: "System",
    items: [{ href: "/settings", label: "Settings", icon: Settings }],
  });

  return groups;
}

interface Props {
  user: { name?: string | null; email?: string | null };
  role?: string;
}

export function PortalSidebarWrapper({ user, role }: Props) {
  return <SidebarCollapsible user={user} role={role} navGroups={buildNavGroups()} />;
}
