# Day 2: Fulminating Farmland

I treat the six colors as positions around a loop and store the remaining instruction counts in an array. At each step, I check the six possible forward moves, wrapping positions with modulo arithmetic.

I choose the available color that moves the robot furthest forward, repeating until every instruction is used and adding each move to the total distance.
