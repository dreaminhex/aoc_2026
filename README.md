<div align="center">

# 🎄 Advent of Code 2026

### My puzzle solutions, notes, and benchmarks in Node.js

🧩 **12 days** &nbsp; · &nbsp; ✨ **23 puzzle answers** &nbsp; · &nbsp; 🧪 **Tests included**

</div>

## What Is Advent Of Code?

[Advent of Code](https://adventofcode.com/2026/about) is an Advent calendar of programming puzzles, with two parts per day and challenges for a variety of skill levels. I use this year's puzzles to practice problem-solving and build solutions in Node.js.

## About Me

I'm [Matthew Martin](https://dreaminhex.com/about), also known as Doc: a software architect and full-stack engineer with more than two decades of experience building software. I also make [HexDB](https://hexdb.app), an open-source project that brings document and file storage, search, and AI-assisted tagging together in software you can run on your own servers. Explore the [HexDB project](https://hexdb.app) or its [source on GitHub](https://github.com/dreaminhex/hexdb).

## Benchmark Hardware

I ran these benchmarks on a **Dell Precision 5570** laptop with:

- **Processor:** 12th Gen Intel Core i9-12900H (14 cores, 20 logical processors)
- **Memory:** 64 GB DDR5 RAM (4800 MT/s)
- **Graphics:** Intel Iris Xe Graphics and NVIDIA RTX A2000 Laptop GPU (8 GB)
- **Operating system:** Windows 11 Pro

> ⚠️ **Spoiler alert:** Don't read on if you don't want to see the puzzle answers.

---

## Puzzle Answers

<details>
<summary>Reveal answers and benchmarks</summary>

<table width="100%">
  <thead>
    <tr>
      <th align="left">Day</th>
      <th align="left">Puzzle 1</th>
      <th align="left">Puzzle 2</th>
      <th align="left">Wall Time (Median)</th>
      <th align="left"><a href="https://nodejs.org/api/process.html#processcpuusagepreviousvalue">CPU Time (Average)</a></th>
      <th align="left"><a href="https://nodejs.org/api/process.html#processresourceusage">Peak RSS</a></th>
    </tr>
  </thead>
  <tbody>
    <tr><td><a href="day1/README.md">Day 1</a></td><td>108124749104</td><td>2744216</td><td><a href="day1/README.md#benchmarks">0.604 ms</a></td><td>0.376 ms</td><td>61.6 MiB</td></tr>
    <tr><td><a href="day2/README.md">Day 2</a></td><td>3686</td><td>5995</td><td><a href="day2/README.md#benchmarks">0.117 ms</a></td><td>0.018 ms</td><td>46.8 MiB</td></tr>
    <tr><td><a href="day3/README.md">Day 3</a></td><td>336</td><td>1548</td><td><a href="day3/README.md#benchmarks">233.415 ms</a></td><td>250.000 ms</td><td>53.4 MiB</td></tr>
    <tr><td><a href="day4/README.md">Day 4</a></td><td>8046</td><td>1855</td><td><a href="day4/README.md#benchmarks">12.174 ms</a></td><td>8.760 ms</td><td>49.7 MiB</td></tr>
    <tr><td><a href="day5/README.md">Day 5</a></td><td>22560</td><td>38494475</td><td><a href="day5/README.md#benchmarks">13.015 ms</a></td><td>13.250 ms</td><td>73.8 MiB</td></tr>
    <tr><td><a href="day6/README.md">Day 6</a></td><td>1582</td><td>(45, 38)</td><td><a href="day6/README.md#benchmarks">3.439 ms</a></td><td>2.920 ms</td><td>76.7 MiB</td></tr>
    <tr><td><a href="day7/README.md">Day 7</a></td><td>(14500, 16325)</td><td>(19344, 15159)</td><td><a href="day7/README.md#benchmarks">10.550 ms</a></td><td>16.280 ms</td><td>96.1 MiB</td></tr>
    <tr><td><a href="day8/README.md">Day 8</a></td><td><code>tbqvkptbqjfqvftb</code></td><td><code>fkpttfvqjfkpqbqj</code></td><td><a href="day8/README.md#benchmarks">0.018 ms</a></td><td>0.004 ms</td><td>48.8 MiB</td></tr>
    <tr><td><a href="day9/README.md">Day 9</a></td><td>7917554176</td><td>8650695882</td><td><a href="day9/README.md#benchmarks">0.334 ms</a></td><td>0.000 ms</td><td>48.8 MiB</td></tr>
    <tr><td><a href="day10/README.md">Day 10</a></td><td>56958648320</td><td>1061886400</td><td><a href="day10/README.md#benchmarks">4390.338 ms</a></td><td>3853.120 ms</td><td>186.7 MiB</td></tr>
    <tr><td><a href="day11/README.md">Day 11</a></td><td>243519739</td><td>213082078246984</td><td>—</td><td>—</td><td>—</td></tr>
    <tr><td><a href="day12/README.md">Day 12</a></td><td>1014643972861384</td><td>—</td><td>—</td><td>—</td><td>—</td></tr>
  </tbody>
</table>

Wall time is the median of nine timed runs after one warm-up on Node.js v22.21.0, with puzzle input loaded before timing. CPU time is the average process CPU time per solve, measured with [`process.cpuUsage()`](https://nodejs.org/api/process.html#processcpuusagepreviousvalue) in a separate run after one warm-up over repeated calls (Days 1–8: 500, 2,500, 2, 25, 20, 75, 25, and 15,000 calls); it includes any garbage collection during the batch. Peak [resident set size](https://en.wikipedia.org/wiki/Resident_set_size) (RSS) comes from [`process.resourceUsage().maxRSS`](https://nodejs.org/api/process.html#processresourceusage), the high-water memory usage of each isolated Node.js process; it includes Node.js, the loaded input, and the profiling run. I report CPU time rather than a CPU-utilization percentage because these synchronous solves are too brief for a useful utilization sample. Each row measures the day's default solver; see the linked benchmark section for wall-time details.

</details>
