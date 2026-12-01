"use client";

import { useWatch, type UseFormReturn } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FieldGroup } from "@/components/ui/field";
import type { OperateLabFormValues } from "@/features/escrow-lab/schemas/operate.schema";
import {
  CCTP_DESTINATION_DOMAINS,
  cctpRecipientPlaceholder,
  getCctpDomainLabel,
  isCctpDestinationDomain,
  isValidCctpRecipientAddress,
} from "@/features/escrow-lab/helpers/cctp.helper";
import { gateAction } from "@/features/escrow-lab/helpers/gating.helper";
import { useCctpFeeQuote } from "@/features/escrow-lab/hooks/useEscrowReads";
import {
  ActionCard,
  gateReason,
} from "@/features/escrow-lab/ui/operate/ActionCard";
import { OperateCctpAttestation } from "@/features/escrow-lab/ui/operate/OperateCctpAttestation";
import { toast } from "sonner";
import type { CctpDestinationDomain, EscrowSummary, LabWriteAction } from "@/types";

interface OperateCctpActionsProps {
  form: UseFormReturn<OperateLabFormValues>;
  escrow: EscrowSummary;
  walletAddress: string | null;
  selected: number[];
  isPending: boolean;
  lastReleaseTxHash?: string;
  onRun: (action: LabWriteAction, payload: unknown) => Promise<void>;
}

export const OperateCctpActions = ({
  form,
  escrow,
  walletAddress,
  selected,
  isPending,
  lastReleaseTxHash,
  onRun,
}: OperateCctpActionsProps) => {
  const domainValue = useWatch({
    control: form.control,
    name: "cctpDestinationDomain",
  });
  const domain: CctpDestinationDomain | null = isCctpDestinationDomain(
    domainValue,
  )
    ? domainValue
    : null;
  const feeQuote = useCctpFeeQuote(domain);
  const g = (action: LabWriteAction) =>
    gateReason(
      gateAction(escrow, walletAddress, action, {
        milestoneIndexes: selected,
      }),
    );

  return (
    <>
      <ActionCard
        title="Set Cross-Chain Destination"
        description="Receiver-only. Release then burns USDC on Stellar and Circle mints on the destination chain."
        action="set-cross-chain-destination"
        roles={["receiver"]}
        loading={isPending}
        disabledReason={g("set-cross-chain-destination")}
        onSubmit={async () => {
          const destinationDomain = form.getValues("cctpDestinationDomain");
          const recipientAddress = form.getValues("cctpRecipientAddress");
          if (!isValidCctpRecipientAddress(destinationDomain, recipientAddress)) {
            form.setError("cctpRecipientAddress", {
              message:
                destinationDomain === 5
                  ? "Solana recipient must be a base58 wallet address"
                  : "Recipient must be an EVM address (0x…)",
            });
            toast.error("Check the destination recipient address");
            return;
          }
          await onRun("set-cross-chain-destination", {
            contractId: escrow.contractId,
            receiver: walletAddress,
            destinationDomain,
            recipientAddress: recipientAddress.trim(),
            ...(escrow.type === "multi-release"
              ? { milestoneIndex: selected[0] }
              : {}),
          });
        }}
      >
        <FieldGroup className="gap-3">
          <FormField
            control={form.control}
            name="cctpDestinationDomain"
            render={({ field }) => (
              <FormItem>
                <FormLabel required>Destination</FormLabel>
                <Select
                  value={String(field.value)}
                  onValueChange={(value) => {
                    const parsed = Number(value);
                    if (isCctpDestinationDomain(parsed)) {
                      field.onChange(parsed);
                    }
                  }}
                >
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {CCTP_DESTINATION_DOMAINS.map((item) => (
                      <SelectItem key={item} value={String(item)}>
                        {getCctpDomainLabel(item)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="cctpRecipientAddress"
            render={({ field }) => (
              <FormItem>
                <FormLabel required>Recipient</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder={cctpRecipientPlaceholder(domainValue)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <p className="text-xs text-muted-foreground">
            {feeQuote.isLoading
              ? "Fetching forwarding fee…"
              : feeQuote.data
                ? `Estimated forwarding fee: ${feeQuote.data.estimatedFeeUsdc} USDC (snapshot, not locked).`
                : "Forwarding fee unavailable for this route."}
          </p>
        </FieldGroup>
      </ActionCard>

      <ActionCard
        title="Clear Cross-Chain Destination"
        description="Receiver-only. The next release pays on Stellar again."
        action="clear-cross-chain-destination"
        roles={["receiver"]}
        loading={isPending}
        disabledReason={g("clear-cross-chain-destination")}
        onSubmit={async () => {
          await onRun("clear-cross-chain-destination", {
            contractId: escrow.contractId,
            receiver: walletAddress,
            ...(escrow.type === "multi-release"
              ? { milestoneIndex: selected[0] }
              : {}),
          });
        }}
      />

      <OperateCctpAttestation initialBurnTxHash={lastReleaseTxHash} />
    </>
  );
};
