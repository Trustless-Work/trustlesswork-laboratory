import { describe, expect, it } from "vitest";
import type { EscrowSummary } from "@/types";
import {
  countCrossChainDistributions,
  createEmptyDistributionRow,
  getWithdrawAllocationStatus,
  toDistributionPayload,
  validateResolveDistributions,
  validateWithdrawDistributions,
} from "./distribution.helper";

describe("toDistributionPayload", () => {
  it("maps stellar and cross-chain rows", () => {
    expect(
      toDistributionPayload([
        {
          channel: "stellar",
          address: " GABC ",
          amount: 40,
          destinationDomain: 6,
          recipientAddress: "",
        },
        {
          channel: "cross-chain",
          address: "",
          amount: 60,
          destinationDomain: 6,
          recipientAddress: " 0xabc0000000000000000000000000000000000001 ",
        },
      ]),
    ).toEqual([
      { address: "GABC", amount: 40 },
      {
        amount: 60,
        crossChain: {
          destinationDomain: 6,
          recipientAddress: "0xabc0000000000000000000000000000000000001",
        },
      },
    ]);
  });
});

describe("validateResolveDistributions", () => {
  it("requires exact equality for single-release", () => {
    const escrow = {
      type: "single-release",
      balance: "100",
      snapshot: {},
    } as EscrowSummary;
    expect(
      validateResolveDistributions(escrow, [{ address: "G1", amount: 90 }]),
    ).toMatch(/equal/i);
    expect(
      validateResolveDistributions(escrow, [{ address: "G1", amount: 100 }]),
    ).toBeNull();
  });

  it("allows a mix of stellar and cross-chain entries", () => {
    const escrow = {
      type: "single-release",
      balance: "100",
      snapshot: {},
    } as EscrowSummary;
    expect(
      validateResolveDistributions(escrow, [
        { address: "G1", amount: 40 },
        {
          amount: 60,
          crossChain: {
            destinationDomain: 6,
            recipientAddress: "0xabc0000000000000000000000000000000000001",
          },
        },
      ]),
    ).toBeNull();
  });

  it("rejects more than five cross-chain payouts", () => {
    const escrow = {
      type: "single-release",
      balance: "5",
      snapshot: {},
    } as EscrowSummary;
    const distributions = Array.from({ length: 6 }, () => ({
      amount: 1,
      crossChain: {
        destinationDomain: 6 as const,
        recipientAddress: "0xabc0000000000000000000000000000000000001",
      },
    }));
    expect(validateResolveDistributions(escrow, distributions)).toMatch(
      /at most 5/i,
    );
  });

  it("allows sum ≤ selected milestone amounts for multi-release", () => {
    const escrow = {
      type: "multi-release",
      balance: "100",
      snapshot: {
        milestones: [{ amount: "40" }, { amount: "60" }],
      },
    } as EscrowSummary;
    expect(
      validateResolveDistributions(
        escrow,
        [{ address: "G1", amount: 50 }],
        [0],
      ),
    ).toMatch(/≤/i);
    expect(
      validateResolveDistributions(
        escrow,
        [{ address: "G1", amount: 40 }],
        [0],
      ),
    ).toBeNull();
  });
});

describe("getWithdrawAllocationStatus", () => {
  it("reports over, under, incomplete, and exact assignment", () => {
    expect(
      getWithdrawAllocationStatus({
        allocated: 60,
        balance: 50,
        assetSymbol: "USDC",
        incomplete: false,
        over: true,
      }),
    ).toMatch(/over the remaining balance/);
    expect(
      getWithdrawAllocationStatus({
        allocated: 20,
        balance: 50,
        assetSymbol: "USDC",
        incomplete: true,
        over: false,
      }),
    ).toMatch(/still unassigned/);
    expect(
      getWithdrawAllocationStatus({
        allocated: 50,
        balance: 50,
        assetSymbol: "USDC",
        incomplete: true,
        over: false,
      }),
    ).toMatch(/destination/i);
    expect(
      getWithdrawAllocationStatus({
        allocated: 50,
        balance: 50,
        assetSymbol: "USDC",
        incomplete: false,
        over: false,
      }),
    ).toBe("50 USDC assigned");
  });
});

describe("validateWithdrawDistributions", () => {
  it("requires a full sweep of the remaining balance", () => {
    const escrow = {
      type: "single-release",
      balance: "50",
      snapshot: {},
    } as EscrowSummary;

    expect(
      validateWithdrawDistributions(escrow, [{ address: "G1", amount: 25 }]),
    ).toMatch(/remaining balance/i);
    expect(
      validateWithdrawDistributions(escrow, [{ address: "G1", amount: 60 }]),
    ).toMatch(/Assigned 60/);
    expect(
      validateWithdrawDistributions(escrow, [{ address: "", amount: 50 }]),
    ).toMatch(/destination/i);
    expect(
      validateWithdrawDistributions(escrow, [{ address: "G1", amount: 50 }]),
    ).toBeNull();
  });
});

describe("createEmptyDistributionRow", () => {
  it("defaults to a stellar payout row", () => {
    expect(createEmptyDistributionRow(12)).toEqual({
      channel: "stellar",
      address: "",
      amount: 12,
      destinationDomain: 6,
      recipientAddress: "",
    });
  });
});

describe("countCrossChainDistributions", () => {
  it("counts only cross-chain entries", () => {
    expect(
      countCrossChainDistributions([
        { address: "G1", amount: 1 },
        {
          amount: 2,
          crossChain: {
            destinationDomain: 6,
            recipientAddress: "0xabc0000000000000000000000000000000000001",
          },
        },
      ]),
    ).toBe(1);
  });
});
