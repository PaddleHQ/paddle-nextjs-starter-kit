import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { availableActions, subscriptionAlerts } from "./subscription-state.ts";

const scheduled = (action: "pause" | "cancel") => ({ action, effectiveAt: "2026-12-23T10:00:00Z" });

describe("availableActions", () => {
  test("offers pause and cancel on an active subscription", () => {
    assert.deepEqual(availableActions({ status: "active", scheduledChange: null }), ["pause", "cancel"]);
    assert.deepEqual(availableActions({ status: "trialing", scheduledChange: null }), ["pause", "cancel"]);
  });

  test("offers nothing while a pause or cancel is scheduled", () => {
    assert.deepEqual(availableActions({ status: "active", scheduledChange: scheduled("pause") }), []);
    assert.deepEqual(availableActions({ status: "past_due", scheduledChange: scheduled("cancel") }), []);
  });

  test("offers resume and an immediate cancel when paused", () => {
    assert.deepEqual(availableActions({ status: "paused", scheduledChange: null }), ["resume", "cancelNow"]);
  });

  test("offers only cancel when past due", () => {
    assert.deepEqual(availableActions({ status: "past_due", scheduledChange: null }), ["cancel"]);
  });

  test("offers nothing once canceled", () => {
    assert.deepEqual(availableActions({ status: "canceled", scheduledChange: null }), []);
  });
});

describe("subscriptionAlerts", () => {
  test("shows nothing for an active subscription", () => {
    assert.deepEqual(subscriptionAlerts({ status: "active", scheduledChange: null }), []);
  });

  test("shows the scheduled pause or cancel", () => {
    assert.deepEqual(subscriptionAlerts({ status: "active", scheduledChange: scheduled("pause") }), ["scheduled"]);
    assert.deepEqual(subscriptionAlerts({ status: "active", scheduledChange: scheduled("cancel") }), ["scheduled"]);
  });

  test("shows the failed payment and a cancel scheduled while past due", () => {
    assert.deepEqual(subscriptionAlerts({ status: "past_due", scheduledChange: scheduled("cancel") }), [
      "past_due",
      "scheduled",
    ]);
  });

  test("shows the failed payment when past due", () => {
    assert.deepEqual(subscriptionAlerts({ status: "past_due", scheduledChange: null }), ["past_due"]);
  });

  test("shows paused and canceled states", () => {
    assert.deepEqual(subscriptionAlerts({ status: "paused", scheduledChange: null }), ["paused"]);
    assert.deepEqual(subscriptionAlerts({ status: "canceled", scheduledChange: null }), ["canceled"]);
  });
});
