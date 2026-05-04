"use client";

import { useState } from "react";
import {
  useAccount,
  useChainId,
  useConnect,
  useDisconnect,
  useSwitchChain,
} from "wagmi";
import { base } from "wagmi/chains";

export function WalletBar() {
  const { address, isConnected, status } = useAccount();
  const chainId = useChainId();
  const { connect, connectors, isPending: connectBusy, error: connectError } =
    useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain, isPending: switchBusy } = useSwitchChain();
  const [open, setOpen] = useState(false);

  const wrong = isConnected && chainId !== base.id;
  const short =
    address && `${address.slice(0, 6)}…${address.slice(-4)}`;

  return (
    <div className="relative z-30 border-b border-cyan-500/30 bg-black/40 px-3 py-2 backdrop-blur-md">
      {wrong ? (
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded border border-fuchsia-500/60 bg-fuchsia-950/40 px-2 py-1.5 text-xs text-fuchsia-100">
          <span>Wrong network — switch to Base.</span>
          <button
            type="button"
            className="rounded bg-cyan-500/20 px-2 py-0.5 font-mono text-cyan-300"
            disabled={switchBusy}
            onClick={() => switchChain({ chainId: base.id })}
          >
            {switchBusy ? "…" : "Switch to Base"}
          </button>
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-2">
        <span className="font-[family-name:var(--font-orbitron)] text-xs tracking-[0.2em] text-cyan-400/90">
          MATRIX LINK
        </span>
        {isConnected && short ? (
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-lime-300/90">{short}</span>
            <button
              type="button"
              onClick={() => disconnect()}
              className="text-[11px] text-fuchsia-400 underline-offset-2 hover:underline"
            >
              Disconnect
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            disabled={connectBusy || status === "connecting"}
            className="rounded-sm border border-cyan-400/60 bg-cyan-500/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-cyan-200 shadow-[0_0_12px_rgba(0,240,255,0.35)] animate-neon-pulse"
          >
            {connectBusy || status === "connecting"
              ? "Connecting…"
              : "Connect wallet"}
          </button>
        )}
      </div>

      {connectError ? (
        <p className="mt-1 text-[10px] text-red-400">{connectError.message}</p>
      ) : null}

      {open && !isConnected ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal
          onClick={() => setOpen(false)}
        >
          <div
            className="max-h-[70vh] w-full max-w-sm overflow-auto rounded-t-xl border border-cyan-500/40 bg-[#0a0514] p-4 shadow-[0_0_40px_rgba(255,0,170,0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="mb-3 text-center font-[family-name:var(--font-orbitron)] text-sm text-cyan-200">
              Choose wallet
            </p>
            <ul className="flex flex-col gap-2">
              {connectors.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    className="w-full rounded border border-white/10 bg-white/5 px-3 py-2.5 text-left text-sm text-white/90 hover:border-cyan-500/50"
                    onClick={() => {
                      connect({ connector: c, chainId: base.id });
                      setOpen(false);
                    }}
                  >
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="mt-3 w-full py-2 text-sm text-white/50"
              onClick={() => setOpen(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
