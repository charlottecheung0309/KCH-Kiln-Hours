WALKTHROUGH GUIDE   /   16 DECEMBER 2026   /   UTC

What the recording shows
Walkthrough.mp4 is a silent, edited demonstration with 21 chapters. It preserves the entire 127-second console recording in order at its original speed. The inserts add 164 seconds. All timings below refer to the finished video and are rounded to the nearest second.

00:00  Review question, inputs and evidence limits
00:11  Blockscout token details and one decimal place
00:21  Historical consent, gas failure and replay
00:33  Blockscout issue, three distributions and burn
00:45  Blockscout holder balances and total supply
00:57  Rebuild the four balances from Sepolia events
01:09  Explain part-credit and missing service acceptance
01:19  Read the two alternative records
01:35  Codex decision excerpt and related tool calls
01:52  Refer K1-62 for missing clearance
02:03  Prepare an unsigned proposal for K1-47
02:16  Rebuild 800 raw units, then test an addition of 80
02:29  Simulate approval and test local safeguards
02:44  Reconcile local receipts and balances
02:56  Codex reconciliation excerpt
03:09  G8 input committed before review
03:23  Codex decision and hold command excerpt
03:37  Audit results and the student’s subsequent decision
03:49  Compare early and late refunds
04:04  Add the ledger premium and test a single late failure
04:22  Observe two approvals competing for 20 hours
04:31  Consider the UK service exclusion
04:42  Compare public issuance and the G7 local branch
04:51  End

Provenance
The console ran in an isolated offline Chromium-based browser from 15:29:24.574 to 15:31:31.575 UTC. Browser automation displayed each command and its stdout as it ran, sampled the viewport twice a second and sent the frames to FFmpeg. Captions and layout were prepared in advance. The command bar shortens two reasons printed in full below it. Rapid commands can finish between frames. The console clock and screen-log.json refer to the original capture. The source recording is preserved in commit 2d8960dfa931e69c25f13cf939a578d560924495 as Walkthrough.mp4, SHA-256 054e3e5519cd58095e4b9bb4247385a3a986284665a589177ba1a3e341e022b9.

Three screenshots from Blockscout on 16 December 2026 show the public register. The captions and highlights are editorial. These are separate from the offline commands. The dated historical checks use the fixed blocks in evidence/independent. Current explorer values and relative times may change.
https://eth-sepolia.blockscout.com/token/0xc7F9aACDD2bcA7fDF4bDCb601016B69207be87D1?tab=index
https://eth-sepolia.blockscout.com/token/0xc7F9aACDD2bcA7fDF4bDCb601016B69207be87D1?tab=token_transfers
https://eth-sepolia.blockscout.com/token/0xc7F9aACDD2bcA7fDF4bDCb601016B69207be87D1?tab=holders

The two G7 Codex excerpts reproduce English passages from the saved session.json messages. Related command times refer to the console log. The message layout, unit guide and closing comparison were added during editing. The film contains no original chat interface or wallet signing footage.

The G8 segment is an edited excerpt from evidence/g8.json. The pre-decision commit contains the generator, input and mandate. The film abbreviates the reason in the hold command. The JSON preserves the complete argument. The student review is paraphrased in English. The two cost scenarios come from stress.cjs and economics.cjs. The separate queue test is recorded in priority.json. The UK activity discussion draws on report references 13 to 15.

G7 interpretation
This was a worked exercise using two deliberately contrasting records. The same assistant helped construct and test the examples and then acted as analyst. No claim of blinding, a measured accuracy rate or model independence is made. The pair has a frozen 15 December simulated clock. The capture on 16 December is a separate event. The model supplied the tool choices and referral reasons. The numerical checks do not interpret the notes. The exercise uses an independently checked field set in a simulated register, not an independent human or authenticated external source. No private wallet was used. No new public action occurred.

Evidence files
log.json lists exact child-process arguments, prepared captions, UTC start and finish, stdout, stderr and exit code. Only the local project path in diagnostic output is replaced by <project>. observe.py.txt is the original capture wrapper for inspection. Its paths assume an empty scratch project. Do not run the recorder over the submitted evidence. screen-log.json records the first frame of each observed console state. session.json contains the nine matching desktop command events and English passages from the two analyst updates, with edits identified. It is not a cryptographic attestation. The paired log and receipt checks do not independently prove authorship.

K1-47.json is the recommendation. K1-62.json is the hold. result.json contains the exact proposed tuple, contract checks, local manager checks, receipts, approval flags and state in raw tenths. Its 8 KCH branch and the earlier 16 KCH branch each start at 75 outstanding, 5 converted and 20 uncommitted. Neither modifies the public register. The current test output is in evidence/tests/npm-test.txt. Earlier logs are in commit f045380.
