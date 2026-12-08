# Day 5

I model each microwave button as an operation on the displayed number, including appending a digit, arithmetic, digit replacement, octal conversion, and backspace. I use exact integer values so the results and sums stay precise.

For the first part, I explore button sequences up to three presses and sum each distinct result once. For the second part, I keep exploring until no new values appear, treating a press that would exceed four digits as a no-op.
