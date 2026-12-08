# Day 4: Perilous Pier

I try instruction sequences in order of length, from the shortest possible period upward. For each candidate, I group barcode positions by their index modulo that period and check that known colors in each group agree.

Question marks leave positions unconstrained. For the first part, I add each barcode's minimum; for the second, I join the lines and find the minimum period of the single long barcode.
