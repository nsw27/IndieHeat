# Ringside condition

The Injury Map now shows current match strain instead of a live summary above an out-of-date diagram. The ringside Body strip previews the biggest change in the latest exchange; open it for all changed areas, exact readings and the current limitations. Available calls keep their own detailed requirements.

- Overall Body is the saved career value. Match-ready Body is the value the ring move checks use. The third reading shows what the player's Body would be if the bell went now.
- The front/back map follows the current match, including new strain borrowed from neither old receipts nor future results. At the bell it uses the same calculation as the recap, including the 12-point injury cap and the additional strain from a forced exchange at a referee stoppage.
- Opening, closing or reopening the panel doesn't apply damage or progress the match. The ringside warning doesn't automatically interrupt an exchange. The established after-the-bell alert and career receipts still work.
- Changed areas pulse briefly with animation enabled, but remain distinctly labelled with reduced motion. A match's damage meter opens the map in both Story and Circuit.

QA: `tools/check-live-injury-map.cjs` runs the short finish, referee stoppage and Circuit entry at 1366×768, 1024×576 and 390×844. It checks that opening the map doesn't charge damage, closing returns to the same exchange, and the shown medical result matches the committed recap. The native Windows executable is unchanged.
