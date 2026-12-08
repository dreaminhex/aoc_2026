# Day 6: Obscured Airfield

I read the manual as an undirected graph, since each wire connects two lights both ways. For the first part, breadth-first search gives shortest-path distances; I choose the light with the smallest maximum distance to all others.

For the second part, I use distances from two adjacent corners to assign grid coordinates, then align that layout with the three supplied coordinates using rotations and reflections. Once oriented, I can read off the requested light.
