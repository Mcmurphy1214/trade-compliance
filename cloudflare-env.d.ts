declare namespace Cloudflare {
 interface Env {
  DB:D1Database;
  ASSETS?: Fetcher;
  MONITOR_API_TOKEN?:string;
  OAUTH_KV?:KVNamespace;
 }
}
