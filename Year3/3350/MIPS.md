# Introduction to MIPS

This chapter is about putting the combinational circuits and state circuits together so we can see how a CPU actually works. Two questions sit under that:

- How does data flow through the CPU?
- How are the path and circuits (MUX, ALU, registers) controlled?

MIPS is the language we use to talk about that path. Later notes walk the hardware; this one is the ISA, the assembly, and the small programs from the slides.

## Overview

### Preview: MIPS Datapath

![MipsDatapathPreview](assets/MipsDatapathPreview.png)

This is the path we are building toward: instruction memory, the register file, the ALU, data memory, the PC, and the muxes that steer them. Control signals such as `RegWr`, `ALUSrc`, `MemWr`, and `MemtoReg` decide which boxes actually do work on a given instruction.

### MIPS ISA

**MIPS ISA** stands for **Microprocessor without Interlocked Pipelined Stages**.

- **Instruction set architecture:** the language of the computer
- **Microprocessor:** a CPU
- **Interlocking:** comes in Chapter 4
- **Pipelined stages:** the datapath is broken into a ubiquitous 5-stage pipeline (more on this in Chapter 4)

MIPS is a **RISC** ISA. **RISC** means **Reduced Instruction Set Computer**: the provided instructions are simple, so the datapath is simple.

**CISC** is a **Complex Instruction Set Computer**. CISC instructions can be very “meta”, each performing many lower-level instructions.

### The 5 Stages of the Datapath

1. **IF:** Instruction Fetch
2. **ID:** Instruction Decode
3. **EX/ALU:** Execute/Arithmetic
4. **MEM:** Access Memory
5. **WB:** Write-back result

![MipsDatapathStages](assets/MipsDatapathStages.png)

The circles on this slide mark those same five jobs on the datapath: fetch from instruction memory and pick the next PC, decode the instruction and read registers, do the ALU work, touch data memory, then write a result back into the register file.

### Coupling of ISA and Datapath

A datapath must be built to satisfy the requirements of the ISA.

- Instructions in the ISA determine what is needed internally
- Circuitry limits possible instructions
- Built from combinational blocks composed together

We begin by looking at the MIPS ISA before looking at the datapath components. We need a common language to discuss the datapath and give concrete examples.

### Layers of an ISA

Start at high-level and work down:

- **MIPS assembly**
- **MIPS instruction formats**
- **MIPS instruction binary**
  - Everything on a computer is a number
  - Recall instruction memory cache (banked L1 cache)

MIPS assembly is a type of **RTL**: **Register Transfer Language**. Everything in MIPS is specified by registers and movement between them or between registers and memory.

Most often, we abstract away the concept of caches here and assume the CPU talks directly with memory. In reality, the circuitry of the cache automatically abstracts away the memory hierarchy and handles cache hits/misses.

## MIPS Assembly

### Registers and Memory

Registers:

- 32 general purpose 32-bit integer registers, denoted `$0`–`$31`
- `$0` always holds the value 0
- `$31` is reserved as the **link register**: stores the point in instruction memory to return to after a function call
- `$PC` holds the **program counter** — address of current instruction
- `$HI` & `$LO` store results of multiplication/division

Memory:

- 32-bit words and 32-bit memory addresses
- **Byte-addressable** memory
- Indexed like a big array of bytes: `Mem[0]`, `Mem[1024]`, `Mem[32768]`

### RTL Examples

3-operand arithmetic:

```mips
add $8, $9, $10
```

$$R[8] \leftarrow R[9] + R[10]$$

```mips
sub $8, $9, $10
```

$$R[8] \leftarrow R[9] - R[10]$$

2-operand arithmetic (**immediate** arithmetic):

```mips
addi $8, $9, 127
```

$$R[8] \leftarrow R[9] + 127$$

Data transfer (memory accesses):

```mips
lw $13, 32($10)
```

$$R[13] \leftarrow Mem[R[10] + 32]$$

```mips
sw $13, 8($10)
```

$$Mem[R[10] + 8] \leftarrow R[13]$$

### 3-Operand Arithmetic

```text
op $rd, $rs, $rt
≡
$rd = $rs op $rt
```

- `$rd` is the destination register
- `$rs` is the (first) source register
- `$rt` is the second source register
- `op` is some arithmetic operation: `add`, `addu`, `sub`, `subu`, `and`, `or`, `xor`, …

These instructions assume an interpretation of the bits stored in the registers. The programmer/compiler must choose the proper instruction for the data. `add` vs `addu` is the typical example.

### 2-Operand Arithmetic

```text
op $rt, $rs, imm
≡
$rt = $rs op imm
```

- `$rt` is the destination register
- `$rs` is the source register
- `imm` is an **immediate** — a number whose value is hard-coded into the instruction
  - C example: `int i = j + 12;`
- `op` is some arithmetic operation:
  - `addi`, `addiu`, `subiu`, `andi`, `ori`, `xori`, …
  - `sll`, `srl` (logical); `sla`, `sra` (arithmetic) (shifts are really a special case of R-type instructions)

These instructions assume an interpretation of the bits stored in the register. The programmer/compiler must choose the proper instruction for the data: signed vs unsigned arithmetic, logical vs arithmetic shifts.

### Data Transfer

```text
lw $rt, offset($rs)
≡
$rt = Mem[$rs + offset]

sw $rt, offset($rs)
≡
Mem[$rs + offset] = $rt
```

- `$rt` is the “value” register
- `$rs` is the “address” register
- `offset` is an immediate

It is also possible to load and store bytes and halfwords:

- `lb`, `sb` (byte)
- `lwr`, `swr` (least-significant halfword)
- `lwl`, `swl` (most-significant halfword)

### A View of Memory

![MipsMemoryView](assets/MipsMemoryView.png)

The register file takes two 5-bit source addresses and a 5-bit destination, and 32-bit words move between those registers and a byte-addressable memory of \(2^{30}\) words. In reality the processor interfaces with the L1 data cache, and the little boxes at the bottom of memory are the four bytes of one word.

### Endianness

**Endianness:** the ordering of multiple bytes which are intended to be interpreted together as a single number. Important in memory layout, digital signals, networks, etc.

Consider the number `0xAABBCCDD`:

- **Little-endian:** the least-significant byte is stored/sent first. Ordering: `0xDD`, `0xCC`, `0xBB`, `0xAA`
- **Big-endian:** the most-significant byte is stored/sent first. Ordering: `0xAA`, `0xBB`, `0xCC`, `0xDD`

MIPS is big-endian. Big-endian is conceptually easier, but little-endian has performance benefits. In reality, hardware handles all conversions to and from, so we rarely care.

### Special Register Names

The 32 registers also have conventional names:

- `$zero`: the zero-valued register (`$0`)
- `$at`: reserved for compiler (`$1`)
- `$v0`, `$v1`: result values (`$2`, `$3`)
- `$a0`–`$a3`: arguments (`$4`–`$7`)
- `$t0`–`$t9`: temporaries (`$8`–`$15`, `$24`, `$25`). Can be overwritten by callee
- `$s0`–`$s7`: saved (`$16`–`$23`). Must be saved/restored by callee
- `$gp`: global pointer for static data (`$28`)
- `$sp`: stack pointer (`$29`)
- `$fp`: frame pointer (`$30`)
- `$ra`: return address (`$31`)

`$0` and `$zero` are the same register. The small programs on these slides use both writings.

## Instruction Fetch & Instruction Decode

### Instruction Fetch

![MipsInstructionFetch](assets/MipsInstructionFetch.png)

Instruction fetch is the left side of the datapath: the PC, the adders that compute the next PC, and instruction memory.

**IF — Instruction Fetch** is the simplest part of the datapath. One job: fetch the next instruction to execute from memory. A banked L1 cache means there is a separate cache just for instructions.

1. On the clock’s rising edge, update the value of PC — program counter. Essentially the index into instruction memory.
2. Fetch the instruction from memory and pass it to the next stage: instruction decode.
3. Prepare for the next instruction: calculate `PC + 4` (4 bytes since instructions are word-aligned).

### Instruction Decode

![MipsInstructionDecode](assets/MipsInstructionDecode.png)

Instruction decode splits the fetched instruction into bit fields, reads the register file, and extends the 16-bit immediate to 32 bits.

**ID — Instruction Decode** breaks the binary value of an instruction into its parts and decides what to do. Instructions eventually get compiled down to bytecode (i.e. binary). It also gets the values ready for arithmetic: registers, immediates.

1. Break the instruction into individual bit segments
2. Access operand values from registers
3. Extend immediate to 32 bits (if using)

But how to break the instruction? That is what the three instruction formats are for.

## MIPS Instruction Formats

Every instruction in MIPS is 32 bits. A memory word is 32 bits, after all.

All instructions belong to 3 predefined formats:

- **R-Type:** “Register”
- **I-Type:** “Immediate”
- **J-Type:** “Jump”

Each format defines how those 32 bits of instruction data are broken up into individual **bit-fields** and how they are interpreted during the ID stage.

The first 6 bits always encode the **opcode**. The opcode determines the type of instruction and the format of the remaining bits.

### R-Type Instructions

R-Type instructions usually have 3 registers as their operands. “Register type”. General arithmetic operations.

| field | bits | meaning |
| --- | --- | --- |
| `op` | 6 | the opcode |
| `rs` | 5 | first source register |
| `rt` | 5 | second source register |
| `rd` | 5 | destination register |
| `shamt` | 5 | shift amount; used for shift instructions, 0 otherwise |
| `funct` | 6 | the arithmetic function the ALU should perform |

### R-Type Examples

```mips
add $t0, $s1, $s2
```

| op | `$s1` | `$s2` | `$t0` | shamt | add |
| --- | --- | --- | --- | --- | --- |
| 0 | 17 | 18 | 8 | 0 | 32 |
| `000000` | `10001` | `10010` | `01000` | `00000` | `100000` |

```mips
sub $t0, $s1, $s2
```

| op | `$s1` | `$s2` | `$t0` | shamt | sub |
| --- | --- | --- | --- | --- | --- |
| 0 | 17 | 18 | 8 | 0 | 34 |
| `000000` | `10001` | `10010` | `01000` | `00000` | `100010` |

For R-Type instructions the opcode and `funct` together determine the operations to perform.

Shifts look a bit different:

```mips
sll $s0, $t0, 4
```

| op | rs | `$t0` | `$s0` | 4 | shift left |
| --- | --- | --- | --- | --- | --- |
| 0 | 0 | 8 | 16 | 4 | 0 |
| `000000` | `00000` | `01000` | `10000` | `00100` | `000000` |

Shift instructions have two registers and an immediate, but they are not immediate instructions. Here, the allowed value of the shift amount is only 5 bits, not 16 bits as in an immediate-type instruction.

### Bit-Wise Logical Operations

`and` is useful to **mask** (remove) bits in a word: select some bits, clear others to 0.

```mips
and $t0, $t1, $t2
```

```text
$t2  0000 0000 0000 0000 0000 1101 1100 0000
$t1  0000 0000 0000 0000 0011 1100 0000 0000
$t0  0000 0000 0000 0000 0000 1100 0000 0000
```

`or` is useful to include bits in a word: set some bits to 1, leave others unchanged.

```mips
or $t0, $t1, $t2
```

```text
$t2  0000 0000 0000 0000 0000 1101 1100 0000
$t1  0000 0000 0000 0000 0011 1100 0000 0000
$t0  0000 0000 0000 0000 0011 1101 1100 0000
```

### I-Type Instructions

I-Type instructions always have 2 registers and an immediate. “Immediate type”. Immediate arithmetic, data transfer, branch.

| field | bits | meaning |
| --- | --- | --- |
| `op` | 6 | the opcode |
| `rs` | 5 | first source register |
| `rt` | 5 | second source (or destination) register |
| `imm` | 16 | the immediate/constant |

### I-Type Examples

```mips
addi $t1, $t0, 10
```

| op | `$t0` | `$t1` | 10 |
| --- | --- | --- | --- |
| 8 | `$t0` | `$t1` | 10 |
| `001000` | `01000` | `01001` | `0000000000001010` |

```mips
addiu $t1, $t0, 10
```

| op | `$t0` | `$t1` | 10 |
| --- | --- | --- | --- |
| 9 | `$t0` | `$t1` | 10 |
| `001001` | `01000` | `01001` | `0000000000001010` |

Unsigned instructions will not signal an exception on overflow.

Loads and stores use the immediate as the offset:

```mips
lw $t1, 12($t0)
```

| op | `$t0` | `$t1` | 12 |
| --- | --- | --- | --- |
| 35 | `$t0` | `$t1` | 12 |
| `100011` | `01000` | `01001` | `0000000000001100` |

```mips
sw $t1, 32($t0)
```

| op | `$t0` | `$t1` | 32 |
| --- | --- | --- | --- |
| 43 | `$t0` | `$t1` | 32 |
| `101011` | `01000` | `01001` | `0000000000100000` |

Branches use the immediate as a word offset:

```mips
bne $t0, $t1, 24
```

```text
if ($t0 != $t1)
    PC = PC + 4 + (24 << 2);
else
    PC = PC + 4;
```

| op | `$t0` | `$t1` | 24 |
| --- | --- | --- | --- |
| 5 | `$t0` | `$t1` | 24 |
| `000101` | `01000` | `01001` | `0000000000011000` |

The immediate `24` is a count of instructions, so it is shifted left by 2 to become a byte offset of 96.

### J-Type Instructions

J-Type instructions have just one big immediate, called a **target**. “Jump type”. Only two instructions: `j` (jump) and `jal` (jump and link).

| field | bits | meaning |
| --- | --- | --- |
| `op` | 6 | the opcode |
| `target` | 26 | the target memory address to jump to |

The target is always multiplied by 4 before being applied to the program counter.

### Pseudo-Direct Addressing

**Pseudo-direct addressing:** almost a direct addressing of instruction memory. The compiler usually handles the calculation of the exact jump target.

The next value of PC is `target × 4` combined with the upper 4 bits of the current PC:

$$nPC = (PC\ \\\&\ 0xf0000000)\ |\ (target << 2)$$

![AddressingInstructionMemory](assets/AddressingInstructionMemory.png)

Jumps paste the shifted jump address onto the top bits of the PC; branches add a PC-relative offset. Those are the two ways MIPS addresses instruction memory.

### Addressing Operands

![AddressingOperands](assets/AddressingOperands.png)

Operand addressing is the other half of the story: an I-type instruction can carry the constant itself, almost every instruction names registers, and a load or store adds a register to an address to reach a byte, halfword, or word in memory.

- **Immediate addressing**, I-Type instruction
- **Register addressing**, almost all instructions
- **Base addressing**, data transfer instructions

### Some Important Instructions

Knowing the binary values of each bit-field is not necessary, but understanding the semantic meaning of each instruction is important.

| Category | Instruction | Type | OP/funct | Example | Meaning |
| --- | --- | --- | --- | --- | --- |
| Logic & Arith. | add | R | 0/32 | `add $s1, $s2, $s3` | `$s1 = $s2 + $s3` |
| | subtract | R | 0/34 | `sub $s1, $s2, $s3` | `$s1 = $s2 - $s3` |
| | add immediate | I | 8 | `addi $s1, $s2, 6` | `$s1 = $s2 + 6` |
| | and/or | R | 0/(36/37) | `(and/or) $s1, $s2, $s3` | `$s1 = $s2 (∧/∨) $s3` |
| | (and/or) immediate | I | 12/13 | `(andi/ori) $s1, $s2, 6` | `$s1 = $s2 (∧/∨) 6` |
| | shift right logical | R | 0/2 | `srl $rd, $rt, 4` | `$rd = $rt >> 4` |
| | shift right arithmetic | R | 0/3 | `sra $rd, $rt, 4` | `$rd = $rt >> 4` |
| Data Transfer | load word | I | 35 | `lw $s1, 24($s2)` | `$s1 = Memory($s2+24)` |
| | store word | I | 43 | `sw $s1, 24($s2)` | `Memory($s2+24) = $s1` |
| | load byte | I | 32 | `lb $s1, 25($s2)` | `$s1 = Memory($s2+25)` |
| | store byte | I | 40 | `sb $s1, 25($s2)` | `Memory($s2+25) = $s1` |
| Cond. Branch | br on equal | I | 4 | `beq $s1, $s2, L` | `if ($s1 == $s2) go to L` |
| | br on not equal | I | 5 | `bne $s1, $s2, L` | `if ($s1 != $s2) go to L` |
| | set less than | R | 0/42 | `slt $s1, $s2, $s3` | `if ($s2 < $s3) $s1 = 1 else $s1 = 0` |
| | set less than immediate | I | 10 | `slti $s1, $s2, 6` | `if ($s2 < 6) $s1 = 1 else $s1 = 0` |
| Uncond. Jump | jump | J | 2 | `j 250` | go to 1000 |
| | jump register | R | 0/8 | `jr $t1` | go to `$t1` |
| | jump and link | J | 3 | `jal 250` | go to 1000; `$ra = PC+4` |

`j 250` and `jal 250` go to 1000 because the target is multiplied by 4.

### Full Method Example: `swap`

```c
void swap(int v[], int k) {
    int temp;
    temp = v[k];
    v[k] = v[k+1];
    v[k+1] = temp;
}
```

```mips
swap:
    sll $t1, $a1, 2       # $t1 = k * 4
    add $t1, $a0, $t1     # $t1 = v+(k*4)
                          # (address of v[k])
    lw  $t0, 0($t1)       # $t0 (temp) = v[k]
    lw  $t2, 4($t1)       # $t2 = v[k+1]
    sw  $t2, 0($t1)       # v[k] = $t2 (v[k+1])
    sw  $t0, 4($t1)       # v[k+1] = $t0 (temp)
    jr  $ra               # return to calling routine
```

Words and `int` are both 32 bits here, so the index is multiplied by 4 with `sll $t1, $a1, 2`. The slide’s walkthrough of this method is:

- Use labels for function names, loops, and branch targets
- Use argument registers for function args (`$a0` is `v`, `$a1` is `k`)
- Use t-registers to avoid saving s-registers to the stack
- `jr $ra` is the return

### A Branching Example

```c
int isNeg(int a0) {
    if (a0 < 0) {
        return 1;
    } else {
        return 0;
    }
}

void main() {
    isNeg(4);
}
```

```mips
isNeg:
    slt  $t0, $a0, $0
    beq  $t0, $0, isPos
    addi $v0, $0, 1
    jr   $ra
isPos:
    add  $v0, $0, $0
    jr   $ra
main:
    addi $a0, $0, 4
    jal  isNeg
```

- Use labels for targets: branches, functions
- Call functions with `jal`. Use a-registers for function args
- Use `$v0`, `$v1` registers for return values
- `slt` and `beq` together emulate inequalities

`slt $t0, $a0, $0` writes 1 into `$t0` when `$a0 < 0`. If that bit is 0, `beq` jumps to `isPos` and the return value is 0.

### A Pointer Example

```c
int loadEx(int* a0) {
    int t0 = a0[3];
    return t0;
}
```

```mips
loadEx:
    lw  $t0, 12($a0)
    add $v0, $t0, $0
    jr  $ra
```

A pointer is just a memory address. Use it as the base address in a `lw` or `sw` instruction. Careful with the offsets. Must compute the correct **byte-offset** from the array index. Here, we assumed the `int` type in C was 4 bytes, so index 3 is offset 12.

### A Loop Example

```c
n = 100;
v = 0;
for (int i = 0; i < n; i++) {
    v += i;
}
// ...
```

```mips
        addi $t0, $0, 100
        add  $t1, $0, $0
        add  $t2, $0, $0
loopi:
        slt  $t3, $t2, $t0
        beq  $t3, $0, done
        add  $t1, $t1, $t2
        addi $t2, $t2, 1
        j    loopi
done:
        # ...
```

`$t0` is `n`, `$t1` is `v`, `$t2` is `i`. Use `slt` and `beq` for the loop condition. Use labels to jump back to the beginning of the loop and to branch to after the loop.

## Aside: Program Memory Space

### Program Basics

- **Frame:** the encapsulation of one method call; arguments, local variables. “Enclosing subroutine context”
- **(Call) Stack (of frames):** the stack of method invocations. Base of the stack is the `main` method, each method call adds a frame to the stack
- **Heap:** globally allocated data that lives beyond the scope of the frame in which it was allocated
- **Static Data:** global data which is stored in a static memory address throughout the life of the program

### Special Registers for Procedures

- `$v0`, `$v1`: result values (`$2`, `$3`)
- `$a0`–`$a3`: arguments (`$4`–`$7`)
- `$t0`–`$t9`: temporaries (`$8`–`$15`, `$24`, `$25`). Can be overwritten by callee
- `$s0`–`$s7`: saved (`$16`–`$23`). Must be saved/restored by callee
- `$gp`: global pointer for static data (`$28`)
- `$sp`: stack pointer (`$29`)
- `$fp`: frame pointer (`$30`). The stack pointer before the current frame’s invocation
- `$ra`: return address (`$31`)

### Memory Layout in MIPS (and most languages)

![MemoryLayoutMips](assets/MemoryLayoutMips.png)

Higher memory addresses are at the top of this diagram. The stack grows downward from `$sp` at `7fff fffc` hex, dynamic data grows upward, static data sits around `$gp` at `1000 8000` hex, text starts at `0040 0000` hex, and the bottom of the space is reserved.

- **Text:** program code
- **Static data:** global variables
  - static/global variables, constant arrays, etc.
  - `$gp` initialized to an address allowing \(\pm\) offsets into this segment
- **Dynamic data:** heap, e.g. `malloc` in C, `new` in Java
- **Stack:** “automatic” storage

### Handling the Stack in MIPS

A procedure that uses saved registers, and that itself calls another procedure, has to park those registers on the stack and put them back before returning. This is the `sort` prologue and epilogue from the slides; the body calls `swap` a bunch of times to do bubble sort.

```mips
sort:
    addi $sp, $sp, -20    # make room on stack for 5 registers
    sw   $ra, 16($sp)     # save $ra on stack
    sw   $s3, 12($sp)     # save $s3 on stack
    sw   $s2, 8($sp)      # save $s2 on stack
    sw   $s1, 4($sp)      # save $s1 on stack
    sw   $s0, 0($sp)      # save $s0 on stack
    ...                   # procedure body
    ...                   # call swap a bunch to do bubble sort
exit1:
    lw   $s0, 0($sp)      # restore $s0 from stack
    lw   $s1, 4($sp)      # restore $s1 from stack
    lw   $s2, 8($sp)      # restore $s2 from stack
    lw   $s3, 12($sp)     # restore $s3 from stack
    lw   $ra, 16($sp)     # restore $ra from stack
    addi $sp, $sp, 20     # restore stack pointer
    jr   $ra              # return to calling routine
```

The stack grows toward lower addresses, so making room subtracts from `$sp`. Five registers times 4 bytes is 20. The next note, [MIPS Procedures and Compilation](MIPS%20Procedures%20and%20Compilation.md), fills in the procedure body and the rest of the calling convention.
