"use client";

import { Trash2Icon } from "lucide-react";
import type { UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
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
import {
  CCTP_DESTINATION_DOMAINS,
  cctpRecipientPlaceholder,
  getCctpDomainLabel,
  isCctpDestinationDomain,
} from "@/features/escrow-lab/helpers/cctp.helper";
import type { OperateLabFormValues } from "@/features/escrow-lab/schemas/operate.schema";

export type DistributionFieldName =
  | "distributions"
  | "withdrawDistributions";

interface DistributionRowFieldsProps {
  form: UseFormReturn<OperateLabFormValues>;
  name: DistributionFieldName;
  index: number;
  canRemove: boolean;
  onRemove: () => void;
}

export const DistributionRowFields = ({
  form,
  name,
  index,
  canRemove,
  onRemove,
}: DistributionRowFieldsProps) => {
  const channel = form.watch(`${name}.${index}.channel`);
  const destinationDomain = form.watch(`${name}.${index}.destinationDomain`);

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border/70 p-3">
      <div className="grid gap-3 sm:grid-cols-[9.5rem_minmax(0,1fr)_auto] sm:items-end">
        <FormField
          control={form.control}
          name={`${name}.${index}.channel`}
          render={({ field }) => (
            <FormItem>
              <FormLabel required>Payout</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="stellar">Stellar</SelectItem>
                  <SelectItem value="cross-chain">Cross-chain</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`${name}.${index}.amount`}
          render={({ field }) => (
            <FormItem>
              <FormLabel required>Amount</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="number"
                  min={0}
                  step="any"
                  value={Number.isFinite(field.value) ? field.value : 0}
                  onChange={(event) => {
                    const next = Number(event.target.value);
                    field.onChange(Number.isFinite(next) ? next : 0);
                  }}
                  placeholder="0"
                  className="tabular-nums"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          disabled={!canRemove}
          aria-label={`Remove distribution ${index + 1}`}
          onClick={onRemove}
        >
          <Trash2Icon className="size-4" />
        </Button>
      </div>

      {channel === "stellar" ? (
        <FormField
          control={form.control}
          name={`${name}.${index}.address`}
          render={({ field }) => (
            <FormItem>
              <FormLabel required>Wallet</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  value={field.value}
                  placeholder="G…"
                  autoComplete="off"
                  spellCheck={false}
                  className="font-mono text-xs"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)]">
          <FormField
            control={form.control}
            name={`${name}.${index}.destinationDomain`}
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
            name={`${name}.${index}.recipientAddress`}
            render={({ field }) => (
              <FormItem>
                <FormLabel required>Recipient</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder={cctpRecipientPlaceholder(destinationDomain)}
                    autoComplete="off"
                    spellCheck={false}
                    className="font-mono text-xs"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      )}
    </div>
  );
};
