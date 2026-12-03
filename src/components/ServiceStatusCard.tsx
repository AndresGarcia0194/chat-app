import { Activity, CheckCircle2, AlertTriangle, XCircle, Globe, Clock } from "lucide-react";
import { ServiceStatusToolResult } from "@/types/chat";
import { cn } from "@/lib/utils";

interface ServiceStatusCardProps {
  data: ServiceStatusToolResult;
}

export function ServiceStatusCard({ data }: ServiceStatusCardProps) {
  const statusConfig = {
    Operativo: {
      badgeClass: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
      Icon: CheckCircle2,
    },
    Degradado: {
      badgeClass: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
      Icon: AlertTriangle,
    },
    Caído: {
      badgeClass: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30",
      Icon: XCircle,
    },
  }[data.status];

  const StatusIcon = statusConfig.Icon;

  return (
    <div className="mt-2 w-full rounded-xl border bg-card p-3.5 text-card-foreground shadow-xs">
      <div className="flex items-center justify-between gap-2 border-b pb-2.5">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary shrink-0" />
          <span className="font-semibold text-sm">{data.serviceName}</span>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
            statusConfig.badgeClass
          )}
        >
          <StatusIcon className="h-3.5 w-3.5" />
          {data.status}
        </span>
      </div>

      <div className="mt-2.5 grid grid-cols-3 gap-2 text-xs">
        <div className="rounded-lg bg-muted/60 p-2">
          <span className="block text-[11px] text-muted-foreground">Latencia</span>
          <span className="font-mono font-semibold">{data.latencyMs} ms</span>
        </div>
        <div className="rounded-lg bg-muted/60 p-2">
          <span className="block text-[11px] text-muted-foreground">Uptime</span>
          <span className="font-mono font-semibold">{data.uptime}</span>
        </div>
        <div className="rounded-lg bg-muted/60 p-2">
          <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <Globe className="h-3 w-3" /> Región
          </span>
          <span className="font-semibold truncate block">{data.region}</span>
        </div>
      </div>

      <p className="mt-2.5 text-xs text-muted-foreground leading-relaxed">
        {data.incidentNote}
      </p>

      <div className="mt-2 flex items-center gap-1 text-[10px] text-muted-foreground/80">
        <Clock className="h-3 w-3" />
        <span>Diagnóstico ejecutado: {data.checkedAt}</span>
      </div>
    </div>
  );
}