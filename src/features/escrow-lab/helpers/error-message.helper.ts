import { isEscrowErrorCode } from "@trustless-work/escrow-js";

const HUMAN_COPY: Record<string, string> = {
  ESCROW_AMOUNT_CANNOT_BE_ZERO: "Amount cannot be zero.",
  ESCROW_ALREADY_INITIALIZED: "Escrow is already initialized.",
  ESCROW_NOT_FOUND: "Escrow was not found.",
  ESCROW_ONLY_RELEASE_SIGNER_CAN_RELEASE:
    "Only a release signer can release funds.",
  ESCROW_BALANCE_NOT_ENOUGH_TO_SEND_EARNINGS:
    "Escrow balance is not enough to send earnings.",
  ESCROW_ONLY_PLATFORM_ADDRESS_CAN_EXECUTE:
    "Only the platform address can execute this action.",
  ESCROW_ONLY_SERVICE_PROVIDER_CAN_CHANGE_MILESTONE_STATUS:
    "Only a service provider can change milestone status.",
  ESCROW_NO_MILESTONE_DEFINED: "This escrow has no milestones.",
  ESCROW_INVALID_MILESTONE_INDEX: "Invalid milestone index.",
  ESCROW_ONLY_APPROVER_CAN_CHANGE_MILESTONE_FLAG:
    "Only an approver can approve milestones.",
  ESCROW_ONLY_DISPUTE_RESOLVER_CAN_EXECUTE:
    "Only a dispute resolver can execute this action.",
  ESCROW_INSUFFICIENT_FUNDS_FOR_RESOLUTION:
    "Insufficient funds for dispute resolution.",
  ESCROW_HAS_FUNDS: "Escrow already has funds — structure is frozen.",
  ESCROW_UNAUTHORIZED_TO_CHANGE_DISPUTE_FLAG:
    "You are not authorized to raise or change a dispute.",
  ESCROW_TOO_MANY_MILESTONES: "Too many milestones.",
  ESCROW_PLATFORM_FEE_TOO_HIGH: "Platform fee is too high.",
  ESCROW_INSUFFICIENT_FUNDS_FOR_FUNDING:
    "Insufficient funds in the wallet to fund this escrow.",
  ESCROW_MILESTONE_HAS_ALREADY_BEEN_APPROVED:
    "Milestone has already been approved.",
  ESCROW_ONLY_ADMIN_CAN_EXECUTE: "Only the admin can execute this action.",
  ESCROW_ADMIN_ADDRESS_CANNOT_BE_CHANGED: "Admin address cannot be changed.",
  ESCROW_PLATFORM_ADDRESS_CANNOT_BE_CHANGED:
    "Platform address cannot be changed.",
  VALIDATION_ERROR: "Request validation failed. Check the payload.",
  UNAUTHORIZED: "Unauthorized — check the API key configuration.",
  STELLAR_SIMULATION_FAILED: "Stellar simulation failed for this transaction.",
  CCTP_NOT_SUPPORTED_BY_ESCROW:
    "This escrow was deployed without cross-chain payouts.",
  CCTP_INVALID_DESTINATION_DOMAIN: "Unsupported CCTP destination domain.",
  CCTP_INVALID_RECIPIENT:
    "Recipient address does not match the destination chain.",
  CCTP_MAX_FEE_EXCEEDS_CAP:
    "The forwarding fee exceeds 10% of the payout amount.",
  CCTP_MILESTONE_NOT_FOUND: "That milestone does not exist on this escrow.",
  CCTP_FORWARDING_FEE_UNAVAILABLE:
    "Circle did not return a forwarding fee for this route. Retry shortly.",
  CCTP_IRIS_ERROR: "Circle's attestation API returned an error. Retry shortly.",
  CCTP_IRIS_UNREACHABLE:
    "Circle's attestation API could not be reached. Retry shortly.",
  ESCROW_CCTP_DESTINATION_NOT_SET: "No cross-chain destination is set.",
  ESCROW_CCTP_INVALID_DESTINATION_DOMAIN:
    "Unsupported CCTP destination domain.",
  ESCROW_CCTP_INVALID_RECIPIENT: "Invalid CCTP recipient address.",
  ESCROW_CCTP_MAX_FEE_EXCEEDS_CAP:
    "The forwarding fee exceeds 10% of the payout amount.",
  ESCROW_CCTP_MESSENGER_REJECTED:
    "Circle's CCTP contract rejected the cross-chain transfer.",
  ESCROW_CCTP_ONLY_RECEIVER_CAN_SET_DESTINATION:
    "Only the receiver can set the cross-chain destination.",
  ESCROW_CCTP_UNSUPPORTED_BURN_TOKEN:
    "Only USDC can be bridged through CCTP.",
  ESCROW_TOO_MANY_CROSS_CHAIN_PAYOUTS:
    "At most 5 cross-chain payouts are allowed per transaction.",
  ESCROW_CROSS_CHAIN_INVALID_DESTINATION_DOMAIN:
    "Unsupported cross-chain destination domain.",
  ESCROW_CROSS_CHAIN_INVALID_RECIPIENT:
    "Recipient address does not match the destination chain.",
  ESCROW_CROSS_CHAIN_MAX_FEE_EXCEEDS_CAP:
    "The forwarding fee exceeds 10% of the payout amount.",
  ESCROW_CROSS_CHAIN_UNSUPPORTED_BURN_TOKEN:
    "Only USDC can be bridged through CCTP.",
  CCTP_TOO_MANY_CROSS_CHAIN_PAYOUTS:
    "At most 5 cross-chain payouts are allowed per transaction.",
};

export function humanizeEscrowError(
  code: string | undefined,
  fallback: string,
): string {
  if (!code) return fallback;
  if (HUMAN_COPY[code]) return HUMAN_COPY[code];
  if (isEscrowErrorCode(code)) {
    return code.replace(/^ESCROW_/, "").replaceAll("_", " ").toLowerCase();
  }
  return fallback;
}
