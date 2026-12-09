import {
  amountsEqual,
  formatAmount,
  parseAmount,
  sumDistributions,
} from "@/features/escrow-lab/helpers/amount.helper";
import {
  isValidCctpRecipientAddress,
  MAX_CROSS_CHAIN_DISTRIBUTIONS,
} from "@/features/escrow-lab/helpers/cctp.helper";
import { getMilestones } from "@/features/escrow-lab/helpers/lifecycle.helper";
import type { DistributionFormRow } from "@/features/escrow-lab/schemas/operate.schema";
import type { Distribution, EscrowSummary } from "@/types";

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value === "object" && value !== null) {
    return value as Record<string, unknown>;
  }
  return null;
}

export function createEmptyDistributionRow(
  amount = 0,
): DistributionFormRow {
  return {
    channel: "stellar",
    address: "",
    amount,
    destinationDomain: 6,
    recipientAddress: "",
  };
}

export function toDistributionPayload(
  rows: DistributionFormRow[],
): Distribution[] {
  return rows.map((row) => {
    if (row.channel === "cross-chain") {
      return {
        amount: Number(row.amount),
        crossChain: {
          destinationDomain: row.destinationDomain,
          recipientAddress: row.recipientAddress.trim(),
        },
      };
    }
    return {
      address: row.address.trim(),
      amount: Number(row.amount),
    };
  });
}

export function isDistributionRowComplete(row: DistributionFormRow): boolean {
  if (!(Number(row.amount) > 0)) return false;
  if (row.channel === "cross-chain") {
    return isValidCctpRecipientAddress(
      row.destinationDomain,
      row.recipientAddress,
    );
  }
  return row.address.trim().length > 0;
}

export function countCrossChainDistributions(
  distributions: Distribution[],
): number {
  return distributions.filter((row) => row.crossChain !== undefined).length;
}

function validateDistributionEntries(
  distributions: Distribution[],
): string | null {
  if (distributions.length === 0) return "Add at least one distribution";
  if (
    distributions.some((row) => {
      if (!(row.amount > 0)) return true;
      if (row.crossChain) {
        return !isValidCctpRecipientAddress(
          row.crossChain.destinationDomain,
          row.crossChain.recipientAddress,
        );
      }
      return !row.address?.trim();
    })
  ) {
    return "Each row needs a destination and a positive amount";
  }
  if (
    countCrossChainDistributions(distributions) > MAX_CROSS_CHAIN_DISTRIBUTIONS
  ) {
    return `At most ${MAX_CROSS_CHAIN_DISTRIBUTIONS} cross-chain payouts per transaction`;
  }
  return null;
}

export function validateResolveDistributions(
  escrow: EscrowSummary,
  distributions: Distribution[],
  milestoneIndexes: number[] = [],
): string | null {
  const entryError = validateDistributionEntries(distributions);
  if (entryError) return entryError;

  const total = sumDistributions(distributions);

  if (escrow.type === "single-release") {
    const balance = parseAmount(escrow.balance);
    if (!amountsEqual(total, balance)) {
      return `Distributions must equal escrow balance (${balance})`;
    }
    return null;
  }

  const milestones = getMilestones(escrow);
  let cap = 0;
  for (const index of milestoneIndexes) {
    const row = asRecord(milestones[index]);
    cap += parseAmount(row?.amount as string | number | undefined);
  }
  if (total > cap + 1e-6) {
    return `Distributions must be ≤ selected milestone amounts (${cap})`;
  }
  return null;
}

export function getWithdrawAllocationStatus(input: {
  allocated: number;
  balance: number;
  assetSymbol: string;
  incomplete: boolean;
  over: boolean;
}): string {
  const { allocated, balance, assetSymbol, incomplete, over } = input;
  if (over) {
    return `${formatAmount(allocated - balance)} ${assetSymbol} over the remaining balance`;
  }
  if (!amountsEqual(allocated, balance)) {
    return `${formatAmount(balance - allocated)} ${assetSymbol} still unassigned`;
  }
  if (incomplete) {
    return "Each row needs a destination and a positive amount";
  }
  return `${formatAmount(allocated)} ${assetSymbol} assigned`;
}

/** Withdraw is a full sweep: rows must add up to the remaining balance. */
export function validateWithdrawDistributions(
  escrow: EscrowSummary,
  distributions: Distribution[],
): string | null {
  const entryError = validateDistributionEntries(distributions);
  if (entryError) {
    if (entryError === "Add at least one distribution") {
      return "Add at least one wallet";
    }
    return entryError;
  }

  const balance = parseAmount(escrow.balance);
  const total = sumDistributions(distributions);
  if (!amountsEqual(total, balance)) {
    return `Amounts must equal the remaining balance (${formatAmount(balance)}). Assigned ${formatAmount(total)}.`;
  }
  return null;
}
