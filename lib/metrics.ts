import "server-only";
import type { GitHubRepository } from "./github";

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
