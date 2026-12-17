import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { getAuthConfig } from "./auth-config";

export async function getAuthClient() {
  const config = getAuthConfig();
  if (!config) throw new Error("Configure SUPABASE_PUBLISHABLE_KEY no servidor");
  await connection();
  const store = await cookies();
  return createServerClient(config.url, config.key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll(values) {
        try {
          values.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Server Components só leem cookies; o proxy renova a sessão
        }
      },
    },
  });
}

export async function getCurrentUser() {
  if (!getAuthConfig()) return null;
  const client = await getAuthClient();
  const { data, error } = await client.auth.getUser();
  if (error) return null;
  return data.user;
}

export async function rememberWrapped(wrappedId: string) {
  const user = await getCurrentUser();
  if (!user) return;
  const client = await getAuthClient();
  const { error: saveError } = await client.from("user_wrappeds")
    .upsert({ user_id: user.id, wrapped_id: wrappedId }, { onConflict: "user_id,wrapped_id", ignoreDuplicates: true });
  if (saveError) throw new Error("Não foi possível associar a retrospectiva");
}
