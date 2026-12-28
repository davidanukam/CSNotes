# Undecidability

[The Halting Problem](The%20Halting%20Problem.md) showed that $H$ is in SD and not in D. Diagonalization got us that one language. This lecture is how we prove that a new language is not in D: **reduction**. We then walk the lecture reductions for $H_\varepsilon$, $H_{ANY}$, $H_{ALL}$, $A$, and the related acceptance languages.

A **decision problem** has yes-instances and no-instances. The matching **language view** is the set of strings that encode the yes-instances. Answering the problem is membership in that language.

| The Problem View | The Language View |
| --- | --- |
| Does TM $M$ halt on $w$? | $H = \{\langle M, w\rangle : M \text{ halts on } w\}$ |
| Does TM $M$ not halt on $w$? | $\neg H = \{\langle M, w\rangle : M \text{ does not halt on } w\}$ |
| Does TM $M$ halt on the empty tape? | $H_\varepsilon = \{\langle M\rangle : M \text{ halts on } \varepsilon\}$ |
| Is there any string on which TM $M$ halts? | $H_{ANY} = \{\langle M\rangle : \text{there exists at least one string on which TM } M \text{ halts}\}$ |
| Does TM $M$ accept all strings? | $A_{ALL} = \{\langle M\rangle : L(M) = \Sigma^*\}$ |
| Do TMs $M_a$ and $M_b$ accept the same languages? | $EqTMs = \{\langle M_a, M_b\rangle : L(M_a) = L(M_b)\}$ |
| Is the language that TM $M$ accepts regular? | $TM_{REG} = \{\langle M\rangle : L(M) \text{ is regular}\}$ |

Handwritten on that slide: answering the decision problem becomes solving the membership problem for the language, and the language contains those instances of which the answer is yes.

## Reduction

A **reduction** is a way of turning one problem into another.

### Multiply by repeated addition

```
multiply(x, y) =
  1. answer := 0.
  2. For i := 1 to y do:
       answer = sum(answer + x).
  3. Return answer.
```

The lecture writes $6 \times 4 = 24$ next to $6+6+6+6$. Computing **multiply** reduces to computing **sum**. If we can do **sum**, then we can do **multiply**.

### From sixths to thirds

The lecture's geometric version is a proof by contradiction.

Suppose there were a general procedure *sixth*: given an angle $A$, divide $A$ into six equal parts with only a straightedge and compass.

Then we could trisect an arbitrary angle:

```
trisect(a: angle) =
  1. Divide a into six equal parts by invoking sixth(a).
  2. Ignore every other line, thus dividing a into thirds.
```

If *sixth* existed, *trisect* would exist. But we know angle trisection with a straightedge and compass does not exist. So *sixth* cannot exist either.

That is the shape of every undecidability reduction in this course. If solving $L_2$ would let us solve a problem we already know is impossible, then $L_2$ is impossible too.

## Turing Reductions

A **reduction** $R$ from $L_1$ to $L_2$ is one or more Turing machines such that:

If there exists a Turing machine *Oracle* that decides (or semidecides) $L_2$, then the Turing machines in $R$ can be composed with *Oracle* to build a deciding (or a semideciding) Turing machine for $L_1$.

We write $L_1 \le L_2$ when $L_1$ is reducible to $L_2$. On the undecidability slides, "hard" means not in D or not in SD, and "harder" means more difficult because $L_1$ reduces to it. "Harder" is allowed to mean equally difficult.

The key implication:

$$
(L_1 \le L_2) \land (L_2 \in D) \rightarrow (L_1 \in D)
$$

If $L_1$ is not in D, then at least one antecedent is false. So if we actually built the reduction $L_1 \le L_2$, the false piece has to be "$L_2$ is in D." That is how a reduction shows undecidability: reduce a known hard language to the new one.

"Harder" in the slides is allowed to mean equally hard. $H_\varepsilon$ will turn out to be as hard as $H$, even though the question looks smaller.

## Checklist for Writing a Reduction

The slides give this checklist for showing that $L_2$ is not in D:

0. Assume an *Oracle* that decides $L_2$ exists.
1. Choose a language $L_1$ that is already known not to be in D, and that can be reduced to $L_2$.
2. Define the reduction $R$.
3. Describe the composition $C$ of $R$ with *Oracle*: $C(x) = Oracle(R(x))$.
4. Show that $C$ correctly decides $L_1$ if *Oracle* exists. That means:
   - $R$ can be implemented by a Turing machine,
   - $C$ is correct: if $x \in L_1$ then $C(x)$ accepts, and if $x \notin L_1$ then $C(x)$ rejects.

A later slide lists the same proof pieces more tightly:

- A clear declaration of the "from" and "to" languages.
- A clear description of $R$.
- If $R$ is doing anything nontrivial, an argument that it can be implemented as a TM.
- The logic that $R$ composed with *Oracle* decides the "from" language. Both the accepting case and the rejecting case have to be checked.
- A declaration that the reduction proves the "to" language is not in D.

> [!IMPORTANT]
> Reduce the known hard language to the unknown one. To show $H_\varepsilon$ is not in D, reduce $H$ to $H_\varepsilon$, so an oracle for $H_\varepsilon$ would decide $H$. The reverse call $M_H(\langle M, \varepsilon\rangle)$ only shows that $H_\varepsilon$ is no harder than a language we already know is hard. That argument proves nothing about $H_\varepsilon$.

## Mapping Reductions

A **mapping reduction** from $L_1$ to $L_2$ is a computable function $f$ such that

$$
\forall x \in \Sigma^* \; (x \in L_1 \leftrightarrow f(x) \in L_2).
$$

The slides write this as $L_1 \le_M L_2$.

A mapping reduction is a special case of a Turing reduction. The composed machine is just $Oracle(f(x))$: map the instance, then hand it to the oracle. Sometimes that is not enough, and we need a Turing reduction that still computes after the oracle returns. The lecture's first examples are mapping reductions, and they still use the Turing-reduction proof style with $R$ and $C$.

## $H_\varepsilon$

$$
H_\varepsilon = \{\langle M\rangle : \text{TM } M \text{ halts on } \varepsilon\}
$$

### $H_\varepsilon$ is in SD

$T$ semidecides $H_\varepsilon$:

```
T(<M>) =
  1. Run M on ε.
  2. Accept.
```

$T$ accepts $\langle M\rangle$ exactly when $M$ halts on $\varepsilon$, so $T$ semidecides $H_\varepsilon$. If $M$ loops on $\varepsilon$, $T$ loops, which a semidecider is allowed to do.

### $H_\varepsilon$ is not in D

We reduce $H$ to $H_\varepsilon$.

$$
H = \{\langle M, w\rangle : \text{TM } M \text{ halts on input string } w\}
$$

$R$ is a mapping reduction from $H$ to $H_\varepsilon$:

```
R(<M, w>) =
  1. Construct <M#>, where M#(x) operates as follows:
       1.1 Erase the tape (ignore its input).
       1.2 Write w on the tape.
       1.3 Run M on w.
  2. Return <M#>.
```

If *Oracle* exists, $C = Oracle(R(\langle M, w\rangle))$ decides $H$. $C$ is correct: $M\#$ ignores its own input. It halts on everything or on nothing. So:

- If $\langle M, w\rangle \in H$, then $M$ halts on $w$, so $M\#$ halts on everything. In particular, it halts on $\varepsilon$. *Oracle* accepts.
- If $\langle M, w\rangle \notin H$, then $M$ does not halt on $w$, so $M\#$ halts on nothing and thus not on $\varepsilon$. *Oracle* rejects.

But no machine that decides $H$ can exist, so neither does *Oracle*.

### The block diagram of $C$

The composed machine $C$ is the picture the lecture draws:

![HeReductionBlockDiagram](assets/HeReductionBlockDiagram.png)

$C$ receives $\langle M, w\rangle$, $R$ builds $M\#$, and the oracle answers "Is $M\#$ in $H_\varepsilon$?" That answer is the answer to the original halting question.

### $R$ as a Turing machine

$R$ has to construct $\langle M\#\rangle$ from $\langle M, w\rangle$. The lecture writes the constructed machine in macro form. Suppose $w = aba$. Then $M\#$ is:

![HeMSharpConstruction](assets/HeMSharpConstruction.png)

The machine starts by moving right, then loops while the current square is not blank. When it sees the blank, it goes down, writes $a$, moves right, writes $b$, moves right, writes $a$, moves left to the blank, and then starts $M$.

The construction procedure is mechanical:

1. Write the erase/scan block: start, $>R$, loop on $\neg\square$, then $\square$ down.
2. For each character $x$ in $w$, write $x$, and if $x$ is not the last character, write $R$.
3. Write $L\square M$.

So $R$ can be implemented as a Turing machine. $C$ is correct, $H$ is undecidable, and therefore the oracle for $H_\varepsilon$ cannot exist.

### Why this direction is the surprising one

If we could decide whether $M$ halts on the specific string $\varepsilon$, we could solve the more general problem of deciding whether $M$ halts on an arbitrary input. The other direction is ordinary: a decider for $H$ can decide any one particular string. A reduction in that direction would tell us nothing about whether $H_\varepsilon$ is decidable.

The proof shows that $H_\varepsilon$ is "harder" than $H$. $H$ is also "harder" than $H_\varepsilon$, because $H_\varepsilon$ is a subproblem of $H$. So they are equally hard.

### What the proof has to contain

For this reduction, the writeup needs the from/to languages, the description of $R$, the argument that $R$ is a TM, both correctness cases, and the conclusion that $H_\varepsilon$ is not in D.

## $H_{ANY}$

$$
H_{ANY} = \{\langle M\rangle : \text{there exists at least one string on which TM } M \text{ halts}\}
$$

### $H_{ANY}$ is in SD

Trying every string of $\Sigma^*$ one at a time until one halts fails. If the first string loops, the machine never reaches the later strings, even if one of those later strings would halt.

So $T$ uses **dovetailing**. The lecture table, where $[k]$ means "run for $k$ steps", is:

| round | simulations |
| --- | --- |
| 1 | $\varepsilon[1]$ |
| 2 | $\varepsilon[2]$, $a[1]$ |
| 3 | $\varepsilon[3]$, $a[2]$, $b[1]$ |
| 4 | $\varepsilon[4]$, $a[3]$, $b[2]$, $aa[1]$ |
| 5 | $\varepsilon[5]$, $a[4]$, $b[3]$, $aa[2]$, $ab[1]$ |

```
T(<M>) =
  1. Use dovetailing to try M on all of the elements of Σ*.
  2. If any instance of M halts, halt and accept.
```

$T$ accepts exactly when $M$ halts on at least one string, so $T$ semidecides $H_{ANY}$.

### $H_{ANY}$ is not in D

First reduction from $H$:

```
R(<M, w>) =
  1. Construct <M#>, where M#(x) operates as follows:
       1.1 Examine x.
       1.2 If x = w, run M on w, else loop.
  2. Return <M#>.
```

The only string on which $M\#$ can halt is $w$.

- If $\langle M, w\rangle \in H$, then $M$ halts on $w$, so $M\#$ halts on $w$. There is at least one string on which $M\#$ halts. *Oracle* accepts.
- If $\langle M, w\rangle \notin H$, then $M$ does not halt on $w$, so neither does $M\#$. There is no string on which $M\#$ halts. *Oracle* rejects.

So an oracle for $H_{ANY}$ would decide $H$.

Second reduction, the same erase/write/run machine used for $H_\varepsilon$:

```
R(<M, w>) =
  1. Construct <M#>, where M#(x) operates as follows:
       1.1 Erase the tape.
       1.2 Write w on the tape.
       1.3 Run M on w.
  2. Return <M#>.
```

$M\#$ ignores its own input. It halts on everything or on nothing.

- If $\langle M, w\rangle \in H$, then $M\#$ halts on everything, so it halts on at least one string. *Oracle* accepts.
- If $\langle M, w\rangle \notin H$, then $M\#$ halts on nothing. *Oracle* rejects.

Either construction is enough. Both are implementable, and both make $C$ a decider for $H$ if the oracle exists.

## $H_{ALL}$

$$
H_{ALL} = \{\langle M\rangle : \text{TM } M \text{ halts on all inputs}\}
$$

This lecture shows that $H_{ALL}$ is not in D by reduction from $H_\varepsilon$. It does not yet classify $H_{ALL}$ relative to SD. The next lecture does that.

```
R(<M>) =
  1. Construct the description <M#>, where M#(x) operates as follows:
       1.1 Erase the tape.
       1.2 Run M.
  2. Return <M#>.
```

$M\#$ ignores its input and runs $M$ on the blank tape. It halts on everything or on nothing, depending on whether $M$ halts on $\varepsilon$.

- If $\langle M\rangle \in H_\varepsilon$, then $M\#$ halts on all inputs. *Oracle* accepts.
- If $\langle M\rangle \notin H_\varepsilon$, then $M\#$ halts on nothing. *Oracle* rejects.

An oracle for $H_{ALL}$ would decide $H_\varepsilon$, and $H_\varepsilon$ is not in D.

## The Membership Question $A$

$$
A = \{\langle M, w\rangle : M \text{ accepts } w\} = \{\langle M, w\rangle : w \in L(M)\}
$$

$A$ is different from $H$, because $M$ can halt and reject. An alternative definition of $A$ is

$$
A = \{\langle M, w\rangle : w \in L(M)\}.
$$

$A$ is not in D. Reduce from $H$:

```
R(<M, w>) =
  1. Construct the description <M#>, where M#(x) operates as follows:
       1.1 Erase the tape.
       1.2 Write w on the tape.
       1.3 Run M on w.
       1.4 Accept.
  2. Return <M#, w>.
```

$M\#$ accepts everything or nothing.

- If $\langle M, w\rangle \in H$, then $M\#$ accepts everything, including $w$. *Oracle* accepts.
- If $\langle M, w\rangle \notin H$, then $M\#$ gets stuck in step 1.3 and accepts nothing. *Oracle* rejects.

An oracle that decides membership for TMs would decide halting.

## $A_\varepsilon$, $A_{ANY}$, and $A_{ALL}$

The lecture states the acceptance versions and says the proofs match the halting versions.

$$
A_\varepsilon = \{\langle M\rangle : \text{TM } M \text{ accepts } \varepsilon\}
$$

is not in D. The proof is analogous to the proof for $H_\varepsilon$.

$$
A_{ANY} = \{\langle M\rangle : \text{TM } M \text{ accepts at least one string}\}
$$

is not in D. The proof is analogous to the proof for $H_{ANY}$.

$$
A_{ALL} = \{\langle M\rangle : L(M) = \Sigma^*\}
$$

is not in D. The proof is analogous to the proof for $H_{ALL}$.

The constructions change "halts" into "accepts" by adding an accept step after the simulated run, the same way the reduction for $A$ did.

## EqTMs

$$
EqTMs = \{\langle M_a, M_b\rangle : L(M_a) = L(M_b)\}
$$

Reduce from $A_{ALL}$:

```
R(<M>) =
  1. Construct the description of M#(x):
       1.1 Accept.   (M# accepts everything)
  2. Return <M, M#>.
```

$M\#$ accepts everything. So if $L(M) = L(M\#)$, then $M$ also accepts everything.

- If $\langle M\rangle \in A_{ALL}$, then $L(M) = L(M\#)$. *Oracle* accepts.
- If $\langle M\rangle \notin A_{ALL}$, then $L(M) \ne L(M\#)$. *Oracle* rejects.

An oracle for equality of TMs would decide $A_{ALL}$. This lecture concludes that EqTMs is not in D. The next lecture shows it is also not in SD.

## When Mapping Reduction Is the Wrong Tool

Sometimes $C = Oracle(f(x))$ is the wrong machine, even though a Turing reduction still works. The lecture example is

$$
L_2 = \{\langle M\rangle : M \text{ accepts no even length strings}\}.
$$

The natural $M\#$ is the same all-or-nothing machine:

```
R(<M, w>) =
  1. Construct <M#>, where M#(x) operates as follows:
       1.1 Erase the tape.
       1.2 Write w on the tape.
       1.3 Run M on w.
       1.4 Accept.
  2. Return <M#>.
```

If $M$ halts on $w$, $M\#$ accepts everything, including even-length strings, so $\langle M\#\rangle \notin L_2$. If $M$ loops on $w$, $M\#$ accepts nothing, so $\langle M\#\rangle \in L_2$. Membership in $H$ and membership in $L_2$ are inverted, so this $R$ is not a mapping reduction. The fix is a Turing reduction that flips the oracle:

$$
C(\langle M, w\rangle) = \neg Oracle(R(\langle M, w\rangle))
$$

- If $\langle M, w\rangle \in H$, $M\#$ accepts some even-length strings. *Oracle* rejects, so $C$ accepts.
- If $\langle M, w\rangle \notin H$, $M\#$ accepts no even-length strings. *Oracle* accepts, so $C$ rejects.

Flipping is allowed because the oracle is a decider. A later lecture has to be careful with this, because a semidecider cannot be flipped.

## What This Lecture Classifies

The first undecidability lecture classifies these languages as follows.

| Language | What this lecture establishes |
| --- | --- |
| $H_\varepsilon$ | in SD, not in D |
| $H_{ANY}$ | in SD, not in D |
| $H_{ALL}$ | not in D |
| $A$ | not in D |
| $A_\varepsilon$, $A_{ANY}$, $A_{ALL}$ | not in D |
| EqTMs | not in D |
| $L_2$, machines that accept no even-length strings | not in D |

$H$ itself is the known language in SD and not in D from the previous lecture. The next lecture fills in which of the remaining languages are not in SD.

## Are All Questions about TMs Undecidable?

The last slide asks that question and then lists three languages as the contrast:

- $L = \{\langle M\rangle : \text{TM } M \text{ contains an even number of states}\}$
- $L = \{\langle M, w\rangle : M \text{ halts on } w \text{ within 3 steps}\}$
- $L_q = \{\langle M, q\rangle : \text{there is some configuration } (p, uav) \text{ of } M, \text{ with } p \ne q, \text{ that yields a configuration whose state is } q\}$

These questions can still be decided. Even states is a count of the description. Halting within 3 steps is a bounded simulation. The predecessor question for $L_q$ only has to inspect $\delta$ for a transition that leaves a state other than $q$ and enters $q$. Semantic questions such as halting and acceptance stay undecidable. Syntactic questions, and questions with a fixed step bound, sit on the other side of that line.

The next note, [Undecidability II](Undecidability%20II.md), is Rice's theorem, the questions about programs, and the reductions that show some of these languages are not in SD.
