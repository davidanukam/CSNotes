# Pushdown Automata

A **pushdown automaton (PDA)** is a finite automaton with a stack attached. The finite automaton part still has only finite memory. The stack gives the machine an unlimited amount of memory, with one restriction: it can only push onto the top and pop off the top.

That extra memory is what we need to recognize [context-free languages](Context-Free%20Grammars.md). An ordinary [FSM](Finite%20State%20Machines.md) cannot count an unbounded number of symbols, which is why languages like $\{a^{n}b^{n}\}$ and Bal, the balanced parentheses language, are [not regular](Regular%20or%20Not.md).

A stack handles Bal easily. To check the pairs:

- On `(`: push it onto the stack.
- On `)`: pop a `(` off the stack.

Take `(((())))`. Four `(`'s go on the stack and three `)`'s pop three of them off. One `(` is left over at the end, so the string is not balanced.

## Definition of a Pushdown Automaton

A PDA is a 6-tuple

$$
M = (K, \Sigma, \Gamma, \Delta, s, A)
$$

where:

- $K$ is a finite set of **states**
- $\Sigma$ is the **input alphabet**
- $\Gamma$ is the **stack alphabet**
- $s \in K$ is the **initial state**
- $A \subseteq K$ is the set of **accepting states**
- $\Delta$ is the **transition relation**

$K$, $\Sigma$, $s$, and $A$ are the same as in an FSM. The new pieces are $\Gamma$ and the stack parts of $\Delta$.

$\Delta$ is a finite subset of

$$
(K \times (\Sigma \cup \{\epsilon\}) \times \Gamma^{*}) \times (K \times \Gamma^{*})
$$

One transition $((q_1, c, \gamma_1), (q_2, \gamma_2))$ reads like this:

| Part | Meaning |
| --- | --- |
| $q_1$ | Current state |
| $c$ | Input symbol to read, or $\epsilon$ to read nothing |
| $\gamma_1$ | String to pop from the top of the stack |
| $q_2$ | Next state |
| $\gamma_2$ | String to push onto the top of the stack |

Because the pop and push parts come from $\Gamma^{*}$, one transition can pop or push zero, one, or several symbols.

In diagrams, a transition is written as **input/pop/push**. So $b/a/\epsilon$ means "read a $b$, pop an $a$, push nothing."

### Configurations

A **configuration** of $M$ is a snapshot of the machine: an element of $K \times \Sigma^{*} \times \Gamma^{*}$, written as (current state, unread input, stack).

The **initial configuration** is $(s, w, \epsilon)$. The machine starts in state $s$, with all of $w$ still to read and an empty stack.

When the stack is written as a string, the **leftmost** symbol is the top.

### Yields

One step of the machine is written $\vdash_M$. Let $c \in \Sigma \cup \{\epsilon\}$, let $\gamma_1, \gamma_2, \gamma \in \Gamma^{*}$, and let $w \in \Sigma^{*}$. Then

$$
(q_1, cw, \gamma_1\gamma) \vdash_M (q_2, w, \gamma_2\gamma) \quad \text{iff} \quad ((q_1, c, \gamma_1), (q_2, \gamma_2)) \in \Delta
$$

In one step, $M$ consumes $c$, pops $\gamma_1$, pushes $\gamma_2$, and moves from $q_1$ to $q_2$. The rest of the stack, $\gamma$, is left alone.

For example, if $((f, b, a), (f, \epsilon)) \in \Delta$, then

$$
(f, bb, aa) \vdash_M (f, b, a)
$$

Let $\vdash_M^{*}$ be the reflexive, transitive closure of $\vdash_M$, meaning zero or more steps. $C_1$ **yields** configuration $C_2$ iff $C_1 \vdash_M^{*} C_2$.

### Computations

A **computation** by $M$ is a finite sequence of configurations $C_0, C_1, \ldots, C_n$ for some $n \geq 0$ such that:

- $C_0$ is an initial configuration,
- $C_n$ is of the form $(q, \epsilon, \gamma)$, for some state $q \in K_M$ and some string $\gamma$ in $\Gamma^{*}$, and
- $C_0 \vdash_M C_1 \vdash_M C_2 \vdash_M \cdots \vdash_M C_n$.

So a computation starts at the beginning and runs until all the input has been read.

### Nondeterminism

$\Delta$ is a relation, so from a configuration $(q_1, s, \gamma)$ (here $s$ is the unread input) any number of transitions may apply. $\Delta$ can contain:

- exactly one matching transition,
- more than one matching transition, or
- no matching transition.

When several match, the machine explores each of them as a separate path.

## Accepting and Rejecting

### Accepting

A computation $C$ of $M$ is an **accepting computation** iff

$$
C = (s, w, \epsilon) \vdash_M^{*} (q, \epsilon, \epsilon) \quad \text{and} \quad q \in A
$$

> [!IMPORTANT]
> Acceptance needs all three at once: the input is fully read, the stack is empty, and the current state is accepting.

$M$ **accepts** a string $w$ iff **at least one** of its computations accepts. What the other paths do doesn't matter. They may:

- read all the input and halt in a nonaccepting state,
- read all the input and halt in an accepting state with a nonempty stack,
- loop forever and never finish reading the input, or
- reach a dead end where no more input can be read.

The **language accepted by $M$**, written $L(M)$, is the set of all strings accepted by $M$.

### Rejecting

A computation $C$ of $M$ is a **rejecting computation** iff:

- $C = (s, w, \epsilon) \vdash_M^{*} (q, w', \alpha)$,
- $C$ is not an accepting computation, and
- $M$ has no moves that it can make from $(q, w', \alpha)$.

A rejecting path can stop with input $w'$ still unread.

$M$ **rejects** a string $w$ iff **all** of its computations reject.

That leaves a gap. If no path accepts and at least one path loops forever, then $M$ neither accepts nor rejects $w$. A self-loop labeled $\epsilon/\epsilon/a$ is enough to cause this, since it can keep pushing forever without reading anything.

## Building PDAs

### Balanced Parentheses

![PdaBalancedParentheses](assets/PdaBalancedParentheses.png)

One accepting state does all the work: `(` pushes a `(` and `)` pops one.

```text
M = (K, Σ, Γ, Δ, s, A), where:
K = {s}       the states
Σ = {(, )}    the input alphabet
Γ = {(}       the stack alphabet
A = {s}
Δ contains:
  ((s, (, ε), (s, ( ))
  ((s, ), ( ), (s, ε))
```

> [!WARNING]
> An $\epsilon$ in the pop position means "pop nothing." It does not test whether the stack is empty, so the transition applies no matter what is on the stack.

Trace of `(())()`:

```text
(s, (())(), ε)
(s,  ())(), ( )
(s,   ))(), (( )
(s,    )(), ( )
(s,     (), ε)
(s,      ), ( )
(s,      ε, ε)     accept
```

The two ways to fail:

- `((()))` ends in `(s, ε, ( )`. The state is accepting, but the stack is not empty.
- `())` reaches `(s, ), ε)`. There is no `(` to pop, so the machine is stuck.

### Equal Runs of a's and b's

$$
A^{n}B^{n} = \{a^{n}b^{n} : n \geq 0\}
$$

![PdaAnBn](assets/PdaAnBn.png)

State $s$ pushes each $a$, and the first $b$ moves to $f$, where every $b$ pops an $a$.

This needs two states because the order matters. Once a $b$ has been read, the machine is in $f$, which has no transition on $a$. Both states are accepting: $s$ accepts $\epsilon$ (the case $n = 0$) and $f$ accepts everything else.

$$
(s, aabb, \epsilon) \vdash (s, abb, a) \vdash (s, bb, aa) \vdash (f, b, a) \vdash (f, \epsilon, \epsilon)
$$

Another design uses $\epsilon/\epsilon/\epsilon$ to move from $s$ to $f$. Then only $f$ needs to be accepting, since $\epsilon$ can jump straight there. The cost is nondeterminism, because the machine can take that jump at any time.

### Palindromes with a Center Marker

$$
\{wcw^{R} : w \in \{a, b\}^{*}\}
$$

![PdaWcWR](assets/PdaWcWR.png)

The $c$ marks the middle, so the machine knows exactly when to switch from pushing to matching.

```text
M = (K, Σ, Γ, Δ, s, A), where:
K = {s, f}       the states
Σ = {a, b, c}    the input alphabet
Γ = {a, b}       the stack alphabet
A = {f}          the accepting states
Δ contains:
  ((s, a, ε), (s, a))
  ((s, b, ε), (s, b))
  ((s, c, ε), (f, ε))
  ((f, a, a), (f, ε))
  ((f, b, b), (f, ε))
```

A stack hands symbols back in reverse order, which is exactly what matching $w^{R}$ needs. Only $f$ is accepting because every string in the language contains a $c$.

$$
(s, abcba, \epsilon) \vdash (s, bcba, a) \vdash (s, cba, ba) \vdash (f, ba, ba) \vdash (f, a, a) \vdash (f, \epsilon, \epsilon)
$$

### Twice as Many b's as a's

$$
\{a^{n}b^{2n} : n \geq 0\}
$$

![PdaAnB2n](assets/PdaAnB2n.png)

The only change from the $A^{n}B^{n}$ machine is that each $a$ pushes two $a$'s.

Each $b$ still pops one symbol, so it takes two $b$'s to cancel each $a$.

$$
(s, abb, \epsilon) \vdash (s, bb, aa) \vdash (f, b, a) \vdash (f, \epsilon, \epsilon)
$$

### PalEven

$$
\text{PalEven} = \{ww^{R} : w \in \{a, b\}^{*}\}
$$

```text
S → ε
S → aSa
S → bSb
```

![PdaPalEven](assets/PdaPalEven.png)

With no center marker, the $\epsilon/\epsilon/\epsilon$ transition guesses where the middle is.

This is the $wcw^{R}$ machine with the $c$ transition replaced by $\epsilon/\epsilon/\epsilon$. The machine is nondeterministic: at every position it can keep pushing or guess that the middle has arrived. Wrong guesses die or end with a nonempty stack. If the string is in PalEven, the guess at the true middle accepts.

$$
(s, abba, \epsilon) \vdash (s, bba, a) \vdash (s, ba, ba) \vdash (f, ba, ba) \vdash (f, a, a) \vdash (f, \epsilon, \epsilon)
$$

The empty string is accepted by jumping from $s$ to $f$ immediately.

### Equal Numbers of a's and b's

$$
\{w \in \{a, b\}^{*} : \\\#_a(w) = \\\#_b(w)\}
$$

![PdaEqualAsAndBsFull](assets/PdaEqualAsAndBsFull.png)

Each input symbol either cancels an opposite symbol on the stack or gets pushed.

Here the letters can come in any order, so the stack records the surplus so far.

- On $a$: pop a $b$ with $a/b/\epsilon$, or push an $a$ with $a/\epsilon/a$.
- On $b$: pop an $a$ with $b/a/\epsilon$, or push a $b$ with $b/\epsilon/b$.

When a $b$ is on top and an $a$ arrives, both $a$ transitions apply, so this machine is nondeterministic. The path that always cancels when it can keeps the stack as small as possible. If the counts are equal, that path ends with an empty stack.

$$
(s, abba, \epsilon) \vdash (s, bba, a) \vdash (s, ba, \epsilon) \vdash (s, a, b) \vdash (s, \epsilon, \epsilon)
$$

## Accepting Mismatches

$$
L = \{a^{m}b^{n} : m \neq n;\ m, n > 0\}
$$

Accepting a mismatch is harder than accepting a match. A match leaves the stack empty on its own, but a mismatch leaves something behind, and acceptance still requires an empty stack and no unread input.

Start from the machine for $n = m$ and make neither state accepting:

```text
1 --a/ε/a--> 1
1 --b/a/ε--> 2
2 --b/a/ε--> 2
```

Reaching state 2 guarantees at least one $a$ and one $b$. From there, three things can happen:

- Stack and input are both empty ($m = n$): halt in state 2 and reject.
- Input is empty but the stack is not ($m > n$): accept.
- Stack is empty but input is not ($m < n$): accept.

### More a's than b's

Add an accepting **stack clearing** state 3:

```text
2 --ε/a/ε--> 3
3 --ε/a/ε--> 3
```

Moving to state 3 requires popping at least one leftover $a$, and state 3 then pops the rest.

$$
(1, aab, \epsilon) \vdash (1, ab, a) \vdash (1, b, aa) \vdash (2, \epsilon, a) \vdash (3, \epsilon, \epsilon)
$$

### More b's than a's

Add an accepting **input clearing** state 4:

```text
2 --b/ε/ε--> 4
4 --b/ε/ε--> 4
```

Moving to state 4 requires reading at least one extra $b$, and state 4 then reads the rest without touching the stack.

$$
(1, abb, \epsilon) \vdash (1, bb, a) \vdash (2, b, \epsilon) \vdash (4, \epsilon, \epsilon)
$$

### Putting It Together

![PdaUnequalAmBn](assets/PdaUnequalAmBn.png)

State 3 handles the case with more $a$'s and state 4 handles the case with more $b$'s.

Ideally the machine would check two conditions before jumping:

- Jumping to the input clearing state 4: it would need to detect the **bottom of the stack**.
- Jumping to the stack clearing state 3: it would need to detect the **end of input**.

Our PDA definition has no direct test for either one, so the machine relies on nondeterminism and may jump too early. An early jump is harmless:

- If it jumps to 4 while $a$'s are still on the stack, nothing in state 4 can pop them.
- If it jumps to 3 while input remains, nothing in state 3 can read it.

When $m = n$, every path fails in one of these ways or stops in state 2. To make the machine deterministic, you would add a special bottom-of-stack marker and a special end-of-input marker.

## Three Equal Runs and Their Complement

$$
A^{n}B^{n}C^{n} = \{a^{n}b^{n}c^{n} : n \geq 0\}
$$

Can we build a PDA for $A^{n}B^{n}C^{n}$? No. Suppose the machine pushes the $a$'s and pops one for each $b$. By the time the $c$'s arrive, the stack is empty and the count is gone. One stack can compare two counts, and this language needs three. The proof that $A^{n}B^{n}C^{n}$ is not context-free uses the pumping theorem in [Context-Free or Not](Context-Free%20or%20Not.md).

Now consider the complement, $L = \neg A^{n}B^{n}C^{n}$. It is the union of two languages:

1. $\{w \in \{a, b, c\}^{*} : \text{the letters are out of order}\}$, which is $\neg a^{*}b^{*}c^{*}$.
2. $\{a^{i}b^{j}c^{k} : i, j, k \geq 0 \text{ and } (i \neq j \text{ or } j \neq k)\}$, the in-order strings with unequal numbers of $a$'s, $b$'s, and $c$'s.

The second condition comes from negating $i = j = k$, which means $i = j$ and $j = k$.

### A PDA for the Complement

![PdaComplementAnBnCn](assets/PdaComplementAnBnCn.png)

From state 0 the machine nondeterministically picks one of three branches, each checking a single reason to accept.

- **Out of order.** This branch never uses its stack. $\neg a^{*}b^{*}c^{*}$ is regular, so a few states are enough to notice a $b$ followed later by an $a$, or a $c$ followed later by an $a$ or $b$.
- **Unequal $a$'s and $b$'s.** Reuse the mismatch machine (Example 12.7 in the textbook), then let the accepting states read any number of $c$'s.
- **Unequal $b$'s and $c$'s.** Read any number of $a$'s first, then run the mismatch machine on $b$'s and $c$'s.

The mismatch machine assumed both counts were positive. Here counts can be 0, so each branch also needs to handle strings like $bb$ or $aa$, where one of the two runs is missing.

Each branch compares at most two counts, so each one fits on a single stack. One accepting branch is enough, and that makes $\neg A^{n}B^{n}C^{n}$ context-free.

### Are Context-Free Languages Closed Under Complement?

No. $\neg A^{n}B^{n}C^{n}$ is context-free. If the context-free languages were closed under complement, then

$$
\neg\neg A^{n}B^{n}C^{n} = A^{n}B^{n}C^{n}
$$

would also be context-free. It isn't, so the context-free languages are not closed under complement.

### A Grammar for Unequal Counts

Here is a grammar for the in-order half of the complement:

$$
L = \{a^{n}b^{m}c^{p} : n, m, p \geq 0 \text{ and } (n \neq m \text{ or } m \neq p)\}
$$

```text
S  → NC        /* n ≠ m, then arbitrary c's */
S  → QP        /* arbitrary a's, then p ≠ m */

N  → A         /* more a's than b's */
N  → B         /* more b's than a's */
A  → a | aA | aAb
B  → b | Bb | aBb
C  → ε | cC    /* add any number of c's */

P  → B'        /* more b's than c's */
P  → C'        /* more c's than b's */
B' → b | bB' | bB'c
C' → c | C'c | bC'c
Q  → ε | aQ    /* prefix with any number of a's */
```

The four nonterminals $A$, $B$, $B'$, and $C'$ share one pattern. Each can add matched pairs, add extra copies of one letter, and must finish with one more copy of that letter. That final copy guarantees a strict inequality.

For example, $aabc$:

$$
S \Rightarrow NC \Rightarrow AC \Rightarrow aAbC \Rightarrow aabC \Rightarrow aabcC \Rightarrow aabc
$$

## PDAs and Context-Free Grammars

**Theorem 12.3:** The class of languages accepted by PDAs is exactly the class of context-free languages.

In other words, being describable by a context-free grammar and being acceptable by a PDA are the same thing. The proof has two directions.

### From Grammar to PDA

**Theorem 12.1:** Each context-free language is accepted by some PDA.

The proof is by construction (not required for the midterm). The idea is to let the stack do the work. There are two approaches:

- **Top down:** start from the start symbol and expand it toward the input.
- **Bottom up:** shift input onto the stack and reduce it back toward the start symbol.

We only look at top down here.

## The Top-Down Parser

In a top-down parser, the stack keeps track of **expectations**: what the machine still expects to see in the input.

### Arithmetic Expressions

```text
E → E + T
E → T
T → T * F
T → F
F → (E)
F → id
```

The machine starts in $p$ and moves to the accepting state $q$ on $\epsilon/\epsilon/E$, pushing the start symbol. All other transitions loop on $q$:

```text
(1) (q, ε, E), (q, E+T)       (7)  (q, id, id), (q, ε)
(2) (q, ε, E), (q, T)         (8)  (q, (, ( ),  (q, ε)
(3) (q, ε, T), (q, T*F)       (9)  (q, ), ) ),  (q, ε)
(4) (q, ε, T), (q, F)         (10) (q, +, +),   (q, ε)
(5) (q, ε, F), (q, (E))       (11) (q, *, *),   (q, ε)
(6) (q, ε, F), (q, id)
```

Transitions 1 to 6 replace a nonterminal on top of the stack with the right-hand side of one of its rules. Transitions 7 to 11 match a terminal on top of the stack against the next input symbol.

For the input `id`, the accepting path is:

```text
(p, id, ε)
(q, id, E)      start-up
(q, id, T)      (2)
(q, id, F)      (4)
(q, id, id)     (6)
(q, ε,  ε)      (7)  accept
```

### The General Construction

Given a grammar with terminal alphabet $\Sigma$, vocabulary $V$ (terminals and nonterminals), rules $R$, and start symbol $S$, build

$$
M = (\{p, q\}, \Sigma, V, \Delta, p, \{q\})
$$

![PdaTopDownParser](assets/PdaTopDownParser.png)

Every top-down parser has this same two-state shape, and only the transitions change from grammar to grammar.

$\Delta$ contains three kinds of transitions:

1. The **start-up** transition $((p, \epsilon, \epsilon), (q, S))$.
2. For each rule $X \rightarrow s_1 s_2 \ldots s_n$ in $R$, the transition $((q, \epsilon, X), (q, s_1 s_2 \ldots s_n))$.
3. For each character $c \in \Sigma$, the transition $((q, c, c), (q, \epsilon))$.

The right-hand side goes on the stack in order, so $s_1$ is on top. For a rule $X \rightarrow \epsilon$, the transition is $((q, \epsilon, X), (q, \epsilon))$.

### Example Construction and Trace

$$
L = \{a^{n}b^{*}a^{n}\}
$$

```text
Trans   Transition              Rule
0       (p, ε, ε), (q, S)       start-up
1       (q, ε, S), (q, ε)       S → ε
2       (q, ε, S), (q, B)       S → B
3       (q, ε, S), (q, aSa)     S → aSa
4       (q, ε, B), (q, ε)       B → ε
5       (q, ε, B), (q, bB)      B → bB
6       (q, a, a), (q, ε)       match a
7       (q, b, b), (q, ε)       match b
```

The accepting path for input $aabbaa$ (top of the stack on the left):

| Trans | State | Unread input | Stack |
| --- | --- | --- | --- |
| | $p$ | $aabbaa$ | $\epsilon$ |
| 0 | $q$ | $aabbaa$ | $S$ |
| 3 | $q$ | $aabbaa$ | $aSa$ |
| 6 | $q$ | $abbaa$ | $Sa$ |
| 3 | $q$ | $abbaa$ | $aSaa$ |
| 6 | $q$ | $bbaa$ | $Saa$ |
| 2 | $q$ | $bbaa$ | $Baa$ |
| 5 | $q$ | $bbaa$ | $bBaa$ |
| 7 | $q$ | $baa$ | $Baa$ |
| 5 | $q$ | $baa$ | $bBaa$ |
| 7 | $q$ | $aa$ | $Baa$ |
| 4 | $q$ | $aa$ | $aa$ |
| 6 | $q$ | $a$ | $a$ |
| 6 | $q$ | $\epsilon$ | $\epsilon$ |

Each use of transition 3 saves one $a$ at the bottom of the stack. Those saved $a$'s wait there while the $b$'s are handled, and the last two steps match them off. The machine ends in $q$ with no input and an empty stack, so it accepts.

The rules used along this path give the leftmost derivation:

$$
S \Rightarrow aSa \Rightarrow aaSaa \Rightarrow aaBaa \Rightarrow aabBaa \Rightarrow aabbBaa \Rightarrow aabbaa
$$

## From PDA to Grammar

**Theorem 12.2:** If a language is accepted by a pushdown automaton $M$, it is context-free (i.e., it can be described by a context-free grammar).

This proof is also by construction. It is very complicated and not required.

## Nondeterminism and Minimality

A PDA $M$ is **deterministic** iff:

- $\Delta_M$ contains no pairs of transitions that compete with each other, and
- whenever $M$ is in an accepting configuration, it has no available moves.

Two transitions compete if some configuration allows both. For instance, $a/\epsilon/a$ and $\epsilon/\epsilon/\epsilon$ leaving the same state compete, even though their labels look different.

PDAs differ from FSMs in three ways:

1. **Determinism is strictly less powerful.** Some context-free languages have no deterministic PDA. PalEven is the standard example, since nothing marks the middle of the string.
2. **A PDA may not halt** and may never finish reading its input. Transitions that read $\epsilon$ can loop forever.
3. **No algorithm can minimize a PDA.** Whether a PDA is minimal is undecidable, unlike the [minimization of FSMs](State%20Minimization.md).
