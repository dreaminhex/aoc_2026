# Day 2

I treat the six colors as positions around a loop and count how many instructions remain for each color. At each step, I choose the available color that moves the robot furthest forward around the loop.

I repeat that choice until every instruction is used, adding each move to the total distance. This lets me build the longest route while honoring the color counts from the input.
