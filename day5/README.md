# Day 5: Rhythmic Factory

I model each microwave button as an operation on the displayed number, including appending a digit, arithmetic, digit replacement, octal conversion, and backspace. I store values as `BigInt` so the results and sums stay precise.

For the first part, I expand reachable values one press at a time and deduplicate them with sets. For the second part, I traverse the finite state graph until no new values appear, treating a press that would exceed four digits as a no-op.
