import { QueryClient } from "@tanstack/react-query";

let client: QueryClient | undefined;

export function getQueryClient(): QueryClient {
  if (!client) {
    client = new QueryClient({
      defaultOptions: {
        queries: {
          // Don't re-fetch in the background unless data is stale
          staleTime: 1000 * 60 * 15, // 15 min default (overridden per-query)
          // Keep unused data in cache for 30 min before garbage-collecting
          gcTime: 1000 * 60 * 30,
          // Retry once on failure (network hiccup)
          retry: 1,
          // Don't refetch when window regains focus in a video app
          refetchOnWindowFocus: false,
        },
        mutations: {
          retry: 0,
        },
      },
    });
  }
  return client;
}
