# Church-Turing Thesis

We went FSM $\Rightarrow$ PDA $\Rightarrow$ Turing machine. Is that the end of the line?

There are still problems we cannot solve. There is a countably infinite number of Turing machines, because we can lexicographically enumerate every string that is a syntactically legal Turing machine. There is an uncountably infinite number of languages over any nonempty alphabet. So there are more languages than there are Turing machines. Some languages have no Turing machine at all.

That counting argument says a limit exists. This lecture asks a sharper question: what can an **algorithm** do, and is the Turing machine the right formal stand-in for "algorithm"?

## What Can Algorithms Do?

Two questions from the slides:

1. Can we make all true statements theorems?
2. Can we decide whether a statement is a theorem?

The first is about completeness of a proof system. The second is about a decision procedure. Hilbert wanted both, and he wanted an algorithm for the second.

## The Entscheidungsproblem

David Hilbert posed the **Entscheidungsproblem** in 1928. In the lecture it shows up in three forms:

- Does there exist an algorithm to decide, given an arbitrary sentence $w$ in first order logic, whether $w$ is valid?
- Given a set of axioms $A$ and a sentence $w$, does there exist an algorithm to decide whether $w$ is entailed by $A$?
- Given a set of axioms $A$ and a sentence $w$, does there exist an algorithm to decide whether $w$ can be proved from $A$?

All three ask for a mechanical yes/no procedure over logical sentences. Before anyone could answer "no," they had to say what an algorithm even is.

## Gödel’s Incompleteness Theorem

Kurt Gödel showed, in the proof of his Incompleteness Theorem [Gödel 1931], that the answer to Hilbert’s question is no. In particular, he showed that there exists no decidable axiomatization of Peano arithmetic that is both consistent and complete.

So we cannot make every true arithmetic statement a theorem of one decidable axiom system. That already kills the hope that first-order reasoning about numbers is fully mechanical.

## Negative Answer: Church and Turing

To answer the Entscheidungsproblem in any of those forms, we have to formalize the definition of an algorithm:

- Church: **lambda calculus**, 1935
- Turing: **Turing machines**, 1936

Church proved that there is no computable function which decides, for two given lambda calculus expressions, whether they are equivalent.

Turing reduced the halting problem for Turing machines to the Entscheidungsproblem. If we could decide every first-order sentence, we could decide whether a Turing machine halts. We will write that reduction down in [The Halting Problem](The%20Halting%20Problem.md).

Turing also proved that Turing machines and the lambda calculus are equivalent. Two very different looking models compute the same things.

## Church’s Thesis

**Church’s thesis**, also called the **Church-Turing thesis**:

> All formalisms powerful enough to describe everything we think of as a computational algorithm are equivalent.

This is not a formal statement, so we cannot prove it. Many different computational models have been proposed, and they all turn out to be equivalent. That is the evidence we actually have.

> [!NOTE]
> The thesis is a claim about what "algorithm" means. A proof that two models are equivalent is a theorem. The jump from "every model we have tried matches Turing machines" to "every algorithm is a Turing machine" is the part we cannot prove.

## Equivalent Formalisms

The lecture lists these as equivalent in power:

- Modern computers (with unbounded memory)
- Lambda calculus
- Partial recursive functions
- Tag systems (FSM plus FIFO queue)
- Unrestricted grammars, with a sample rule $aSa \rightarrow B$
- Post production systems
- Markov algorithms
- Conway’s Game of Life
- One dimensional cellular automata

The rest of the lecture walks through several of those models so the list is more than a slogan. Unrestricted grammars come back later as the grammar side of Turing machines. The sample rule $aSa \rightarrow B$ is there to show that the left-hand side can have more than one symbol, which a context-free rule cannot do.

## The Lambda Calculus

The **lambda calculus** writes functions with $\lambda$. The successor function is

$$(\lambda x.\ x + 1)$$

and applying it to 3 gives

$$(\lambda x.\ x + 1)\ 3 = 4$$

Addition is a function that returns a function:

$$(\lambda x.\ \lambda y.\ x + y)\ 3\ 4$$

This expression is evaluated by binding 3 to $x$ to create the new function $(\lambda y.\ 3 + y)$, which is applied to 4 to return 7.

In the **pure** lambda calculus there is no built-in data type number. All expressions are functions. The natural numbers can still be defined as lambda calculus functions, so the lambda calculus can describe numeric functions the same way we have been doing with Turing machines.

## Tag Systems

A **tag system**, also called a **Post machine**, is an FSM augmented with a FIFO queue.

The lecture names two examples:

- a tag system for $WW$
- a tag system for $WW^R$

where $WW = \{ww : w \in \{a, b\}^*\}$ and $WW^R = \{ww^R : w \in \{a, b\}^*\}$. The slide leaves the two machines as headings, then states the power claim.

Tag systems are equivalent in power to Turing machines because the TM’s tape can be simulated with the FIFO queue. The idea is to treat the queue as a loop: dequeue a symbol, let the FSM react, and enqueue whatever should stay on the "tape." Walking the whole queue is like sweeping the tape.

## Post Production Systems

A **Post system** $P$ is a quintuple $(V, \Sigma, X, R, S)$:

- $V$ is the rule alphabet
- $\Sigma$ is a subset of $V$
- $X$ is a set of variables with values in $V^*$
- $R$ (the set of rules) is a finite subset of $(V \cup X)^* \times (V \cup X)^*$
- Every variable on the right-hand side must also be on the left-hand side
- $S$ can be any element of $V - \Sigma$

A few differences from the grammars we already know:

- The left-hand side may contain multiple symbols
- Rules may contain variables
- The left-hand side must match the entire string. So a grammar-style rule $A \rightarrow B$ becomes $XAY \rightarrow XBY$

### A Post system for WW

$$WW = \{ww : w \in \{a, b\}^*\}$$

$$P = (\{S, a, b\}, \{a, b\}, \{X, Y\}, R, S)$$

with rules

1. $XS \rightarrow XaS$ — generate $(a \cup b)^* S$
2. $XS \rightarrow XbS$ — same
3. $XS \rightarrow XX$ — create a second copy of $X$

This Post system can generate, for example, the string `abbabb`:

$$
\begin{align*}
S &\Rightarrow aS && \text{(using (1) and letting } X \text{ match } \varepsilon\text{)} \\
aS &\Rightarrow abS && \text{(using (2) and letting } X \text{ match } a\text{)} \\
abS &\Rightarrow abbS && \text{(using (2) and letting } X \text{ match } ab\text{)} \\
abbS &\Rightarrow abbabb && \text{(using (3) and letting } X \text{ match } abb\text{)}
\end{align*}
$$

The first two rules grow a string of $a$s and $b$s in front of $S$. The last rule duplicates whatever is currently in front of $S$ and drops $S$. That is exactly a $ww$ string.

## Markov Algorithms

A **Markov algorithm** $M$ is a triple $(V, \Sigma, R)$:

- $V$ is the rule alphabet, which contains both working symbols and input symbols. If $M$ is a decider or a semidecider, $V$ will contain two special working symbols, $Accept$ and $Reject$.
- $\Sigma$ is a subset of $V$
- $R$ is an **ordered** list of rules, each an element of $V^* \times V^*$. There are two kinds of rules:
  - **Continuing**, written $X \rightarrow Y$
  - **Terminating**, written $X \rightarrow \bullet Y$

As with Turing machines, there is no special start symbol, but there will be an input string. The algorithm rewrites that string until it stops.

### The interpreter

$Markovalgorithm(M, w) =$

1. Until no rules apply, or the process has been terminated by executing a terminal rule, do:
   1. Find the first rule in the list $R$ that matches against $w$. If that rule matches $w$ in more than one place, choose the leftmost match.
   2. If no rule matches, then exit.
   3. Apply the matched rule to $w$ by replacing the substring that matched the rule’s left-hand side with the rule’s right-hand side.
   4. If the matched rule is a terminating rule, exit.
2. If $w$ contains the symbol $Accept$, then accept.
3. If $w$ contains the symbol $Reject$, then reject.
4. Otherwise, return $w$.

Markov algorithms are deterministic. The ordered list and the leftmost-match rule leave no choice.

### A Markov algorithm for AnBnCn

The lecture gives this decider for $A^nB^nC^n = \{a^n b^n c^n : n \ge 0\}$:

1. $\\\#a \rightarrow \\\%$
2. $\\\#b \rightarrow \bullet\ Reject$
3. $\\\#c \rightarrow \bullet\ Reject$
4. $\\\%a \rightarrow a\\\%$
5. $\\\%b \rightarrow ?$
6. $\\\% \rightarrow \bullet\ Reject$
7. $?b \rightarrow b?$
8. $?c \rightarrow \varepsilon$
9. $? \rightarrow \bullet\ Reject$
10. $\\\# \rightarrow \bullet\ Accept$
11. $\varepsilon \rightarrow \\\#$

Rule 11 is last, so it fires only when nothing else matches. It plants a `#` at the front of the current string. After that, the machine tries to cancel one $a$, one $b$, and one $c$, then repeats.

The lecture example is `aabbbccc`. That string is $a^2 b^3 c^3$, so it is not in $A^nB^nC^n$. Watch it reject:

| Current string | Rule | What happened |
| --- | --- | --- |
| `aabbbccc` | 11 | plant `#` |
| `#aabbbccc` | 1 | cancel one $a$, leave `%` |
| `%abbbccc` | 4 | walk `%` through the remaining $a$ |
| `a%bbbccc` | 5 | cancel one $b$, leave `?` |
| `a?bbccc` | 7 | walk `?` through the remaining $b$s |
| `ab?bccc` | 7 | |
| `abb?ccc` | 8 | cancel one $c$ |
| `abbcc` | 11 | plant `#` again |
| `#abbcc` | 1 | |
| `%bbcc` | 5 | |
| `?bcc` | 7 | |
| `b?cc` | 8 | |
| `bc` | 11 | |
| `#bc` | 2 | `#b`, so reject |

The leftover $b$ is what rule 2 catches. If a $c$ had been left with no matching $b$, rule 3 would reject. If an $a$ had been left with no matching $b$, rule 6 would reject. If a `?` ran out of both $b$s and $c$s, rule 9 would reject.

A string that is in the language, `aabbcc`, finishes cleanly:

| Current string | Rule |
| --- | --- |
| `aabbcc` | 11 $\rightarrow$ `#aabbcc` |
| `#aabbcc` | 1 $\rightarrow$ `%abbcc` |
| `%abbcc` | 4 $\rightarrow$ `a%bbcc` |
| `a%bbcc` | 5 $\rightarrow$ `a?bcc` |
| `a?bcc` | 7 $\rightarrow$ `ab?cc` |
| `ab?cc` | 8 $\rightarrow$ `abc` |
| `abc` | 11 $\rightarrow$ `#abc` |
| `#abc` | 1 $\rightarrow$ `%bc` |
| `%bc` | 5 $\rightarrow$ `?c` |
| `?c` | 8 $\rightarrow$ $\varepsilon$ |
| $\varepsilon$ | 11 $\rightarrow$ `#` |
| `#` | 10 $\rightarrow$ Accept |

### Power of Markov algorithms

**Theorem:** The Markov algorithm formalism is equivalent in power to the Turing machine.

**Proof:** By two constructions. Show that each formalism can simulate the other.

That is the same style of argument we used for multiple tapes and nondeterminism: if each model can run the other, they decide and compute the same things.

## The Game of Life

Conway’s **Game of Life** is a computation on an infinite grid of cells. Each cell is live or dead. At each step, the next value of a cell is determined by counting its live neighbors, up to a maximum of 8:

- A dead cell with exactly three live neighbors becomes live (**birth**)
- A live cell with two or three live neighbors stays alive (**survival**)
- In all other cases, a cell dies or remains dead (**overcrowding** or **loneliness**)

We say that a game **halts** iff it reaches some stable configuration.

The slide draws a blinker next to a still plus-shape. The blinker is a live vertical triple that becomes a horizontal triple and then comes back, so that configuration does not halt. A still life, or an empty grid, does halt.

![GameOfLifeBlinkerAndPlus](assets/GameOfLifeBlinkerAndPlus.png)

The vertical triple on the left is the blinker. The plus on the right is a still life, so that pattern has already halted.

The lecture lists Game of Life as an equivalent formalism. With the right initial pattern it can simulate a Turing machine, so "did this Life game halt?" is as hard as the questions we ask about Turing machines.

## Elementary Cellular Automata

A **one-dimensional cellular automaton** is a line of cells. Each cell looks at itself and its two neighbors and writes a new bit for the next row.

**Wolfram’s Rule 110** is a universal computer if you can figure out how to encode the program and the input in the initial configuration. The lecture gives the rule as a table of every 3-cell neighborhood:

| Current | 111 | 110 | 101 | 100 | 011 | 010 | 001 | 000 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Next | 0 | 1 | 1 | 0 | 1 | 1 | 1 | 0 |

Reading those next-bits as a binary number gives $01101110_2 = 110$, which is why it is Rule 110. The slide also draws one starting row, white-black-white-white-black-white, so you can apply the table by hand and watch the next row appear.

![Rule110StartingRow](assets/Rule110StartingRow.png)

Each cell looks at itself and its two neighbors. The two black cells are not neighbors, so the next row depends on which neighborhoods those blacks create.

Rule 110 is a tiny local rule, and it is still as powerful as a Turing machine once the program and the input are encoded in the first row. That is the cellular-automaton version of the thesis: even this model lands on the same class of computations.
