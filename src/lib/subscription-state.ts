// Which buttons and alerts the subscription page shows for each state; pure so the whole grid is unit tested.
import type { SubscriptionDetails } from "@/lib/billing-mappers";

type State = Pick<SubscriptionDetails, "status" | "scheduledChange">;
export type SubscriptionActionKey = "pause" | "cancel" | "cancelNow" | "resume";
export type SubscriptionAlertKind = "canceled" | "past_due" | "scheduled" | "paused";

export function availableActions({ status, scheduledChange }: State): SubscriptionActionKey[] {
  if (scheduledChange) return [];
  switch (status) {
    case "active":
    case "trialing":
      return ["pause", "cancel"];
    case "paused":
      return ["resume", "cancelNow"];
    case "past_due":
      return ["cancel"];
    default:
      return [];
  }
}

// Paddle rejects a change while past due; paused and scheduled changes are blocked so a plan never moves under a pending pause or cancel.
export function canChangePlan({ status, scheduledChange }: State): boolean {
  return !scheduledChange && (status === "active" || status === "trialing");
}

export function subscriptionAlerts({ status, scheduledChange }: State): SubscriptionAlertKind[] {
  if (status === "canceled") return ["canceled"];
  const alerts: SubscriptionAlertKind[] = [];
  if (status === "past_due") alerts.push("past_due");
  // A past-due cancel stays scheduled until the unpaid period ends, so it needs its own alert and Undo.
  if (scheduledChange?.action === "pause" || scheduledChange?.action === "cancel") alerts.push("scheduled");
  else if (status === "paused") alerts.push("paused");
  return alerts;
}
