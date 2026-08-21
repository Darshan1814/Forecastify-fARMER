import { NextResponse } from "next/server";

const startTime = Date.now();

// Simple in-memory counters — reset on pod restart (which is fine for Prometheus)
const counters = {
  http_requests_total: 0,
  http_errors_total: 0,
};

/**
 * Prometheus-compatible metrics endpoint.
 * Exposes application and process-level metrics in text exposition format.
 */
export async function GET() {
  counters.http_requests_total++;

  const uptimeSeconds = ((Date.now() - startTime) / 1000).toFixed(2);
  const memUsage = process.memoryUsage();
  const cpuUsage = process.cpuUsage();

  const lines: string[] = [
    // -- App metrics --
    "# HELP app_uptime_seconds Application uptime in seconds",
    "# TYPE app_uptime_seconds gauge",
    `app_uptime_seconds ${uptimeSeconds}`,
    "",
    "# HELP http_requests_total Total number of HTTP requests to /api/metrics",
    "# TYPE http_requests_total counter",
    `http_requests_total ${counters.http_requests_total}`,
    "",
    "# HELP http_errors_total Total number of HTTP errors",
    "# TYPE http_errors_total counter",
    `http_errors_total ${counters.http_errors_total}`,
    "",

    // -- Node.js process metrics --
    "# HELP nodejs_heap_used_bytes Process heap used in bytes",
    "# TYPE nodejs_heap_used_bytes gauge",
    `nodejs_heap_used_bytes ${memUsage.heapUsed}`,
    "",
    "# HELP nodejs_heap_total_bytes Process heap total in bytes",
    "# TYPE nodejs_heap_total_bytes gauge",
    `nodejs_heap_total_bytes ${memUsage.heapTotal}`,
    "",
    "# HELP nodejs_rss_bytes Process resident set size in bytes",
    "# TYPE nodejs_rss_bytes gauge",
    `nodejs_rss_bytes ${memUsage.rss}`,
    "",
    "# HELP nodejs_external_bytes Process external memory in bytes",
    "# TYPE nodejs_external_bytes gauge",
    `nodejs_external_bytes ${memUsage.external}`,
    "",
    "# HELP nodejs_cpu_user_microseconds CPU user time in microseconds",
    "# TYPE nodejs_cpu_user_microseconds gauge",
    `nodejs_cpu_user_microseconds ${cpuUsage.user}`,
    "",
    "# HELP nodejs_cpu_system_microseconds CPU system time in microseconds",
    "# TYPE nodejs_cpu_system_microseconds gauge",
    `nodejs_cpu_system_microseconds ${cpuUsage.system}`,
    "",
    "# HELP nodejs_active_handles Number of active handles",
    "# TYPE nodejs_active_handles gauge",
    `nodejs_active_handles ${(process as NodeJS.Process & { _getActiveHandles?: () => unknown[] })._getActiveHandles?.()?.length ?? 0}`,
    "",
    "# HELP nodejs_active_requests Number of active requests",
    "# TYPE nodejs_active_requests gauge",
    `nodejs_active_requests ${(process as NodeJS.Process & { _getActiveRequests?: () => unknown[] })._getActiveRequests?.()?.length ?? 0}`,
    "",
  ];

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; version=0.0.4; charset=utf-8",
      "Cache-Control": "no-cache, no-store, must-revalidate",
    },
  });
}
