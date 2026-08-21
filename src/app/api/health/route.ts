import { NextResponse } from "next/server";

const startTime = Date.now();

export async function GET() {
  const uptime = Math.floor((Date.now() - startTime) / 1000);

  return NextResponse.json(
    {
      status: "ok",
      timestamp: new Date().toISOString(),
      uptime_seconds: uptime,
      environment: process.env.NODE_ENV || "development",
      version: process.env.npm_package_version || "0.1.0",
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    }
  );
}
