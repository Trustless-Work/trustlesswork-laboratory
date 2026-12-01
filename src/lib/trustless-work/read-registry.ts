import "server-only";

import type {
  CctpDestinationDomain,
  EscrowRestService,
  EscrowType,
} from "@trustless-work/escrow-js";
import type { ListEscrowsParams } from "@/types";

export const READ_OPERATIONS = [
  "list",
  "get",
  "details",
  "events",
  "milestones",
  "batch-milestones",
  "financial",
  "cross-chain-destination",
  "cctp-fee-quote",
  "cctp-attestation",
] as const;

export type ReadOperation = (typeof READ_OPERATIONS)[number];

export function isReadOperation(value: string): value is ReadOperation {
  return (READ_OPERATIONS as readonly string[]).includes(value);
}

export interface ExecuteReadParams {
  contractId?: string;
  contractIds?: string[];
  listParams?: ListEscrowsParams;
  eventParams?: { cursor?: string; limit?: number; order?: "asc" | "desc" };
  escrowType?: EscrowType;
  milestoneIndex?: number;
  destinationDomain?: CctpDestinationDomain;
  burnTxHash?: string;
}

export async function executeRead(
  rest: EscrowRestService,
  operation: ReadOperation,
  params: ExecuteReadParams,
): Promise<unknown> {
  switch (operation) {
    case "list":
      return rest.listEscrows(params.listParams);
    case "get":
      if (!params.contractId) throw new Error("contractId is required");
      return rest.getEscrow(params.contractId);
    case "details":
      if (!params.contractIds?.length) {
        throw new Error("contractIds are required");
      }
      return rest.getEscrowDetails(params.contractIds);
    case "events":
      if (!params.contractId) throw new Error("contractId is required");
      return rest.listEscrowEvents(params.contractId, params.eventParams);
    case "milestones":
      if (!params.contractId) throw new Error("contractId is required");
      return rest.getEscrowMilestones(params.contractId);
    case "batch-milestones":
      if (!params.contractIds?.length) {
        throw new Error("contractIds are required");
      }
      return rest.getEscrowsMilestones(params.contractIds);
    case "financial":
      if (!params.contractIds?.length) {
        throw new Error("contractIds are required");
      }
      return rest.getEscrowsFinancial(params.contractIds);
    case "cross-chain-destination": {
      if (!params.contractId) throw new Error("contractId is required");
      if (!params.escrowType) throw new Error("type is required");
      if (params.escrowType === "multi-release") {
        if (params.milestoneIndex === undefined) {
          throw new Error("milestoneIndex is required");
        }
        return rest.getCrossChainDestination(
          {
            contractId: params.contractId,
            milestoneIndex: params.milestoneIndex,
          },
          params.escrowType,
        );
      }
      return rest.getCrossChainDestination(
        { contractId: params.contractId },
        params.escrowType,
      );
    }
    case "cctp-fee-quote":
      if (params.destinationDomain === undefined) {
        throw new Error("destinationDomain is required");
      }
      return rest.getCctpFeeQuote(params.destinationDomain);
    case "cctp-attestation":
      if (!params.burnTxHash) throw new Error("burnTxHash is required");
      return rest.getCctpAttestation(params.burnTxHash);
  }
}
