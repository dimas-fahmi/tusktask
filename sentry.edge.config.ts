import * as Sentry from "@sentry/nextjs";
import { getEnv } from "./src/app/env";

Sentry.init({
  dsn: getEnv("NEXT_PUBLIC_SENTRY_DSN"),
  tracesSampleRate: process.env.NODE_ENV === "development" ? 1.0 : 0.1,
  dataCollection: {
    // To disable sending user data and HTTP bodies, uncomment the lines below. For more info visit:
    // https://docs.sentry.io/platforms/javascript/guides/nextjs/configuration/options/#dataCollection
    userInfo: false,
    httpBodies: [],
  },

  integrations: (integrations) => {
    return integrations.filter(
      (integration) => integration.name !== "NodeFetch",
    );
  },
});
