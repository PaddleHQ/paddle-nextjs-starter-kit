import { expect, test } from "vitest";
import { APIError } from "better-auth/api";
import { actionErrorMessage } from "./action-error";

const notFound = "We couldn't find that subscription";

test("explains a not found error with the caller's message", () => {
  const error = new APIError("NOT_FOUND", { message: "Subscription not found" });
  expect(actionErrorMessage(error, notFound)).toBe(notFound);
});

test("passes the plugin's message through for a bad request", () => {
  const error = new APIError("BAD_REQUEST", { message: "No scheduled cancellation or pause to restore" });
  expect(actionErrorMessage(error, notFound)).toBe("No scheduled cancellation or pause to restore");
});

test("hides Paddle's error details behind a generic message", () => {
  const error = new APIError("UNPROCESSABLE_ENTITY", { message: "subscription_locked_pending_changes" });
  expect(actionErrorMessage(error, notFound)).toBe("Something went wrong. Please try again.");
});

test("hides unexpected errors behind a generic message", () => {
  expect(actionErrorMessage(new Error("socket hang up"), notFound)).toBe("Something went wrong. Please try again.");
});

test("explains a Paddle error the caller has a message for", () => {
  const error = new APIError("UNPROCESSABLE_ENTITY", { message: "Payment declined", code: "subscription_payment_declined" });
  const messages = { subscription_payment_declined: "Your payment was declined." };
  expect(actionErrorMessage(error, notFound, messages)).toBe("Your payment was declined.");
});

test("keeps a Paddle error the caller has no message for generic", () => {
  const error = new APIError("UNPROCESSABLE_ENTITY", { message: "Locked", code: "subscription_locked_processing" });
  const messages = { subscription_payment_declined: "Your payment was declined." };
  expect(actionErrorMessage(error, notFound, messages)).toBe("Something went wrong. Please try again.");
});
