# Single Cycle Datapath

The CPU is split into a **datapath** and a **control** unit. This lecture builds the datapath: the circuits that actually move and compute data while an instruction runs. The control signals that steer those circuits get their own lecture in [CPU Control](CPU Control.md).

## Overview

### Parts of the Processor

- **CPU / Processor**: the working part of the computer, a single integrated circuit ("chip") that houses one or more cores.
- **Datapath**: the flow of data through the processor. This is the circuits and logic, arithmetic, and everything that does the actual work.
- **Control**: controls the flow of data through the datapath, and the circuits' operations (for example, what operation the ALU will perform).
- **Core**: an independent "execution unit" on a CPU. A core contains a datapath and a control unit.

### Preview of the MIPS Datapath

This is the finished picture. We will build toward it one piece at a time.

![MipsDatapathPreview](assets/MipsDatapathPreview.png)

Notice the instruction word split into `Rs<21:25>`, `Rt<16:20>`, `Rd<11:15>`, and `Imm16<0:15>`, plus the control labels `nPC_sel`, `RegDst`, `RegWr`, `Equal`, `ALUctr`, `MemWr`, `MemtoReg`, `ExtOp`, and `ALUSrc`.

`RegDst` is the mux that picks the write register: `1` means `Rd`, `0` means `Rt`. The rest of those labels are named here and explained in the next lecture.

### The Five Stages

MIPS datapath execution is split into five stages:

1. **IF**: Instruction Fetch
2. **ID**: Instruction Decode
3. **EX / ALU**: Execute / Arithmetic
4. **MEM**: Access Memory
5. **WB**: Write-back result

On the full diagram those stages sit on top of the same circuits:

![MipsDatapathSpotStages](assets/MipsDatapathSpotStages.png)

Notice the five red circles: fetch around the PC and instruction memory, decode around the register file, execute around the ALU, memory around data memory, and write-back along the long path back to the register file.

The lecture then redraws the same idea as a **simplified datapath**. This is the drawing used for the rest of the five-stage walkthrough and the instruction traces.

![SimplifiedDatapath](assets/SimplifiedDatapath.png)

Notice the left-to-right path PC, instruction memory, registers, ALU, data memory, with the stage labels IF, ID, EX, MEM, and WB underneath.

### Why Five Stages

MIPS designers chose five stages. SPARC and Motorola did the same, and this layout is called the **Classic RISC Pipeline**.

Other architectures pick a different count. Intel has used 7, 10, 20, and 31 stages. More stages means more complexity in the circuits and the control.

Roughly speaking, each stage takes the same amount of time. That fact is the setup for the multi-cycle datapath later in the chapter.

### Single Cycle Clocking

A datapath is **single cycle** when the flow of data through all stages happens inside one clock cycle.

- The tic of the clock corresponds to the start of a new instruction.
- One instruction is fetched, decoded, and executed per clock cycle.
- The clock cycle must be long enough to account for the propagation delay of the entire datapath.

![SingleCycleStateMachine](assets/SingleCycleStateMachine.png)

Notice the combinational logic sitting between the current-state register and the next-state path: the datapath is that combinational work, and the register is what gets updated on the clock.

The five stages of one instruction have to finish before the next rising edge:

![SingleCycleClockWaveform](assets/SingleCycleClockWaveform.png)

Notice that instruction fetch, decode/register read, execute, memory, and register write all sit on one long clock pulse.

### Critical Path Clocking

The **critical path** determines the length of the clock cycle. The cycle must be long enough to accommodate the propagation delay of the longest path through the combination logic / datapath.

Recall: all registers are synchronized by the same rising edge of the clock.

![CriticalPathClocking](assets/CriticalPathClocking.png)

Notice the red path through the gates between the two registers: that longest path sets how far apart the clock edges can be.

The slides give no nanosecond delays or cycle time for this datapath. The only rule here is that the cycle has to cover the critical path.

### Multi-Cycle Datapath

A **multi-cycle datapath** uses one clock cycle per stage.

- The clock cycle must be long enough to accommodate the slowest stage.
- That split allows optimizations: skipping unused stages, and **pipelining**.
- Those optimizations wait until the next chapter.

![MultiCycleClocking](assets/MultiCycleClocking.png)

Notice each stage now gets its own clock pulse, so one instruction occupies five successive cycles.

## The Five Stages

The components of the datapath are the union of all circuitry needed by every instruction.

- Not every instruction will use every stage.
- Not every instruction will use every component within a stage.
- All of those components are still necessary to fulfill every instruction in the Instruction Set Architecture.

### Instruction Fetch

![InstructionFetchCircuit](assets/InstructionFetchCircuit.png)

Notice the red circle around the PC, the `+4` adder, the next-PC mux, and the instruction memory.

**Instruction Fetch**:

- The instruction is fetched from the instruction memory (banked L1 cache).
- Instructions are themselves encoded as a binary number.
- Instructions are stored in a memory word: 32 bits in the case of MIPS.
- Increment PC: update the program counter for the next fetch.

### Instruction Decode

![InstructionDecodeCircuit](assets/InstructionDecodeCircuit.png)

Notice the red circle covering the instruction word coming out of instruction memory, the `rd` / `rs` / `rt` / `imm` fields, and the register file.

**Instruction Decode**:

- Determine the type of instruction to execute. Read the **opcode**; it is always the first 6 bits in MIPS, regardless of the eventual type of instruction.
- Knowing the type, break the instruction into the proper chunks and determine the operands.
- Once the operands are known, read the actual data from registers, or extend immediates to 32 bits.

### Execute

![ExecuteAluCircuit](assets/ExecuteAluCircuit.png)

Notice the red circle around the ALU, which takes the register values (and the immediate path) and produces the result that continues toward data memory.

**Execute** (also called the ALU stage):

- Do the actual work of the instruction: add, subtract, multiply, shifts, logical operations, comparisons.
- For data transfer instructions, calculate the address to access. Data transfer instructions have an offset and a base address.
- Example: `lw $t1, 12($t0)` calculates memory address `$t0 + 12`.

### Memory Access

![MemoryAccessCircuit](assets/MemoryAccessCircuit.png)

Notice the red circle around data memory, which is addressed by the ALU result and can also take a store value from a register.

**Memory Access**:

- Access memory using the address calculated in the EX stage.
- The access can be a read or a write.
- If the instruction is not a memory-accessing instruction, this stage does nothing.
- Memory is relatively slow, so just reading (or writing) data from it takes as much time as a full arithmetic operation. Caching and the memory hierarchy still keep that fast.
- EX and MEM take roughly the same time (really, all stages are roughly the same time).

### Write Back

![WriteBackCircuit](assets/WriteBackCircuit.png)

Notice the red oval on the long wire that carries a result from the ALU / data-memory side back into the register file.

**Write Back**:

- Write back the calculated value to the register.
- That value could be the result of an arithmetic operation, or the result of a memory load.
- If nothing is being written back (for example on a memory store), this stage does nothing.
- This is separate from a write-back cache policy.

## Tracing the Datapath

Each example uses the simplified datapath. Red wires are the paths that instruction actually uses.

### add

`add $3, $1, $2` $\Rightarrow$ `$3 = $1 + $2`

| | op | rs | rt | rd | shamt | funct |
| --- | --- | --- | --- | --- | --- | --- |
| decimal | 0 | 1 | 2 | 3 | 0 | 32 |
| binary | 000000 | 00001 | 00010 | 00011 | 00000 | 100000 |

- **IF**: Fetch instruction and increment PC.
- **ID**: Read opcode, determine R-type instruction, read values of `$rs`, `$rt`.
- **EX**: Perform addition on the values stored in `$1` and `$2`.
- **MEM**: Do nothing.
- **WB**: Write the sum back to `$3`.

![AddInstructionTrace](assets/AddInstructionTrace.png)

Notice `reg[1]` and `reg[2]` enter the ALU, the sum passes through the unused data-memory box, and `reg[3] = reg[1] + reg[2]` is written back.

### slti

`slti $3, $1, 17` $\Rightarrow$ `$3 = ($1 < 17)`

| op | rs | rt | immediate |
| --- | --- | --- | --- |
| 001010 | 00001 | 00011 | 0000000000010001 |

- **IF**: Fetch instruction and increment PC.
- **ID**: Read opcode, determine I-type instruction, read values of `$rs` and the immediate.
- **EX**: Perform the comparison on the value of `$1` and the immediate.
- **MEM**: Do nothing.
- **WB**: Write the comparison result back to `$3`.

![SltiInstructionTrace](assets/SltiInstructionTrace.png)

Notice the write-register field is marked `x`, `$rt` is `3`, `reg[1]` is compared with immediate `17`, and `reg[3] = reg[1] < 17` is written back.

### sw

`sw $3, 16($1)` $\Rightarrow$ `Mem[$1 + 16] = $3`

| op | rs | rt | immediate |
| --- | --- | --- | --- |
| 101011 | 00001 | 00011 | 0000000000010000 |

- **IF**: Fetch instruction and increment PC.
- **ID**: Read opcode, determine I-type instruction, read values of `$rs`, `$rt`, and `imm`.
- **EX**: Calculate the memory address from `reg[1]` and `16` (offset).
- **MEM**: Write the value of `$3` into `Mem[reg[1] + 16]`.
- **WB**: Do nothing.

![SwInstructionTrace](assets/SwInstructionTrace.png)

Notice the ALU computes `reg[1] + 16` for the address, while `reg[3]` travels on the separate store-data wire into memory.

### lw

`lw $3, 16($1)` $\Rightarrow$ `$3 = Mem[$1 + 16]`

| op | rs | rt | immediate |
| --- | --- | --- | --- |
| 101011 | 00001 | 00011 | 0000000000010000 |

The slide prints opcode `101011` for this `lw`, the same opcode printed on the `sw` example.

- **IF**: Fetch instruction and increment PC.
- **ID**: Read opcode, determine I-type instruction, read values of `$rs` and `imm`.
- **EX**: Calculate the memory address from `reg[1]` and `16` (offset).
- **MEM**: Read the value of `Mem[reg[1] + 16]`.
- **WB**: Write the value of `Mem[reg[1] + 16]` to `$3`.

![LwInstructionTrace](assets/LwInstructionTrace.png)

Notice the ALU still computes the address `reg[1] + 16`, then data memory returns `Mem[reg[1] + 16]`, which is written back as `reg[3]`.

### Exercise: slt

`slt $10, $5, $6` computes `reg[10] = reg[5] < reg[6]`. The simplified datapath is numbered, and the lecture's used wires are listed in red.

![SltDatapathExercise](assets/SltDatapathExercise.png)

Notice the used wires are 1, 2, 3, 4, 6, 7, 8, 10, 11, 13, 14, so this compare skips the branch-immediate path, the immediate-to-ALU path, and the store-data path.

### Exercise: beq

The lecture poses `beq $8, $9, 128` on the same simplified datapath and does not give a wire list or a worked stage trace.

![BeqDatapathExercise](assets/BeqDatapathExercise.png)

Notice this drawing still feeds `imm` only into the next-PC box, with no comparator result or `nPC_sel` mux drawn on the wires.

## Datapath In-Depth

### Satisfying the ISA

The specification of the ISA and the datapath are highly coupled. We need enough circuitry to accommodate every possible instruction in the ISA.

Instructions belong to a few general categories, and we need circuitry for every one of them:

- All instructions use PC and instruction memory.
- Arithmetic: ALU, registers.
- Data transfer: registers, memory.
- Conditional jumping: PC, registers, comparator (ALU).
- Unconditional jumping: PC, registers.

`lw` is one instruction which makes use of every stage.

### Missing Datapath Details

The simplified datapath leaves several details out:

- Multiplexers are needed to control flow to and from registers, the ALU, and memory.
- On write back, is the data coming from the ALU ("pass-through memory") or being loaded from memory?
- Control is needed for which operation the ALU performs.
- Control is needed for whether memory and registers are being read or written.

### Multiplexers in the Datapath

The lecture asks where multiplexers are needed to control data flow, then circles three joins.

![DatapathMuxLocations](assets/DatapathMuxLocations.png)

Notice the three circles sit on the next-PC join, the second ALU-input join, and the write-back join after the ALU / data-memory results.

### Controlling the Multiplexers, ALU, and Circuitry

![DatapathController](assets/DatapathController.png)

Notice the Controller reads `opcode, funct` from the fetched instruction, then drives the PC mux, the `+4` path, instruction memory, the register file, the ALU, and data memory.

### MIPS Datapath with Control Signals

The same full drawing from the preview comes back with every control wire labeled.

![MipsDatapathControlSignals](assets/MipsDatapathControlSignals.png)

Notice each mux and memory block now has its own control input (`nPC_sel`, `RegDst`, `RegWr`, `ALUctr`, `MemWr`, `MemtoReg`, `ExtOp`, `ALUSrc`), and the ALU also produces `Equal`.

## Datapath Summary

- The ISA and the circuitry are highly coupled.
- The five stages are IF, ID, EX, MEM, and WB.
- Some stages go unused for some instructions.
- Single cycle: the clock cycle is determined by the propagation delay of the entire datapath.
- Multi-cycle: the clock cycle is determined by the propagation delay of the slowest stage.
- The datapath still needs extra control: multiplexers, ALU operation, and read/write enables.
