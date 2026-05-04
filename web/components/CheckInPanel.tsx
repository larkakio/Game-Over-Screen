"use client";

import { useState } from "react";
import {
  useAccount,
  useChainId,
  useSwitchChain,
  useWalletClient,
} from "wagmi";
import { base } from "wagmi/chains";
import { concat, encodeFunctionData, type Hex } from "viem";
import { checkInAbi, getCheckInAddress } from "@/lib/contracts/checkIn";
import { getCheckInDataSuffix } from "@/lib/builder/dataSuffix";

export function CheckInPanel() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { data: walletClient } = useWalletClient();
  const { switchChainAsync } = useSwitchChain();
  const [pending, setPending] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const contract = getCheckInAddress();
  const wrong = isConnected && chainId !== base.id;
  const disabled =
    !isConnected ||
    !contract ||
    !walletClient ||
    pending ||
    wrong;

  async function onCheckIn() {
    setErr(null);
    setOk(null);
    if (!walletClient || !address || !contract) return;
    const baseId = base.id;
    try {
      setPending(true);
      if (chainId !== baseId && switchChainAsync) {
        await switchChainAsync({ chainId: baseId });
      }
      const call = encodeFunctionData({
        abi: checkInAbi,
        functionName: "checkIn",
        args: [],
      });
      const suffix = getCheckInDataSuffix();
      const data: Hex = suffix ? concat([call, suffix]) : call;
      const hash = await walletClient.sendTransaction({
        chain: base,
        account: address,
        to: contract,
        data,
        value: BigInt(0),
      });
      setOk(`Sent · ${hash.slice(0, 10)}…`);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Transaction failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="border-t border-cyan-500/25 bg-black/50 px-3 py-3 backdrop-blur-md">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-[family-name:var(--font-orbitron)] text-[10px] tracking-[0.25em] text-cyan-500/80">
            ON-CHAIN CHECK-IN
          </p>
          <p className="text-[10px] text-white/40">
            Once per day on Base · Gas only (no fee)
          </p>
        </div>
        <button
          type="button"
          onClick={onCheckIn}
          disabled={disabled}
          className="shrink-0 rounded border border-lime-400/50 bg-lime-500/10 px-4 py-2 font-mono text-xs uppercase tracking-widest text-lime-200 shadow-[0_0_16px_rgba(184,255,0,0.15)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {pending ? "Signing…" : "Check in"}
        </button>
      </div>
      {!contract ? (
        <p className="mt-2 text-[10px] text-amber-400/90">
          Set NEXT_PUBLIC_CHECK_IN_CONTRACT_ADDRESS after deployment.
        </p>
      ) : null}
      {err ? (
        <p className="mt-2 font-mono text-[10px] text-red-400">{err}</p>
      ) : null}
      {ok ? (
        <p className="mt-2 font-mono text-[10px] text-lime-400/90">{ok}</p>
      ) : null}
    </div>
  );
}
