// Made by Hexo
import { useEffect, useState } from "react";
import { cn } from "../../lib/cn";

interface NetworkIP {
  ip: string | null;
}

/** Fetches and displays the machine's local network IP. Shows nothing on error or no IP. */
export function NetworkIP({ className }: { className?: string }) {
  const [ip, setIp] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let mounted = true;

    fetch("/api/network/ip")
      .then((res) => {
        if (!res.ok) throw new Error("Network endpoint unavailable");
        return res.json() as Promise<NetworkIP>;
      })
      .then((data) => {
        if (mounted) setIp(data.ip);
      })
      .catch(() => {
        if (mounted) setError(true);
      });

    return () => {
      mounted = false;
    };
  }, []);

  if (error || !ip) return null;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-0.5 text-xs font-medium text-success",
        className,
      )}
      title="Acesso pela rede local"
    >
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
      </span>
      {ip}
    </span>
  );
}
