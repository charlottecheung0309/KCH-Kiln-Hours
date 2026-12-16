Sepolia 11155111 | 16 December 2026 | pre-approval evidence
Codex inspected the registrar simulation and refreshed the fictional order for this public demonstration. No money changed hands. The order replaces the local fixture. Saleable time is 130 - 10 - 20 = 100 hours. Cleared simulated demand is 960 / 12 = 80 hours. Propose 800 tenths to manager. Stop for human review. No signing or broadcast.
Blockscout API https://eth-sepolia.blockscout.com/api/v2/ GET addresses/{contract}, smart-contracts/{contract}, transactions/{deploymentHash}. Kiln.sol extracted from verified source.
Run node review.cjs with ethers 6.15.0 installed to regenerate calls and proposal. Actual read-only tool call:
curl -sS https://ethereum-sepolia-rpc.publicnode.com -H 'Content-Type: application/json' --data-binary @calls.json
Captured output results.json IDs 1-8 in proposal.methods order. ID 9 deployment receipt. ID 5 check digest must match the later Approved event. ID 6 eth_call reverted with approval and cannot change state. No mined rejection. Supply and consumed zero. Latest-state replay will differ after approval or expiry.

Sepolia follow-up | 16 December 2026 GMT
approvalResults.json ID 12 shows successful approval at block 12346243. Approved digest matches the original check. ID 11 is true, supply still zero and ID 6 simulation now succeeds. The pending label in proposal.json preserves the original decision point.
receiptResults.json ID 22 shows successful issue at block 12346291 index 99. Kiln emitted Transfer from zero and Issued for the original request. mintResults.json IDs 2 and 21 both show 0x320 = 800 tenths = 80 KCH for supply and manager balance. ID 11 returns false as the one-use approval has been consumed. No bank payment is evidenced. Use corresponding Calls.json files for RPC queries. Latest balances can change. Run mint.py only in a copy to avoid overwriting captured outputs.
