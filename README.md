# Kiln Cooperative Hours

[Recorded walkthrough, 03:08](Walkthrough.mp4) · [Sepolia contract and verified source](https://eth-sepolia.blockscout.com/address/0xc7F9aACDD2bcA7fDF4bDCb601016B69207be87D1?tab=contract) · [Holder register](https://eth-sepolia.blockscout.com/token/0xc7F9aACDD2bcA7fDF4bDCb601016B69207be87D1?tab=holders)

Start in the project root, the KCH directory in the submission ZIP. The English report is supplied separately. Appendix A identifies the exact submission commit. Kiln.sol is unchanged from the public deployment. One KCH represents one simulated kiln hour and equals ten raw units. No bank, kiln or customer was involved.

[Fixed implementation, tests, evidence and video](https://github.com/charlottecheung0309/KCH-Kiln-Hours/tree/3bb58a3a820ec5da93aedcd91c4713c4dfad3af8) · [Original deployed source](Kiln.sol)

The submission differs from that implementation commit only in this README and its entry in SHA256SUMS.txt. The repository is private. The ZIP includes the same files and can be tested without GitHub access. To check the extracted files before running the tests, use `shasum -a 256 -c SHA256SUMS.txt` on macOS or `sha256sum -c SHA256SUMS.txt` on Linux.

## Reproduce without a wallet

Use Node.js 24 with npm on a fresh copy. Tested with Node 24.22.3 and npm 11.6.2 on macOS arm64. Package installation requires registry access or a populated cache. The tests themselves use no internet connection, wallet, RPC credentials or AI account.

    npm ci
    npm test
    node approval.cjs
    node run.cjs inspect
    node baseline.cjs

Ganache may report that the native bigint or µWS module is unavailable and use its JavaScript fallback. A successful process ends with exit code zero. The initial build writes artifact.json. Tests regenerate local.json and extended.json. All three can be regenerated in a disposable copy. The historical captures under evidence are read-only inputs to this test suite.

The test command compiles Solidity 0.8.28 for Shanghai with the optimiser off, using the versioned OpenZeppelin 5.2.0 import. It runs the original six simulated rejections, twelve additional boundary and booking checks, a separate local cleared order, a mocked wallet flow and the offline evidence checks. It then compares the outputs from four successful recorded analyst commands. The final steps recalculate the economic scenarios using economics.cjs and check the 34 baseline file hashes. The initial six tests are in local.json. The extra twelve, simulated second approval and receipt are in extended.json. The deliberately separate alternative round adds 16 hours locally. It does not update Sepolia.

## Three distinct records

1. **Historical Sepolia execution.** Chain 11155111. Contract 0xc7F9aACDD2bcA7fDF4bDCb601016B69207be87D1. Deployer and immutable manager 0x39cC547E98fC5542449960961DA6b9bb27C34085. See [all eight hashes](evidence/independent/transactions.json), [deployment](https://sepolia.etherscan.io/tx/0x4c5284c7aa11cee3e5677bebf7d1eb39f1420ec4d91650f7c79d465bff1e69a7), [order](evidence/issuance/order.json), [original proposal](evidence/issuance/proposal.json) and [RPC index](evidence/issuance/README.txt). The request was dated at 00:13 UTC on 16 December 2026. The pending approval label is the pre-signing snapshot. The manager wallet approved and issued in separate transactions. No original signing footage or model transcript is claimed.
2. **Later supervised review.** Read the [mandate](instruction.md), [selected Codex messages and tool events](evidence/review/session-excerpt.json), [new simulated order](scenario/round2.json) and [capture guide](evidence/review/README.txt). An analyst checked the original proposal retrospectively and withheld a different hypothetical order. A numeric check allows 160 units, but the engineer has not released the equipment. The hold is an advisory decision and creates no on-chain record. The later simulated [service record](scenario/booking.json) is linked to the real burn by booking.cjs. No real slot was accepted.
3. **Local control tests.** COOP-1215 uses deterministic Ganache accounts and time on chain 1337. LOCAL-R2-CLEARED is a separate fixture assuming a signed-off calendar. Human consent is simulated. The optional desk.html example uses different data and is exercised by check.cjs using a local mock provider configured with ID 11155111. Its mock output is not evidence of any public transaction. Do not connect a wallet for marking.

At Sepolia block 12349462 the manager, B, C and D held 15, 25, 20 and 15 KCH. The original distribution files use query IDs 0, 3, 1 and 2 respectively. This mapping supersedes the letter convention in the original distribution note. The holder addresses and hash links are in Appendix A of the report.

## Repeat the review

The four successful calls can also be run individually after npm test. The hold reason below is the analyst’s recorded decision, supplied explicitly for replay. No model is invoked by these commands.

    node analyst.cjs read
    node analyst.cjs hold R2-INSPECTION "Obtain the engineer's signed temperature test and registrar release of both firings."
    node analyst.cjs propose COOP-1216 800
    node analyst.cjs reconcile
    node ledger.cjs
    node booking.cjs
    node boundary.cjs

Replaying the original tool choices checks determinism. To observe a new supervised decision, provide the analyst with instruction.md and access to the read-only tools before revealing the archived outcome. Keep any new run separately dated. Neither the historical reference times nor the fixtures authorise a new issue.

To regenerate the original unsigned proposal and pre-approval calls safely, use a fresh copy on macOS or Linux after npm ci. These commands work from the project root.

    cp -R evidence/issuance review-copy
    cd review-copy
    cat ../instruction.md original-instruction.md order.json
    node review.cjs
    diff proposal.json ../evidence/issuance/proposal.json
    diff calls.json ../evidence/issuance/calls.json
    cd ..

Both comparisons should be silent. The original review.cjs writes requests and prints arguments. The separate curl command in evidence/issuance/README.txt originally obtained responses. Its latest-state calls will now differ. The historical mint.py helper is a read-only RPC client that rewrites files locally. It is unnecessary for marking. Preserve the submitted inputs.

## Audit the public record offline

[Fresh RPC captures](evidence/independent/other-requests.json) were obtained separately from the original submission using https://ethereum-sepolia-rpc.publicnode.com on 16 December 2026. Join network.json, txs.json and receipts.json by request ID, starting at 1. The network query observed block 12349634. In state-call-parameters.json the parameter pairs for each fixed block correspond to the response IDs in order, starting at 1. Queries labelled issue are historical eth_call simulations. The original request before consent reverts with approval. The mined failure on block 12346196 is distinct. See the [Blockscout internal trace](https://eth-sepolia.blockscout.com/api/v2/transactions/0xc10ec15088a2325cf3f2cc69267b4d835f382d4fbabd979ddb261826ffbe913f/internal-transactions) and inner1.json.

Approval, issue and book used a delegated wallet path. approval.cjs decodes the target, zero value and nested calldata, checks the creation input, compares the eight receipt objects and verifies the KCH logs, signature-dependent approval state and replay rejection. ledger.cjs compares reconstructed balances against the stored state reads. These verifiers check consistency of the supplied archive. For an independent network check, use the linked explorer records or repeat the saved read-only queries at their stated blocks. Latest balances can change.

## Source history and optional deployment specification

[Private source baseline b964ca612cef18cd0ec00db93dd796439cf70ba8](https://github.com/charlottecheung0309/KCH-Kiln-Hours/tree/b964ca612cef18cd0ec00db93dd796439cf70ba8). The repository requires authorised access. The [baseline manifest](evidence/baseline/manifest.json) maps 34 compared GitHub paths to their original contents in this ZIP. Unchanged files are shared. Superseded versions are included as text. node baseline.cjs compares the Git blob hashes offline. It does not authenticate GitHub or the manifest itself.

The revision adds a new analyst mandate, recorded review, boundary tests, post-burn service example, ledger reconstruction, expanded approval verification, revised documentation, raw read-only captures and video. The link above identifies only the earlier baseline. The deployed contract and pinned dependency versions are unchanged.

The optional deployment process is documented for reproducibility only. No public deployment is required for the replay. For a separate test deployment, compile Kiln.sol in Remix with the stated settings, select Kiln and deploy with zero value on Sepolia using a fresh test wallet. Record the address, creation hash and manager. For a distinct paid fixture, update the order and explorer metadata in an isolated review folder, check the ABI and read the new state. The manager independently checks the exact arguments, evidence and available capacity, confirms approveIssue, compares the Approved digest, then authorises issue with identical arguments within 24 hours. Transfers use raw units. Reconcile a separately confirmed service request with its Booked and Transfer events. The supplied analyst and verifier are pinned to this historical case. Never reuse its approval, request or test credentials.

The original implementation uses OpenZeppelin Contracts 5.2.0 (MIT), ethers 6.15.0, solc 0.8.28 and Ganache 7.9.2. Their exact dependency graph is recorded in package-lock.json. AI use is disclosed in the report.
