"use client";

import { useState } from "react";
import { ChevronDownIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { isCctpBurnTxHash } from "@/features/escrow-lab/helpers/cctp.helper";
import { useCctpAttestation } from "@/features/escrow-lab/hooks/useEscrowReads";
import { cn } from "@/lib/utils";

interface OperateCctpAttestationProps {
  initialBurnTxHash?: string;
}

export const OperateCctpAttestation = ({
  initialBurnTxHash = "",
}: OperateCctpAttestationProps) => {
  const [open, setOpen] = useState(false);
  const [editedHash, setEditedHash] = useState<string | null>(null);
  const burnTxHash = editedHash ?? initialBurnTxHash;
  const query = useCctpAttestation(burnTxHash);
  const valid = isCctpBurnTxHash(burnTxHash);

  return (
    <section className="rounded-xl bg-card/20 ring-1 ring-foreground/10">
      <div
        role="button"
        tabIndex={0}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setOpen((prev) => !prev);
          }
        }}
        className="cursor-pointer rounded-xl p-4 text-left hover:bg-muted/30"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="text-pretty text-sm font-medium">
              CCTP Attestation
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Poll Circle for the Stellar burn from a release. Forwarding
              completes the mint — the receiver does not sign on the destination
              chain.
            </p>
          </div>
          <ChevronDownIcon
            aria-hidden
            className={cn(
              "size-4 shrink-0 text-muted-foreground transition-transform",
              open && "rotate-180",
            )}
          />
        </div>
      </div>
      <div
        className={cn(
          "grid transition-[grid-template-rows] duration-200",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="overflow-hidden">
          <div
            className={cn(
              "border-t border-border px-4 pb-4 pt-3",
              !open && "pointer-events-none",
            )}
          >
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cctp-burn-tx-hash" className="text-xs">
                burnTxHash
              </Label>
              <Input
                id="cctp-burn-tx-hash"
                placeholder="64 hex chars from the release tx"
                value={burnTxHash}
                onChange={(event) =>
                  setEditedHash(event.target.value.trim())
                }
                onClick={(event) => event.stopPropagation()}
              />
            </div>
            <div className="mt-3">
              {!valid ? (
                <p className="text-xs text-muted-foreground">
                  Paste the Stellar transaction hash of the CCTP burn.
                </p>
              ) : query.isLoading ? (
                <Skeleton className="h-5 w-28" />
              ) : query.error ? (
                <p className="text-xs text-destructive">
                  {query.error instanceof Error
                    ? query.error.message
                    : "Could not fetch attestation"}
                </p>
              ) : query.data ? (
                <AttestationResult
                  status={query.data.status}
                  forwardTxHash={query.data.forwardTxHash}
                  feeExecuted={query.data.feeExecuted}
                />
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const AttestationResult = ({
  status,
  forwardTxHash,
  feeExecuted,
}: {
  status: "pending" | "complete";
  forwardTxHash?: string;
  feeExecuted?: string;
}) => (
  <div className="flex flex-col gap-1.5">
    <Badge
      variant={status === "complete" ? "secondary" : "outline"}
      className="w-fit"
    >
      {status}
    </Badge>
    {forwardTxHash ? (
      <p className="break-all font-mono text-xs text-muted-foreground">
        Mint tx: {forwardTxHash}
      </p>
    ) : null}
    {feeExecuted ? (
      <p className="text-xs text-muted-foreground">Fee executed: {feeExecuted}</p>
    ) : null}
  </div>
);
