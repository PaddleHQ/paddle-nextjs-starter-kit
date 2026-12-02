import assert from "node:assert/strict";
import { test } from "node:test";
import { APIError } from "better-auth/api";
import { actionErrorMessage } from "./action-error.ts";

const notFound = "We couldn't find that subscription";

test("explains a not found error with the caller's message", () => {
  const error = new APIError("NOT_FOUND", { message: "Subscription not found" });
  assert.equal(actionErrorMessage(error, notFound), notFound);
});

test("passes the plugin's message through for a bad request", () => {
  const error = new APIError("BAD_REQUEST", { message: "No scheduled cancellation or pause to restore" });
  assert.equal(actionErrorMessage(error, notFound), "No scheduled cancellation or pause to restore");
});

test("hides Paddle's error details behind a generic message", () => {
  const error = new APIError("UNPROCESSABLE_ENTITY", { message: "subscription_locked_pending_changes" });
  assert.equal(actionErrorMessage(error, notFound), "Something went wrong. Please try again.");
});

test("hides unexpected errors behind a generic message", () => {
  assert.equal(actionErrorMessage(new Error("socket hang up"), notFound), "Something went wrong. Please try again.");
});
