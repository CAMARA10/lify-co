import { createMemoryRepo } from "./memory";
import type { Repo } from "./repo";
import { createSupabaseRepo } from "./supabase";

let repo: Repo | undefined;

/**
 * Supabase si NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont définies,
 * sinon mode démo en mémoire (données d'exemple, perdues au redémarrage).
 */
export function getRepo(): Repo {
  if (repo) return repo;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  repo = url && key ? createSupabaseRepo(url, key) : createMemoryRepo();
  return repo;
}
