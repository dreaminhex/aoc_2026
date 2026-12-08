# Day 3

I look at pairs of tree locations as possible corners of a square. From the line between each pair, I calculate the two perpendicular directions that could place the other two corners.

When both of those locations contain trees, I record the square using its sorted corners. That keeps rotated squares in scope and prevents counting the same square more than once.
