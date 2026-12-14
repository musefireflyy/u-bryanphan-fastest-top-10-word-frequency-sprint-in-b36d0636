# Fastest Top-10 Word Frequency Sprint in Node

Entry for the make.fun bounty "Fastest Top-10 Word Frequency Sprint in Node":
find the ten most frequent lowercase ASCII words in the input text, least CPU wins.

`main.ts` (plain JavaScript, run as `node main.ts`) reads the single `.in`
file from the input directory (`MAKEFUN_INPUT_DIR`, else `/input`) and writes
the answer to the matching `.out` file in the output directory
(`MAKEFUN_OUTPUT_DIR`, else `/output`), one `word count` line per word,
count descending, word ascending on ties.

Approach: scan the input buffer byte by byte and count words in a custom
open-addressing hash table keyed on byte spans of the buffer, with exact
byte comparison on every probe — no per-word string allocation, and hash
collisions or words like `constructor` are counted correctly. The initial
table capacity is scaled to the input size. The best ten are kept by
insertion while scanning the table once.

[![make.fun bounty](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/musefireflyy/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/musefireflyy/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
