# Day 3: Foggy Forest

I look at pairs of tree locations as possible corners of a square. From the row and column difference between each pair, I calculate both perpendicular vectors that could place the other two corners.

When both locations contain trees, I record the square with its sorted corner coordinates in a set. That keeps rotated squares in scope and prevents duplicate counts.
