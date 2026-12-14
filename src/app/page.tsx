/**
 * @fileoverview Nodoubtz Ethereum Ecosystem Portal
 * @author Shannon Joy Fletcher
 *
 * I built this interactive Ethereum portal to monitor live Mainnet telemetry,
 * inspect Layer 2 rollup specs, and validate connected infrastructure cleanly.
 */
"use client";

import React, { useEffect, useState } from "react";
import { Activity, Cpu, Database, ExternalLink, Layers, RefreshCw, ShieldCheck } from "lucide-react";

interface HealthData {
  ok: boolean;
  network: string;
  rpcStatus: "online" | "degraded";
  blockNumber: string | null;
  gasPriceGwei: string | null;
  integrations: {
    supabaseConfigured: boolean;
    postgresConfigured: boolean;
  };
  checkedAt: string;
}

const L2_NETWORKS = [
  { name: "Base", chainId: 8453, stack: "OP Stack", settlement: "Ethereum L1", explorer: "https://basescan.org" },
  { name: "Arbitrum One", chainId: 42161, stack: "Nitro Optimistic", settlement: "Ethereum L1", explorer: "https://arbiscan.io" },
  { name: "OP Mainnet", chainId: 10, stack: "OP Stack", settlement: "Ethereum L1", explorer: "https://optimistic.etherscan.io" },
  { name: "zkSync Era", chainId: 324, stack: "ZK Rollup", settlement: "Ethereum L1", explorer: "https://explorer.zksync.io" }
];

export default function EthereumPortalPage() {
  const [health, setHealth] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(true);
  const [addressQuery, setAddressQuery] = useState("0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045");
  const [addressValid, setAddressValid] = useState(true);

  const loadHealth = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      if (res.ok) {
        setHealth(await res.json());
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadHealth();
  }, []);

  const handleAddressChange = (val: string) => {
    setAddressQuery(val);
    setAddressValid(/^0x[a-fA-F0-9]{40}$/.test(val.trim()));
  };

  return (
    <main className="min-h-screen bg-[#090b10] text-zinc-100">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <header className="flex flex-col gap-6 border-b border-zinc-800/80 pb-8 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-400">
              Tanker187 / Ethereum Infrastructure
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Ethereum Mainnet & Rollup Portal
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-zinc-400">
              Clean Next.js 15 portal tracking live Ethereum block production, gas fees, Layer 2 settlement layers,
              and Supabase/Postgres deployment readiness.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadHealth()}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-zinc-100 transition hover:border-indigo-500 hover:bg-zinc-800"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin text-indigo-400" : "text-zinc-400"}`} />
            Refresh Telemetry
          </button>
        </header>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-5">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-400">
              <span>Mainnet Block</span>
              <Activity className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-3 text-2xl font-semibold text-white">
              {health?.blockNumber ? `#${health.blockNumber}` : loading ? "Loading..." : "Unavailable"}
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              RPC: {health?.rpcStatus === "online" ? "Connected" : "Degraded"}
            </p>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-5">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-400">
              <span>Gas Price</span>
              <Cpu className="h-4 w-4 text-indigo-400" />
            </div>
            <p className="mt-3 text-2xl font-semibold text-white">
              {health?.gasPriceGwei ? `${health.gasPriceGwei} Gwei` : loading ? "Loading..." : "—"}
            </p>
            <p className="mt-1 text-xs text-zinc-500">Live base + priority fee</p>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-5">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-400">
              <span>Supabase Link</span>
              <ShieldCheck className="h-4 w-4 text-cyan-400" />
            </div>
            <p className="mt-3 text-2xl font-semibold text-white">
              {health?.integrations.supabaseConfigured ? "Configured" : "Pending"}
            </p>
            <p className="mt-1 text-xs text-zinc-500">Environment binding check</p>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-5">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-400">
              <span>Postgres Pool</span>
              <Database className="h-4 w-4 text-amber-400" />
            </div>
            <p className="mt-3 text-2xl font-semibold text-white">
              {health?.integrations.postgresConfigured ? "Configured" : "Pending"}
            </p>
            <p className="mt-1 text-xs text-zinc-500">Server-side connection string</p>
          </div>
        </section>

        <section className="mt-10 grid gap-6 lg:grid-cols-3">
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-6 lg:col-span-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Layers className="h-4 w-4 text-indigo-400" />
              Ethereum Layer 2 Ecosystem
            </div>
            <div className="mt-4 divide-y divide-zinc-800/80">
              {L2_NETWORKS.map((net) => (
                <div key={net.chainId} className="flex items-center justify-between py-3.5 text-sm">
                  <div>
                    <p className="font-medium text-zinc-100">{net.name}</p>
                    <p className="text-xs text-zinc-500">
                      Chain ID {net.chainId} • {net.stack} • {net.settlement}
                    </p>
                  </div>
                  <a
                    href={net.explorer}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-400 hover:text-indigo-300"
                  >
                    Explorer <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-6">
            <h2 className="text-sm font-semibold text-white">Quick Address Inspector</h2>
            <p className="mt-1 text-xs text-zinc-400">
              Validate an Ethereum EVM checksum/hex address and open it directly on Etherscan.
            </p>
            <input
              type="text"
              value={addressQuery}
              onChange={(e) => handleAddressChange(e.target.value)}
              placeholder="0x..."
              className="mt-4 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 font-mono text-xs text-zinc-100 focus:border-indigo-500 focus:outline-none"
            />
            <div className="mt-3 flex items-center justify-between text-xs">
              <span className={addressValid ? "text-emerald-400" : "text-rose-400"}>
                {addressValid ? "Valid 20-byte EVM address" : "Invalid 0x address format"}
              </span>
              {addressValid && (
                <a
                  href={`https://etherscan.io/address/${addressQuery.trim()}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-indigo-400 hover:text-indigo-300"
                >
                  Etherscan <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
