# CPU Control

[Single Cycle Datapath](Single Cycle Datapath.md) built the circuits that move and compute data. This lecture adds the **CPU controller**: the logic that reads the instruction and sends the control signals that steer those circuits.

## Overview

### Controlling the Datapath

![ControllingTheDatapath](assets/ControllingTheDatapath.png)

Notice the Controller taking `opcode, funct` from the instruction, then driving the PC mux, the increment path, instruction memory, the register file, the ALU, and data memory.

### Control Signals

Just as with MUX, DEMUX, and ALU circuits, some circuits need control signals to help data flow or to control the operation of the circuit.

For an entire CPU datapath, that job is the **CPU controller**.

- The controller contains the logic which interprets instructions and sends out control signals.
- Many independent control signals are sent from the controller to each stage.
- Sometimes multiple signals are sent to one stage, each controlling a different component within that stage.

### MIPS Datapath with Control Signals

![MipsDatapathWithControl](assets/MipsDatapathWithControl.png)

Notice `Instruction<31:0>` is split into `Rs`, `Rt`, `Rd`, and `Imm16`, and the labeled controls are `nPC_sel`, `RegDst`, `RegWr`, `Equal`, `ALUctr`, `MemWr`, `MemtoReg`, `ExtOp`, and `ALUSrc`.

`RegDst` selects `Rd` when it is `1` and `Rt` when it is `0`. The ALU-source mux takes `busB` on `0` and the extended immediate on `1`. The write-back mux takes the ALU result on `0` and data memory on `1`.

## Control Signals

### Review: MUX

![MuxControlReview](assets/MuxControlReview.png)

Notice a 2-to-1 mux needs a 1-bit `S`, while a 4-to-1 mux needs a 2-bit `S = S1 S0`, even though every data wire can still be `n` bits wide.

The control signal `S` determines which input is used to set the output. It controls the flow of data.

The bit-width of the control signal is determined by the *number* of inputs to choose between. A 32-bit data path can still use a 1-bit `S`.

### Review: ALU

![AluOpControl](assets/AluOpControl.png)

Notice `OP` is the extra input that sits on the ALU and decides which of the two 32-bit operands' operations produces `Result`.

The control signal **OP** determines which arithmetic or logical operation is actually performed.

### Review: ALU Implementation

![AluMuxImplementation](assets/AluMuxImplementation.png)

Notice the circuit computes add/subtract, AND, and OR at the same time, then `S0` and `S1` pick which 32-bit result comes out as `R`.

One possible ALU implementation does all of the operations, and the control signal just controls a MUX to output the chosen result. On this drawing, `S0` also selects add versus subtract, and the add/subtract block reports overflow.

### Controlling Number Extenders

![ExtenderExtOp](assets/ExtenderExtOp.png)

Notice `imm16` is 16 bits in, 32 bits out, and **ExtOp** is the control that chooses how those extra bits are filled.

An **extender** is a circuit which extends the bit-width of a wire while maintaining its numerical value.

We have both unsigned and signed numbers, so we need a control signal to determine which extension to perform: **ExtOp**.

### Controlling Data Storage: Register

![RegisterWriteEnable](assets/RegisterWriteEnable.png)

Notice the register still has `clk`, and it also has a separate Write Enable, so `Data In` is stored only when that extra signal allows it.

Normally, registers are controlled by the clock. We can also have special registers whose states are only updated when a special control signal is activated. Those registers are updated when the control signal is `1` and the clock tic occurs simultaneously.

### Controlling Data Storage: Many Registers

![RegisterFileControl](assets/RegisterFileControl.png)

Notice the file is `32 x 32-bit Registers`, with 5-bit `RW`, `RA`, and `RB`, 32-bit `busW`, `busA`, and `busB`, plus Write Enable and Clk.

A **register file** is a collection of registers put together.

- `RA` and `RB` are the indices of the registers we want to read from.
- `RW` is the index of the register we want to write to.
- On the clock, if the write enable control signal is `1`, then write the data on `busW` to register `RW`.
- The clock does not affect reads, only writes.

### Controlling Data Storage: Data Memory

![DataMemoryControl](assets/DataMemoryControl.png)

Notice data memory takes an Address, Data In, Clk, and Write Enable, and it produces DataOut, with the same 32-bit data width as the register file buses.

A simplified **data memory** works much like a register file.

- Address specifies the memory address to read from or write to.
- DataOut is the data read from memory.
- DataIn is the data to be written.
- A write only occurs on the clock tic and when WriteEnable is `1`.
- The clock does not affect reads.

### Putting the Signals on the Datapath

The same full MIPS drawing is repeated once the individual circuits have been reviewed.

![MipsControlSignalsOverview](assets/MipsControlSignalsOverview.png)

Notice every storage block and mux now sits next to the control wire that enables it: `RegWr` on the register file, `MemWr` on data memory, `ALUctr` on the ALU, and the mux selects `nPC_sel`, `RegDst`, `ALUSrc`, `MemtoReg`, and `ExtOp`.

## Tracing Control Signals

### Instruction Fetch Unit and PC

![InstructionFetchPcMux](assets/InstructionFetchPcMux.png)

Notice the next PC is chosen by a MUX controlled by `nPC_sel`: one input is `PC + 4`, the other is the branch adder fed by `PC Ext`.

- For most instructions, simply perform `PC = PC + 4`.
- For a branch instruction we must do a special extension of the immediate value and then add it to PC.
- The next PC is decided by the MUX and the `nPC_sel` control signal.
- If the branch condition evaluates to true, then the control signal is set to `1` and the MUX chooses the branch address.

Recall: on branch instructions `PC = PC + 4 + (imm << 2)`. The `+ 4` will become clear in the next chapter.

### Tracing add

`add $rd, $rs, $rt`

![AddRegisterAluPath](assets/AddRegisterAluPath.png)

Notice `Rd`, `Rs`, and `Rt` feed the register file, `busA` and `busB` go into the ALU, and `Result` comes back on `busW`.

- The instruction writes to a register, so the `RegWr` control signal must be true.
- The `ALUctr` signal is decided from the instruction $\Rightarrow$ `op` and `funct`.
- `add`, `addu`, `sub`, `subu`, `or`, `and`, $\ldots$, all have opcode `= 0` but a different `funct`.

| op | rs | rt | rd | shamt | funct |
| --- | --- | --- | --- | --- | --- |
| 6 bits | 5 bits | 5 bits | 5 bits | 5 bits | 6 bits |

### Timing for add

![AddControlTiming](assets/AddControlTiming.png)

Notice the chain of delays after the clock edge: PC update, Instruction Memory Access Time, Delay through Control Logic, Register File Access Time, ALU Delay, then Register Write Occurs Here on the next clock edge.

The slides mark those delays by name and give no numeric times. The register write still waits for the following clock tic, after `busW` has the new ALU result.

### Tracing addui

`addui $rt, $rs, imm`

![AdduiControlPath](assets/AdduiControlPath.png)

Notice two new muxes: `RegDst` chooses whether `Rw` comes from `Rd` or `Rt`, and `ALUSrc` chooses whether the ALU's second input is `busB` or the extended immediate.

- Modify the previous path to allow a register or an immediate as input to the ALU.
- Modify the previous path to allow a write to `rd` or `rt`.
- R-type instructions have `RegDst = 'rd'`; I-type have `RegDst = 'rt'`.
- R-type have `ALUSrc = 'rt'` or `'busB'`; I-type have `ALUSrc = 'imm.'`.

### Tracing lw

`lw $rt, off($rs)`

![LwControlPath](assets/LwControlPath.png)

Notice `ExtOp` on the extender, the ALU still computing the address, and `MemtoReg` selecting memory data onto `busW`.

- Add **ExtOp** to allow for negative immediates.
- Add **MemToReg** to choose between the ALU result and data read from memory.
- Arithmetic still occurs with `$rs + off` to get the memory address.

### Tracing sw

`sw $rt, off($rs)`

![SwControlPath](assets/SwControlPath.png)

Notice the extra wire that takes `busB` straight to Data In, with `MemWr` enabling the store into data memory.

- Add a wire direct from the register file to data memory.
- Add **MemWr** control to only write the read register value on a store instruction.
- Arithmetic still occurs with `$rs + off` to get the memory address.

### Branch Instructions

`beq $rt, $rs, imm.`

![BeqControlPath](assets/BeqControlPath.png)

Notice the fetch unit is back on the left with `nPC_sel`, while the register file and ALU on the right produce `Equal` under `ALUctr`.

`nPC_sel ≡ Equal ∧ (opcode is a branch)`

If the branch condition fails (if `$rs ≠ $rt`) or the instruction is not a branch type, `PC = PC + 4`.

Remember: the datapath generally computes everything. Control signals determine which results are actually read, redirected, stored, and so on.

### Cumulative Datapath with Control Signals

![CumulativeControlDatapath](assets/CumulativeControlDatapath.png)

Notice this finished drawing has the fetch mux, `RegDst`, extender, `ALUSrc`, data memory, and write-back mux, and it still has no jump mux even though later tables include a Jump signal.

### Control Signal Values

![ControlSignalMeanings](assets/ControlSignalMeanings.png)

Notice the mux selects are drawn with `0` / `1` inputs, while the lecture then names the values those bits stand for.

| Signal | Values on the slide |
| --- | --- |
| `nPC_sel` | `'+4'`, `'branch'` |
| `RegDst` | `'rd'`, `'rt'` |
| `RegWr` | `1 ⇒ 'write'` |
| `ExtOp` | `'zero'`, `'signed'` |
| `ALUSrc` | `'rt'` / `'busB'`, `imm.` |
| `MemWr` | `1 ⇒ 'write'` |
| `MemToReg` | `'ALU'`, `'Mem'` |
| `ALUCtr` | `'add'`, `'sub'`, `'<'`, `'>'`, `'=='`, `'!='`, `'or'`, `'and'`, $\ldots$ |

### Tracing add in full

`add $rd, $rs, $rt`

![AddFullControlTrace](assets/AddFullControlTrace.png)

Notice the red path is register read, ALU add, write-back mux on `0`, then back into the register file, with the control values written next to each block.

| Signal | Value |
| --- | --- |
| `nPC_sel` | `+4` |
| `RegDst` | `1` |
| `RegWr` | `1` |
| `ALUctr` | `ADD` |
| `MemtoReg` | `0` |
| `MemWr` | `0` |
| `ALUSrc` | `0` |
| `ExtOp` | `x` |

The ALU also produces `zero` back toward the fetch unit, even though this `add` does not branch.

### Summary of Control Signals

The slides also give a truth table for `add`, `sub`, `ori`, `lw`, `sw`, `beq`, and `jump`. `x` means don't care / doesn't matter. Numeric values are not really important; they just give semantic meaning. For example `RegDst = 'rd'`, and `nPC_sel = 'branch'`.

![ControlSignalsTruthTable](assets/ControlSignalsTruthTable.png)

Notice `func` matters only for `add` and `sub`; every other column is chosen from `op` alone, and `jump` leaves `nPC_sel` as `?`.

| | add | sub | ori | lw | sw | beq | jump |
| --- | --- | --- | --- | --- | --- | --- | --- |
| func | 10 0000 | 10 0010 | Doesn't Matter | Doesn't Matter | Doesn't Matter | Doesn't Matter | Doesn't Matter |
| op | 00 0000 | 00 0000 | 00 1101 | 10 0011 | 10 1011 | 00 0100 | 00 0010 |
| RegDst | 1 | 1 | 0 | 0 | x | x | x |
| ALUSrc | 0 | 0 | 1 | 1 | 1 | 0 | x |
| MemtoReg | 0 | 0 | 0 | 1 | x | x | x |
| RegWrite | 1 | 1 | 1 | 1 | 0 | 0 | 0 |
| MemWrite | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| nPC_sel | 0 | 0 | 0 | 0 | 0 | 1 | ? |
| Jump | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| ExtOp | x | x | 1 | 1 | 1 | x | x |
| ALUctr | Add | Subtract | Or | Add | Add | Equal | x |

Reading a few columns:

- `add` / `sub`: write `rd`, second ALU input is the register (`ALUSrc = 0`), write-back comes from the ALU, registers are written, memory is not written.
- `ori`: write `rt`, ALU takes the immediate, `ExtOp = 1`, `ALUctr = Or`.
- `lw`: write `rt`, ALU adds the extended offset, write-back comes from memory.
- `sw`: no register write, memory write is `1`, ALU still adds.
- `beq`: no register write, `nPC_sel = 1`, `ALUctr = Equal`.
- `jump`: `Jump = 1`, registers and memory are not written, `nPC_sel` is `?`.

## Controller Implementation

### Many Inputs, Many Outputs

![ControllerIoBlock](assets/ControllerIoBlock.png)

Notice Control is fed by the split instruction fields `Op`, `Fun`, `Rt`, `Rs`, `Rd`, and `Imm16`, then sends `nPC_sel`, `RegWr`, `RegDst`, `ExtOp`, `ALUSrc`, `ALUctr`, `MemWr`, and `MemtoReg` into the datapath.

### Boolean Expressions for the Controller

The lecture writes one possible set of Boolean expressions. A `+` here is OR of instruction names, and a `·` is AND of bits.

$$
\begin{align*}
\text{RegDst} &= \text{add} + \text{sub} \\
\text{ALUSrc} &= \text{ori} + \text{lw} + \text{sw} \\
\text{MemtoReg} &= \text{lw} \\
\text{RegWrite} &= \text{add} + \text{sub} + \text{ori} + \text{lw} \\
\text{MemWrite} &= \text{sw} \\
\text{nPCsel} &= \text{beq} \\
\text{Jump} &= \text{jump} \\
\text{ExtOp} &= \text{lw} + \text{sw} \\
\text{ALUctr}[0] &= \text{sub} + \text{beq} \\
\text{ALUctr}[1] &= \text{or}
\end{align*}
$$

The `ALUctr` bits assume `ALUctr` is `00` ADD, `01` SUB, `10` OR.

Each instruction name is itself a product of opcode bits, and for the R-type ops also the funct bits. Here `op5` is the high opcode bit and `op0` is the low opcode bit, matching `op5 \ldots op0`.

$$
\begin{align*}
\text{rtype} &= \overline{op_5} \cdot \overline{op_4} \cdot \overline{op_3} \cdot \overline{op_2} \cdot \overline{op_1} \cdot \overline{op_0} \\
\text{ori} &= \overline{op_5} \cdot \overline{op_4} \cdot op_3 \cdot op_2 \cdot \overline{op_1} \cdot op_0 \\
\text{lw} &= op_5 \cdot \overline{op_4} \cdot \overline{op_3} \cdot \overline{op_2} \cdot op_1 \cdot op_0 \\
\text{sw} &= op_5 \cdot \overline{op_4} \cdot op_3 \cdot \overline{op_2} \cdot op_1 \cdot op_0 \\
\text{beq} &= \overline{op_5} \cdot \overline{op_4} \cdot \overline{op_3} \cdot op_2 \cdot \overline{op_1} \cdot \overline{op_0} \\
\text{jump} &= \overline{op_5} \cdot \overline{op_4} \cdot \overline{op_3} \cdot \overline{op_2} \cdot op_1 \cdot \overline{op_0} \\
\text{add} &= \text{rtype} \cdot func_5 \cdot \overline{func_4} \cdot \overline{func_3} \cdot \overline{func_2} \cdot \overline{func_1} \cdot func_0 \\
\text{sub} &= \text{rtype} \cdot func_5 \cdot \overline{func_4} \cdot \overline{func_3} \cdot \overline{func_2} \cdot func_1 \cdot \overline{func_0}
\end{align*}
$$

| op | rs | rt | rd | shamt | funct |
| --- | --- | --- | --- | --- | --- |
| 6 bits | 5 bits | 5 bits | 5 bits | 5 bits | 6 bits |

Those opcode products match the truth table: `add`/`sub` are `00 0000`, `ori` is `00 1101`, `lw` is `10 0011`, `sw` is `10 1011`, `beq` is `00 0100`, and `jump` is `00 0010`. `add` has funct `10 0000` and `sub` has funct `10 0010`.

The `beq` trace earlier made `nPC_sel` equal to `Equal` AND "opcode is a branch". This Boolean slide writes the simpler `nPCsel = beq`. The truth table also lists `ExtOp = 1` for `ori`, while this Boolean list has `ExtOp = lw + sw`.

### Implementing the Controller

![ControllerPlaScheme](assets/ControllerPlaScheme.png)

Notice opcode and func go into an AND block that produces the instruction flags `add`, `sub`, `ori`, `lw`, `sw`, `beq`, and `jump`, then an OR block turns those flags into the control outputs.

The lecture says this looks familiar: it is the same scheme as a **programmable logic array (PLA)**. The AND plane recognizes the instruction, and the OR plane combines those instruction flags into each control signal from the Boolean list.

### Patterson & Hennessy Controller

The textbook drawing uses a slightly different set of names on the same idea.

![PattersonHennessyController](assets/PattersonHennessyController.png)

Notice Control reads `Instruction[31-26]` and outputs `RegDst`, `Branch`, `MemRead`, `MemtoReg`, `ALUOp`, `MemWrite`, `ALUSrc`, and `RegWrite`, while a separate ALU control block reads `ALUOp` together with `Instruction[5-0]`.

A few details on that drawing:

- `Instruction[25-21]` is Read register 1, `Instruction[20-16]` is Read register 2, and a mux chooses the Write register from `Instruction[20-16]` or `Instruction[15-11]` under `RegDst`.
- The 16-bit immediate is sign-extended, then shifted left by 2 before it is added to `PC + 4` for the branch target.
- `Branch` is ANDed with the ALU `Zero` output to drive the PC mux.
- Data memory has both `MemRead` and `MemWrite`.
- ALU control is generated from `ALUOp` plus `Instruction[5-0]`, which is the funct field of an R-type instruction.

## Single Cycle Processor Summary

- Instruction Set Architecture $\leftrightarrow$ Datapath. Instructions determine the circuits needed in the datapath, and the limitations of those circuits influence the allowable instructions.
- Classic RISC Datapath: IF, ID, EX, MEM, WB.
- The clock cycle must be long enough to account for the time of the critical path through the datapath.
- MUXes control flow of data through the datapath.
- The controller takes opcode and funct as input, outputting the control signals that control MUXes, the ALU, and writing.
- The Boolean logic here is complex: it must account for every possible combination of instructions and data.
