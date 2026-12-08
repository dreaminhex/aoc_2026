# Day 7

I read each location instruction as either a known coordinate, an offset from another location, or the midpoint between two locations. Some locations have several clues, so I keep all of them and repeatedly use known coordinates to work out other locations.

For the first part, I find `SHOVEL`; for the second, I find `X`. I calculate each midpoint from its endpoints, and use the combined equations when clues depend on one another in a way that cannot be worked out one step at a time.
