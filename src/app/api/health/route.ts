/**
 * @fileoverview Ethereum & Infrastructure Health Endpoint
 * @author Shannon Joy Fletcher
 *
 * I implemented this route handler to inspect live Ethereum JSON-RPC block state
 * and verify configured Vercel Postgres/Supabase bindings without exposing secret values.
 */
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  let blockNumber: string | null = null;
  let gasPriceGwei: string | null = null;
  let rpcStatus: "online" | "degraded" = "degraded";

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const [blockRes, gasRes] = await Promise.all([
      fetch("https://ethereum-rpc.publicnode.com", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_blockNumber", params: [] }),
        signal: controller.signal
      }),
      fetch("https://ethereum-rpc.publicnode.com", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "eth_gasPrice", params: [] }),
        signal: controller.signal
      })
    ]);
    clearTimeout(timer);

    if (blockRes.ok) {
      const b = await blockRes.json();
      if (b?.result) {
        blockNumber = parseInt(b.result, 16).toLocaleString("en-US");
        rpcStatus = "online";
      }
    }
    if (gasRes.ok) {
      const g = await gasRes.json();
      if (g?.result) {
        const wei = BigInt(g.result);
        const gwei = Number(wei) / 1e9;
        gasPriceGwei = gwei.toFixed(2);
      }
    }
  } catch {
    rpcStatus = "degraded";
  }

  return NextResponse.json({
    ok: true,
    network: "Ethereum Mainnet (Chain ID 1)",
    rpcStatus,
    blockNumber,
    gasPriceGwei,
    integrations: {
      supabaseConfigured: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL),
      postgresConfigured: Boolean(process.env.POSTGRES_URL || process.env.POSTGRES_PRISMA_URL)
    },
    checkedAt: new Date().toISOString()
  });
}
