import { Environment, LogLevel, Paddle } from "@paddle/paddle-node-sdk";
import { env } from "@/env";

const globalForPaddle = globalThis as unknown as { paddleSdk?: Paddle };

/** Server-only: holds the secret API key. Client code uses Paddle.js with the client-side token instead. */
export const paddleSdk =
  globalForPaddle.paddleSdk ??
  new Paddle(env.PADDLE_API_KEY, {
    environment: Environment[env.NEXT_PUBLIC_PADDLE_ENV],
    logLevel: LogLevel.error,
  });
// Reuse one client across `next dev` hot reloads.
if (process.env.NODE_ENV !== "production") globalForPaddle.paddleSdk = paddleSdk;
