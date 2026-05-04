import { Attribution } from "ox/erc8021";
import type { Hex } from "viem";

/**
 * ERC-8021 attribution suffix for check-in calldata.
 * Prefer NEXT_PUBLIC_BUILDER_CODE (bc_…) via ox; or explicit hex override.
 */
export function getCheckInDataSuffix(): Hex | undefined {
  const raw = process.env.NEXT_PUBLIC_BUILDER_CODE_SUFFIX;
  if (raw?.startsWith("0x") && raw.length > 2) {
    return raw as Hex;
  }
  const code = process.env.NEXT_PUBLIC_BUILDER_CODE?.trim();
  if (!code) return undefined;
  return Attribution.toDataSuffix({ codes: [code] });
}
