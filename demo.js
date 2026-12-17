// End-to-end demo on Stellar testnet:
// merchant creates invoice -> customer pays -> merchant verifies on-chain.
import * as StellarSdk from "@stellar/stellar-sdk";
import {
  createInvoice, paymentURI, fundWithFriendbot,
  getBalance, payInvoice, verifyInvoice,
} from "./src/invoice.js";

const merchant = StellarSdk.Keypair.random();
const customer = StellarSdk.Keypair.random();
console.log("Merchant:", merchant.publicKey());
console.log("Customer:", customer.publicKey());

console.log("\nFunding both accounts via Friendbot...");
await fundWithFriendbot(merchant.publicKey());
await fundWithFriendbot(customer.publicKey());
console.log("Merchant balance:", await getBalance(merchant.publicKey()), "XLM");
console.log("Customer balance:", await getBalance(customer.publicKey()), "XLM");

const invoice = createInvoice({
  destination: merchant.publicKey(),
  amount: "25.5",
  description: "Seat cover sample order",
});
console.log("\nInvoice created:", JSON.stringify(invoice, null, 2));
console.log("Payment link (SEP-0007):", paymentURI(invoice));

console.log("\nBefore payment, verify:", await verifyInvoice(invoice));

const hash = await payInvoice(customer, invoice);
console.log("\nCustomer paid. Transaction hash:", hash);
console.log("Explorer: https://stellar.expert/explorer/testnet/tx/" + hash);

console.log("\nAfter payment, verify:", await verifyInvoice(invoice));
console.log("Merchant balance now:", await getBalance(merchant.publicKey()), "XLM");
console.log("Customer balance now:", await getBalance(customer.publicKey()), "XLM");
