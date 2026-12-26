// Hosted environments never fall back to the legacy connection.
export function databaseConfig(env) {
  const hosted = env.VERCEL === "1" || !!env.VERCEL_ENV;
  if (!hosted && env.QT_DB) return { provider: "local" };
  if (hosted || env.QT_DATABASE_PROVIDER === "supabase") {
    const preview = env.VERCEL_ENV === "preview";
    if (hosted && !preview && env.VERCEL_ENV !== "production")
      throw Error("Database environment is not configured");
    const raw = preview ? env.QT_PREVIEW_POSTGRES_URL : env.POSTGRES_URL;
    if (!raw)
      throw Error("A separate database connection is required for this environment");
    let url;
    try { url = new URL(raw); } catch { throw Error("Invalid database configuration"); }
    if (!["postgres:", "postgresql:"].includes(url.protocol) ||
        !url.hostname || !url.username || !url.password || url.pathname.length < 2)
      throw Error("Incomplete database configuration");
    if (preview && env.POSTGRES_URL) {
      let prod;
      try { prod = new URL(env.POSTGRES_URL); } catch { throw Error("Invalid database configuration"); }
      // The same pooler can be reached on different ports with different options.
      if (prod.hostname === url.hostname && prod.username === url.username)
        throw Error("Preview must use an isolated database");
    }
    // pg lets URL options override the verified TLS configuration in db.mjs.
    for (const key of ["ssl", "sslmode", "sslrootcert", "sslcert", "sslkey", "uselibpqcompat"])
      url.searchParams.delete(key);
    return { provider: "supabase", url: url.href };
  }
  if (env.POSTGRES_URL) throw Error("Select the database environment explicitly");
  const url = env.DATABASE_URL || env.DATABASE_URL_DATABASE_URL;
  if (!url) throw Error("Local database connection required");
  return { provider: "legacy", url: url.replace("sslmode=require", "sslmode=verify-full") };
}
