import { describe, expect, it } from "vitest";
import { humanizeEscrowError } from "@/features/escrow-lab/helpers/error-message.helper";

describe("humanizeEscrowError", () => {
  it("returns mapped copy for known codes", () => {
    expect(humanizeEscrowError("ESCROW_NOT_FOUND", "fallback")).toBe(
      "Escrow was not found.",
    );
  });

  it("falls back when code is missing", () => {
    expect(humanizeEscrowError(undefined, "raw")).toBe("raw");
  });

  it("maps CCTP API codes", () => {
    expect(
      humanizeEscrowError("CCTP_NOT_SUPPORTED_BY_ESCROW", "fallback"),
    ).toBe("This escrow was deployed without cross-chain payouts.");
  });

  it("maps cross-chain distribution error codes", () => {
    expect(
      humanizeEscrowError("ESCROW_TOO_MANY_CROSS_CHAIN_PAYOUTS", "fallback"),
    ).toBe("At most 5 cross-chain payouts are allowed per transaction.");
    expect(
      humanizeEscrowError("CCTP_TOO_MANY_CROSS_CHAIN_PAYOUTS", "fallback"),
    ).toBe("At most 5 cross-chain payouts are allowed per transaction.");
  });
});
