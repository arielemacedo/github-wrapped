import "server-only";
import type { GitHubEvent, GitHubRepository } from "./github";

export type RepositoryMetrics = {
  publicRepositories: number;
  totalStars: number;
  topLanguages: { name: string; repositories: number }[];
  featuredRepository: GitHubRepository | null;
};

export function calculateRepositoryMetrics(repositories: readonly GitHubRepository[]): RepositoryMetrics {
  let totalStars = 0;
  let featuredRepository: GitHubRepository | null = null;
  const languageCounts = new Map<string, number>();

  for (const repository of repositories) {
    totalStars += repository.stargazers_count;

    if (repository.language) {
      const count = languageCounts.get(repository.language) ?? 0;
      languageCounts.set(repository.language, count + 1);
    }

    if (!featuredRepository ||
      repository.stargazers_count > featuredRepository.stargazers_count ||
      (repository.stargazers_count === featuredRepository.stargazers_count &&
        repository.full_name.localeCompare(featuredRepository.full_name, "en") < 0)
    ) {
      featuredRepository = repository;
    }
  }

  const topLanguages = Array.from(languageCounts, ([name, count]) => ({
    name,
    repositories: count,
  }))
    .sort((a, b) => b.repositories - a.repositories || a.name.localeCompare(b.name, "en"))
    .slice(0, 5);

  return {
    publicRepositories: repositories.length,
    totalStars,
    topLanguages,
    featuredRepository: featuredRepository ? { ...featuredRepository } : null,
  };
}

export type ActivityRhythm = {
  timeZone: string;
  windowDays: number;
  eventsAnalyzed: number;
  mostActiveDay: { name: string; events: number } | null;
  mostActivePeriod: { name: string; range: string; events: number } | null;
};

const weekdays = [
  { code: "Mon", name: "segunda-feira" },
  { code: "Tue", name: "terça-feira" },
  { code: "Wed", name: "quarta-feira" },
  { code: "Thu", name: "quinta-feira" },
  { code: "Fri", name: "sexta-feira" },
  { code: "Sat", name: "sábado" },
  { code: "Sun", name: "domingo" },
];

const periods = [
  { name: "madrugada", range: "00h às 05h59" },
  { name: "manhã", range: "06h às 11h59" },
  { name: "tarde", range: "12h às 17h59" },
  { name: "noite", range: "18h às 23h59" },
];

export function calculateActivityRhythm(
  events: readonly GitHubEvent[],
  referenceDate: Date = new Date(),
): ActivityRhythm {
  const referenceTime = referenceDate.getTime();
  if (!Number.isFinite(referenceTime)) throw new Error("Data de referência inválida");

  const oldestTime = referenceTime - 30 * 24 * 60 * 60 * 1_000;
  const dayCounts: number[] = Array(7).fill(0);
  const periodCounts: number[] = Array(4).fill(0);
  const seenIds = new Set<string>();
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    weekday: "short",
    hour: "2-digit",
    hourCycle: "h23",
  });
  let eventsAnalyzed = 0;

  for (const event of events.slice(0, 300)) {
    const date = new Date(event.created_at);
    const timestamp = date.getTime();
    if (!Number.isFinite(timestamp) || timestamp < oldestTime || timestamp > referenceTime || seenIds.has(event.id)) continue;

    const parts = formatter.formatToParts(date);
    const weekday = parts.find((part) => part.type === "weekday")?.value;
    const hour = Number(parts.find((part) => part.type === "hour")?.value);
    const dayIndex = weekdays.findIndex((day) => day.code === weekday);
    if (dayIndex === -1 || !Number.isFinite(hour)) continue;

    dayCounts[dayIndex] += 1;
    periodCounts[Math.floor(hour / 6)] += 1;
    seenIds.add(event.id);
    eventsAnalyzed += 1;
  }

  const dayIndex = dayCounts.indexOf(Math.max(...dayCounts));
  const periodIndex = periodCounts.indexOf(Math.max(...periodCounts));
  return {
    timeZone: "America/Sao_Paulo",
    windowDays: 30,
    eventsAnalyzed,
    mostActiveDay: eventsAnalyzed ? { name: weekdays[dayIndex].name, events: dayCounts[dayIndex] } : null,
    mostActivePeriod: eventsAnalyzed ? { ...periods[periodIndex], events: periodCounts[periodIndex] } : null,
  };
}
