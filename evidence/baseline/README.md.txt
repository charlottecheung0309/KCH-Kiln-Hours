# Kiln Cooperative Hours (KCH)

A supervised ERC-20 prototype for prepaid kiln time. One KCH represents one simulated hour. The contract counts tenths of an hour. The order, payment and service are fictional.

## Sepolia evidence

[Contract and verified source](https://eth-sepolia.blockscout.com/address/0xc7F9aACDD2bcA7fDF4bDCb601016B69207be87D1?tab=contract) · [Holders](https://eth-sepolia.blockscout.com/token/0xc7F9aACDD2bcA7fDF4bDCb601016B69207be87D1?tab=holders) · [Deployment](https://sepolia.etherscan.io/tx/0x4c5284c7aa11cee3e5677bebf7d1eb39f1420ec4d91650f7c79d465bff1e69a7)

The analyst deducted 10 maintenance and 20 teaching hours from 130 hours. Simulated demand of £960 at £12 per hour justified issuing 80 of the 100 available hours. Codex prepared a proposal and simulated a call before approval. The manager signed approval and issuance separately in MetaMask. The issuer distributed 25, 20 and 15 KCH, then redeemed 5 from the remaining 20.

At block 12349462 the four balances were 15, 25, 20 and 15 KCH. Together with 5 redeemed hours and 20 unissued hours they account for the full capacity. The burn records redemption. Physical delivery still requires an off-chain operator.

- [Issuance evidence](evidence/issuance/README.txt) includes the original proposal and RPC responses. The pending field describes the proposal when prepared.
- [Distribution and redemption](evidence/distribution/README.txt) lists all four transaction links. The saved responses preserve a historical snapshot even if current balances change.

## Reproduce locally

Use Node.js 24 and npm in the project root.

    npm ci
    npm test
    node run.cjs inspect

The build resolves the versioned Remix import against OpenZeppelin 5.2.0. Solidity 0.8.28 targets Shanghai with optimisation disabled. The local harness uses simulated consent and deterministic Ganache accounts. The interface test uses a mock wallet. The final check decodes the saved Sepolia receipts and reconciles balances offline. No wallet, signing or real payment is needed for tests. Generated artifact.json and local.json can be discarded.

Run any regeneration scripts inside a copy of evidence/issuance to protect the original capture. The original Sepolia order expires. Do not resubmit it.
