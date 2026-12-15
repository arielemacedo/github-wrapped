import "server-only";

export type GitHubProfile = {
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string;
};

export async function getGitHubProfile(usuario: string): Promise<GitHubProfile | null> {
  if (!/^[a-zA-Z0-9-]{1,39}$/.test(usuario)) return null;

  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2026-03-10",
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  const response = await fetch(`https://api.github.com/users/${encodeURIComponent(usuario)}`, {
    headers,
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });

  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Não foi possível consultar o perfil público no GitHub");

  const profile: GitHubProfile = await response.json();
  return {
    login: profile.login,
    name: profile.name,
    bio: profile.bio,
    avatar_url: profile.avatar_url,
  };
}
