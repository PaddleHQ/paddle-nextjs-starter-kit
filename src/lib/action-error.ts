import { APIError } from "better-auth/api";

/** A message safe to show the user for a failed plugin call; log the error itself on the server. */
export function actionErrorMessage(error: unknown, notFoundMessage: string): string {
  if (error instanceof APIError) {
    if (error.status === "NOT_FOUND") return notFoundMessage;
    // The plugin's own checks ("Subscription is not paused") are written for people; Paddle's errors aren't.
    if (error.status === "BAD_REQUEST" && error.message) return error.message;
  }
  return "Something went wrong. Please try again.";
}
