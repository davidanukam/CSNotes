# Turing Machine Extensions

We want to show that no matter what extensions we might make to the **basic** Turing machine model, **it will have the SAME power** as the **basic** machine.

We are going to talk about two possible extensions:
- **Multiple Tape** Turing Machines (TMs)
- **Nondeterministic** Turing Machines (TMs)

Then the lecture also shows that a real computer can be simulated by a TM, that a one-way tape does not lose power, and that two stacks can do the job of a TM tape.

## Multiple Tapes Turing Machines (TMs)

![ThreeTapesTM](assets/ThreeTapesTM.png)

So we know that in the **basic** Turing Machine model, there is only **ONE** input tape where we **read**, and **write** to.

Well, what if we wanted to use more than 1 tape?

Not surprisingly, we can do so by re-defining what the **transition function** looks like.

The **transition function** for a **k-tape** Turing machine:

![TransitionFunctionForKTapeTM](assets/TransitionFunctionForKTapeTM.png)

To simplify this absolute jargon, just think about how we transition on the basic TM.

The `tape head` ($\uparrow$) is at some location on our tape and, for example, we check if the character at that location is an `a`, if it is, then we go to another machine (or states) since TMs are just large machines made from smaller machines.

Well, since we have more tapes, we can treat each one separately, each with their own `tape head`. On a k-tape machine the head is also allowed to **stay put** ($\uparrow$). Input still starts on tape 1, with the other tapes blank. Output is still read from tape 1, and the other tapes are ignored.

For example, lets say we wanted to copy a string `w (abba)`.

We could have tape1 have our input string w while tape2 just has $\Box$'s (Blanks).

Then we could have the two `tape head`'s start at a location on their tape (in this case, we only care that tape1's `tape head` starts at the $\Box$ right before the input string).

![MultipleTapesPart1](assets/MultipleTapesPart1.png)

Then, we could go through the TM, using the simple machines from the last note, and every time we **read** a letter in the input string, we can **write** it on tape2.

![MultipleTapesPart2](assets/MultipleTapesPart2.png)

We can then return back to the start of the copied string on tape2 (since its `tape head` is independent).

Then we can **read** the string again (this time on tape2) and while we are **reading** the characters, we can **write** them onto tape1 (notice that we did NOT reset tape1's `tape head`).

![MultipleTapesPart3](assets/MultipleTapesPart3.png)

This allows us to produce a final output string `ww (abbaabba)`.

![MultipleTapesPart4](assets/MultipleTapesPart4.png)

Another given **Two Tape** example is **Addition**:

![TwoTapeAdditionExample](assets/TwoTapeAdditionExample.png)

I ain't gonna explain this one fully cause you should understand how this works:
- Move both `tape head`'s to the Right but only copy the first number (in binary) to tape2. (the numbers are separated by a **;** on tape1).
- Now both `tape head`'s are at the end of their respective numbers.
- Since addition starts from the furthest right digit and makes its way to the left-most digit, I think you get the picture.
	- We can "add" the two characters located at both `tape head`'s by using a simple TM
		- Maybe if tape_head_1 == `1` and tape_head_2 == `1` then write a `0`, if tape_head_1 == 0 and tape_head_2 == `1` then write a `1`
	- I probably don't have to point this out, but we are writing the output string back on tape1.

## Adding Tapes Adds No Power

Okay so now we have to prove that even if we had a lot of tapes, the "power" would not change. Power here means the languages a machine can decide or semidecide, and the functions it can compute.

Theorem: Let M be a **k-tape** Turing Machine for some k $\ge$ 1.
- Then there is a standard TM M' where $\Sigma \subseteq \Sigma'$, and:
	- On input x, M **halts** with output z on the first tape iff M' halts in the **same state** with z on its tape.
	- On input x, if M **halts** in **n** steps, M' halts in $O(n^2)$ steps.

We can prove this with a **Proof by Construction**.

![MultipleTapesTM](assets/MultipleTapesTM.png)

M' uses one tape, but that tape has several **tracks**. For two tapes, each square stores:
- the symbol from tape 1
- a `1` if tape 1's head is on this square, otherwise `0`
- the symbol from tape 2
- a `1` if tape 2's head is on this square, otherwise `0`

The alphabet of M' is

$$\Sigma' = \Gamma \cup (\Gamma \times \{0, 1\})^k$$

So besides the ordinary tape symbols, M' can write tuples like $(\square, 1, \square, 1)$, $(a, 0, \square, 0)$, and $(b, 0, \square, 0)$.

The operation of M':
1. Set up the multitrack tape.
2. Simulate the computation of M until (if) M would halt:
	1. Scan left and store in the state the k-tuple of characters under the read heads. Move back right.
	2. Scan left and update each track as required by the transitions of M. If necessary, subdivide a new square into tracks. Move back right.
3. When M would halt, reformat the tape to throw away all but track 1, position the head correctly, then go to M's halt state.

### How Many Steps Does M' Take?

Let $w$ be the input string, and $n$ be the number of steps it takes M to execute.

- Step 1 (initialization): $O(|w|)$
- Step 2 (computation): there are $n$ passes. At each pass:
	- 2.1 takes $2 \times$ (length of tape) $= 2 \times (|w| + n)$
	- 2.2 takes $2 \times (|w| + n)$
	- total for step 2: $O(n \times (|w| + n))$
- Step 3 (clean up): $O($length of tape$)$

Total: $O(n \times (|w| + n)) = O(n^2)$, assuming $n \ge |w|$.

> [!NOTE]
> The $O(n^2)$ bound uses $n \ge |w|$. If M barely looks at a long input, initialization still costs $O(|w|)$.

## Impact of Nondeterminism

When we make a machine nondeterministic, the power changes like this:
- For **FSMs**, the power does **NOT** increase. An NDFSM can be turned into an equivalent DFSM.
- For **PDAs**, the power **DOES** increase. Nondeterministic PDAs recognize all CFLs, and deterministic PDAs do not.
- For **Turing Machines**, the power does **NOT** increase. A nondeterministic TM can be simulated by a deterministic one.

## Nondeterministic Turing Machines

A nondeterministic TM is a sextuple (K, $\Sigma$, $\Gamma$, $\Delta$, s, H) where $\Delta$ is a subset of:

$$((K - H) \times \Gamma) \times (K \times \Gamma \times \{\leftarrow, \rightarrow\})$$

So instead of $\delta$ giving exactly one next move, $\Delta$ is a **relation**. From one (state, scanned symbol) pair the machine may have several legal moves, or none.

![NDTMExample](assets/NDTMExample.png)

Using a kind of **parse tree** version of a TM, we can see that at any **node**, we have options just like in **NDPDA**s, and **NDFSM**s. From $(s, \underline{\square}abab)$ the lecture tree branches to $q_2$ writing `#`, or to $q_1$ leaving the blank. From there $q_1$ can stay put or rewrite the first letter.

Okay but then what does it mean for a nondeterministic Turing machine to:
- Decide a language
- Semidecide a language
- Compute a function

### Nondeterministic Turing Machine Deciding

Let M = (K, $\Sigma$, $\Gamma$, $\Delta$, s, $\lbrace{\text{y}, \text{n}\rbrace}$) be a nondeterministic TM

Let w be an element of $\Sigma^{*}$

M **accepts** w iff at least ONE of its computations **accepts**.
M **rejects** w iff ALL of its computations **reject**
M **decides** a language L $\subseteq \Sigma^{*}$ iff, $\forall$w:
- There is a finite number of paths that M can follow on input w,
- All of those paths halt, and
- w $\in$ L iff M accepts w

Okay, well this is all ramble unless we see an example so:

let L = $\lbrace{w \in \lbrace{0, 1\rbrace}^{*} : w \ \text{is the binary encoding of a composite number} \rbrace}$

NDTM M decides L by doing the following on input $w$:

1. Nondeterministically choose two positive binary numbers $p$ and $q$ such that:
	- $2 \le |p|$ and $|q| \le |w|$
	- Write them on the tape, after $w$, separated by a semicolon (;)
		- $\underline{\square}110011;111;1111\square\square$
2. Multiply $p$ and $q$ and put the answer, $A$, on the tape, in place of $p$ and $q$:
	- $\underline{\square}110011;1011111\square\square$
3. Compare $A$ and $w$. If they are equal, then go to $y$ (accept). Otherwise, go to $n$ (reject).

If $w$ is composite, some choice of $p$ and $q$ multiplies to $w$, so that path accepts. If $w$ is not composite, every path rejects.

### Nondeterministic Turing Machine Semideciding

Let M = (K, $\Sigma$, $\Gamma$, $\Delta$, s, H) be a nondeterministic TM

We can say that M **semidecides** a language L $\subseteq \Sigma^{*}$ iff:
- for all $w \in \Sigma^{*}$:
	- $w \in L$ iff $(s, \underline{\square}w)$ yields at least ONE **accepting** configuration

Alright, lets look at an example of an NDTM that semidecides a language L:

![NDFSMSemidecidingExample](assets/NDFSMSemidecidingExample.png)

$L = \{w \in \{a, b, c, d\}^* :$ there are two of at least one letter$\}$. From state 1 the machine can guess which letter to hunt for. If it finds two of that letter, it accepts. If that letter never appears twice, that path can keep walking right and fail to halt.

In this case we can do better: a deterministic TM can just scan the whole string and decide L. The lecture leaves that better machine as the "we can do better" remark, without drawing it.

### A Harder Semideciding Example

Let $L = \{$ descriptions of TMs that halt on at least one string $\}$.

Let $\langle M \rangle$ mean the string that describes some TM M.

$S$ semidecides L as follows on input $\langle M \rangle$:
1. Nondeterministically choose a string $w$ in $\Sigma_M^*$ and write it on the tape.
2. Run M on $w$.

If M halts on some string, the path that guessed that string accepts. If M never halts, every path loops. The lecture says we will prove later that, in this case, semideciding is the best we can do.

### Nondeterministic Function Computation

M **computes** a function $f$ iff, $\forall w \in \Sigma^{*}$:
- **All** of M's computations **halt**, and
- **All** of M's computations result in **f(w)**

So unlike deciding, it is not enough for one path to get the right answer. Every path has to halt and write the same $f(w)$.

## Equivalence of Deterministic and Nondeterministic Turing Machines

**Theorem**: If a nondeterministic TM M **decides** or **semidecides** a language, or computes a function, then there is a standard (deterministic) TM M' **deciding** or **semideciding** the SAME language or computing the SAME function.

**Proof**: (By construction) $\rightarrow$ We must do separate constructions for deciding/semideciding and for function computation.

### For Deciding/Semideciding

Build M', which tries the possible computations of M. If ONE of them **accepts**, then M' **accepts**.

The FSM trick of simulating a combination of states will not work here, because each path can leave a different tape behind.

Trying path 1, then path 2, then path 3 also fails. One path may loop forever, and then M' never gets to a later path that would have accepted.

### Iterative Deepening

When we're trying the paths in a NDTM, we have to follow a specific algorithm to ensure that we can cover all paths, including ones that sit behind a looping path.

**Algorithm**:

1. `d` = 1 (set the initial depth limit to 1)
2. Loop until a solution is found
	1. Start at the root node, and explore ALL paths of depth `d`, depth first
	2. If a solution is found, then accept and exit.
	3. Otherwise, `d` = `d` + 1 (AND START AT THE **ROOT NODE**)

This is **iterative deepening**: depth-first search with a depth limit, then restart from the root with a bigger limit. A path that accepts in $k$ steps is found once $d$ reaches $k$, even if some other path loops.

![IterativeDeepening](assets/IterativeDeepening.png)

Each node is a configuration and each edge is one possible move. Every pass explores all of the paths down to the current depth limit, and the next pass goes one level deeper.

### Simulation

M' uses three tapes:

![NdtmSimulationTapes](assets/NdtmSimulationTapes.png)

- Tape 0: Input: this tape will NEVER change so the original input is ALWAYS available
- Tape 1: Copy of the input: to be changed as needed on each path
- Tape 2: Sequence of choices that determine the current path

Tape 1 and Tape 2 together are the working information for the current path. After one path is finished, M' recopies Tape 0 onto Tape 1 and advances the choice sequence on Tape 2.

If M is a **deciding** machine, M' should halt as soon as one of the following happens:
- It discovers a path along which M halts and accepts. In this case, M' accepts.
- It has tried all paths until they halt, but all have rejected. In this case, M' rejects.

If M only **semidecides**, M' may keep searching forever when no path accepts.

## Simulating a Real Computer

A random-access stored-program computer has:
- an unbounded number of memory cells addressed by the integers starting at 0
- an instruction set of basic operations including load, store, add, subtract, jump, conditional jump, and halt
- a program counter, an address register, an accumulator, and a small fixed number of special purpose registers
- an input file and an output file

The lecture's example program is:

```
R     10        read 2 bits from tape into accumulator
MIR   10        move input pointer 2 bits right
CJUMP 1001      conditional jump; if acc = 0, go to 1001
A     10111     add location 10111 value to accumulator
ST    10111     store result at location 10111
```

**Theorem**: A random-access, stored program computer can be simulated by a Turing Machine.

Proof: By construction. `simcomputer` will use 7 tapes:
- Tape 1: the computer's memory
- Tape 2: the program counter
- Tape 3: the address register
- Tape 4: the accumulator
- Tape 5: the op code of the current instruction
- Tape 6: the input file
- Tape 7: the output file, initially blank

Memory is a series of (address, value) pairs, separated by delimiters:

`#0,val0#1,val1#10,val2#11,val3#100,val4# ...#`

Instructions are a four bit operation code followed by an address. The example program could look like:

`#0,000110010#1,11111001#10,001110011#11,001010111#....`

The words have to be delimited because there is no bound on their length:
- Addresses may get longer as the simulated program uses more words of its memory.
- Numeric values may increase as old values are added to produce new ones.

`simcomputer(program)`:
1. Move the input string to tape 6.
2. Initialize the program counter (tape 2) to 0.
3. Loop:
	1. Starting at the left of the nonblank portion of tape 1, scan right looking for an index that matches the contents of tape 2 (the program counter).
	2. Copy the operation code to tape 5.
	3. Copy the address to tape 3.
	4. Add 1 to the value on tape 2.
	5. Starting at the left again, scan right looking for the address stored on tape 3.
	6. If the operation is Load, copy the operand to tape 4.
	7. If the operation is Add, add the operand to the value on tape 4.
	8. If the operation is Jump, copy the value on tape 3 to tape 2.
	9. And so forth for the other operations.

## Alternative TM Definitions

An alternative definition of a Turing machine uses a **one-way tape**. $\diamond$ is a wall. The TM cannot move left past $\diamond$.

So $\delta$ is constrained as follows:
- (a) if the input symbol is $\diamond$, the action is $\rightarrow$
- (b) $\diamond$ can never be written

A typical tape starts $\diamond \square a b b a \square \square \square$.

Does this difference matter? Both definitions are simple enough to work with, although details may make specific arguments easier or harder. They do **not** differ in power.

### The Simulation

![TwoWayTapeSimulation](assets/TwoWayTapeSimulation.png)

The lecture folds the two-way tape so a machine with a left end can still simulate it:
- Tape 1 holds the current square and the right half. In the picture the two-way head is on `a`, so Tape 1 is `a b c d □ ...`
- Tape 2 holds the left half in reverse: `e f g □ ...`
- Tape 3 is shown blank

When the simulated head moves right, the simulating machine moves right on Tape 1. When it would move left past the fold, it switches to Tape 2, which is the reversed left half.

## Simulating a PDA

Did we lose anything by giving up the PDA's stack in favor of the TM's tape? **Nope**. A TM can simulate a PDA.

The components of a PDA:
- Finite state controller
- Input stream
- Stack

![OneStackSimulationOfPDA](assets/OneStackSimulationOfPDA.png)

Tape 1 holds the input. Tape 2 holds the stack, with `#` marking the bottom. Pushing writes the new symbol to the right of the current stack top; popping moves left and blanks the old top.

## Simulating a Turing Machine with Two Stacks

Could we have gotten the power of a TM's tape just with **one** stack? **Nope**. One stack only remembers a last-in-first-out history.

**Two** stacks are enough:

![TwoStackSimulationOfPDA](assets/TwoStackSimulationOfPDA.png)

Stack 1 holds the **scanned square** on top, with the tape to the left of the head underneath it. Stack 2 holds the tape to the **right** of the head, with the square next to the head on top. `#` marks each end.

- To move left: pop Stack 1 and push that symbol onto Stack 2.
- To move right: pop Stack 2 and push that symbol onto Stack 1.
- To write: replace the top of Stack 1.

So a PDA with two stacks can simulate a Turing Machine.
