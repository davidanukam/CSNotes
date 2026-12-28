# Beyond Pipelining

Pipelining overlaps instructions, so several of them can be in flight at once. That still leaves CPI stuck near 1 if the processor only starts one instruction per cycle. This lecture goes past that: **instruction-level parallelism** that actually runs more than one instruction in the same cycle, plus the compiler and hardware tricks that make that possible.

## Instruction-level parallelism

**Instruction-level parallelism (ILP)** means executing multiple instructions at the same time.

- Instructions may simply overlap. That is pipelining.
- Instructions may be executed completely in parallel. That is superscalar execution.

Several techniques provide ILP, or help ILP reach a larger speed-up:

- **Pipelining.**
- **Branch prediction:** circuitry that guesses which way a branch (for example an if–then–else) will go before the outcome is known.
- **Superscalar execution:** execution of multiple instructions in parallel by using multiple execution units.
- **VLIW (very long instruction word):** a VLIW processor lets programs explicitly specify instructions to execute in parallel.
- **Register renaming:** a technique that exposes more ILP by eliminating false data dependencies.
- **Loop unrolling:** a technique that reduces or eliminates the instructions that control the loop, such as pointer arithmetic and “end of loop” tests on each iteration.

### Multiple issue processors

A **multiple issue processor** issues (executes) multiple instructions within a clock cycle. The goal is CPI $< 1$.

There are three families:

- VLIW processors
- Static superscalar processors (essentially the same as VLIW)
- Dynamic superscalar processors

All multiple issue processors have multiple execution units (ALUs) in the datapath. Depending on the type, other circuitry may also be duplicated or augmented.

Multiple issue and pipelining are separate ideas. In reality pipelining is so useful, and multiple issue came later, that every multiple issue processor is also pipelined.

### Static superscalar processors

The name **static** means the compiler does the code scheduling.

The datapath is basically side-by-side pipelines executing instructions at the same time. The compiler handles dependencies, hazards, and scheduling so that instructions on different datapaths do not conflict. This is near identical to VLIW, so the lecture skips the rest of the static superscalar details and spends the time on VLIW.

![StaticSuperscalarPipeline](../assets/StaticSuperscalarPipeline.png)

Notice three copies of the 5-stage pipeline, with EX split into INT+BRANCH, FP, VECTOR, and LOAD+STORE so different instruction types can occupy different routes in the same cycle.

## VLIW processors

**VLIW processors** have very long instruction words. Multiple instructions are encoded in a single (long) instruction memory word called an **issue packet**.

The instructions that can be packed together are limited. Usually the packet may contain only one `lw`/`sw`, only one branch, and the rest arithmetic.

In this scheme the instruction word size is not the same as the data memory word size. The simplest packing scheme just concatenates the instructions. Two 32-bit instructions sit together in one 64-bit instruction word.

![VliwIssuePacket](../assets/VliwIssuePacket.png)

Notice Instr. 1 and Instr. 2 are each 32 bits and together they make the one instruction word that IF fetches.

### A VLIW pipeline

In a VLIW pipeline:

- One IF unit fetches a single long word encoding multiple instructions.
- The ID stage must handle multiple simultaneous decodes and register reads.
- In the EX stage, each instruction is **issued** to a different execution unit (ALU).
- There is only one data memory to read from or write to, so there is a limit on which kinds of instructions can execute simultaneously.
- In the WB stage the register file must handle multiple writes, to different registers.

![VliwPipelineIssue](../assets/VliwPipelineIssue.png)

Notice each issue packet is fetched once, then four EX units run in that same cycle.

![FourStageVliwDatapath](../assets/FourStageVliwDatapath.png)

Notice IF feeding REG, four functional units side by side, and WB writing results back with a separate path into the branch unit.

### 2-issue MIPS example

Consider a 2-issue extension of MIPS.

- The first slot of the issue packet must be an arithmetic (R- or I-type) instruction or a branch.
- The second slot of the issue packet must be `lw` or `sw`.
- If the compiler cannot find an instruction for a slot, it inserts `nop`, much like a load-delay slot or a branch-delay slot.

The loop being scheduled is

```asm
loop:
    lw   $t0, 0($s1)      # $t0 = array element
    addu $t0, $t0, $s2    # add scalar in $s2
    sw   $t0, 0($s1)      # store result
    addi $s1, $s1, -4     # decrement pointer
    bne  $s1, $0, loop    # branch if $s1 != 0
```

```c
for (int i = n; i > 0; --i) {
    A[i] += s2;
}
```

The schedule has to respect a few rules from the lecture:

- Instructions in the same issue packet must be independent.
- Assume perfect branch prediction.
- Load-use and RAW dependencies still need to be handled.
- Assume all possible datapath optimizations (forwarding).

| | ALU or branch | Data transfer | CC |
| --- | --- | --- | --- |
| `loop:` | `nop` | `lw $t0, 0($s1)` | 1 |
| | `addi $s1, $s1, -4` | `nop` | 2 |
| | `addu $t0, $t0, $s2` | `nop` | 3 |
| | `bne $s1, $0, loop` | `sw $t0, 4($s1)` | 4 |

Scheduled 5 instructions in 4 cycles. In the limit, CPI approaches $4/5 = 0.8$. `nop`s do not count towards performance.

Walk the constraints:

- Cycle 1 cannot pair `addu` with the load, because `addu` needs `$t0` from that load. The ALU slot is a `nop`.
- Cycle 2 cannot use `$t0` yet, because the lecture still wants one instruction between a load and its use. Decrementing `$s1` is independent of `$t0`, so it fills the ALU slot.
- Cycle 3 can finally do `addu $t0, $t0, $s2`. There is no independent load or store left for this cycle, so the data-transfer slot is a `nop`.
- Cycle 4: `$s1` was already decremented, so the store offset has to change from `0($s1)` to `4($s1)`. The branch and the store are independent, so they pack together.

Sometimes when scheduling code you need to adjust offsets. That `4($s1)` is the example.

## Loop unrolling

Compilers use **loop unrolling** to expose more parallelism. The body of the loop is replaced with multiple copies of itself, still inside a loop.

```c
int i = 0;
for (i; i < n; i++) {
    A[i] += 10;
}
```

4-time loop unrolling:

```c
int i = 0;
for (i; i < n; i += 4) {
    A[i] += 10;
    A[i+1] += 10;
    A[i+2] += 10;
    A[i+3] += 10;
}
```

Notice `i += 4` in the unrolled code. Unrolling avoids unnecessary branch delays, and it lets the compiler schedule code more effectively and fill load-use slots.

### Unrolling the MIPS loop

The same array loop, unrolled 4 times, becomes

```asm
loop:
    lw   $t0, 0($s1)       # $t0 = array element
    lw   $t1, -4($s1)      # $t1 = array element
    lw   $t2, -8($s1)      # $t2 = array element
    lw   $t3, -12($s1)     # $t3 = array element
    addu $t0, $t0, $s2     # add scalar in $s2
    addu $t1, $t1, $s2
    addu $t2, $t2, $s2
    addu $t3, $t3, $s2
    sw   $t0, 0($s1)       # store result
    sw   $t1, -4($s1)
    sw   $t2, -8($s1)
    sw   $t3, -12($s1)
    addi $s1, $s1, -16     # decrement pointer
    bne  $s1, $0, loop     # branch if $s1 != 0
```

The loop body is not copied 4 times exactly.

- **Static register renaming:** `$t0` becomes `$t1`, `$t2`, `$t3` for successive copies of the body. The four array elements no longer fight over one register.
- The code can now be rescheduled so load-delay slots get filled.
- There are much fewer branch instructions and branch delay slots. The pointer steps by 16 instead of 4, so one `bne` covers four original iterations.

### Combining loop unrolling and VLIW

Same 2-issue extension of MIPS. First slot is ALU, second slot is data transfer. The datapath has all forwarding and possible optimizations.

Remember:

- Need one instruction between load and use.
- Insert `nop` if no instruction is possible.

| | ALU or branch | Data transfer | CC |
| --- | --- | --- | --- |
| `loop:` | `addi $s1, $s1, -16` | `lw $t0, 0($s1)` | 1 |
| | `nop` | `lw $t1, 12($s1)` `#-4` | 2 |
| | `addu $t0, $t0, $s2` | `lw $t2, 8($s1)` `#-8` | 3 |
| | `addu $t1, $t1, $s2` | `lw $t3, 4($s1)` `#-12` | 4 |
| | `addu $t2, $t2, $s2` | `sw $t0, 16($s1)` `#0` | 5 |
| | `addu $t3, $t3, $s2` | `sw $t1, 12($s1)` `#-4` | 6 |
| | `nop` | `sw $t2, 8($s1)` `#-8` | 7 |
| | `bne $s1, $0, loop` | `sw $t3, 4($s1)` `#-12` | 8 |

Scheduled 14 instructions in 8 cycles. In the limit, CPI $\rightarrow 8/14 \approx 0.57$.

The comments on the right are the original offsets, from before the pointer moved. The schedule decrements `$s1` by 16 in cycle 1, so every later address is 16 bytes higher:

- original `0($s1)` is now `16($s1)`
- original `-4($s1)` is now `12($s1)`
- original `-8($s1)` is now `8($s1)`
- original `-12($s1)` is now `4($s1)`

The load-use rule shows up in the timing. `lw $t0` is in cycle 1, and `addu $t0` waits until cycle 3. `lw $t1` is in cycle 2, and `addu $t1` waits until cycle 4. The same one-instruction gap holds for `$t2` and `$t3`. Cycle 2 has a `nop` in the ALU slot because `$t0` is not ready yet. Cycle 7 has a `nop` in the ALU slot because all four adds are done and the last store still has to happen before the branch packet.

## Dynamic superscalar processors

The name **dynamic** means the hardware does the code scheduling.

Because scheduling is dynamic, **out-of-order execution** can occur: instructions are actually executed in a different order than they are fetched.

This scheme allows different types of execution paths that take different amounts of time, for example a normal ALU, a floating point unit, and a memory load/store path. It is particularly good at overcoming stalls due to cache misses and other dependencies. The hardware becomes much more complex than the static schemes. The lecture points at Tomasulo’s algorithm as the classic version of this idea.

### A dynamic superscalar pipeline

![DynamicSuperscalarPipeline](../assets/DynamicSuperscalarPipeline.png)

Notice RD fanning out to ALU, MEM1/MEM2, FP1/FP2/FP3, and BR, whose different path lengths let a later instruction finish before an earlier one.

The stages work like this:

- Fetch one instruction per cycle as normal.
- “Pre-decode” the instruction and add it to the **instruction buffer** in the RD (dispatch) stage. Out-of-order execution means an instruction must wait for updated values of its operands.
- Once the operands are ready, the **dispatcher** sends the instruction to one of many execution units. This is where out-of-order execution is introduced.
- **Issue:** add the instruction to the buffer.
- **Dispatch:** send the instruction to an execution unit.

Dispatch/issue naming is sometimes reversed (IBM versus Intel/AMD). What matters is that there are two steps between fetch and execution.

![DynamicSuperscalarCompletion](../assets/DynamicSuperscalarCompletion.png)

Notice the centralized reservation station feeding execute pipes of different lengths, all draining into the completion buffer so results can be committed in program order.

Before WB, a **reorder buffer** or **completion** stage makes sure instructions are in order before writing results back. That write-back is also called **committing**. Out-of-order execution means WAR and WAW dependencies matter. Finally, instructions are **retired** and “exit” the datapath.

A centralized **reservation station** is both a dispatcher and an issuer.

### Pros and cons of dynamic scheduling

- The compiler is only so good at scheduling code. Data hazards are hard to resolve. The compiler only sees pointers, but the hardware sees actual memory addresses.
- Dynamic scheduling overcomes unpredictable stalls (cache misses) but requires complex circuitry.
- Dynamic scheduling more aggressively overlaps instructions, since operand values are read and then queued in reservation stations.
- Instructions are fetched in order, executed out of order, and then committed/retired in order and sequentially.
- Superscalar machines are usually augmented with fetching multiple instructions at once.

### Comparing multiple issue processors

| | VLIW | Static SS | Dynamic SS |
| --- | --- | --- | --- |
| Scheduling | Static | Static | Dynamic |
| Execution order | In-order | In-order | Out-of-order |
| Fetch | Single IF unit, many EX units | Many IF units, or one IF fetching multiple instructions, and many EX units | Single IF unit, many EX units. The IF unit might fetch multiple instructions per cycle |
| Who packs the work | Compiler packs instructions together in an issue packet | Compiler explicitly schedules each “route” through the datapath | Hardware issues ready instructions to free execution units |

![MultipleIssuePipelines](../assets/MultipleIssuePipelines.png)

Notice RISC as one instruction deep, static superscalar as stacked ordinary pipelines, dynamic superscalar adding Pre-Dec, Issue/Dec, and Re-ord, and VLIW fetching one long word that splits into several Reg/Dec, Exec, and Wr paths.

## Register renaming

### Writer-after-X dependencies

Out-of-order execution causes hazards beyond RAW dependencies.

A **WAR dependency** means writing a value after it is read by a previous instruction.

```asm
addi $t0, $t1, 2
add  $t1, $t3, $0
```

The `add` cannot write `$t1` until the `addi` has read its value of `$t1`.

A **WAW dependency** means writing a value after its destination has been written by a previous instruction. The later write has to happen last so future instructions see a consistent value.

```asm
addi $t1, $t4, 12
add  $t1, $t3, $0
```

If the `add` executed before the `addi`, the value of `$t1` would be incorrect.

### False dependencies

Some dependencies exist only because the same variable or register is reused.

```c
t0 = A[4];
t0 = t0 + 3;
A[4] = t0;
t0 = A[64];
t0 = t0 + 5;
A[64] = t0;
```

In out-of-order execution, the last 3 instructions cannot execute before the first 3 instructions, because of a WAR dependency between `A[4] = t0` and `t0 = A[64]`. The second group only needs a temporary. It does not need the first group’s `t0`.

Rename the second temporary:

```c
t0 = A[4];
t0 = t0 + 3;
A[4] = t0;
t1 = A[64];
t1 = t1 + 5;
A[64] = t1;
```

Renaming removes the false dependency. The two groups can now run in either order, or at the same time.

### How register renaming works

**Register renaming** is both a static and a dynamic technique. It helps superscalar pipelines and can fix WAR and WAW dependencies.

Code is modified so that every destination is replaced with a unique “logical” destination, sometimes called a **value name**. For every instruction which writes to a register, create a new value name for that destination.

- Reservation stations provide a hardware buffer for storing logical destinations.
- For dynamic renaming, hardware maintains a mapping from register names to logical destinations, so it can find the true operand values for incoming instructions.

Example:

```asm
add $t6, $t0, $t2
sub $t4, $t2, $t0
xor $t0, $t6, $t2
and $t2, $t2, $t6
```

Dependencies in the original names:

- RAW: `$t6` in `add` and `xor`
- WAR: `$t0` in `sub` and `xor`
- WAR: `$t0` in `add` and `xor`
- WAR: `$t2` in `add` and `and`
- WAR: `$t2` in `sub` and `and`

The slide lists the last WAR twice. Those five are the real ones.

### Register renaming example

Start with value names `V0` through `V3` for `$t0`, `$t2`, `$t4`, and `$t6`. Each write gets a fresh name, and the mapping for that architectural register is updated.

| Instr. | `$t0` | `$t2` | `$t4` | `$t6` | Renamed Instr. |
| --- | --- | --- | --- | --- | --- |
| Initially | V0 | V1 | V2 | V3 | — |
| `add $t6, $t0, $t2` | V0 | V1 | V2 | V4 | `add V4, V0, V1` |
| `sub $t4, $t2, $t0` | V0 | V1 | V5 | V4 | `sub V5, V1, V0` |
| `xor $t0, $t6, $t2` | V6 | V1 | V5 | V4 | `xor V6, V4, V1` |
| `and $t2, $t2, $t6` | V6 | V7 | V5 | V4 | `and V7, V1, V4` |

Walk it:

1. `add` reads the current `$t0` and `$t2` (`V0`, `V1`) and writes a new `$t6`, named `V4`.
2. `sub` still sees the old `$t0` and `$t2`, because `xor` and `and` have not renamed them yet. It writes a new `$t4`, named `V5`. The WAR on `$t0` is gone: `xor` will write `V6`, while `sub` already captured `V0`.
3. `xor` reads the renamed `$t6` (`V4`) and the still-current `$t2` (`V1`), then writes a new `$t0`, named `V6`.
4. `and` reads `$t2` (`V1`) and `$t6` (`V4`) and writes a new `$t2`, named `V7`. The WAR on `$t2` is gone: later uses of the old `$t2` still say `V1`.

The lecture’s filled-in last row writes `add V7, V1, V4`. The original instruction is `and $t2, $t2, $t6`, and the operands `V1` and `V4` are the current names of `$t2` and `$t6`, so the renamed instruction is `and V7, V1, V4`.

> [!IMPORTANT]
> RAW is the only true dependency. Register renaming removes WAR and WAW, which are false dependencies caused by reusing a name. Scheduling still has to wait for a real RAW, such as `xor` needing the `$t6` produced by `add`.

## Summary

- Multiple issue processors execute multiple instructions simultaneously, aiming for CPI $< 1$.
- VLIW uses statically scheduled issue packets.
- Loop unrolling exposes more parallelism and removes some branching overhead.
- Dynamic superscalar processors combat unexpected stalls (cache misses) by allowing out-of-order execution.
- Register renaming fixes WAR and WAW dependencies.
- RAW dependencies are the only true dependency and still must be accounted for in scheduling.
