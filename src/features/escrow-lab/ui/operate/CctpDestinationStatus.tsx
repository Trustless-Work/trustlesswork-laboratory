"use client";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getCctpDomainLabel } from "@/features/escrow-lab/helpers/cctp.helper";
import { useCrossChainDestination } from "@/features/escrow-lab/hooks/useEscrowReads";
import { LabApiError } from "@/features/escrow-lab/services/lab-api.service";
import { truncateMiddle } from "@/helpers/truncate-middle.helper";
import type { EscrowType } from "@/types";

interface CctpDestinationStatusProps {
  contractId: string;
  type: EscrowType;
  milestoneIndex?: number;
  compact?: boolean;
}

export const CctpDestinationStatus = ({
  contractId,
  type,
  milestoneIndex,
  compact = false,
}: CctpDestinationStatusProps) => {
  const query = useCrossChainDestination(contractId, type, milestoneIndex);

  if (query.isLoading) {
    return <Skeleton className={compact ? "h-4 w-24" : "h-5 w-32"} />;
  }

  const unsupported =
    query.error instanceof LabApiError &&
    query.error.code === "CCTP_NOT_SUPPORTED_BY_ESCROW";

  if (unsupported) {
    return (
      <Badge variant="outline" className="w-fit">
        Stellar payout
      </Badge>
    );
  }

  if (query.error) {
    return (
      <Badge variant="outline" className="w-fit">
        Unavailable
      </Badge>
    );
  }

  if (!query.data) {
    return (
      <Badge variant="outline" className="w-fit">
        Stellar payout
      </Badge>
    );
  }

  return (
    <div className="flex min-w-0 flex-col items-start gap-1">
      <Badge variant="secondary" className="w-fit">
        {getCctpDomainLabel(query.data.destinationDomain)}
      </Badge>
      <span className="font-mono text-xs text-muted-foreground">
        {truncateMiddle(query.data.recipient, compact ? 10 : 14)}
      </span>
    </div>
  );
};
