# Synchronous Circuits

## Part 2: Stateless Circuits

Part 1 got us gates, switches, and Boolean algebra. This lecture stacks those pieces into circuits that compute a function of the current inputs and nothing else.

The outline is four blocks: combinational circuits, adders and subtractors, MUX and DEMUX, and arithmetic logic units.

## Combinational Circuits

**Stateless** means the circuit has no memory. **Combinational** means the output is a combination of the inputs alone. A combinational circuit is built from a combination of logic gates and other combinational circuits.

That is the point of modular design. You can reuse a block, and it stays simple to add a new component. These blocks are sometimes called **functional blocks**, because they implement functions.

### Increasing Arity

**Arity** is the number of inputs to a gate, a function, and so on.

How do we build an $n$-way AND from simple 2-input AND gates? Chain together $n-1$ 2-way gates.

![FiveWayAndChain](assets/FiveWayAndChain.png)

The 5-way AND uses four 2-input AND gates, with one extra input fed into each gate after the first.

This works for AND, OR, and XOR. It does not work for NAND or NOR.

### Block Diagrams

A **block diagram**, or **schematic diagram**, is the high-level specification of a circuit. It answers:

- How many inputs, and how many bits for each input?
- How many outputs, and how many bits for each output?
- What does the circuit do? A formula or a truth table.

![CombinationalBlockDiagram](assets/CombinationalBlockDiagram.png)

The block takes $a$, $b$, and $c$, and $F$ is $1$ only for $000$ and $111$, which is the formula under the box.

$$
F \equiv \overline{a}\,\overline{b}\,\overline{c} + abc
$$

| $a$ | $b$ | $c$ | $F$ |
| --- | --- | --- | --- |
| 0 | 0 | 0 | 1 |
| 0 | 0 | 1 | 0 |
| 0 | 1 | 0 | 0 |
| 0 | 1 | 1 | 0 |
| 1 | 0 | 0 | 0 |
| 1 | 0 | 1 | 0 |
| 1 | 1 | 0 | 0 |
| 1 | 1 | 1 | 1 |

### From Blocks to Gates

The lecture works a second example with the same four-step process: truth table, canonical form, simplify, then draw the circuit.

| $a$ | $b$ | $c$ | $F$ |
| --- | --- | --- | --- |
| 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 0 |
| 0 | 1 | 0 | 0 |
| 0 | 1 | 1 | 1 |
| 1 | 0 | 0 | 0 |
| 1 | 0 | 1 | 1 |
| 1 | 1 | 0 | 1 |
| 1 | 1 | 1 | 1 |

1. Generate the truth table. $F$ is $1$ for $011$, $101$, $110$, and $111$.
2. Get the canonical form, say **DNF**:

$$
F \equiv \overline{a}bc + a\overline{b}c + ab\overline{c} + abc
$$

3. Simplify if possible. Duplicate $abc$, which is allowed because $X + X \equiv X$, then regroup:

$$
\begin{align*}
\overline{a}bc + a\overline{b}c + ab\overline{c} + abc
&\equiv \overline{a}bc + a\overline{b}c + ab\overline{c} + abc + abc + abc \\
&\equiv \overline{a}bc + abc + a\overline{b}c + abc + ab\overline{c} + abc \\
&\equiv bc + ac + ab
\end{align*}
$$

4. Draw the circuit from the simplified formula.

$$
F \equiv bc + ac + ab
$$

![MajorityCircuit](assets/MajorityCircuit.png)

Each AND makes one of $ab$, $ac$, or $bc$, and the ORs combine those products into $F$.

This is called a **majority circuit**. The output is true iff a majority of the inputs are true. Look back at the table: $F = 1$ exactly when at least two of $a$, $b$, and $c$ are $1$.

## Adders and Subtractors

### 1-Bit Adder

An **adder** interprets bits as a binary number and does addition. For the 1-bit adder:

- $s$ is the lower bit of $\operatorname{add}(a,b)$
- $c$ is the carry (overflow) bit

| $a$ | $b$ | $s$ | $c$ |
| --- | --- | --- | --- |
| 0 | 0 | 0 | 0 |
| 0 | 1 | 1 | 0 |
| 1 | 0 | 1 | 0 |
| 1 | 1 | 0 | 1 |

$1+1$ is $10$ in binary, so the sum bit is $0$ and the carry bit is $1$.

![HalfAdderCircuit](assets/HalfAdderCircuit.png)

The sum comes from an XOR, and the carry comes from an AND, which matches the truth table.

### 1-Bit Full Adder

A **full adder** does addition of 3 inputs: $a$, $b$, and $\mathit{carry}_{in}$. The previous adder was a **half adder**, because it had no incoming carry.

$$
s = (a \operatorname{XOR} b) \operatorname{XOR} c_{in}
$$

$$
c = ab + (\operatorname{XOR}(a,b) \cdot c_{in}) = \operatorname{MajorityCircuit}(a,b,c_{in})
$$

The sum is $1$ when an odd number of the three inputs are $1$. The carry is $1$ when a majority of $a$, $b$, and $c_{in}$ are $1$.

![FullAdderCircuit](assets/FullAdderCircuit.png)

$a$ and $b$ go into the first XOR, that result is XORed with $c_{in}$ for $s$, and the carry path ORs $ab$ with $(a \operatorname{XOR} b)\cdot c_{in}$.

### Full Adder from Half Adders

A full adder can be built from half adders. Same idea as before: modular design, reuse, and a simplified view.

![FullAdderFromHalfAdders](assets/FullAdderFromHalfAdders.png)

The first half adder adds $a$ and $b$, the second adds that sum bit to $\mathit{carry}_{in}$, and the two carry bits are ORed into $\mathit{carry}_{out}$.

$$
c_{out} = c_2 + c_1 = (s_1 c_{in}) + (ab) = (\operatorname{xor}(a,b)\, c_{in}) + (ab)
$$

$$
\operatorname{sum} = \operatorname{xor}(s_1, c_{in}) = \operatorname{xor}(\operatorname{xor}(a,b), c_{in})
$$

### $n$-Bit Full Adder

An **$n$-bit adder** adds $n$ bits with carry. It is the same as long addition by hand.

Combine $n$ full adders. Add bit by bit, and carry the carry from the lowest-ordered bit to the highest-ordered bit. The final carry bit is $c_n$.

![NBitRippleAdder](assets/NBitRippleAdder.png)

Each full adder takes one bit from each operand and the carry from the adder to its right, and $c_0$ comes in at the least significant end.

It looks as if this requires $n$ sequential steps. There is a beautiful trick to make it $O(\log n)$ steps; one example is the carry lookahead adder.

### Addition Overflow

**Overflow** occurs when an arithmetic result is a number outside the range of the numbers which can be represented.

For unsigned integers, overflow means the result is strictly larger than what can fit in the predetermined number of bits. In that case, overflow is detected by $c_n$ being $1$.

For signed, two's-complement integers, overflow is more interesting.

**Example.** Addition in 4 bits.

$$
\begin{array}{r}
1000 \quad \text{(carry bits)} \\
1101 \\
+\ 0110 \\
\hline
10011
\end{array}
$$

$c_n$ is $1$. Overflow?

Read as signed values, $1101$ is $-3$ and $0110$ is $6$, and $-3 + 6 = 3$. No overflow. Discard the last carry bit.

Two's-complement addition is still done in columns from right to left. When does it overflow?

- If both operands are positive **and** $c_{n-1} = 1$, then we have overflow.
- If one operand is positive and one is negative, overflow is impossible. Their sum is always closer to zero than either of the operands. The range of representable numbers on $n$ bits is $-2^{n-1}, \ldots, 2^{n-1}-1$.
- If both operands are negative **and** $c_{n-1} = 0$, then we have overflow.

The lecture gives three 4-bit examples:

$$
\begin{array}{r}
0101 \\
+0110 \\
\hline
1011
\end{array}
\qquad
\begin{array}{r}
1000 \\
+1000 \\
\hline
10000
\end{array}
\qquad
\begin{array}{r}
1101 \\
+\ 0110 \\
\hline
10011
\end{array}
$$

The first two overflow. The third does not.

**Theorem:** overflow in two's complement is $c_n \operatorname{XOR} c_{n-1}$.

### Proof of the Overflow Test

Overflow happens in two's complement whenever $\operatorname{XOR}(c_n, c_{n-1}) = 1$, where $c_n$ and $c_{n-1}$ are the leftmost two carry bits.

1. The input numbers $A$ and $B$ are written in two's complement on $n$ bits:

$$
A = a_{n-1} \mid a_{n-2} \mid \cdots \mid a_1 \mid a_0
$$

$$
B = b_{n-1} \mid b_{n-2} \mid \cdots \mid b_1 \mid b_0
$$

2. Their sum $S$, computed by primary-school column-by-column addition from right to left, is written in two's complement on $n$ bits:

$$
S = s_{n-1} \mid s_{n-2} \mid \cdots \mid s_1 \mid s_0
$$

3. The range of signed integers representable in two's complement on $n$ bits is

$$
-2^{n-1} \cdots 2^{n-1}-1
$$

4. Assume first that $A \ge 0$ and $B \ge 0$. Then $A+B \le 2^n-2$, so $s_n = 0$. Overflow happens whenever $A+B \ge 2^{n-1}$, that is, whenever $s_{n-1} = 1$. Because $a_{n-1} = b_{n-1} = 0$, the only way $s_{n-1} = 1$ can occur is if $c_{n-1} = 1$, and in that case $c_n = 0$ as well.

5. Assume $A$ and $B$ have opposite signs. Without loss of generality, assume $A > 0$ and $B < 0$.
   - If $|A| \ge |B|$, then $0 \le A+B < A$, and $A+B$ fits in the range. Here $s_{n-1} = 0$. Since $a_{n-1} = 0$ and $b_{n-1} = 1$, we get $c_n = c_{n-1} = 1$.
   - If $|A| < |B|$, then $B < A+B < 0$, and $A+B$ fits in the range. Here $s_{n-1} = 1$. Since $a_{n-1} = 0$ and $b_{n-1} = 1$, we get $c_n = c_{n-1} = 0$.

6. Assume now that $A < 0$ and $B < 0$. Then $s_n = 1$ necessarily. Overflow happens whenever $A+B < -2^{n-1}$, that is, whenever $s_{n-1} = 0$. Because $a_{n-1} = b_{n-1} = 1$, the only way $s_{n-1} = 0$ can occur is if $c_{n-1} = 0$, and in that case $c_n = 1$ as well.

In the same-sign overflow cases, the two carry bits differ. In the no-overflow cases, they match. That is why the XOR test works.

### $n$-Bit Subtractor

An **$n$-bit subtractor** subtracts two $n$-bit numbers. We want $s = a - b$.

Start with an $n$-bit adder. Use the carry-in $s$ as a **control signal**: the signal $s$ is $1$ for subtraction and $0$ for addition.

Then use XOR as an **inverter**. XOR works as a **conditional inverter**:

$$
A \operatorname{XOR} B \equiv C \implies \text{if }(B)\text{ then }\overline{A} \equiv C\text{ else } A \equiv C
$$

| $A$ | $B$ | $A \oplus B \equiv C$ |
| --- | --- | --- |
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

When $B$ is $0$, XOR leaves $A$ alone. When $B$ is $1$, XOR flips $A$.

![NBitSubtractor](assets/NBitSubtractor.png)

Each $b$ bit is XORed with the control line, $\mathit{SUB}$ is fed in as $c_0$, and overflow is the XOR of $c_n$ and $c_{n-1}$.

The control signal $\mathit{SUB}$ acts as $c_0$. Recall signed negation: invert and add one. XOR does the invert. The additive opposite of a two's-complement number is obtained by

1. bit-wise complement, then
2. add $1$.

So when $\mathit{SUB} \equiv 1$, every $b_i$ is complemented, and the $1$ added in is exactly $c_0$. That is $a + (-b)$, which is $a - b$. When $\mathit{SUB} \equiv 0$, the XORs pass $b$ through and $c_0$ is $0$, so the same circuit adds.

## MUX and DEMUX

### Multiplexer

A **multiplexer**, or **MUX**, conditionally chooses among its inputs to set the value of the output. A control signal says which input is chosen.

There is still no state. The output depends only on the inputs: the input bits and the control signal.

### 2-Way Multiplexer

For a **2-way multiplexer**:

- If $s \equiv 0$ then $c \equiv a$.
- If $s \equiv 1$ then $c \equiv b$.

The actual values of $a$ and $b$ have no effect on the decision. The $0$ and $1$ on the multiplexer are not the value of $a$ or $b$. They are the **index**.

![TwoWayMultiplexer](assets/TwoWayMultiplexer.png)

Index $0$ selects $a$, index $1$ selects $b$, and $s$ is the selector.

How do we encode this if-then behaviour without actual conditionals?

$$
\begin{align*}
c &\equiv \mathit{MUX}(a,b,s) \\
&\equiv \overline{s}a(b+\overline{b}) + sb(a+\overline{a}) \\
&\equiv \overline{s}a + sb
\end{align*}
$$

Note: $X \cdot (Y + \overline{Y})$ encodes "$X$ independent of what the value of $Y$ is". The first term keeps $a$ when $s$ is $0$, and the second term keeps $b$ when $s$ is $1$.

### 4-Way Multiplexer

$$
\begin{align*}
e &\equiv \mathit{MUX}(a,b,c,d,S) \\
&\equiv \overline{s_1}\,\overline{s_0}a + \overline{s_1}s_0 b + s_1\overline{s_0}c + s_1 s_0 d
\end{align*}
$$

![FourWayMultiplexer](assets/FourWayMultiplexer.png)

The four inputs are indexed $00$, $01$, $10$, and $11$, and the 2-bit control $S = s_1 s_0$ picks one of them.

The index of each input is now $0$ through $3$. We need $2$ bits to choose among $4$ inputs, so the control signal's **bit-width** is now $2$.

### Big Data Multiplexer

![WideMultiplexer](assets/WideMultiplexer.png)

$A$ and $B$ are each $n$ bits, $C$ is $n$ bits, and the same select $S$ still chooses which whole bus reaches the output.

The bit-width of the input and the output must match. The bit-width of the control signal is determined only by the number of inputs to choose from.

### Demultiplexer

A **demultiplexer**, or **DEMUX**, conditionally chooses among its outputs.

- It is the opposite of a MUX.
- Un-selected outputs are set to $0$.

![Demultiplexer](assets/Demultiplexer.png)

The input $c$ is steered to output $a$ when $s$ is $0$, or to output $b$ when $s$ is $1$, and the other output is $0$.

## Arithmetic Logic Units

An **ALU**, arithmetic logic unit, is a black-box circuit which can do many different arithmetic or logic operations on its inputs. Not many at one time, but it selectively acts as many.

Depending on the implementation, it can do addition, subtraction, multiplication, division, logical AND, logical OR, shifting, and so on. A control signal chooses which operation to perform.

Essentially it is a big collection of MUX and combinational blocks for each operation.

### Simple ALU Circuit

![SimpleAluCircuit](assets/SimpleAluCircuit.png)

$A$ and $B$ are $32$-bit inputs, $S_0$ chooses add or subtract and also AND or OR, $S_1$ chooses the arithmetic result or the logic result, and $R$ is the $32$-bit output.

On the drawing:

- The add/subtract block is controlled by $S_0$ and also produces overflow.
- AND and OR both compute on $A$ and $B$.
- The first MUX takes AND on index $0$ and OR on index $1$, controlled by $S_0$.
- The second MUX takes the add/subtract result on index $0$ and the first MUX result on index $1$, controlled by $S_1$.

So $S_1 \equiv 0$ outputs the sum or difference, and $S_1 \equiv 1$ outputs AND or OR according to $S_0$.

### Optimizing an ALU

Every additional gate increases delay and space. Instead of leaving a naive circuit as it is, optimize with the normal four-step process:

1. Generate a truth table.
2. Get canonical form from the truth table.
3. Simplify the expression.
4. Make the circuit.

Another option is a **programmable logic array**.

### Programmable Logic Array

A **programmable logic array (PLA)** directly implements a truth table, or a canonical disjunctive normal form.

- Each AND row is a truth-table row.
- Each OR column is one output bit.
- Each $\oplus$ is a programmable, meaning optional, AND gate on the AND plane, or an optional OR gate on the OR plane, joining the input to the circuit.

![ProgrammableLogicArray](assets/ProgrammableLogicArray.png)

The AND plane builds one product term per row, and the OR plane gathers those rows into each output bit.
