import "server-only";
import { cacheLife, cacheTag } from "next/cache";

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

export type WrappedRecord = {
  id: string;
  username: string;
  year: number;
  data: WrappedData;
  views: number;
  created_at: string;
  updated_at: string;
};

export async function incrementWrappedViews(wrappedId: string): Promise<void> {
  const { error } = await getSupabase().rpc("increment_views", { w: wrappedId });
  if (error) throw new Error("Não foi possível registrar a visualização");
}

export async function getWrapped(usuario: string, year: number): Promise<WrappedRecord | null> {
  "use cache";

  if (!/^[a-zA-Z0-9-]{1,39}$/.test(usuario)) return null;

  if (!Number.isInteger(year) || year < 1 || year > 9999) {
    throw new Error("Ano inválido");
  }

  cacheLife("minutes");
  cacheTag(`wrapped-${usuario.toLowerCase()}`);

  const { data, error } = await getSupabase()
    .from("wrapped")
    .select("id, username, year, data, views, created_at, updated_at")
    .eq("username", usuario.toLowerCase())
    .eq("year", year)
    .maybeSingle<WrappedRecord>();

  if (error) {
    throw new Error("Não foi possível carregar a retrospectiva");
  }

  return data;
}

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

  const id = await saveWrapped(year, data);

  return { id, username: profile.login.toLowerCase(), year, data };
}

export async function saveWrapped(year: number, data: WrappedData): Promise<string> {
  const username = data.profile.login.toLowerCase();

  if (!/^[a-zA-Z0-9-]{1,39}$/.test(username)) {
    throw new Error("Usuário inválido");
  }

  if (!Number.isInteger(year) || year < 1 || year > 9999) {
    throw new Error("Ano inválido");
  }

  const { data: saved, error } = await getSupabase()
    .from("wrapped")
    .upsert(
      {
        username,
        year,
        data,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "username,year" },
    ).select("id").single<{ id: string }>();

  if (error || !saved) {
    throw new Error("Não foi possível salvar a retrospectiva");
  }
  return saved.id;
}
