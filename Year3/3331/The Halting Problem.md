# The Halting Problem

From [Church-Turing Thesis](Church-Turing%20Thesis.md) we treat a Turing machine as our formal algorithm. Regular languages sit inside context-free languages, and the lecture’s language picture now puts **D** outside the context-free languages and **SD** outside **D**. Unrestricted grammars and Turing machines live on the SD ring. The language $H$ is marked in that SD region, outside D. This note is about why $H$ sits there.

## D and SD, again

A TM $M$ with input alphabet $\Sigma$ **decides** a language $L \subseteq \Sigma^*$ iff, for any string $w \in \Sigma^*$,

- if $w \in L$ then $M$ accepts $w$, and
- if $w \notin L$ then $M$ rejects $w$.

A language $L$ is **decidable** (in **D**) iff there is a Turing machine that decides it. A deciding machine always answers. Strings in $L$ are accepted. Strings outside $L$ are rejected.

A TM $M$ with input alphabet $\Sigma$ **semidecides** $L$ iff, for any string $w \in \Sigma^*$,

- if $w \in L$ then $M$ accepts $w$
- if $w \notin L$ then $M$ does not accept $w$. $M$ may reject or loop.

A language $L$ is **semidecidable** (in **SD**) iff there is a Turing machine that semidecides it. Membership is guaranteed to be reported. Non-membership may never produce an answer.

## Defining the Universe

Before we talk about complements of languages of machines, look at two examples from the lecture.

For $A^nB^n = \{a^n b^n : n \ge 0\}$, the alphabet is $\{a, b\}^*$. The complement is the strings in $\{a, b\}^*$ that are not of that form: $abb$, $bab$, $a^n b^n$ with leftover letters, and so on.

For $\{\langle M, w \rangle : \text{TM } M \text{ halts on input string } w\}$, the strings are encodings. The alphabet of those encodings includes symbols such as `(`, `)`, `,`, `q`, `a`, `0`, `1`, and the punctuation of the machine description. A random string over that alphabet may fail to be a valid $\langle M, w \rangle$ pair at all.

The lecture then names three languages of machines:

- $L_1 = \{\langle M, w \rangle : \text{TM } M \text{ halts on input string } w\}$
- $L_2 = \{\langle M \rangle : M \text{ halts on nothing}\}$
- $L_3 = \{\langle M_a, M_b \rangle : M_a \text{ and } M_b \text{ halt on the same strings}\}$

For a string $w$ to be in $L_1$, it must:

- be syntactically well-formed
- encode a machine $M$ and a string $w$ such that $M$ halts when started on $w$

We define the universe from which we are drawing strings to contain only those strings that meet the syntactic requirements of the language definition.

This convention has no impact on the decidability of any of these languages, since the set of syntactically valid strings is in D. A machine can scan a candidate encoding and reject garbage before it ever tries to simulate anything.

## A Different Definition of Complement

Our earlier definition of complement would have been

$$
\neg L_1 = \{x : x \text{ is not a syntactically well formed }\langle M, w\rangle\text{ pair}\}
\cup
\{\langle M, w\rangle : \text{TM } M \text{ does not halt on input string } w\}
$$

We will use a different definition:

> Define the **complement** of any language $L$ whose member strings include at least one Turing machine description to be with respect to a universe of strings that are of the same syntactic form as $L$.

Now we have

$$
\neg L_1 = \{\langle M, w\rangle : \text{TM } M \text{ does not halt on input string } w\}
$$

The junk strings are gone. What remains is the interesting half: well-formed pairs where the machine fails to halt.

## The Halting Language H

$$H = \{\langle M, w\rangle : \text{TM } M \text{ halts on input string } w\}$$

**Theorem:** The language $H$ is semidecidable, but is not decidable.

The rest of this note is that theorem.

## Does This Program Halt?

The lecture first asks the question on three tiny programs, to show why "just run it" is not a decision procedure.

**Program 1**

1. Concatenate 0 to the end of input
2. Halt.

This one always halts. You can see the halt instruction.

**Program 2**

1. Concatenate 0 to the end of input
2. Move right
3. Go to 1.

This one never halts. It keeps writing zeros and walking right forever.

**Program 3**

```
times3(x: positive integer) =
  While x ≠ 1 do:
    If x is even then x = x/2.
    Else x = 3x + 1
```

The lecture traces `times3` on 25:

$$
\begin{align*}
&25, 76, 38, 19, 58, 29, 88, 44, 22, 11,\\
&34, 17, 52, 26, 13, 40, 20, 10, 5, 16,\\
&8, 4, 2, 1
\end{align*}
$$

On 25 the loop does reach 1, so this run halts. The Collatz question is whether that happens for every positive integer. Nobody has a proof. A program whose halt depends on an open problem is the point: looking at the code does not always tell you, and running the code may never come back with "it loops."

So some programs are easy, and some are not. $H$ asks for one procedure that works for every $\langle M, w\rangle$.

## H is Semidecidable

**Lemma:** $H = \{\langle M, w\rangle : \text{TM } M \text{ halts on input string } w\}$ is semidecidable.

**Proof:** The TM $M_H$ semidecides $H$:

$$
\begin{align*}
M_H(\langle M, w\rangle) &= \\
&\quad 1.\ \text{Run } M \text{ on } w. \\
&\quad 2.\ \text{accept}
\end{align*}
$$

$M_H$ halts iff $M$ halts on $w$. Thus $M_H$ semidecides $H$.

If $M$ halts on $w$, then $M_H$ reaches step 2 and accepts. If $M$ does not halt on $w$, then $M_H$ never reaches step 2. That is allowed for a semidecider. It is not allowed for a decider, because a decider has to reject the pairs that loop.

## The Unsolvability of the Halting Problem

**Lemma:** $H$ is not decidable.

**Proof:** If $H$ were decidable, then some TM $M_H$ would decide it. That is, $M_H$ behaves like this:

On input $\langle M, w\rangle$:

- If $\langle M, w\rangle$ is not encoding a TM and a string, then reject.
- If $M$ halts on input $w$, then accept.
- Else reject.

$M_H$ is a supposed decider, so the "else" branch really rejects. It does not loop.

## Trouble

Define TM **Trouble**:

On input $x$:

- Run $M_H$ on $\langle x, x\rangle$
- If $M_H$ accepts, then loop
- Else, halt

![TroubleMachine](assets/TroubleMachine.png)

The picture is the same machine in the usual TM shorthand: copy the input with $C_\#$, hand $\langle x, x\rangle$ to $M_H$, loop on accept, halt on reject.

Now run $Trouble(\langle Trouble\rangle)$. This runs $M_H$ on $\langle Trouble, Trouble\rangle$, which decides the behavior of $Trouble$ on $\langle Trouble\rangle$. There are two possibilities:

1. $Trouble$ halts. Then $M_H$ accepts, so $Trouble$ loops, a contradiction.
2. $Trouble$ does not halt. Then $M_H$ rejects, so $Trouble$ halts, a contradiction.

Both branches are impossible, so the assumed decider $M_H$ cannot exist.

## Viewing the Halting Problem as Diagonalization

The same contradiction is a diagonal argument.

- Lexicographically enumerate Turing machines: $TM_i$, $i = 1, 2, 3, \ldots$
- Lexicographically enumerate all possible inputs: $i_j$, $j = 1, 2, 3, \ldots$
- Build the table[$i, j$] $= 1$ if $TM_i$ halts on $j$, and $0$ otherwise
- $M_H$ can be used to fill in any cell in the table

The lecture draws a sparse table with the diagonal marked: $TM_1$ on $i_1$, $TM_2$ on $i_2$, and so on, and a shaded cell at $Trouble$ on $\langle Trouble\rangle$.

If table[$Trouble$, $Trouble$] $= 1$, then $M_H$ says that $Trouble$ halts on $Trouble$, so $Trouble$ loops, a contradiction.

If table[$Trouble$, $Trouble$] $= 0$, then $M_H$ says that $Trouble$ does not halt on $Trouble$, so $Trouble$ halts, a contradiction.

$Trouble$ is built to disagree with the table on its own row. Any machine that claimed to fill the whole table would have to fill that cell, and both 0 and 1 are wrong.

## If H Were in D

**Theorem:** If $H$ were in D then every SD language would be in D.

**Proof:** Let $L$ be any SD language. There exists a TM $M_L$ that semidecides it.

The slide writes $H = \{\langle M\rangle, w : \text{TM } M \text{ halts on input string } w\}$. If $H$ were in D, then there would exist a TM $O$ that decides it. The $O$ is from **Oracle**.

To decide whether $w$ is in $L(M_L)$:

$$
\begin{align*}
M'(w:\ \text{string}) &= \\
&\quad 1.\ \text{Run } O \text{ on }\langle M_L, w\rangle. \\
&\quad 2.\ \text{If } O \text{ accepts (i.e., } M_L \text{ will halt), then:} \\
&\quad\quad 2.1.\ \text{Run } M_L \text{ on } w. \\
&\quad\quad 2.2.\ \text{If it accepts, accept. Else reject.} \\
&\quad 3.\ \text{Else reject.}
\end{align*}
$$

If $O$ says $M_L$ will halt, we can safely run $M_L$: it will either accept or reject, and we copy that answer. If $O$ says $M_L$ will not halt, we reject, because a semidecider only withholds acceptance by looping, and a looping run is a no.

So, if $H$ were in D, all SD languages would be. We already know $H$ itself is in SD and not in D, so this collapse does not happen.

> [!IMPORTANT]
> A simulator that runs $M$ on $w$ and waits is a semidecider for $H$. It becomes a decider only if something else can tell you, in finite time, that the simulation will never finish. That extra test is exactly what $M_H$ was assumed to be, and $Trouble$ shows it cannot exist.

## Back to the Entscheidungsproblem

**Theorem:** The Entscheidungsproblem is unsolvable.

**Proof:** (Due to Turing)

1. If we could solve the problem of determining whether a given Turing machine ever prints the symbol 0, then we could solve the problem of determining whether a given Turing machine halts.
2. But we cannot solve the problem of determining whether a given Turing machine halts, so neither can we solve the problem of determining whether it ever prints 0.
3. Given a Turing machine $M$, we can construct a logical formula $F$ that is true iff $M$ ever prints the symbol 0.
4. If there were a solution to the Entscheidungsproblem, then we would be able to determine the truth of any logical sentence, including $F$, and thus be able to decide whether $M$ ever prints the symbol 0.
5. But we know that there is no procedure for determining whether $M$ ever prints 0.
6. So there is no solution to the Entscheidungsproblem.

The first two steps turn printing-0 into a stand-in for halting. The next steps say that first-order logic is strong enough to write "this machine eventually prints 0" as a sentence $F$. A decision procedure for validity would then decide $F$, which we already know is impossible.

## Language Summary

The lecture closes with the nested picture and the usual tools:

| Class | Example | How we get in | How we stay out of the next class |
| --- | --- | --- | --- |
| Regular | $a^*b^*$ | regular expression, FSM | pumping, closure |
| Context-free | $A^nB^n$ | CF grammar, PDA | pumping, closure |
| D | $A^nB^nC^n$ | deciding TM | diagonalize |
| SD | $H$ | semideciding TM | |

$H$ is the first language in the course that a Turing machine can recognize without being able to decide. The next note fills in the rest of the D / SD picture: closure, complements, and enumeration.
