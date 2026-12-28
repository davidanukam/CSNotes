# Pipeline Hazards

Part 1 assumed every stage could stay busy. In practice, instructions collide over hardware, over values that are not ready yet, and over branches whose next PC is still unknown. Those collisions are **pipeline hazards**.

## Pipelining in Practice

Pipelining overlaps instruction execution so each datapath stage stays busy.

- Throughput improves. Latency does not, and it might actually increase
- A multi-cycle datapath can raise the clock frequency
- Ideal speedup can be up to the number of stages
- Ideal speedup is never reached. The goal is to get actual speedup as close as possible to the ideal
- Fill time and drain time limit speedup
- Dependencies between the result of a previous instruction and the operands of a later instruction also have to be handled
- Sometimes the same hardware is needed at the same time by different pipeline stages and different instructions, for example ID and WB

## Three Kinds of Hazard

**Structural hazards** are conflicts in hardware or circuit use. Different stages, or different instructions, try to use the same piece of hardware at the same time.

**Data hazards** are dependencies between the result of one instruction and the input of another. Data is used before it has finished being computed or written to memory or registers.

**Control hazards** are ambiguity in the control flow of the program. Branch instructions, if/else, and loops raise the question: take the branch, or do not take the branch? Which instruction follows a branch in the pipeline?

## The Simple Fix: Stall

The simplest resolution is to wait, or **stall**. Any hazard can always be solved by waiting.

Stalling has a cost:

- It ruins the potential speedup
- With enough stalls the pipeline can become slower than a single-cycle datapath, because pipelining can already increase latency
- CPI goes up
- It works against the whole point of pipelining

Sometimes waiting really is the only solution.

## Structural Hazards

A structural hazard happens when two instructions need the same hardware component at the same time.

The easiest resolution is to add redundant hardware. That works for combinational circuits. Redundant memory is a problem, because both copies have to be kept consistent.

The real structural hazards therefore sit in state circuits: registers and memory.

- IF stage and MEM stage
- ID stage and WB stage

### Memory

![StructuralHazardUnifiedCache](../assets/StructuralHazardUnifiedCache.png)

With a unified L1 cache, the `lw` is reading data from memory in the same cycle that a later instruction is reading its instruction from that same memory.

The simple fix is to separate instruction memory from data memory by using a **banked cache**.

![StructuralHazardBankedCache](../assets/StructuralHazardBankedCache.png)

After the split, the same cycle can fetch an instruction from the instruction cache (I$) while `lw` reads data from the data cache (D$).

### Register file

![StructuralHazardRegisterFile](../assets/StructuralHazardRegisterFile.png)

In one cycle the `lw` has to write the register file in WB while a later instruction has to read the register file in ID.

Reading from the register file is very fast. The clock cycle is long enough for both ID and WB to occur within a single clock cycle. The register file needs independent read and write ports.

![RegisterFileSameCycle](../assets/RegisterFileSameCycle.png)

WB writes in the first part of the cycle and ID reads in the second part, so the later instruction can pick up a value written in that same cycle.

## Data Hazards

In concurrent computing, data hazards come from dependencies between instructions.

- **Read After Write (RAW):** using the result of one instruction as an operand of a later instruction
- **Write After Read (WAR):** writing a result to a register after using that register as an operand in some previous instruction
- **Write After Write (WAW):** writing to the same register that a previous instruction writes to

RAW is the only true dependency in the current pipelined multi-cycle datapath. WAR and WAW only become a problem with out-of-order execution, which is Lecture 14.

### When a dependency becomes a hazard

Data hazards are caused by data dependencies. Not every data dependency creates a data hazard on this pipelined datapath. If the dependent instructions are far enough away, there is no hazard.

- A hazard can always be solved by stalling the pipeline
- A hazard can also be solved by **forwarding** (also called **bypass**)
- Data hazards are the most common type of hazard. That is the logical way to write programs: locality
- Make the common case fast. Locality dictates register reuse, so the datapath should handle that efficiently, typically through forwarding

### RAW example: add feeding sub, and, or, xor

```text
add $t0, $t1, $t2
sub $t4, $t0, $t3
and $t5, $t0, $t6
or  $t7, $t0, $t8
xor $t9, $t0, $t10
```

![DataHazardRawExample](../assets/DataHazardRawExample.png)

`add` writes `$t0` in WB during CC5, while `sub` reads `$t0` in ID during CC3 and `and` reads it in ID during CC4, so those two still see the old register value.

- `add` produces a result that `sub`, `and`, `or`, and `xor` then read. This is a Read After Write hazard
- `xor` is far enough in the future to be okay. Its ID is CC6, after `add` has written `$t0` in CC5
- `sub` and `and` need more work
- `or` is already resolved by the structural-hazard solution: its ID is CC5, the same cycle as `add` WB, and the register file can write then read in that cycle

One possible, and not great, solution is to stall.

![DataHazardStall](../assets/DataHazardStall.png)

Two stall bubbles hold `sub` until `add` has written `$t0`, and the later instructions slide right with it.

The slide notes that the `sub` structural hazard is already solved, meaning the register-file read/write overlap is not the remaining problem. The remaining problem is that `sub` and `and` need `$t0` before it has been written.

The better solution is forwarding, implemented with the inter-stage registers. With forwarding there are no more stalls.

![DataHazardForwarding](../assets/DataHazardForwarding.png)

The ALU result of `add` is forwarded into the EX stage of `sub` and of `and`, so neither instruction has to wait for WB.

- ALU forwarding for (1) `add` to `sub` and (2) `add` to `and`
- `or` is already solved by the structural-hazard solution

### ALU-ALU and MEM-ALU forwarding

Two kinds of forwarding go into the ALU:

- From the instruction in the MEM stage, taken from the ALU/MEM register: **ALU-ALU** forwarding
- From the instruction in the WB stage, taken from the MEM/WB register: **MEM-ALU** forwarding

If both could supply a value, the control has to choose, so the datapath needs more MUXes.

![AluForwardingPaths](../assets/AluForwardingPaths.png)

The top schedule is ALU-ALU forwarding of `$t0` from ALU/MEM, and the bottom schedule is MEM-ALU forwarding of `$1` from MEM/WB.

### MEM-MEM forwarding

For efficient memory copies, a common pattern, **MEM-MEM** forwarding means no stalls. Without it, two stalls would have been required. This is the same “make the common case fast” idea.

MEM-MEM is also used to forward an ALU result into a `sw`:

```text
add $t0, $t1, $t4
sw  $t0, 0($t2)
```

`$t0` is the MEM-MEM forwarded value.

![MemMemForwarding](../assets/MemMemForwarding.png)

The value loaded into `$1` by `lw` is forwarded from the end of the load’s MEM stage straight into the `sw` MEM stage, so the store does not wait for the load to write the register file.

### Load-use hazard

A **load-use data hazard** is a special kind of RAW hazard. Forwarding cannot help, because the loaded value would have to travel backwards in time. A stall is required.

```text
lw  $t0, 0($t1)
sub $t3, $t0, $t2
```

![LoadUseHazard](../assets/LoadUseHazard.png)

`sub` needs `$t0` in EX during the same cycle that `lw` is only just reading that word from data memory, so the forward arrow would have to run backward.

### Implementing a stall

**Pipeline interlock:** hardware detects the hazard and stalls the pipeline. It locks the flow of data between stages by locking writes to the inter-stage registers. The effect is an air bubble in the pipeline.

![PipelineInterlock](../assets/PipelineInterlock.png)

After the one-cycle load-use stall, `$t0` is forwarded from the load into `sub`, and the following instructions that also read `$t0` pick it up once it is available.

**NOP:** a “no operation” instruction inserted into the instruction flow by the compiler, assembler, or assembly programmer. Hazards are detected and fixed at compile time. A NOP can be combined with forwarding, MEM-ALU in this case.

![LoadUseNop](../assets/LoadUseNop.png)

The inserted `nop` occupies the load-delay cycle, and MEM-ALU forwarding then supplies `$t0` to `sub`.

Pipeline interlock vs NOP:

- Interlocking needs special circuitry to detect hazards dynamically and stall the datapath
- `nop` needs extra effort at compile time to detect and resolve hazards
- Inserted `nop` instructions bloat instruction memory
- NOP insertion is more work at compile time, and a simpler datapath and controller
- MIPS: Microprocessor without Interlocked Pipelined Stages

### Code structure and the load delay slot

Some data hazards are fake. They come from instruction order rather than from a true dependency. If possible, reorder the code so an independent instruction runs where a `nop` would have gone.

The place a `nop` would be inserted is the **load delay slot**. That slot can be filled with a `nop` or with an independent instruction. There needs to be at least one instruction between `lw` and the instruction that uses the loaded word.

![LoadDelaySlotReorder](../assets/LoadDelaySlotReorder.png)

Moving `lw $t4, 8($t0)` into the first load delay slot drops the schedule from 13 cycles with two stalls to 11 cycles with none.

Left, 13 cycles:

```text
lw  $t1, 0($t0)
lw  $t2, 4($t0)
        stall
add $t3, $t1, $t2
sw  $t3, 12($t0)
lw  $t4, 8($t0)
        stall
add $t5, $t1, $t4
sw  $t5, 16($t0)
```

Right, 11 cycles:

```text
lw  $t1, 0($t0)
lw  $t2, 4($t0)
lw  $t4, 8($t0)
add $t3, $t1, $t2
sw  $t3, 12($t0)
add $t5, $t1, $t4
sw  $t5, 16($t0)
```

## Control Hazards

Control hazards are caused by instructions that change the flow of control: branching, if statements, loops. They are sometimes called **branch hazards**.

For `beq` and `bne`, the branch condition is not determined until after the EX stage, so the processor cannot yet be sure which instruction to fetch next.

### Wait

The simplest resolution is to wait until the branch condition is calculated before fetching the next instruction.

![ControlHazardWait](../assets/ControlHazardWait.png)

With the condition resolved in EX, two `nop` cycles sit between `beq` and the next real instruction.

### Branch comparator in ID

Add a special circuit that calculates the branch condition earlier. Now only one stall is needed instead of two. Similar to the load-use hazard, this leaves a **branch delay slot**.

![BranchComparator](../assets/BranchComparator.png)

The comparator in ID/RF decides the branch one stage sooner, so a single `nop` is enough before the next instruction is fetched.

### Delayed branching

The branch delay slot is the instruction immediately following a branch. It can be a `nop` or a useful instruction.

In **delayed branching**, the instruction in the branch delay slot is always executed, whether or not the branch condition holds.

- Used together with a special branch comparator
- Filling the branch delay slot, and other code reorganization, is usually handled by the compiler or assembler
- The slot cannot be filled with an instruction that influences the branch condition
- Jump instructions also have a delay slot

![DelayedBranching](../assets/DelayedBranching.png)

On the right, `addi $v0, $0, 1` has been moved into the delay slot after `beq`, so that `addi` executes regardless of whether the branch is taken.

```text
addi $v0, $0, 1          add  $t0, $s0, $s1
add  $t0, $s0, $s1       add  $t1, $s2, $s3
add  $t1, $s2, $s3       beq  $t0, $t1, L
beq  $t0, $t1, L         addi $v0, $0, 1
...                      ...
L:                       L:
```

### Branch prediction

Hardware predicts whether the branch will occur. If the condition ends up opposite the prediction, **flush** the pipeline.

![BranchPredictionFlush](../assets/BranchPredictionFlush.png)

This flush is drawn for a pipeline without a special branch comparator in ID, where two wrongly fetched instructions become bubbles.

### Implementing branch prediction

- A branch has exactly two possibilities: taken or not taken
- In MIPS, branches are statically predicted to never happen
- **Dynamic branch prediction** uses run-time information to change the prediction between taken and not taken
- Use **branch history** to predict future branches
- The simplest method is a **saturated counter**: increment the counter if the branch is actually taken, decrease it if the branch is not taken, and predict from the current count
- More advanced predictors evaluate patterns in branch history
- **Random branch prediction** is statistically correct 50% of the time

![TwoBitSaturatedCounter](../assets/TwoBitSaturatedCounter.png)

A two-bit saturated counter has four states, from strongly not taken through weakly not taken and weakly taken to strongly taken.

## Datapath With Forwarding and Flushing

![DatapathForwardingFlushing](../assets/DatapathForwardingFlushing.png)

The hazard detection unit can stall or flush stages, the forwarding unit feeds later ALU inputs from EX/MEM or MEM/WB, and the branch comparator sits beside the register file in ID.

## Hazard Summary

- Structural hazards: conflicts accessing hardware. Register access is fast enough to happen twice in one clock cycle. A banked L1 cache allows simultaneous instruction and data access
- Data hazards: Read After Write (RAW). ALU-ALU forwarding. MEM-MEM forwarding for memory copies. Load-use hazard: stall (load-delay slot) and MEM-ALU forward
- Control hazards: branch instructions. Special branch comparator in the ID stage. Branch delay slot and delayed branching. Branch prediction and pipeline flush
- The compiler handles `nop` insertion to fix hazards
- Hardware handles fixing hazards with pipeline interlock

Many datapath configurations are possible: single-cycle to multi-cycle, multi-cycle to pipelining, and a pipeline with or without a banked cache, forwarding, a load-use slot, an ID-stage branch comparator, a branch delay slot, or branch prediction. In exercises, read the specification and assumptions of that datapath carefully.

## Hazard Examples

> [!NOTE]
> These examples always start from the basic datapath as of the end of Lecture 11. That datapath already solves the two structural hazards in memory and the register file, so structural hazards are not counted. An optimization counts only when the question or the answer names it: each forwarding path (ALU-ALU, MEM-ALU, MEM-MEM), filling the load delay slot with something other than `nop`, a branch comparator in ID, and delayed branching with a branch delay slot.

The lecture’s cycle counts use this convention: the first instruction takes 5 cycles, each later instruction adds 1 cycle, and each inserted `nop` adds 1 cycle. The formulas below are copied from the slides.

### Example 1

```text
lw   $t0, 0($s1)
addu $t0, $t0, $s2
subu $t4, $t0, $t3
addi $s1, $s1, -4
add  $t1, $t1, $t2
```

Dependencies:

- Load-use (RAW) between `lw` and `addu`
- WAW between `lw` and `addu`
- RAW between `addu` and `subu`

### Basic datapath

On the basic datapath:

- 2 `nop` between `lw` and `addu`. MEM of `lw` and IF of `addu` can overlap
- 2 `nop` between `addu` and `subu`. MEM of `addu` and IF of `subu` can overlap
- On the 5th cycle `lw` completes, and then one cycle per instruction after that
- Including `nop`: \(5 + 2\text{ nop} + 1 + 2\text{ nop} + 2 + 1 = 13\)

| | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| lw | IF | ID | EX | ME | WB | | | | | | | | |
| nop | | x | x | x | x | x | | | | | | | |
| nop | | | x | x | x | x | x | | | | | | |
| addu | | | | IF | ID | EX | ME | WB | | | | | |
| nop | | | | | x | x | x | x | x | | | | |
| nop | | | | | | x | x | x | x | x | | | |
| subu | | | | | | | IF | ID | EX | ME | WB | | |
| addi | | | | | | | | IF | ID | EX | ME | WB | |
| add | | | | | | | | | IF | ID | EX | ME | WB |

![HazardEx1Basic](../assets/HazardEx1Basic.png)

The basic-datapath schedule inserts two `nop` rows after `lw` and two more after `addu`, and the last instruction writes back in cycle 13.

`addi` and `add` have no RAW on `$t0`, so they start on the cycles right after `subu`.

### Forwarding added

- MEM-ALU forwarding for the load-use reduces the `nop` count to 1
- ALU-ALU forwarding removes both `nop` between `addu` and `subu`
- Clock cycles: \(5 + 1\text{ nop} + 4 = 10\)

| | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| lw | IF | ID | EX | ME | WB | | | | | |
| nop | | x | x | x | x | x | | | | |
| addu | | | IF | ID | EX | ME | WB | | | |
| subu | | | | IF | ID | EX | ME | WB | | |
| addi | | | | | IF | ID | EX | ME | WB | |
| add | | | | | | IF | ID | EX | ME | WB |

![HazardEx1Forward](../assets/HazardEx1Forward.png)

MEM-ALU forwarding carries the loaded `$t0` from `lw` MEM into `addu` EX, and ALU-ALU forwarding carries the `addu` result into `subu` EX.

### Reorder the load delay slot

Yes, code reorganization plus the datapath optimizations helps further.

- Move `addi` or `add` into the load-delay slot
- 9 cycles, since the `nop` is removed

The slide’s reordered schedule puts `addi` in that slot:

| | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| lw | IF | ID | EX | ME | WB | | | | |
| addi | | IF | ID | EX | ME | WB | | | |
| addu | | | IF | ID | EX | ME | WB | | |
| subu | | | | IF | ID | EX | ME | WB | |
| add | | | | | IF | ID | EX | ME | WB |

![HazardEx1Reorder](../assets/HazardEx1Reorder.png)

With `addi` filling the load delay slot, `addu` can take the loaded value by MEM-ALU forwarding and the fragment finishes in 9 cycles.

### Example 2

```text
sub $t2, $t1, $t3
and $t7, $t2, $t5
or  $t8, $t6, $t2
add $t9, $t2, $t2
sw  $t5, 12($t2)
```

Dependencies:

- RAW between `sub` and `and`
- RAW between `sub` and `or`
- RAW between `sub` and `add`
- RAW between `sub` and `sw`

On the basic datapath with ALU-ALU and MEM-ALU forwarding added:

- ALU-ALU from `sub` to `and`
- MEM-ALU from `sub` to `or`
- `sub` to `add` RAW solved by register file design
- \(5 + 1 + 1 + 1 + 1 = 9\)

| | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| sub | IF | ID | EX | ME | WB | | | | |
| and | | IF | ID | EX | ME | WB | | | |
| or | | | IF | ID | EX | ME | WB | | |
| add | | | | IF | ID | EX | ME | WB | |
| sw | | | | | IF | ID | EX | ME | WB |

![HazardEx2Forward](../assets/HazardEx2Forward.png)

`and` takes `$t2` by ALU-ALU forwarding in cycle 4, and `or` takes `$t2` by MEM-ALU forwarding in cycle 5, so the five instructions finish in 9 cycles with no `nop`.

The `sw` reads `$t2` as its base register after `sub` has already produced it, and the count stays at one extra cycle per instruction. The timing diagram on the slide labels the fourth row `and`; the code on that same slide is `add $t9, $t2, $t2`.

### Example 3

```text
for: beq  $t6, $t7, end
     add  $t0, $t0, $t1
     addi $t6, $t6, 1
     j    for
end: sub  $t1, $t6, $0
```

The question asks for two loops, excluding the `sub`.

### Basic datapath

- Since this is a loop, there is a RAW dependency between `addi` and `beq`. The slide writes that dependency as `andi` and `beq`; the code uses `addi`
- Two `nop` follow `beq` for the control hazard
- One `nop` follows `j` for the control hazard
- First loop: \(5 + 2\text{ nop} + 3 + 1\text{ nop}\)
- In the second loop, `beq` overlaps with previous instructions
- Second loop: \(1 + 2\text{ nop} + 3 + 1\text{ nop}\)
- Total: 18

First loop: \(5 + 2 + 3 + 1 = 11\). Second loop: \(1 + 2 + 3 + 1 = 7\). Total \(11 + 7 = 18\).

![HazardEx3Basic](../assets/HazardEx3Basic.png)

On the basic datapath each `beq` is followed by two `nop` rows and each `j` by one `nop` row, and the second `beq` starts while the first jump is still draining, for 18 cycles.

### Optimized datapath

Minimize the clock cycles for two loops, and name the optimizations.

- Special branch comparator in the ID stage
- The branch delay slot cannot be filled
- Using `addi` would change the meaning of the code
- `$t6` is used again after the loop, so `addi` cannot move into the slot
- The jump cannot be used, for control-flow reasons
- Total savings: 1 `nop` per branch, so 16 cycles now
- If using branch prediction, all `nop`s after `beq` are removed

![HazardEx3Optimized](../assets/HazardEx3Optimized.png)

With the ID-stage comparator each `beq` needs only one `nop`, the jump delay `nop` stays, and the two loops take 16 cycles.
