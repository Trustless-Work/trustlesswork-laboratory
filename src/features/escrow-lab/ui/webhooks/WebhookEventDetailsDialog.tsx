"use client";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/shared/CopyButton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { JsonCodeBlock } from "@/components/shared/JsonCodeBlock";
import { stringifyConsoleJson } from "@/features/escrow-lab/helpers/console-display.helper";
import { formatConsoleTimestamp } from "@/features/escrow-lab/helpers/console-display.helper";
import type { WebhookInboxEvent } from "@/features/escrow-lab/types/webhook-event.types";

interface WebhookEventDetailsDialogProps {
  event: WebhookInboxEvent | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const WebhookEventDetailsDialog = ({
  event,
  open,
  onOpenChange,
}: WebhookEventDetailsDialogProps) => {
  if (!event) return null;

  const payload = stringifyConsoleJson(event.payload);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[min(36rem,85vh)] w-full max-w-[calc(100%-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
        <DialogHeader className="shrink-0 gap-1.5 border-b border-border px-4 pt-4 pb-3 pr-12 sm:px-5 sm:pt-5 sm:pr-14">
          <DialogTitle>{event.type}</DialogTitle>
          <DialogDescription>
            {event.id} · {formatConsoleTimestamp(event.receivedAt)}
          </DialogDescription>
        </DialogHeader>
        <div className="flex shrink-0 items-center justify-end border-b border-border px-4 py-2.5 sm:px-5">
          <CopyButton value={payload} label="Payload copied" />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <JsonCodeBlock value={event.payload} />
        </div>
        <DialogFooter className="z-10 mx-0 mb-0 shrink-0 rounded-b-xl">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
