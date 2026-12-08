# Day 7: Lava Flows

I read each location instruction as either a known coordinate, an offset from another location, or the midpoint between two locations. I keep repeated clues as simultaneous equations and propagate known coordinates through them.

For the first part, I find `SHOVEL`; for the second, I find `X`. When propagation stalls, I use Gaussian elimination on the linear equations and check whether the target is uniquely determined.
