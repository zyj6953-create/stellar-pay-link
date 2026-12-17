// StellarPay Link — core invoice logic (Stellar testnet)
import * as StellarSdk from "@stellar/stellar-sdk";
import { randomBytes } from "node:crypto";

export const HORIZON_URL = "https://horizon-testnet.stellar.org";
export const server = new StellarSdk.Horizon.Server(HORIZON_URL);

/** Create an invoice: a payment request identified by a unique memo. */
export function createInvoice({ destination, amount, description = "" }) {
  if (!StellarSdk.StrKey.isValidEd25519PublicKey(destination))
    throw new Error("Invalid destination public key");
  const amt = Number(amount);
  if (!Number.isFinite(amt) || amt <= 0) throw new Error("Amount must be positive");
  // Memo text is limited to 28 bytes; "INV-" + 8 hex chars fits easily.
  const id = "INV-" + randomBytes(4).toString("hex").toUpperCase();
  return {
    id,
    destination,
    amount: amt.toFixed(7).replace(/0+$/, "").replace(/\.$/, ".0"),
    asset: "XLM",
    description,
    memo: id,
    createdAt: new Date().toISOString(),
  };
}

/** SEP-0007 payment URI — any Stellar wallet can open this to pay. */
export function paymentURI(invoice) {
  const p = new URLSearchParams({
    destination: invoice.destination,
    amount: invoice.amount,
    memo: invoice.memo,
    memo_type: "MEMO_TEXT",
    msg: invoice.description || `Pay invoice ${invoice.id}`,
  });
  return `web+stellar:pay?${p.toString()}`;
}

/** Fund a fresh testnet account via Friendbot. */
export async function fundWithFriendbot(publicKey) {
  const res = await fetch(
    `https://friendbot.stellar.org/?addr=${encodeURIComponent(publicKey)}`
  );
  if (!res.ok) throw new Error(`Friendbot failed: HTTP ${res.status}`);
  return res.json();
}

export async function getBalance(publicKey) {
  const account = await server.loadAccount(publicKey);
  const native = account.balances.find((b) => b.asset_type === "native");
  return native ? native.balance : "0";
}

/** Pay an invoice from a funded keypair. Returns the transaction hash. */
export async function payInvoice(payerKeypair, invoice) {
  const account = await server.loadAccount(payerKeypair.publicKey());
  const tx = new StellarSdk.TransactionBuilder(account, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase: StellarSdk.Networks.TESTNET,
  })
    .addOperation(
      StellarSdk.Operation.payment({
        destination: invoice.destination,
        asset: StellarSdk.Asset.native(),
        amount: invoice.amount,
      })
    )
    .addMemo(StellarSdk.Memo.text(invoice.memo))
    .setTimeout(60)
    .build();
  tx.sign(payerKeypair);
  const result = await server.submitTransaction(tx);
  return result.hash;
}

/**
 * Verify an invoice was paid: scan recent payments to the destination
 * and match amount + memo. Returns the matching payment or null.
 */
export async function verifyInvoice(invoice, { limit = 50 } = {}) {
  const page = await server
    .payments()
    .forAccount(invoice.destination)
    .order("desc")
    .limit(limit)
    .call();
  for (const p of page.records) {
    if (p.type !== "payment" || p.to !== invoice.destination) continue;
    if (Number(p.amount) !== Number(invoice.amount)) continue;
    const tx = await p.transaction();
    if (tx.memo === invoice.memo) {
      return { paid: true, hash: tx.hash, from: p.from, amount: p.amount, at: tx.created_at };
    }
  }
  return { paid: false };
}
