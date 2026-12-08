# Day 8: Word Pass

I extend the seed by appending, at step N, the reverse of the N letters beginning at position N. The length after each step follows a triangular-number pattern, so I can identify which step contains a requested character without building every preceding character.

For each password character, I map its position backward through the reversed appended slices until it reaches the seed. This also handles the very large Part 2 offset while using memory proportional only to the password length.
