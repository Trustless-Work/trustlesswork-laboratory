"use client";

import { PlusIcon } from "lucide-react";
import { useEffect, useRef } from "react";
import { useFieldArray, type UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  amountsEqual,
  formatAmount,
  sumDistributions,
} from "@/features/escrow-lab/helpers/amount.helper";
import {
  createEmptyDistributionRow,
  getWithdrawAllocationStatus,
  isDistributionRowComplete,
} from "@/features/escrow-lab/helpers/distribution.helper";
import { MAX_CROSS_CHAIN_DISTRIBUTIONS } from "@/features/escrow-lab/helpers/cctp.helper";
import type { OperateLabFormValues } from "@/features/escrow-lab/schemas/operate.schema";
import {
  DistributionRowFields,
  type DistributionFieldName,
} from "@/features/escrow-lab/ui/operate/DistributionRowFields";
import { cn } from "@/lib/utils";

const MAX_DISTRIBUTION_ROWS = 50;

interface DistributionRowsFieldsProps {
  form: UseFormReturn<OperateLabFormValues>;
  name: DistributionFieldName;
  balance?: number;
  assetSymbol?: string;
  showAllocationStatus?: boolean;
  helperText: string;
}

export const DistributionRowsFields = ({
  form,
  name,
  balance = 0,
  assetSymbol = "USDC",
  showAllocationStatus = false,
  helperText,
}: DistributionRowsFieldsProps) => {
  const previousBalance = useRef<number | null>(null);
  const rows = useFieldArray({
    control: form.control,
    name,
  });
  const watched = form.watch(name);
  const allocated = sumDistributions(
    watched.map((row) => ({ amount: Number(row.amount) || 0 })),
  );
  const matched = amountsEqual(allocated, balance);
  const over = allocated > balance + 1e-6;
  const incomplete = watched.some((row) => !isDistributionRowComplete(row));
  const crossChainCount = watched.filter(
    (row) => row.channel === "cross-chain",
  ).length;
  const leftover = Math.max(0, balance - allocated);

  useEffect(() => {
    if (!showAllocationStatus) return;

    const current = form.getValues(name);
    const onlyDefaultRow =
      current.length === 1 &&
      current[0]?.channel === "stellar" &&
      current[0]?.address.trim() === "" &&
      current[0]?.recipientAddress.trim() === "";
    const amount = current[0]?.amount ?? 0;
    const stillDefault =
      onlyDefaultRow &&
      (amount === 0 ||
        (previousBalance.current !== null &&
          amountsEqual(amount, previousBalance.current)));

    if (stillDefault && balance > 0) {
      form.setValue(`${name}.0.amount`, balance, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }

    previousBalance.current = balance;
  }, [balance, form, name, showAllocationStatus]);

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs leading-relaxed text-muted-foreground">
        {helperText}
      </p>
      {rows.fields.map((row, index) => (
        <DistributionRowFields
          key={row.id}
          form={form}
          name={name}
          index={index}
          canRemove={rows.fields.length > 1}
          onRemove={() => rows.remove(index)}
        />
      ))}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={rows.fields.length >= MAX_DISTRIBUTION_ROWS}
          onClick={() =>
            rows.append(
              createEmptyDistributionRow(showAllocationStatus ? leftover : 0),
            )
          }
        >
          <PlusIcon data-icon="inline-start" />
          Add payout
        </Button>
        {showAllocationStatus ? (
          <p
            className={cn(
              "text-xs tabular-nums",
              matched && !incomplete
                ? "text-muted-foreground"
                : "text-destructive",
            )}
          >
            {getWithdrawAllocationStatus({
              allocated,
              balance,
              assetSymbol,
              incomplete,
              over,
            })}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground tabular-nums">
            {crossChainCount}/{MAX_CROSS_CHAIN_DISTRIBUTIONS} cross-chain
          </p>
        )}
      </div>
      {showAllocationStatus && crossChainCount > 0 ? (
        <p className="text-xs text-muted-foreground tabular-nums">
          {crossChainCount}/{MAX_CROSS_CHAIN_DISTRIBUTIONS} cross-chain
        </p>
      ) : null}
    </div>
  );
};
