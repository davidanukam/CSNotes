# Universal Turing Machine

A **Universal Turing Machine** is a programmable TM. It takes as input a **program** and an **input string**, executes the program, and produces an **output string**.

To formally define the Universal Turing Machine $U$ we need to:
1. Define an encoding operation for TMs.
2. Describe the operation of $U$ given input $\langle M, w \rangle$, the encoding of a TM $M$ and an input string $w$.

## Encoding a Turing Machine M

We need to describe $M = (K, \Sigma, \Gamma, \delta, s, H)$ as a string. That means encoding:
- the states
- the tape alphabet
- the transitions

### Encoding the States

- Let $i = \lceil \log_2(|K|) \rceil$.
- Number the states from $0$ to $|K|-1$ in binary:
	- Number $s$, the start state, $0$.
	- Number the others in any order.
- If $t'$ is the binary number assigned to state $t$, then:
	- If $t$ is the halting state $y$, assign it the string $yt'$.
	- If $t$ is the halting state $n$, assign it the string $nt'$.
	- If $t$ is any other state, assign it the string $qt'$.

Example: suppose $M$ has 9 states. Then $i = 4$, and $s = q0000$. If $y$ is numbered 3 and $n$ is numbered 4, the remaining states are:

$q0001,\ q0010,\ y0011,\ n0100,\ q0101,\ q0110,\ q0111,\ q1000$

### Encoding the Tape Alphabet

Each tape symbol is written as $ax$, where $x \in \{0, 1\}^+$, $|x| = j$, and $j$ is the smallest integer such that $2^j \ge |\Gamma|$. That is, $j = \lceil \log_2(|\Gamma|) \rceil$.

Example: the lecture uses the tape alphabet $\{\square, a, b, c\}$, so $j = 2$:
- $\square = a00$
- $a = a01$
- $b = a10$
- $c = a11$

### Encoding the Transitions

Each transition is a quintuple

$(state,\ input,\ state,\ output,\ move)$

Example: $(q000, a000, q110, a000, \rightarrow)$

## An Encoding Example

![EncodingExample](assets/EncodingExample.png)

The left table is $\delta$, and the right table is the encoding of each state and tape symbol. The string under those tables is $\langle M \rangle$.

The lecture machine is $M = (\{s, q, h\}, \{a, b, c\}, \{\square, a, b, c\}, \delta, s, \{h\})$. There are 3 states, so $i = 2$, and 4 tape symbols, so $j = 2$.

The representation table is:
- $s = q00$
- $q = q01$
- $h = h10$
- $\square = a00$, $a = a01$, $b = a10$, $c = a11$

The transitions are:
- $(s, \square) \rightarrow (q, \square, \rightarrow)$
- $(s, a) \rightarrow (s, b, \rightarrow)$
- $(s, b) \rightarrow (q, a, \leftarrow)$
- $(s, c) \rightarrow (q, b, \leftarrow)$
- $(q, \square) \rightarrow (s, a, \rightarrow)$
- $(q, a) \rightarrow (q, b, \rightarrow)$
- $(q, b) \rightarrow (q, b, \leftarrow)$
- $(q, c) \rightarrow (h, a, \leftarrow)$

The printed encoding is:

$$\langle M \rangle = (q00, a00, q01, a00, \rightarrow),\ (q00, a01, q00, a10, \rightarrow),\ (q00, a10, q01, a01, \leftarrow),\ (q00, a11, q01, a10, \leftarrow),\ (q01, a00, q00, a01, \rightarrow),\ (q01, a01, q01, a10, \rightarrow),\ (q01, a10, q01, a11, \leftarrow),\ (q01, a11, h11, a01, \leftarrow)$$

> [!NOTE]
> The representation table writes $h$ as $h10$. The last quintuple in the printed $\langle M \rangle$ writes $h11$ instead. Follow the table for the state encoding, and be ready for that last tuple to be written as $h10$ if you encode the machine yourself.

## Enumerating Turing Machines

**Theorem**: There exists an infinite lexicographic enumeration of:
- (a) All syntactically valid TMs.
- (b) All syntactically valid TMs with specific input alphabet $\Sigma$.
- (c) All syntactically valid TMs with specific input alphabet $\Sigma$ and specific tape alphabet $\Gamma$.

**Proof**: Fix

$$\Sigma = \{(,\ ),\ a,\ q,\ y,\ n,\ 0,\ 1,\ \text{comma},\ \rightarrow,\ \leftarrow\}$$

ordered as listed. Then:
1. Lexicographically enumerate the strings in $\Sigma^*$.
2. As each string $s$ is generated, check to see whether it is a syntactically valid Turing machine description. If it is, output it.

To restrict the enumeration to symbols in sets $\Sigma$ and $\Gamma$, check, in step 2, that only alphabets of the appropriate sizes are allowed.

We can now talk about the $i^{th}$ Turing machine.

## Another Win of Encoding

One big win of defining a way to encode any Turing machine $M$ is that we can talk about operations on programs (TMs).

### Transforming Machine T

![TransformingMachine](assets/TransformingMachine.png)

Input: a TM $M_1$ that reads its input tape and performs some operation $P$ on it.

Output: a TM $M_2$ that performs $P$ on an empty input tape.

$T$ reads $\langle M_1 \rangle$ and writes a description of $M_2$. $M_2$ first blanks whatever is already on the tape: it moves right, and while the current square is not blank it writes $\square$ and keeps going. When it finally sees $\square$, it starts $M_1$. After that blanking pass the tape is empty, so $M_1$ performs $P$ on an empty input.

## Encoding Multiple Inputs

Let $\langle x_1, x_2, \ldots, x_n \rangle$ mean a single string that encodes the sequence of individual values $x_1, x_2, \ldots, x_n$.

That is how $U$ can take both a machine and a string as one input: $\langle M, w \rangle$.

## The Specification of the Universal TM

On input $\langle M, w \rangle$, $U$ must:
- Halt iff $M$ halts on $w$.
- If $M$ is a deciding or semideciding machine, then:
	- If $M$ accepts, accept.
	- If $M$ rejects, reject.
- If $M$ computes a function, then $U(\langle M, w \rangle)$ must equal $M(w)$.

## How U Works

$U$ will use 3 tapes:
- Tape 1: $M$'s tape.
- Tape 2: $\langle M \rangle$, the "program" that $U$ is running.
- Tape 3: $M$'s state.

The lecture diagrams pack those three tapes onto one multitrack tape, with a `1` marking each head, the same way the multitape simulation did.

![UniversalTmInitialization](assets/UniversalTmInitialization.png)

Initialization of $U$:
1. Copy $\langle M \rangle$ onto tape 2.
2. Look at $\langle M \rangle$, figure out what $i$ is, and write the encoding of state $s$ on tape 3.

After initialization, tape 1 holds $\langle w \rangle$ with the head on the first encoded symbol, tape 2 holds $\langle M \rangle$, and tape 3 holds the encoding of $s$. The lecture picture writes a leading `q` and then the bits of the start state.

## The Operation of U

Simulate the steps of $M$:
1. Until $M$ would halt do:
	1.1 Scan tape 2 for a quintuple that matches the (current state, input) pair.
	1.2 Perform the associated action, by changing tapes 1 and 3. If necessary, extend the tape.
	1.3 If no matching quintuple found, halt. Else loop.
2. Report the same result $M$ would report.

So $U$ is just looking up $M$'s next move in the encoded program, then updating the simulated tape and the simulated state. If $M$ would halt, $U$ reports the same accept, reject, or output that $M$ would have reported.
