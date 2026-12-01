import { describe, expect, it } from "vitest";
import {
  getCctpDomainLabel,
  isCctpBurnTxHash,
  isCctpDestinationDomain,
  isValidCctpRecipientAddress,
} from "./cctp.helper";

describe("isCctpDestinationDomain", () => {
  it("accepts Circle CCTP domains and rejects Stellar", () => {
    expect(isCctpDestinationDomain(6)).toBe(true);
    expect(isCctpDestinationDomain(27)).toBe(false);
    expect(isCctpDestinationDomain(4)).toBe(false);
  });
});

describe("getCctpDomainLabel", () => {
  it("maps known domains", () => {
    expect(getCctpDomainLabel(0)).toBe("Ethereum");
    expect(getCctpDomainLabel(6)).toBe("Base");
    expect(getCctpDomainLabel(27)).toBe("Domain 27");
  });
});

describe("isValidCctpRecipientAddress", () => {
  it("requires an EVM address except on Solana", () => {
    expect(
      isValidCctpRecipientAddress(
        6,
        "0x18C385B1748ae257179483564A5FB11bc5C18Ab7",
      ),
    ).toBe(true);
    expect(isValidCctpRecipientAddress(6, "not-an-address")).toBe(false);
    expect(
      isValidCctpRecipientAddress(
        5,
        "7EcDhSYGxXyscszYEp35KHN8vvw3svAuLKTzXwCFLtV",
      ),
    ).toBe(true);
    expect(isValidCctpRecipientAddress(5, "0x18C385B1748ae257179483564A5FB11bc5C18Ab7")).toBe(
      false,
    );
  });
});

describe("isCctpBurnTxHash", () => {
  it("requires 64 hex chars", () => {
    expect(isCctpBurnTxHash("a".repeat(64))).toBe(true);
    expect(isCctpBurnTxHash("zz".repeat(32))).toBe(false);
    expect(isCctpBurnTxHash("abc")).toBe(false);
  });
});
