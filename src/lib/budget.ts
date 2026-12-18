import "server-only";
import { supabaseAdmin } from "./supabase/admin";

export async function reserveDailyBudget(amount: number) {
  if (!Number.isFinite(amount) || amount <= 0 || amount > 5) {
    throw new Error("Invalid budget reservation amount.");
  }

  const { data, error } = await supabaseAdmin.rpc(
    "reserve_daily_budget",
    { p_amount: amount }
  );

  if (error) {
    throw new Error(`Budget reservation failed: ${error.message}`);
  }

  const result = data?.[0];

  if (!result) {
    throw new Error("Budget function returned no result.");
  }

  return {
    allowed: result.allowed,
    currentSpend: Number(result.current_spend),
    remainingBudget: Number(result.remaining_budget),
  };
}