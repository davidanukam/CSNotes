# MIPS Procedures and Compilation

[Introduction to MIPS](MIPS.md) covered the ISA, the registers, and the small programs. This lecture is about calling procedures, living on the stack, and how a C program actually becomes something the loader can put in memory.

## Procedure Calling

### Steps Required

1. Place parameters in a place where the procedure can access them
2. Transfer control to the procedure
3. Acquire storage needed for the procedure
4. Perform the procedure’s operations
5. Place the result in a place where the calling procedure can access it
6. Return control to the point of origin

### Register Usage

The calling convention on these slides uses the same special names as the intro lecture:

- `$a0`–`$a3`: arguments (regs 4–7)
- `$v0`, `$v1`: result values (regs 2 and 3)
- `$t0`–`$t9`: temporaries. Can be overwritten by callee
- `$s0`–`$s7`: saved. Must be saved/restored by callee
- `$gp`: global pointer for static data (reg 28)
- `$sp`: stack pointer (reg 29)
- `$fp`: frame pointer (reg 30)
- `$ra`: return address (reg 31)

If a procedure wants to keep a value in an `$s` register, it has to save that register first and restore it before returning. `$t` registers are fair game for the callee to clobber.

### Procedure Call Instructions

**Procedure call:** jump and link

```mips
jal ProcedureLabel
```

- Address of the following instruction is put in `$ra`
- Jumps to the target address

**Procedure return:** jump register

```mips
jr $ra
```

- Copies `$ra` to the program counter
- Can also be used for computed jumps, e.g. for case/switch statements

## Leaf Procedures

A **leaf procedure** does not call another procedure. It still has to respect the calling convention, but it does not have to save `$ra` unless something else already uses that register.

### Leaf Procedure Example

```c
int leaf_example(int g, int h, int i, int j) {
    int f;
    f = (g + h) - (i + j);
    return f;
}
```

- Arguments `g`, …, `j` in `$a0`, …, `$a3`
- `f` in `$s0` (hence, need to save `$s0` on stack)
- Result in `$v0`

```mips
leaf_example:
    addi $sp, $sp, -4     # save $s0 on stack
    sw   $s0, 0($sp)
    add  $t0, $a0, $a1    # procedure body
    add  $t1, $a2, $a3
    sub  $s0, $t0, $t1
    add  $v0, $s0, $zero  # result
    lw   $s0, 0($sp)      # restore $s0
    addi $sp, $sp, 4
    jr   $ra              # return
```

The stack grows down, so the prologue subtracts 4 from `$sp` and stores the old `$s0`. After the arithmetic, `$s0` is copied into `$v0`, then `$s0` is restored and `$sp` is put back.

## Character Data and Strings

### Character Data

Byte-encoded character sets:

- **ASCII:** 128 characters. 95 graphic, 33 control
- **Latin-1:** 256 characters. ASCII, plus 96 more graphic characters
- **Unicode:** 32-bit character set. Used in Java, C++ wide characters, … Most of the world’s alphabets, plus symbols
- **UTF-8, UTF-16:** variable-length encodings

### String Copy Example

This is the naive C version. The string is **null-terminated**.

```c
void strcpy(char x[], char y[]) {
    int i = 0;
    while ((x[i] = y[i]) != '\0')
        i++;
}
```

- Addresses of `x`, `y` in `$a0`, `$a1`
- `i` in `$s0`

```mips
strcpy:
    addi $sp, $sp, -4     # adjust stack for 1 item
    sw   $s0, 0($sp)      # save $s0
    add  $s0, $zero, $zero # i = 0
L1:
    add  $t1, $s0, $a1    # addr of y[i] in $t1
    lbu  $t2, 0($t1)      # $t2 = y[i]
    add  $t3, $s0, $a0    # addr of x[i] in $t3
    sb   $t2, 0($t3)      # x[i] = y[i]
    beq  $t2, $zero, L2   # exit loop if y[i] == 0
    addi $s0, $s0, 1      # i = i + 1
    j    L1               # next iteration of loop
L2:
    lw   $s0, 0($sp)      # restore saved $s0
    addi $sp, $sp, 4      # pop 1 item from stack
    jr   $ra              # and return
```

A `char` is one byte, so the address of `y[i]` is just `$a1 + i`. `lbu` loads that byte unsigned, `sb` stores it, and the loop stops when the copied byte is 0.

## Non-Leaf Procedures

**Non-leaf procedures** are procedures that call other procedures.

For a nested call, the caller needs to save on the stack:

- Its return address
- Any arguments and temporaries needed after the call

Then restore from the stack after the call. `jal` overwrites `$ra`, so a non-leaf that still needs its own return address has to park `$ra` before the nested call.

### Non-Leaf Procedure Example: `fact`

```c
int fact(int n) {
    if (n < 1) return 1;
    else return n * fact(n - 1);
}
```

- Argument `n` in `$a0`
- Result in `$v0`

```mips
fact:
    addi $sp, $sp, -8     # adjust stack for 2 items
    sw   $ra, 4($sp)      # save return address
    sw   $a0, 0($sp)      # save argument
    slti $t0, $a0, 1      # test for n < 1
    beq  $t0, $zero, L1
    addi $v0, $zero, 1    # if so, result is 1
    addi $sp, $sp, 8      # pop 2 items from stack
    jr   $ra              # and return
L1:
    addi $a0, $a0, -1     # else decrement n
    jal  fact             # recursive call
    lw   $a0, 0($sp)      # restore original n
    lw   $ra, 4($sp)      # and return address
    addi $sp, $sp, 8      # pop 2 items from stack
    mul  $v0, $a0, $v0    # multiply to get result
    jr   $ra              # and return
```

Each recursive call gets its own 8-byte frame: original `n` at `0($sp)` and the caller’s `$ra` at `4($sp)`. The base case `n < 1` returns 1. Otherwise `fact` decrements `$a0`, calls itself, then multiplies the restored `n` by the recursive result sitting in `$v0`.

## Local Data on the Stack

Local data is allocated by the callee, e.g. C automatic variables.

**Procedure frame (activation record):** used by some compilers to manage stack storage. `$fp` is the frame pointer; on the intro slides it is described as the stack pointer before the current frame’s invocation.

### Memory Layout

![MemoryLayoutProcedures](assets/MemoryLayoutProcedures.png)

The same layout as the intro lecture: stack at the top growing down from `$sp` = `7fff fffc` hex, dynamic data growing up, static data around `$gp` = `1000 8000` hex, text at `0040 0000` hex, reserved at 0.

- **Text:** program code
- **Static data:** global variables, e.g. static variables in C, constant arrays and strings. `$gp` initialized to an address allowing \(\pm\) offsets into this segment
- **Dynamic data:** heap, e.g. `malloc` in C, `new` in Java
- **Stack:** automatic storage

## C Sort Example

This bubble sort is the long example: a leaf `swap`, then a non-leaf `sort` that calls it.

### Swap

```c
void swap(int v[], int k) {
    int temp;
    temp = v[k];
    v[k] = v[k+1];
    v[k+1] = temp;
}
```

- `v` in `$a0`, `k` in `$a1`, `temp` in `$t0`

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

`swap` only uses `$t` registers, so it does not touch the stack. `$t1` becomes the address of `v[k]`, then the two neighbouring words are exchanged.

### Sort in C

`sort` is non-leaf because it calls `swap`.

```c
void sort(int v[], int n) {
    int i, j;
    for (i = 0; i < n; i += 1) {
        for (j = i - 1; j >= 0 && v[j] > v[j + 1]; j -= 1)
            swap(v, j);
    }
}
```

- `v` in `$a0`, `n` in `$a1`, `i` in `$s0`, `j` in `$s1`

### The Full Procedure

```mips
sort:
    addi $sp, $sp, -20    # make room on stack for 5 registers
    sw   $ra, 16($sp)     # save $ra on stack
    sw   $s3, 12($sp)     # save $s3 on stack
    sw   $s2, 8($sp)      # save $s2 on stack
    sw   $s1, 4($sp)      # save $s1 on stack
    sw   $s0, 0($sp)      # save $s0 on stack
    ...                   # procedure body
    ...
exit1:
    lw   $s0, 0($sp)      # restore $s0 from stack
    lw   $s1, 4($sp)      # restore $s1 from stack
    lw   $s2, 8($sp)      # restore $s2 from stack
    lw   $s3, 12($sp)     # restore $s3 from stack
    lw   $ra, 16($sp)     # restore $ra from stack
    addi $sp, $sp, 20     # restore stack pointer
    jr   $ra              # return to calling routine
```

Five registers: `$s0`, `$s1`, `$s2`, `$s3`, and `$ra`. `$s0` and `$s1` hold `i` and `j`. `$s2` and `$s3` keep copies of `v` and `n`, because the call to `swap` is allowed to overwrite `$a0` and `$a1`. `$ra` has to be saved because `sort` itself calls `swap`.

### The Procedure Body

```mips
    move $s2, $a0         # save $a0 into $s2
    move $s3, $a1         # save $a1 into $s3
    move $s0, $zero       # i = 0
for1tst:
    slt  $t0, $s0, $s3    # $t0 = 0 if $s0 ≥ $s3 (i ≥ n)
    beq  $t0, $zero, exit1 # go to exit1 if $s0 ≥ $s3 (i ≥ n)
    addi $s1, $s0, -1     # j = i - 1
for2tst:
    slti $t0, $s1, 0      # $t0 = 1 if $s1 < 0 (j < 0)
    bne  $t0, $zero, exit2 # go to exit2 if $s1 < 0 (j < 0)
    sll  $t1, $s1, 2      # $t1 = j * 4
    add  $t2, $s2, $t1    # $t2 = v + (j * 4)
    lw   $t3, 0($t2)      # $t3 = v[j]
    lw   $t4, 4($t2)      # $t4 = v[j + 1]
    slt  $t0, $t4, $t3    # $t0 = 0 if $t4 ≥ $t3
    beq  $t0, $zero, exit2 # go to exit2 if $t4 ≥ $t3
    move $a0, $s2         # 1st param of swap is v (old $a0)
    move $a1, $s1         # 2nd param of swap is j
    jal  swap             # call swap procedure
    addi $s1, $s1, -1     # j -= 1
    j    for2tst          # jump to test of inner loop
exit2:
    addi $s0, $s0, 1      # i += 1
    j    for1tst          # jump to test of outer loop
```

Walk it the same way as the C:

- Save the parameters, set `i = 0`
- Outer loop: if `i ≥ n`, leave. Otherwise `j = i - 1`
- Inner loop: leave if `j < 0`. Load `v[j]` and `v[j+1]`. If `v[j+1] ≥ v[j]`, the pair is already ordered, so leave the inner loop
- Otherwise pass `v` and `j` to `swap`, decrement `j`, and test the inner loop again
- After the inner loop, `i += 1` and go back to the outer test

`move` is not a real machine instruction here. The assembler expands it, which is the next section.

## Assembler Pseudoinstructions

Most assembler instructions represent machine instructions one-to-one.

**Pseudoinstructions** are figments of the assembler’s imagination:

```mips
move $t0, $t1
```

becomes

```mips
add $t0, $zero, $t1
```

```mips
blt $t0, $t1, L
```

becomes

```mips
slt $at, $t0, $t1
bne $at, $zero, L
```

`$at` (register 1) is the assembler temporary. That is why `$at` is reserved for the compiler/assembler on the intro register list.

## Synchronization

Two processors sharing an area of memory: P1 writes, then P2 reads. A **data race** happens if P1 and P2 don’t synchronize. The result depends on the order of accesses.

Hardware support is required: an **atomic** read/write memory operation. No other access to the location is allowed between the read and the write. That could be a single instruction, say an atomic register ↔ memory swap, or an atomic pair of instructions.

### Synchronization in MIPS

- **Load linked:** `ll rt, offset(rs)`
- **Store conditional:** `sc rt, offset(rs)`
  - Succeeds if the location has not changed since the `ll`. Returns 1 in `rt`
  - Fails if the location is changed. Returns 0 in `rt`

Example: atomic swap (to test/set a lock variable)

```mips
try:
    add $t0, $zero, $s4   # copy exchange value
    ll  $t1, 0($s1)       # load linked
    sc  $t0, 0($s1)       # store conditional
    beq $t0, $zero, try   # branch store fails
    add $s4, $zero, $t1   # put load value in $s4
```

`$s4` starts as the value we want to write. `ll` copies the current memory word into `$t1`. `sc` tries to write the new value; if someone else touched that location, `$t0` comes back 0 and we retry. On success, the old memory value is moved into `$s4`, so the swap is done.

## Translation and Startup

![TranslationAndStartup](assets/TranslationAndStartup.png)

A C program is compiled to assembly, the assembler produces an object module, the linker combines that with library object code into an executable, and the loader copies the executable into memory. Many compilers produce object modules directly, skipping a separate assembly file.

### Producing an Object Module

The assembler (or compiler) translates the program into machine instructions and provides information for building a complete program from the pieces:

- **Header:** describes contents of the object module
- **Text segment:** translated instructions
- **Static data segment:** data allocated for the life of the program
- **Relocation info:** for contents that depend on the absolute location of the loaded program
- **Symbol table:** global definitions and external refs
- **Debug info:** for associating with source code

### Linking Object Modules

Linking produces an executable image:

1. Merge segments
2. Resolve labels (determine their addresses)
3. Patch location-dependent and external refs

A relocating loader could leave location dependencies for later fixing. With virtual memory, there is no need to do this: the program can be loaded into an absolute location in virtual memory space.

### Loading a Program

Load from the image file on disk into memory:

1. Read header to determine segment sizes
2. Create virtual address space
3. Copy text and initialized data into memory, or set page table entries so they can be faulted in
4. Set up arguments on the stack
5. Initialize registers (including `$sp`, `$fp`, `$gp`)
6. Jump to the startup routine
   - Copies arguments to `$a0`, … and calls `main`
   - When `main` returns, do an exit syscall

### Dynamic Linking

**Dynamic linking** only links/loads a library procedure when it is called.

- Requires procedure code to be relocatable
- Avoids image bloat caused by static linking of all (transitively) referenced libraries
- Automatically picks up new library versions

### Lazy Linkage

![LazyLinkage](assets/LazyLinkage.png)

On the first call, the `jal` goes through the indirection table into a stub that loads the routine ID and jumps to the linker/loader; after the DLL routine is remapped, later calls jump straight from the indirection table to the mapped routine.

## Compiler, Language, and Algorithm

### Effect of Compiler Optimization

![CompilerOptimizationEffect](assets/CompilerOptimizationEffect.png)

Compiled with `gcc` for Pentium 4 under Linux, turning optimization on drops instruction count and clock cycles and raises relative performance, while CPI itself can go up. Fewer instructions does not automatically mean a smaller CPI.

### Effect of Language and Algorithm

![LanguageAndAlgorithmEffect](assets/LanguageAndAlgorithmEffect.png)

Bubblesort still benefits a lot from C optimization and from Java/JIT, but Quicksort with no optimization already beats optimized Bubblesort, and interpreted Java stays far behind. The bottom chart is the Quicksort vs Bubblesort speedup: the algorithm gap is huge even before the compiler gets involved.

### Lessons Learnt

- Instruction count and CPI are not good performance indicators in isolation
- Compiler optimizations are sensitive to the algorithm
- Java/JIT compiled code is significantly faster than JVM interpreted
- Comparable to optimized C in some cases
- Nothing can fix a dumb algorithm!

### Concluding Remarks

Measure MIPS instruction executions in benchmark programs. Consider making the common case fast. Consider compromises.

| Instruction class | MIPS examples | SPEC2006 Int | SPEC2006 FP |
| --- | --- | --- | --- |
| Arithmetic | `add`, `sub`, `addi` | 16% | 48% |
| Data transfer | `lw`, `sw`, `lb`, `lbu`, `lh`, `lhu`, `sb`, `lui` | 35% | 36% |
| Logical | `and`, `or`, `nor`, `andi`, `ori`, `sll`, `srl` | 12% | 4% |
| Cond. Branch | `beq`, `bne`, `slt`, `slti`, `sltiu` | 34% | 8% |
| Jump | `j`, `jr`, `jal` | 2% | 0% |

Integer code spends most of its time on data transfer and branches. Floating-point code spends almost half its time on arithmetic. That is why the next question on the slides is how to make the common case fast.

## Takeaway: MIPS (RISC) Design Principles

- **Simplicity favors regularity**
  - fixed size instructions — 32 bits
  - small number of instruction formats
  - opcode always the first 6 bits
- **Good design demands good compromises**
  - 3 basic instruction formats
- **Smaller is faster**
  - limited instruction set
  - limited number (32) of registers in the register file
  - limited number (5) of addressing modes
- **Make the common case fast**
  - arithmetic operands from the register file (load-store machine)
  - allow instructions to contain immediate operands

Question: how can we make it even faster? That is the pipeline chapter.

## Aside: ARM & MIPS Similarities

ARM is the most popular embedded core. It has a similar basic set of instructions to MIPS.

| | ARM | MIPS |
| --- | --- | --- |
| Date announced | 1985 | 1985 |
| Instruction size | 32 bits | 32 bits |
| Address space | 32-bit flat | 32-bit flat |
| Data alignment | Aligned | Aligned |
| Data addressing modes | 9 | 3 |
| Registers | 15 × 32-bit | 31 × 32-bit |
| Input/output | Memory mapped | Memory mapped |

## Aside: The Intel x86 ISA

x86 is an evolution with backward compatibility.

- **8080 (1974):** 8-bit microprocessor. Accumulator, plus 3 index-register pairs
- **8086 (1978):** 16-bit extension to 8080. Complex instruction set (CISC)
- **8087 (1980):** floating-point coprocessor. Adds FP instructions and a register stack
- **80286 (1982):** 24-bit addresses, MMU. Segmented memory mapping and protection
- **80386 (1985):** 32-bit extension (now IA-32). Additional addressing modes and operations. Paged memory mapping as well as segments
- **i486 (1989):** pipelined, on-chip caches and FPU. Compatible competitors: AMD, Cyrix, …
- **Pentium (1993):** superscalar, 64-bit datapath. Later versions added MMX (Multi-Media eXtension) instructions. The infamous FDIV bug
- **Pentium Pro (1995), Pentium II (1997):** new microarchitecture (see Colwell, *The Pentium Chronicles*)
- **Pentium III (1999):** added SSE (Streaming SIMD Extensions) and associated registers
- **Pentium 4 (2001):** new microarchitecture. Added SSE2 instructions
- **AMD64 (2003):** extended architecture to 64 bits
- **EM64T — Extended Memory 64 Technology (2004):** AMD64 adopted by Intel (with refinements). Added SSE3 instructions
- **Intel Core (2006):** added SSE4 instructions, virtual machine support
- **AMD64 (announced 2007):** SSE5 instructions. Intel declined to follow, instead…
- **Advanced Vector Extension (announced 2008):** longer SSE registers, more instructions

If Intel didn’t extend with compatibility, its competitors would. Technical elegance is not the same thing as market success.
