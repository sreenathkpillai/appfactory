import { prisma } from "@/lib/prisma";

/**
 * Dashboard Data — Server Utility
 *
 * Fetches aggregated dashboard statistics from existing models.
 * This file is NOT edge-safe — it uses Prisma.
 *
 * The generation engine will:
 * - Resolve the @/lib/prisma import
 * - Expand getModelCounts() to query all models in the project
 */

export interface DashboardStat {
  label: string;
  value: number;
  icon: string;
  trend?: string;
  trendDirection?: "up" | "down" | "neutral";
}

export interface RecentActivityItem {
  id: string;
  action: "created" | "updated" | "deleted" | "commented" | "archived";
  subject: string;
  description?: string;
  user: {
    name: string;
    initials: string;
  };
  timestamp: string;
  model?: string;
}

export interface ChartDataPoint {
  label: string;
  value: number;
}

/**
 * Fetch aggregate counts for all models in the project.
 * The generation engine replaces this with actual model queries
 * based on the project's Prisma schema.
 */
export async function getModelCounts(): Promise<DashboardStat[]> {
  const userCount = await prisma.user.count();

  return [
    {
      label: "Total Users",
      value: userCount,
      icon: "users",
    },
    // The generation engine appends additional model counts here
  ];
}

/**
 * Fetch recent activity across all models.
 * The generation engine customizes this based on the project's models
 * and their createdAt/updatedAt fields.
 */
export async function getRecentActivity(limit = 10): Promise<RecentActivityItem[]> {
  const recentUsers = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
    },
  });

  return recentUsers.map((user) => ({
    id: user.id,
    action: "created" as const,
    subject: `New user: ${user.name ?? user.email}`,
    user: {
      name: "System",
      initials: "SY",
    },
    timestamp: formatRelativeTime(user.createdAt),
    model: "User",
  }));
}

/**
 * Generate chart data points for the last N days.
 * The generation engine customizes the aggregation query
 * based on the primary model's createdAt field.
 */
export async function getWeeklyChartData(days = 7): Promise<ChartDataPoint[]> {
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const now = new Date();
  const points: ChartDataPoint[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const dayStart = new Date(now);
    dayStart.setDate(now.getDate() - i);
    dayStart.setHours(0, 0, 0, 0);

    const dayEnd = new Date(dayStart);
    dayEnd.setHours(23, 59, 59, 999);

    const count = await prisma.user.count({
      where: {
        createdAt: {
          gte: dayStart,
          lte: dayEnd,
        },
      },
    });

    points.push({
      label: labels[dayStart.getDay() === 0 ? 6 : dayStart.getDay() - 1],
      value: count,
    });
  }

  return points;
}

/**
 * Format a Date into a human-readable relative timestamp.
 */
function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMinutes < 1) return "just now";
  if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes === 1 ? "" : "s"} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;

  return date.toLocaleDateString();
}
