# StellarPay Link 💸

**Invoice payment links on Stellar: create an invoice, share one link, get paid in XLM, verify on-chain — no bank account, no card processor, settlement in ~5 seconds.**

Built for **Stellar Hacks: Full Orbit** (DoraHacks). Runs on Stellar **testnet**.

## The problem

Small exporters and freelancers selling across borders wait days for wire transfers and lose 3–7% to fees and FX spreads. A buyer in another country often can't pay at all without a card or a local bank account.

## What it does

1. **Merchant creates an invoice** — destination account, amount, description. The app assigns a unique invoice ID (`INV-XXXXXXXX`) used as the transaction memo.
2. **Share one payment link** — a [SEP-0007](https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0007.md) URI (`web+stellar:pay?...`) that any Stellar wallet can open with amount and memo pre-filled.
3. **Customer pays** in XLM on Stellar.
4. **Merchant verifies on-chain** — the app scans Horizon for a payment to the merchant matching the amount + invoice memo, and returns the transaction hash as proof. No webhooks, no trusted server: the ledger is the receipt.

## Who it's for

Cross-border micro-merchants, freelancers, and exporters who need a shareable "pay me" link with instant, verifiable settlement — e.g. a factory taking a sample-order payment from an overseas buyer.

## How to run

### CLI demo (full flow, real testnet transactions)

```bash
npm install
npm run demo
```

This creates merchant + customer accounts, funds both via Friendbot, creates an invoice, pays it, and verifies the payment on-chain.

### Web UI

Open `index.html` in a browser (or serve the folder with any static server). Generate test accounts, create an invoice, pay it, verify — all against testnet Horizon.

## Proof it runs (testnet)

- Payment transaction: [`10e3af2903a8d26f0458afddcb14dcb5c2bc59985370dd954ba1a4c3f76ffe1c`](https://stellar.expert/explorer/testnet/tx/10e3af2903a8d26f0458afddcb14dcb5c2bc59985370dd954ba1a4c3f76ffe1c)
- Merchant: `GDVM6AT76BXVT7K5FZF6OM7ED73AEMRJLGFKHIWERHX5QEJNKYVWVJQR` (10,000 → 10,025.5 XLM)
- Customer: `GCMTZR6ATBHPO4GPZQMPA6MFJOHJ6DLS37OSB7LHIWS7GCSKGOXVZK4O` (10,000 → 9,974.49999 XLM)
- Invoice `INV-18D33677`, 25.5 XLM, verified via memo match on Horizon.

## Project structure

```
src/invoice.js   Core logic: createInvoice, paymentURI (SEP-0007),
                 fundWithFriendbot, getBalance, payInvoice, verifyInvoice
demo.js          End-to-end testnet demo (merchant → invoice → pay → verify)
index.html       Browser demo UI (Stellar JS SDK via CDN)
```

## Tech

- [@stellar/stellar-sdk](https://www.npmjs.com/package/@stellar/stellar-sdk) (JS)
- Horizon testnet API (`horizon-testnet.stellar.org`), Friendbot for funding
- SEP-0007 payment URIs for wallet compatibility

## Roadmap

- USDC invoices via Stellar anchors (stable value for merchants)
- QR code rendering of the payment link for in-person sales
- Mainnet switch + merchant dashboard with invoice history
- Path payments so buyers can pay in any asset, merchants receive USDC

## License

MIT
