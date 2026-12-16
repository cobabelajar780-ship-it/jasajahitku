
"use client";

import { createClient } from "@supabase/supabase-js";

let browserClient = null;

export function createSupabaseBrowserClient() {
  if (browserClient) return browserClient;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !publishableKey) return null;

  let projectUrl;

  try {
    projectUrl = new URL(supabaseUrl);
  } catch {
    return null;
  }

  const isLocalUrl =
    projectUrl.protocol === "http:" &&
    ["localhost", "127.0.0.1"].includes(projectUrl.hostname);

  if (projectUrl.protocol !== "https:" && !isLocalUrl) {
    return null;
  }

  browserClient = createClient(supabaseUrl, publishableKey);

  return browserClient;
}
