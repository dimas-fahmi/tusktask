import * as Sentry from "@sentry/nextjs";
import { getEnv } from "./src/app/env";

Sentry.init({
  dsn: getEnv("NEXT_PUBLIC_SENTRY_DSN"),
  tracesSampleRate: process.env.NODE_ENV === "development" ? 1.0 : 0.1,
});
