import dns from "dns";
import mongoose from "mongoose";

// Reuse one connection across hot reloads and serverless invocations.
const g = globalThis as unknown as { _mongoose?: Promise<typeof mongoose> };

/**
 * Some Windows/Node setups can't resolve `mongodb+srv://` records with the system resolver
 * (querySrv ECONNREFUSED). When MONGODB_DNS_SERVERS is set, resolve the SRV/TXT records with a
 * private resolver and connect with the equivalent standard `mongodb://` string instead.
 * (A private resolver avoids the process-wide dns.setServers(), which is unreliable while
 * other DNS lookups are in flight.)
 */
async function resolveUri(uri: string) {
  const servers = process.env.MONGODB_DNS_SERVERS;
  if (!servers || !uri.startsWith("mongodb+srv://")) return uri;

  const url = new URL(uri);
  const resolver = new dns.promises.Resolver();
  resolver.setServers(servers.split(",").map((s) => s.trim()));
  const [srv, txt] = await Promise.all([
    resolver.resolveSrv(`_mongodb._tcp.${url.hostname}`),
    resolver.resolveTxt(url.hostname).catch(() => [] as string[][]),
  ]);

  const params = new URLSearchParams(txt.map((t) => t.join("")).join("&")); // e.g. authSource, replicaSet
  url.searchParams.forEach((v, k) => params.set(k, v));
  if (!params.has("tls") && !params.has("ssl")) params.set("tls", "true");
  const auth = url.username ? `${url.username}${url.password ? `:${url.password}` : ""}@` : "";
  const hosts = srv.map((r) => `${r.name}:${r.port}`).join(",");
  return `mongodb://${auth}${hosts}${url.pathname || "/"}?${params}`;
}

export function connectDB() {
  if (!g._mongoose) {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error("MONGODB_URI is not set");
    g._mongoose = resolveUri(uri)
      .then((resolved) => mongoose.connect(resolved, { dbName: process.env.MONGODB_DB || "realestate" }))
      .catch((err) => {
        g._mongoose = undefined;
        throw err;
      });
  }
  return g._mongoose;
}
