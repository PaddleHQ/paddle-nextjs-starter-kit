import { APIError } from "better-auth/api";

/**
 * A message safe to show the user for a failed plugin call; log the error itself on the server.
 * `paddleMessages` maps Paddle error codes the caller expects, such as a declined payment, to their own wording.
 */
export function actionErrorMessage(
  error: unknown,
  notFoundMessage: string,
  paddleMessages: Record<string, string> = {},
): string {
  if (error instanceof APIError) {
    if (error.status === "NOT_FOUND") return notFoundMessage;
    // The plugin's own checks ("Subscription is not paused") are written for people; Paddle's errors aren't.
    if (error.status === "BAD_REQUEST" && error.message) return error.message;
    const code = error.body?.code;
    if (error.status === "UNPROCESSABLE_ENTITY" && code && Object.hasOwn(paddleMessages, code)) return paddleMessages[code];
  }
  return "Something went wrong. Please try again.";
}
