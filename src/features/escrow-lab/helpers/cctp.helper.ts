import type { CctpDestinationDomain } from "@/types";

export const CCTP_DESTINATION_DOMAINS = [0, 1, 2, 3, 5, 6, 7] as const;

/** Max `crossChain` distribution entries per resolve / withdraw transaction. */
export const MAX_CROSS_CHAIN_DISTRIBUTIONS = 5;

export const CCTP_DOMAIN_LABELS = {
  0: "Ethereum",
  1: "Avalanche",
  2: "Optimism",
  3: "Arbitrum",
  5: "Solana",
  6: "Base",
  7: "Polygon",
} as const satisfies Record<CctpDestinationDomain, string>;

const EVM_ADDRESS = /^0x[a-fA-F0-9]{40}$/;
const SOLANA_ADDRESS = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const BURN_TX_HASH = /^[0-9a-fA-F]{64}$/;

export function isCctpDestinationDomain(
  value: unknown,
): value is CctpDestinationDomain {
  return (
    typeof value === "number" &&
    (CCTP_DESTINATION_DOMAINS as readonly number[]).includes(value)
  );
}

export function getCctpDomainLabel(domain: number): string {
  if (isCctpDestinationDomain(domain)) {
    return CCTP_DOMAIN_LABELS[domain];
  }
  return `Domain ${domain}`;
}

export function isSolanaCctpDomain(domain: number): boolean {
  return domain === 5;
}

export function isValidCctpRecipientAddress(
  domain: number,
  address: string,
): boolean {
  const trimmed = address.trim();
  if (!trimmed) return false;
  if (isSolanaCctpDomain(domain)) return SOLANA_ADDRESS.test(trimmed);
  return EVM_ADDRESS.test(trimmed);
}

export function cctpRecipientPlaceholder(domain: number): string {
  return isSolanaCctpDomain(domain) ? "base58 wallet" : "0x…";
}

export function isCctpBurnTxHash(value: string): boolean {
  return BURN_TX_HASH.test(value.trim());
}
