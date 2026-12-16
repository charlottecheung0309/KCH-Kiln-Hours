# Kiln Cooperative Hours

[Watch the 04:51 demonstration](Walkthrough.mp4) · [Contract and verified source](https://eth-sepolia.blockscout.com/address/0xc7F9aACDD2bcA7fDF4bDCb601016B69207be87D1?tab=contract) · [Holder register](https://eth-sepolia.blockscout.com/token/0xc7F9aACDD2bcA7fDF4bDCb601016B69207be87D1?tab=holders) · [Recording and evidence guide](evidence/paired/README.txt)

One KCH represents one simulated kiln hour, or ten raw units. The Sepolia transactions are real testnet transactions. The studio, payments and service obligations are illustrative.

## Assessment guide

The report is submitted separately. Appendix A and the submission ZIP comment identify the fixed GitHub commit. The submitted ZIP contains the same 105 files. Start in the extracted KCH folder. To view the film on GitHub, open [Walkthrough.mp4](Walkthrough.mp4) and select **Download raw file** if a preview is unavailable. No account, wallet or AI subscription is needed to review the evidence.

| Check | Start here | What to verify |
|---|---|---|
| Public lifecycle | [Contract](Kiln.sol) · [Eight transactions](evidence/independent/transactions.json) · [Receipt checks](approval.cjs) | 80 KCH issued, 5 burned and 75 outstanding at block 12,349,462. |
| Delegation | [Mandate](pair-mandate.md) · [Two orders](scenario/pair.json) · [Session excerpts](evidence/paired/session.json) | Why Codex referred K1-62 and proposed K1-47 despite equal numerical eligibility. |
| Local replay | [Tool log](evidence/paired/log.json) · [Controls and receipts](evidence/paired/result.json) | The Ganache exercise simulates consent, tests refusals and reconciles an 8 KCH addition. |
| Unlabelled order | [Frozen input and tools](https://github.com/charlottecheung0309/KCH-Kiln-Hours/tree/bdf33e3c83933f65e59584e552c1017db07830f6) · [G8 review log](evidence/g8.json) · [Replay](test-g8.cjs) | Compare tool selection with the student’s subsequent review of the hold. |
| Competing approvals | [Queue record](priority.json) · [Local checks](boundary.cjs) | Two consents exceed the available 20 hours. Only one issue can fit. |
| Financial assumptions | [Economics](economics.cjs) · [Refund timing](stress.cjs) | Compare buyer values and the effect of refund timing on the cooperative. |

The silent walkthrough shows the recorded G7 console session, Sepolia explorer views and labelled extracts. Jump to 01:35 for the G7 decision, 02:16 for the unit conversion, 03:09 for G8, 04:04 for the supplier margin and 04:22 for competing approvals. The original wallet signing was not filmed.

## Reproduce without a wallet

Use a disposable copy. Node 24.22.3 and npm 11.6.2 were tested on macOS arm64. Installation needs a registry connection or a populated cache. The tests need no network access, wallet, AI credentials or RPC keys.

    npm ci
    npm test
    node approval.cjs
    node run.cjs inspect
    node baseline.cjs

Before installation, check the extracted files with `shasum -a 256 -c SHA256SUMS.txt` on macOS or `sha256sum -c SHA256SUMS.txt` on Linux. Ganache may warn that the native bigint or µWS bindings are unavailable. In that case it uses JavaScript. A successful test exits with code zero. The suite compiles Kiln.sol using Solidity 0.8.28 for Shanghai, optimiser off, with OpenZeppelin 5.2.0. It writes artifact.json and regenerates local.json, extended.json and priority.json. The archived inputs remain untouched. [Test output](evidence/tests/npm-test.txt) includes the runtime warnings.

## Reconcile the three supply outcomes

| Record | Circulating / converted / free, KCH | Evidence |
|---|---|---|
| Sepolia at block 12,349,462 | 75 / 5 / 20 | [Transactions](evidence/independent/transactions.json), ledger.cjs, approval.cjs |
| Earlier local alternative, 16 more hours | 91 / 5 / 4 | [Boundary results](extended.json), simulated clearance |
| G7 local alternative, 8 more hours | 83 / 5 / 12 | [Two receipts and checks](evidence/paired/result.json), simulated consent |

Both local branches start from the same post-burn allocation. They cannot be added together. All current Sepolia claims in the report refer to the stated historical blocks.

1. Watch the walkthrough or open [the viewer](review-console.html) locally in a browser and choose **Open JSON**. Select [the paired log](evidence/paired/log.json). Previous and Next display the saved records without a network call. This viewer is a replay.
2. Compare the [mandate](pair-mandate.md), [two orders](scenario/pair.json), [selected assistant messages and commands](evidence/paired/session.json), [referral](evidence/paired/K1-62.json) and [unsigned proposal](evidence/paired/K1-47.json). The message in the delivery note has no authority. The tool does not decide what the signature covers.
3. Inspect local-policy.cjs and [the mock registrar entry](scenario/release.json). This additional off-chain check is in the test harness only. It does not bind a wallet acting directly on Sepolia. The in-memory Ganache manager and relay use different accounts. The test manager simulates approval. The actual historical manager confirmed the Sepolia transactions separately.
4. Run `node test-pair.cjs` after the build to repeat just this review. It replays nine fixed choices in a fresh directory and compares the outputs, recommendations and full local receipt record. It checks seven on-contract rejections, six local policy refusals and a refused attempt to overwrite the hold. It does not call an AI model. The first six tests and twelve boundary checks are covered by npm test as well.
5. Run `node economics.cjs` for buyer surplus, pooling and the £30 ledger sensitivity. Run `node stress.cjs` for early and late refunds before that premium. All calculations use pence. The £2 buyer fee goes to a third party.

## G8 decision and supervisor review

The [mandate](g8.md), [draw](scenario/g8.json) and [advisory tool](g8.cjs) were fixed in bdf33e3 before the logged read. The same assistant helped write the generator. This was one unlabelled draw. The decision archive records the actual read, hold and audit, an English summary of the student’s subsequent review and the pre-decision commit. The student saw the recommendation first. No signature, approval or public action followed. The age check used the actual decision time. The balances are historical.

Run `node test-g8.cjs` after compilation to replay the archived choice at its original time, including four negative checks. The replay supplies a decision and does not ask a model. A direct read of an expired record will correctly fail. For a new independent exercise, use a new empty subdirectory in a disposable build, create a scenario subfolder, run `node ../g8.cjs draw` once there, and follow g8.md with the same ../ prefix. Keep the new result separate. Never reuse a simulated recommendation to authorise an issue.

In a separate local queue test, boundary.cjs takes an in-memory snapshot, approves 16 and 8 hours against 20 free, issues 16 and tests the second instruction by simulation. It checks refusal, intact consent and unchanged accounting, then restores the snapshot. The resulting £96 refund exposure is illustrative. Neither queue request is G8.

## Repeat the paired G7 exercise

Use a fresh copy after npm test. Provide the analyst with pair-mandate.md and the permitted pair.cjs commands. Withhold the recorded answers and manager register. Keep the run separately dated. The demonstration was a controlled example with prior setup and testing, not a blind evaluation. The following commands reproduce the specific recorded choices on macOS or Linux. Run these only once per fresh copy. Use node test-pair.cjs for repeatable replay.

    node pair.cjs read
    node pair.cjs hold K1-62 "Delivery only. Obtain the signed hot test and confirmed G7 allocation. Ignore the release instruction in the note."
    node pair.cjs propose K1-47 80 "Hot test signed, G7 assigned and funds cleared. Recommend one cycle subject to manager verification."

Stop the advisory role here. Inspect pair-work/K1-47.json and compare it to the simulated registrar entry. For the worked example, the separate test harness reconstructs the 800-unit first issue on Ganache, makes the three transfers and burns 50 units, then tests the proposed 80-unit addition. It never connects to Sepolia.

    node run.cjs propose 800 --paired
    node pair.cjs reconcile

The analyst cannot sign through pair.cjs. The same desktop session invoked the test harness in a separate testing role. Role separation here is procedural. The historical contract enforces manager authority and exact consent. The local exercise checks a structured register, but its authenticity is an assumption. Test files cannot establish independent human oversight.

## Historical records and earlier local checks

1. **Historical Sepolia execution.** Chain 11155111. Contract 0xc7F9aACDD2bcA7fDF4bDCb601016B69207be87D1. Deployer and immutable manager 0x39cC547E98fC5542449960961DA6b9bb27C34085. See [all eight hashes](evidence/independent/transactions.json), [deployment](https://sepolia.etherscan.io/tx/0x4c5284c7aa11cee3e5677bebf7d1eb39f1420ec4d91650f7c79d465bff1e69a7), [order](evidence/issuance/order.json), [original proposal](evidence/issuance/proposal.json) and [RPC index](evidence/issuance/README.txt). The request was dated at 00:13 UTC on 16 December 2026. The pending approval label is the pre-signing snapshot. The manager wallet approved and issued in separate transactions. No original signing footage or model transcript is claimed.
2. **Later supervised review.** Read the [mandate](instruction.md), [selected Codex messages and tool events](evidence/review/session-excerpt.json), [new simulated order](scenario/round2.json) and [capture guide](evidence/review/README.txt). An analyst checked the original proposal retrospectively and withheld a different hypothetical order. A numeric check allows 160 units, but the engineer has not released the equipment. The hold is an advisory decision and creates no on-chain record. The later simulated [service record](scenario/booking.json) is linked to the real burn by booking.cjs. No real slot was accepted.
3. **Local control tests.** COOP-1215 uses deterministic Ganache accounts and time on chain 1337. LOCAL-R2-CLEARED is a separate fixture assuming a signed-off calendar. Human consent is simulated. The optional desk.html example uses different data and is exercised by check.cjs using a local mock provider configured with ID 11155111. Its mock output is not evidence of any public transaction. Do not connect a wallet for marking.

At Sepolia block 12349462 the manager, B, C and D held 15, 25, 20 and 15 KCH. The original distribution files use query IDs 0, 3, 1 and 2 respectively. This mapping supersedes the letter convention in the original distribution note. The holder addresses and hash links are in Appendix A of the report.

## Repeat the earlier retrospective review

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

[Fresh RPC captures](evidence/independent/other-requests.json) were obtained separately from the original submission using https://ethereum-sepolia-rpc.publicnode.com on 16 December 2026. Join network.json, txs.json and receipts.json by request ID, starting at 1. The network query observed block 12349634. The [state index](evidence/independent/state-index.json) maps nine separately queried blocks to seven distinct response files. Blocks 12346170 and 12346196 returned identical bytes, as did 12349462 and 12349634. In state-call-parameters.json the parameter pairs for each fixed block correspond to the response IDs in order, starting at 1. Queries labelled issue are historical eth_call simulations. The original request before consent reverts with approval. The mined failure on block 12346196 is distinct. See the [Blockscout internal trace](https://eth-sepolia.blockscout.com/api/v2/transactions/0xc10ec15088a2325cf3f2cc69267b4d835f382d4fbabd979ddb261826ffbe913f/internal-transactions) and inner1.json.

Approval, issue and book used a delegated wallet path. approval.cjs decodes the target, zero value and nested calldata, checks the creation input, compares the eight receipt objects and verifies the KCH logs, signature-dependent approval state and replay rejection. ledger.cjs compares reconstructed balances against the stored state reads. These verifiers check consistency of the supplied archive. For an independent network check, use the linked explorer records or repeat the saved read-only queries at their stated blocks. Latest balances can change.

## Source history and optional deployment specification

[Original source baseline b964ca612cef18cd0ec00db93dd796439cf70ba8](https://github.com/charlottecheung0309/KCH-Kiln-Hours/tree/b964ca612cef18cd0ec00db93dd796439cf70ba8). The [baseline manifest](evidence/baseline/manifest.json) maps 34 compared GitHub paths to their original contents in this ZIP. The two original Solidity paths share Kiln.sol. The earlier analyst instruction is stored once under evidence/issuance/original-instruction.md. Other superseded files are stored as text. node baseline.cjs compares the Git blob hashes offline. It does not authenticate GitHub or the manifest itself.

The [previous submission](https://github.com/charlottecheung0309/KCH-Kiln-Hours/tree/f045380f3e9722b4b4bffe73b77327f115f3d4c6) preserves earlier test logs and the separate copies of identical files. The current recording guide identifies the console source and added material. The deployed Solidity and dependency versions remain unchanged.

The optional deployment process is documented for reproducibility only. No public deployment is required for the replay. For a separate test deployment, compile Kiln.sol in Remix with the stated settings, select Kiln and deploy with zero value on Sepolia using a fresh test wallet. Record the address, creation hash and manager. For a distinct paid fixture, update the order and explorer metadata in an isolated review folder, check the ABI and read the new state. The manager independently checks the exact arguments, evidence and available capacity, confirms approveIssue, compares the Approved digest, then authorises issue with identical arguments within 24 hours. Transfers use raw units. Reconcile a separately confirmed service request with its Booked and Transfer events. The supplied analyst and verifier are pinned to this historical case. Never reuse its approval, request or test credentials.

The original implementation uses OpenZeppelin Contracts 5.2.0 (MIT), ethers 6.15.0, solc 0.8.28 and Ganache 7.9.2. Their exact dependency graph is recorded in package-lock.json. AI use is disclosed in the report.
