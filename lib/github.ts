import "server-only";
import { cacheLife, cacheTag } from "next/cache";

export type GitHubProfile = {
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string;
  followers: number;
};

export type GitHubRepository = {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
};

export type GitHubEvent = {
  id: string;
  type: string;
  created_at: string;
};

async function requestGitHub(path: string): Promise<Response | null> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2026-03-10",
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  const response = await fetch(`https://api.github.com${path}`, {
    headers,
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });

  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Não foi possível consultar os dados públicos no GitHub");
  return response;
}

export async function getGitHubProfile(usuario: string): Promise<GitHubProfile | null> {
  "use cache";

  if (!/^[a-zA-Z0-9-]{1,39}$/.test(usuario)) return null;
  cacheLife("minutes");
  cacheTag(`github-${usuario.toLowerCase()}`);
  const response = await requestGitHub(`/users/${encodeURIComponent(usuario)}`);
  if (!response) return null;

  const profile: GitHubProfile = await response.json();
  return {
    login: profile.login,
    name: profile.name,
    bio: profile.bio,
    avatar_url: profile.avatar_url,
    followers: profile.followers,
  };
}

export async function getGitHubRepositories(usuario: string): Promise<GitHubRepository[] | null> {
  "use cache";

  if (!/^[a-zA-Z0-9-]{1,39}$/.test(usuario)) return null;
  cacheLife("minutes");
  cacheTag(`github-${usuario.toLowerCase()}`);
  const repositories: GitHubRepository[] = [];
  let page = 1;

  while (true) {
    const response = await requestGitHub(
      `/users/${encodeURIComponent(usuario)}/repos?type=owner&sort=full_name&direction=asc&per_page=100&page=${page}`,
    );
    if (!response) return null;

    const pageRepositories: GitHubRepository[] = await response.json();
    repositories.push(...pageRepositories.map((repository) => ({
      id: repository.id,
      name: repository.name,
      full_name: repository.full_name,
      description: repository.description,
      html_url: repository.html_url,
      language: repository.language,
      stargazers_count: repository.stargazers_count,
    })));

    // O GitHub informa no cabeçalho Link se existe uma próxima página.
    const hasNextPage = response.headers.get("link")?.includes('rel="next"');
    if (!hasNextPage) return repositories;
    page += 1;
  }
}

export async function getGitHubPublicEvents(usuario: string): Promise<GitHubEvent[] | null> {
  "use cache";

  if (!/^[a-zA-Z0-9-]{1,39}$/.test(usuario)) return null;
  cacheLife("minutes");
  cacheTag(`github-${usuario.toLowerCase()}`);
  const events: GitHubEvent[] = [];

  // A API limita a linha do tempo aos últimos 30 dias e até 300 eventos.
  for (let page = 1; page <= 3; page += 1) {
    const response = await requestGitHub(
      `/users/${encodeURIComponent(usuario)}/events/public?per_page=100&page=${page}`,
    );
    if (!response) return null;

    const pageEvents: GitHubEvent[] = await response.json();
    events.push(...pageEvents.map((event) => ({
      id: event.id,
      type: event.type,
      created_at: event.created_at,
    })));

    const hasNextPage = response.headers.get("link")?.includes('rel="next"');
    if (!hasNextPage || pageEvents.length === 0) break;
  }

  return events.slice(0, 300);
}
