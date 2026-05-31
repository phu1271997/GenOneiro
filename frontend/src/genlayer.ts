import { createClient } from "genlayer-js";
import { studionet } from "genlayer-js/chains";
import { TransactionStatus } from "genlayer-js/types";

export const CONTRACT_ADDRESS = import.meta.env.VITE_GENLAYER_CONTRACT_ADDRESS as `0x${string}`;
export const GENLAYER_NETWORK = "studionet";

type TxReceipt = Record<string, unknown>;

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      selectedAddress?: string;
    };
  }
}

const readClient = createClient({ chain: studionet });

function createWriteClient(account: string) {
  return createClient({
    chain: studionet,
    account: account as `0x${string}`,
    provider: window.ethereum
  });
}

export async function connectWallet(): Promise<string> {
  if (!window.ethereum) {
    throw new Error("No injected wallet found. Install or enable MetaMask.");
  }
  const accounts = (await window.ethereum.request({
    method: "eth_requestAccounts"
  })) as string[];
  return accounts[0] ?? "";
}

export async function getConnectedAddress(): Promise<string> {
  if (!window.ethereum) return "";
  const accounts = (await window.ethereum.request({ method: "eth_accounts" })) as string[];
  return accounts[0] ?? "";
}

async function waitForFinality(hash: string): Promise<TxReceipt> {
  return readClient.waitForTransactionReceipt({
    hash: hash as never,
    status: TransactionStatus.FINALIZED
  });
}

async function writeContract(functionName: string, args: unknown[], value = "0"): Promise<TxReceipt> {
  if (!CONTRACT_ADDRESS) {
    throw new Error("Set VITE_GENLAYER_CONTRACT_ADDRESS in frontend/.env first.");
  }
  const account = await connectWallet();
  const writeClient = createWriteClient(account);
  await writeClient.connect(GENLAYER_NETWORK);
  const hash = await writeClient.writeContract({
    address: CONTRACT_ADDRESS,
    functionName,
    args: args as never[],
    value: BigInt(value || "0")
  });
  return waitForFinality(hash);
}

async function readContract<T>(functionName: string, args: unknown[] = []): Promise<T> {
  if (!CONTRACT_ADDRESS) {
    throw new Error("Set VITE_GENLAYER_CONTRACT_ADDRESS in frontend/.env first.");
  }
  return readClient.readContract({
    address: CONTRACT_ADDRESS,
    functionName,
    args: args as never[],
    stateStatus: "accepted"
  } as never) as Promise<T>;
}

export async function submitDream(
  dreamText: string,
  journalUrl: string,
  referenceUrlsJson: string,
  submitFee: string
): Promise<TxReceipt> {
  return writeContract("submit_dream", [dreamText, journalUrl, referenceUrlsJson], submitFee || "0");
}

export async function interpretDream(dreamId: string): Promise<TxReceipt> {
  return writeContract("interpret_dream", [dreamId]);
}

export async function verifyProphecy(nftId: string): Promise<TxReceipt> {
  return writeContract("verify_prophecy", [nftId]);
}

export async function transferProphecy(nftId: string, to: string): Promise<TxReceipt> {
  return writeContract("transfer_prophecy", [nftId, to]);
}

export const reads = {
  dreamStatus: (dreamId: string) => readContract<string>("get_dream_status", [dreamId]),
  dreamInterpretation: (dreamId: string) => readContract<string>("get_dream_interpretation", [dreamId]),
  dreamNft: (dreamId: string) => readContract<string>("get_dream_nft", [dreamId]),
  reminder: (dreamId: string) => readContract<string>("get_reminder", [dreamId]),
  nftOwner: (nftId: string) => readContract<string>("get_nft_owner", [nftId]),
  nftDream: (nftId: string) => readContract<string>("get_nft_dream", [nftId]),
  nftMeta: (nftId: string) => readContract<string>("get_nft_meta", [nftId]),
  nftFulfilled: (nftId: string) => readContract<string>("get_nft_fulfilled", [nftId]),
  points: (address: string) => readContract<string>("get_points", [address]),
  dreamCount: () => readContract<string>("get_dream_count"),
  nftCount: () => readContract<string>("get_nft_count")
};

export function extractReturnValue(receipt: TxReceipt): string {
  const candidates = [
    receipt.result,
    receipt.returnValue,
    receipt.data,
    (receipt.transaction as Record<string, unknown> | undefined)?.result
  ];
  const found = candidates.find((value) => value !== undefined && value !== null);
  return typeof found === "string" ? found : JSON.stringify(found ?? receipt);
}
