import { describe, expect, test } from "vitest";
import { availableActions, canChangePlan, subscriptionAlerts } from "./subscription-state";

const scheduled = (action: "pause" | "cancel") => ({ action, effectiveAt: "2026-12-23T10:00:00Z" });

describe("availableActions", () => {
  test("offers pause and cancel on an active subscription", () => {
    expect(availableActions({ status: "active", scheduledChange: null })).toEqual(["pause", "cancel"]);
    expect(availableActions({ status: "trialing", scheduledChange: null })).toEqual(["pause", "cancel"]);
  });

  test("offers nothing while a pause or cancel is scheduled", () => {
    expect(availableActions({ status: "active", scheduledChange: scheduled("pause") })).toEqual([]);
    expect(availableActions({ status: "past_due", scheduledChange: scheduled("cancel") })).toEqual([]);
  });

  test("offers resume and an immediate cancel when paused", () => {
    expect(availableActions({ status: "paused", scheduledChange: null })).toEqual(["resume", "cancelNow"]);
  });

  test("offers only cancel when past due", () => {
    expect(availableActions({ status: "past_due", scheduledChange: null })).toEqual(["cancel"]);
  });

  test("offers nothing once canceled", () => {
    expect(availableActions({ status: "canceled", scheduledChange: null })).toEqual([]);
  });
});

describe("subscriptionAlerts", () => {
  test("shows nothing for an active subscription", () => {
    expect(subscriptionAlerts({ status: "active", scheduledChange: null })).toEqual([]);
  });

  test("shows the scheduled pause or cancel", () => {
    expect(subscriptionAlerts({ status: "active", scheduledChange: scheduled("pause") })).toEqual(["scheduled"]);
    expect(subscriptionAlerts({ status: "active", scheduledChange: scheduled("cancel") })).toEqual(["scheduled"]);
  });

  test("shows the failed payment and a cancel scheduled while past due", () => {
    expect(subscriptionAlerts({ status: "past_due", scheduledChange: scheduled("cancel") })).toEqual([
      "past_due",
      "scheduled",
    ]);
  });

  test("shows the failed payment when past due", () => {
    expect(subscriptionAlerts({ status: "past_due", scheduledChange: null })).toEqual(["past_due"]);
  });

  test("shows paused and canceled states", () => {
    expect(subscriptionAlerts({ status: "paused", scheduledChange: null })).toEqual(["paused"]);
    expect(subscriptionAlerts({ status: "canceled", scheduledChange: null })).toEqual(["canceled"]);
  });
});

describe("canChangePlan", () => {
  test("allows a plan change on an active or trialing subscription", () => {
    expect(canChangePlan({ status: "active", scheduledChange: null })).toBe(true);
    expect(canChangePlan({ status: "trialing", scheduledChange: null })).toBe(true);
  });

  test("blocks a plan change while a pause or cancel is scheduled", () => {
    expect(canChangePlan({ status: "active", scheduledChange: scheduled("pause") })).toBe(false);
    expect(canChangePlan({ status: "active", scheduledChange: scheduled("cancel") })).toBe(false);
  });

  test("blocks a plan change when paused, past due or canceled", () => {
    expect(canChangePlan({ status: "paused", scheduledChange: null })).toBe(false);
    expect(canChangePlan({ status: "past_due", scheduledChange: null })).toBe(false);
    expect(canChangePlan({ status: "canceled", scheduledChange: null })).toBe(false);
  });
});
