import "server-only";

import {
  getGitHubProfile,
  getGitHubPublicEvents,
  getGitHubRepositories,
  type GitHubProfile,
} from "./github";
import {
  calculateActivityRhythm,
  calculateRepositoryMetrics,
  type ActivityRhythm,
  type RepositoryMetrics,
} from "./metrics";
import { getSupabase } from "./supabase";

export type WrappedData = {
  profile: GitHubProfile;
  repositories: RepositoryMetrics;
  rhythm: ActivityRhythm;
};

export async function generateWrapped(usuario: string, year: number) {
  if (!Number.isInteger(year) || year < 1 || year > 9999) {
    throw new Error("Ano inválido");
  }

  const profile = await getGitHubProfile(usuario);
  if (!profile) return null;

  const [repositories, events] = await Promise.all([
    getGitHubRepositories(profile.login),
    getGitHubPublicEvents(profile.login),
  ]);

  if (!repositories || !events) return null;

  const data: WrappedData = {
    profile,
    repositories: calculateRepositoryMetrics(repositories),
    rhythm: calculateActivityRhythm(events),
  };

  await saveWrapped(year, data);

  return { username: profile.login.toLowerCase(), year, data };
}

export async function saveWrapped(year: number, data: WrappedData): Promise<void> {
  const username = data.profile.login.toLowerCase();

  if (!/^[a-zA-Z0-9-]{1,39}$/.test(username)) {
    throw new Error("Usuário inválido");
  }

  if (!Number.isInteger(year) || year < 1 || year > 9999) {
    throw new Error("Ano inválido");
  }

  const { error } = await getSupabase()
    .from("wrapped")
    .upsert(
      {
        username,
        year,
        data,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "username,year" },
    );

  if (error) {
    throw new Error("Não foi possível salvar a retrospectiva");
  }
}
