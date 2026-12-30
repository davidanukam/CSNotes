# Undecidable Languages Beyond Turing Machines

Every undecidable language so far has asked something about a Turing machine, like "does $M$ halt on $w$?" Undecidability also shows up in problems that look nothing like Turing machines. We prove it the same way as in [Undecidability](Undecidability.md): reduce a problem we already know is undecidable to the new one.

The four families here are:

- Diophantine equations (Hilbert's 10th problem)
- The Post Correspondence Problem
- Tiling problems
- Questions about context-free languages

## Hilbert's 10th Problem

A **Diophantine equation** is a polynomial equation with integer coefficients, where we only care about integer solutions. A **Diophantine system** is a system of such equations. For example:

$$
4x^3 + 7xy + 2z^2 - 23x^4z = 0
$$

**Hilbert's 10th problem** asks: given a Diophantine system, does it have an integer solution? As a language:

$$
\text{Tenth} = \{\langle w\rangle : w \text{ is a Diophantine system with an integer solution}\}
$$

$\text{Tenth}$ is **not in D**. Yuri Matiyasevich proved this in 1970. It is in SD, though, because a Turing machine can enumerate all integer assignments and accept as soon as one of them works. If none works, the search never ends.

### Restricted Diophantine Problems

Things get easier when every exponent is 1. A farmer buys 100 animals for 100 dollars. He buys at least one cow, one pig, and one chicken, and nothing else. A cow costs 10 dollars, a pig costs 3, and a chicken costs 0.50. How many of each did he buy?

Let $c$, $p$, and $h$ be the numbers of cows, pigs, and chickens.

$$
c + p + h = 100
$$

$$
10c + 3p + 0.5h = 100
$$

1. Double the second equation to clear the fraction: $20c + 6p + h = 200$.
2. Subtract the first equation: $19c + 5p = 100$.
3. Since $5p$ and $100$ are multiples of 5, $c$ must be a multiple of 5. The only positive choice that leaves $p \geq 1$ is $c = 5$, which gives $5p = 5$, so $p = 1$.
4. Then $h = 100 - 5 - 1 = 94$.

Check: $5 \times 10 + 1 \times 3 + 94 \times 0.5 = 50 + 3 + 47 = 100$. So he bought 5 cows, 1 pig, and 94 chickens.

How hard a Diophantine problem is depends on its form:

| Kind of problem | Difficulty |
| --- | --- |
| Degree 1, or a single variable of the form $ax^k = c$ | Efficiently solvable |
| Quadratic Diophantine problem | NP-complete |
| General Diophantine problem | Undecidable, so not even an inefficient algorithm exists |

## The Post Correspondence Problem

The **Post Correspondence Problem (PCP)** comes from Emil Post. You get a finite set of blocks. Each block has one string on top and another on the bottom, and you have an unlimited supply of every block. The question is whether some sequence of blocks makes the concatenated top string equal the concatenated bottom string.

![PcpLectureExample](assets/PcpLectureExample.png)

The red half of each block is the top string and the green half is the bottom string. The third block is used twice in the solution.

Numbering the blocks 1 (`a` / `baa`), 2 (`ab` / `aa`), and 3 (`bba` / `bb`), the solution is 3, 2, 3, 1:

```text
Top:     bba ab bba a    = bbaabbbaa
Bottom:  bb  aa bb  baa  = bbaabbbaa
```

### Formal Definition

Take two finite lists of equal length, $X$ and $Y$, of strings over some alphabet $\Sigma$:

$$
X = x_1, x_2, x_3, \ldots, x_n \qquad Y = y_1, y_2, y_3, \ldots, y_n
$$

$X$ holds the top strings and $Y$ holds the bottom strings. Is there a finite, nonempty sequence of integers $i_1, i_2, \ldots, i_k$ such that

$$
x_{i_1}x_{i_2}\cdots x_{i_k} = y_{i_1}y_{i_2}\cdots y_{i_k} \ ?
$$

That sequence of indices is the **solution**. Indices may repeat, and some indices may go unused.

### An Instance with a Solution

| $i$ | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- |
| $X$ (top) | `b` | `abb` | `aba` | `baaa` |
| $Y$ (bottom) | `aab` | `b` | `a` | `baba` |

Only block 3 can start, because it is the only one where the shorter string is a prefix of the longer one. After that, the top is ahead by `ba`.

One tempting path goes nowhere. Try alternating blocks 3 and 2:

- Start with 3: top `aba`, bottom `a`. The top is ahead by `ba`.
- Add 2: the leftover `ba` plus `abb` is `babb`, and the bottom adds `b`. The top is ahead by `abb`.
- Add 3: `abb` plus `aba` is `abbaba`, and the bottom adds `a`. The top is ahead by `bbaba`.
- Add 2: `bbaba` plus `abb` is `bbabaabb`, and the bottom adds `b`. The top is ahead by `babaabb`.

The overhang keeps growing, so a search that follows one path forever can run forever.

The solution is 3, 4, 1:

| Step | Block | Top so far | Bottom so far | Top ahead by |
| --- | --- | --- | --- | --- |
| 1 | 3 | `aba` | `a` | `ba` |
| 2 | 4 | `ababaaa` | `ababa` | `aa` |
| 3 | 1 | `ababaaab` | `ababaaab` | nothing |

### An Instance with No Solution

| $i$ | 1 | 2 | 3 |
| --- | --- | --- | --- |
| $X$ (top) | `bb` | `ab` | `aab` |
| $Y$ (bottom) | `abb` | `a` | `bba` |

Blocks 1 and 3 disagree on their first symbol, so any attempt starts with block 2. That leaves the top ahead by `b`, which means the next bottom string must start with `b`.

- Block 1 next: `bbb` against `abb` fails.
- Block 3 next: `baab` against `bba` fails on the second symbol.
- Block 2 next: `bab` against `a` fails.

Every path dies within two blocks, so there is no solution.

### A Deceptively Small Instance

| $i$ | 1 | 2 | 3 |
| --- | --- | --- | --- |
| $X$ (top) | `bbab` | `abba` | `b` |
| $Y$ (bottom) | `b` | `bb` | `bba` |

This one has only three short blocks, and its shortest solution is **252 blocks** long. Small instances can have very long solutions, which hints that there is no general bound on how far a search has to go.

## The Language PCP

Encode an instance $P$ as $\langle P\rangle = (x_1, x_2, x_3, \ldots, x_n)(y_1, y_2, y_3, \ldots, y_n)$. Asking whether $P$ has a solution is the same as asking whether $\langle P\rangle \in PCP$:

$$
PCP = \{\langle P\rangle : P \text{ has a solution}\}
$$

$PCP$ is in $SD \setminus D$. We prove the two halves separately.

### PCP Is in SD

Build a Turing machine that tries all possible sequences of length 1, then all of length 2, then all of length 3, and so on. For each sequence it compares the top and bottom strings and accepts if they match.

If a solution exists, this breadth-first search eventually finds it. If no solution exists, the machine keeps trying longer sequences forever.

### PCP Is Not in D

The proof chains two reductions:

$$
L_a \leq MPCP \leq PCP
$$

$L_a$ is the membership problem for unrestricted grammars (see [Unrestricted Grammars](Unrestricted%20Grammars.md)), and it is not in D:

$$
L_a = \{\langle G, w\rangle : G \text{ is an unrestricted grammar and } w \in L(G)\}
$$

**MPCP (modified PCP)** is defined exactly like PCP, except that every solution must start with the first block:

$$
x_1 x_{i_2}\cdots x_{i_k} = y_1 y_{i_2}\cdots y_{i_k}
$$

The first reduction shows $MPCP$ is not in D, and the second carries that over to $PCP$.

## Reducing Grammar Membership to MPCP

Given an instance $\langle G, w\rangle$ of $L_a$, build an MPCP instance $\langle P\rangle$ that simulates derivations in $G = (V, \Sigma, R, S)$. Here $V$ is the whole vocabulary, $\Sigma$ the terminals, $R$ the rules, and $S$ the start symbol.

Add the new symbols `%` and `&`, which are not in $V$. A derivation $S \Rightarrow x_1 \Rightarrow x_2 \Rightarrow \cdots \Rightarrow w$ is simulated as the string

$$
\\\%S \Rightarrow x_1 \Rightarrow x_2 \Rightarrow \cdots \Rightarrow w\\\&
$$

### The Blocks

![LaToMpcpBlocks](assets/LaToMpcpBlocks.png)

Each rule block puts the rule's left side on the bottom and its right side on top, so applying a rule reads upward through the block.

| Purpose | Top | Bottom | How many |
| --- | --- | --- | --- |
| Start | `%S⇒` | `%` | One, and it is the first block |
| Copy | `c` | `c` | One for each $c \in V$ |
| Copy separator | `⇒` | `⇒` | One |
| Derive | `β` | `α` | One for each rule $\alpha \rightarrow \beta$ in $R$ |
| End | `&` | `⇒w&` | One |

Here is how the simulation runs:

1. The start block leaves the top ahead by `S⇒`.
2. To keep going, the bottom has to match that overhang. A derive block consumes $\alpha$ on the bottom and writes $\beta$ on top. Copy blocks carry over the symbols that did not change.
3. The top is therefore always one derivation step ahead of the bottom.
4. The only way for the bottom to catch up is the end block, which works only when the overhang is `⇒w`.

By induction on the length of the derivation, $G$ can derive $w$ iff $P$ has a solution.

> [!IMPORTANT]
> This construction needs MPCP. As an ordinary PCP instance it would always have a solution, because any single copy block such as `S` / `S` already matches.

### Worked Example

Let $G = (\{S, A, B, a, b, c\}, \{a, b, c\}, R, S)$ and $w = ac$.

```text
S  -> ABc
S  -> ABSc
AB -> BA
Bc -> bc
BA -> a
A  -> a
```

The instance $P$ has these blocks, written as top / bottom:

- Start: `%S⇒` / `%`
- End: `&` / `⇒ac&`
- Copy: `S` / `S`, `A` / `A`, `B` / `B`, `a` / `a`, `b` / `b`, `c` / `c`, `⇒` / `⇒`
- Derive: `ABc` / `S`, `ABSc` / `S`, `BA` / `AB`, `bc` / `Bc`, `a` / `BA`, `a` / `A`

The derivation $S \Rightarrow ABc \Rightarrow BAc \Rightarrow ac$ is simulated as `%S⇒ABc⇒BAc⇒ac&`.

![MpcpDerivationSimulation](assets/MpcpDerivationSimulation.png)

The colored lines pair each piece written on top with the later piece on the bottom that consumes it.

| Step | Block (top / bottom) | Top so far | Bottom so far |
| --- | --- | --- | --- |
| 1 | `%S⇒` / `%` | `%S⇒` | `%` |
| 2 | `ABc` / `S` | `%S⇒ABc` | `%S` |
| 3 | `⇒` / `⇒` | `%S⇒ABc⇒` | `%S⇒` |
| 4 | `BA` / `AB` | `%S⇒ABc⇒BA` | `%S⇒AB` |
| 5 | `c` / `c` | `%S⇒ABc⇒BAc` | `%S⇒ABc` |
| 6 | `⇒` / `⇒` | `%S⇒ABc⇒BAc⇒` | `%S⇒ABc⇒` |
| 7 | `a` / `BA` | `%S⇒ABc⇒BAc⇒a` | `%S⇒ABc⇒BA` |
| 8 | `c` / `c` | `%S⇒ABc⇒BAc⇒ac` | `%S⇒ABc⇒BAc` |
| 9 | `&` / `⇒ac&` | `%S⇒ABc⇒BAc⇒ac&` | `%S⇒ABc⇒BAc⇒ac&` |

## Reducing MPCP to PCP

Ordinary PCP lets you start anywhere, so we need a trick that forces every solution to begin with the first block. Given an MPCP instance $\langle X, Y\rangle$ with $X = x_1, \ldots, x_n$ and $Y = y_1, \ldots, y_n$, build a PCP instance $\langle A, B\rangle$ with two extra blocks:

$$
A = a_0, a_1, a_2, \ldots, a_n, a_{n+1} \qquad B = b_0, b_1, b_2, \ldots, b_n, b_{n+1}
$$

Use two new symbols, `#` and `$`.

- $a_i$ is $x_i$ with `#` **after** each symbol, for $1 \leq i \leq n$.
- $b_i$ is $y_i$ with `#` **before** each symbol, for $1 \leq i \leq n$.
- $a_0 = \\\#a_1$ and $b_0 = b_1$.
- $a_{n+1}$ is `$` and $b_{n+1}$ is `#$`.

Block 0 is the only one whose top and bottom can start with the same symbol. For $1 \leq i \leq n$ the top starts with an original symbol and the bottom starts with `#`, and block $n+1$ starts with `$` on top and `#` on the bottom. Block $n+1$ is the only one whose top and bottom end with the same symbol, and it absorbs the extra `#` left hanging on top.

### Example

| $i$ | $x_i$ | $y_i$ |
| --- | --- | --- |
| 1 | `a` | `ab` |
| 2 | `baa` | `aa` |

| $i$ | $a_i$ | $b_i$ |
| --- | --- | --- |
| 0 | `#a#` | `#a#b` |
| 1 | `a#` | `#a#b` |
| 2 | `b#a#a#` | `#a#a` |
| 3 | `$` | `#$` |

### Why It Works

$\langle X, Y\rangle$ has a solution iff $\langle A, B\rangle$ has a solution.

- If $\langle X, Y\rangle$ has the solution $1, i_2, i_3, \ldots, i_k$, then $\langle A, B\rangle$ has the solution $0, i_2, i_3, \ldots, i_k, n+1$.
- If $\langle A, B\rangle$ has a solution, it has the form $0, i_2, i_3, \ldots, i_k, n+1$, so $\langle X, Y\rangle$ has the solution $1, i_2, i_3, \ldots, i_k$.

In the example, $\langle X, Y\rangle$ is solved by 1, 2 and $\langle A, B\rangle$ by 0, 2, 3:

```text
<X,Y>   top:     a   baa      = abaa
        bottom:  ab  aa       = abaa

<A,B>   top:     #a#   b#a#a#  $    = #a#b#a#a#$
        bottom:  #a#b  #a#a    #$   = #a#b#a#a#$
```

Since $L_a \leq MPCP \leq PCP$ and $L_a$ is not in D, $PCP$ is not in D.

## Tiling Problems

You are given a finite set $T$ of square tiles. Each tile is split into four triangles, and each side has a color. You have unlimited copies of each tile. Tiles cannot be rotated or flipped, and wherever two tiles touch, the touching sides must have the same color. Can $T$ tile an arbitrary surface in the plane?

![TilingProblem](assets/TilingProblem.png)

This set of three tiles works. In the 3 by 3 patch, every pair of touching edges has the same color, and the same tiles can keep extending the patch.

### A Set That Cannot Tile the Plane

Now change the second tile to have a gray bottom and the third tile to have a black bottom. Writing each tile as (top, right, bottom, left):

- Tile 1: (gray, white, white, white)
- Tile 2: (white, white, gray, gray)
- Tile 3: (black, gray, black, white)

The trouble is that tile 2 is the only tile with a gray left side, and tile 3 is the only tile with a gray right side. Look at the middle column of any 2 by 3 rectangle:

- If the top middle tile is tile 1 or tile 2, the tile below it ends up being tile 1. To the right of that pair, the upper tile must have a white left side, so it is tile 1 or tile 3. The lower tile must also have a white left side, and its top must match the upper tile's bottom. No tile fits both conditions.
- If the top middle tile is tile 3, the tile below it is also tile 3. Both need tile 2 on their right, but tile 2 cannot sit below another tile 2.

A single row or a 2 by 2 patch works, but a 2 by 3 rectangle is impossible.

### The Language TILES

A tile set can be written as a string. For the first set, list each tile clockwise from the top using G (gray), W (white), and B (black):

```text
<T> = (G W W W) (W W B G) (B G G W)
```

$$
TILES = \{\langle T\rangle : \text{every finite surface on the plane can be tiled, according to the rules, with the tile set } T\}
$$

### The Complement of TILES Is in SD

**Theorem:** $\neg TILES$ is in SD.

**Proof:** Lexicographically enumerate partial solutions. Consider surfaces in increasing size. For each one, try every way of placing tiles. If some surface has no valid tiling, accept. For the failing set above, the search stops at a 2 by 3 rectangle. If every surface can be tiled, the search goes on forever.

### TILES Is Not in SD

**Theorem:** $TILES$ is not in SD.

**Proof (sketch):** If $TILES$ were in SD, then both $TILES$ and $\neg TILES$ would be in SD, so $TILES$ would be in D. We show it is not by reducing from $\neg H_\varepsilon$, the set of Turing machines that do not halt on the empty tape. Map an arbitrary Turing machine $M$ to a tile set $T$:

1. Each row of tiles corresponds to a configuration of $M$.
2. The first row corresponds to $M$'s initial configuration on a blank tape.
3. Each following row corresponds to $M$'s next configuration.
4. There is always a next configuration, and so always a next row, iff $M$ does not halt.
5. $\langle T\rangle \in TILES$ iff there is always a next row.

So a semidecider for $TILES$ would give a semidecider for whether $M$ fails to halt on $\varepsilon$. $\neg H_\varepsilon$ is not in SD (it is the complement of $H_\varepsilon$, which is in $SD \setminus D$), so neither is $TILES$.

## Questions About Context-Free Languages

Only the first two of these questions are decidable. The algorithms for them are in [Decision Procedures for Context-Free Languages](Decision%20Procedures%20for%20Context-Free%20Languages.md).

| # | Question | Decidable? |
| --- | --- | --- |
| 1 | Given a CFL $L$ and a string $s$, is $s \in L$? | Yes |
| 2 | Given a CFL $L$, is $L = \emptyset$? | Yes |
| 3 | Given a CFL $L$, is $L = \Sigma^*$? | No |
| 4 | Given CFLs $L_1$ and $L_2$, is $L_1 = L_2$? | No |
| 5 | Given CFLs $L_1$ and $L_2$, is $L_1 \subseteq L_2$? | No |
| 6 | Given a CFL $L$, is $\neg L$ context-free? | No |
| 7 | Given a CFL $L$, is $L$ regular? | No |
| 8 | Given CFLs $L_1$ and $L_2$, is $L_1 \cap L_2 = \emptyset$? | No |
| 9 | Given a CFL $L$, is $L$ inherently ambiguous? | No |
| 10 | Given PDAs $M_1$ and $M_2$, is $M_2$ a minimization of $M_1$? | No |
| 11 | Given a CFG $G$, is $G$ ambiguous? | No |

The rest of the note proves several of these, using two techniques: computation histories and reductions from PCP.

## Reduction via Computation History

A **configuration** of a TM $M$ is a 4-tuple:

```text
(current state, nonblank tape before the head, character under the head, nonblank tape after the head)
```

A **computation** of $M$ is a sequence of configurations $C_0, C_1, \ldots, C_n$ for some $n \geq 0$ such that:

- $C_0$ is the initial configuration of $M$,
- $C_n$ is a halting configuration of $M$, and
- $C_0 \vdash_M C_1 \vdash_M C_2 \vdash_M \cdots \vdash_M C_n$.

If $M$ loops forever, it has no computation in this sense.

A **computation history** encodes a computation as a string:

$$
(s, \varepsilon, \square, x)(q_1, \varepsilon, a, z)(\ldots)(\ldots)(q_n, r, s, t)
$$

where $q_n \in H_M$, the set of halting states of $M$. At the start the head sits on the blank just before the input $x$.

Here is a fragment:

```text
(s, ε, □, x)
...
(q1, aaabbbaa, a, bbbbccc)
(q2, aaabbbaaa, b, bbbccc)
...
```

Between those two configurations, $M$ kept the `a` under its head, moved right, and went from $q_1$ to $q_2$.

## Universality for CFGs Is Undecidable

$$
CFG_{ALL} = \{\langle G\rangle : G \text{ is a CFG and } L(G) = \Sigma^*\}
$$

$CFG_{ALL}$ is not in D. We reduce from $H$. Given $\langle M, w\rangle$, the reduction $R$ builds a grammar $G$ that generates the language $L\\\#$: every string in $\Sigma^*$ **except** any string that represents a computation history of $M$ on $w$.

- If $M$ halts on $w$, a computation history exists, so $G$ misses a string. $\neg Oracle$ accepts.
- If $M$ does not halt on $w$, no computation history exists, so $G$ generates $\Sigma^*$. $\neg Oracle$ rejects.

### Building a PDA That Finds Flaws

It is easier to build a PDA $P$ first and then convert it to a grammar. For a string $s$ to be a computation history of $M$ on $w$, four things must hold, and $P$ checks each one for a violation:

1. $s$ must be syntactically valid. Syntax can be checked with a regular expression.
2. $C_0$ must be the starting configuration of $M$ on $w$. Hardwire that configuration into $P$.
3. The last configuration must be a halting configuration. Hardwire the halting states of $M$ into $P$.
4. Each configuration after $C_0$ must follow from the previous one by the rules in $\delta_M$. $P$ nondeterministically guesses a pair where this fails and checks that guess.

For example, assuming $M$ has a rule that moves left from $(q_1, b)$ to $q_2$:

```text
(q1, aaaa, b, aaaa)(q2, aaa, a, baaaa)    okay
(q1, aaaa, b, aaaa)(q2, bbbb, a, bbbb)    not okay
```

The second pair rewrites the whole tape in one step, which no TM transition can do.

### Modified Computation Histories

To compare two configurations, $P$ has to push the first onto its stack and compare it with the second. A stack hands symbols back in reverse order, so it cannot check that two strings are equal. It can check that one is the reverse of the other: $WW^R$ is context-free and $WW$ is not.

So reverse every other configuration. A computation history $C_1C_2C_3C_4\cdots$ becomes the **modified computation history**

$$
C_1C_2^RC_3C_4^R\cdots
$$

Now each neighboring pair is mirror-imaged, and the stack can line the symbols up. Let $B\\\#$ be the language of all strings except modified computation histories of $M$ on $w$. $P$ accepts $B\\\#$.

We build $P$ for the complement because one flaw is enough to accept. Nondeterminism only has to find a single bad spot.

### The Conclusion

```text
R(<M, w>) =
  1. Construct <P>, where P accepts all strings in B#.
  2. From P, construct a grammar G that generates L(P).
  3. Return <G>.
```

If *Oracle* exists, then $C = \neg Oracle(R(\langle M, w\rangle))$ decides $H$:

- $\langle M, w\rangle \in H$: $M$ halts on $w$, so a computation history exists and there is a string $G$ does not generate. *Oracle* rejects, so $C$ accepts.
- $\langle M, w\rangle \notin H$: $M$ does not halt on $w$, so no computation history exists and $G$ generates $\Sigma^*$. *Oracle* accepts, so $C$ rejects.

No machine can decide $H$, so *Oracle* does not exist.

## Reductions from Universality

### Equivalence of Two CFGs

$$
CFG_{=} = \{\langle G_1, G_2\rangle : G_1, G_2 \text{ are CFGs and } L(G_1) = L(G_2)\}
$$

Reduce from $CFG_{ALL}$:

```text
R(<G>) =
  1. Construct the description <G#> of a new grammar G# that generates Σ*.
  2. Return <G#, G>.
```

If *Oracle* exists, then $C = Oracle(R(\langle G\rangle))$ decides $CFG_{ALL}$:

- $\langle G\rangle \in CFG_{ALL}$: $G$ is equivalent to $G\\\#$, which generates everything. *Oracle* accepts.
- $\langle G\rangle \notin CFG_{ALL}$: $G$ is not equivalent to $G\\\#$. *Oracle* rejects.

No machine can decide $CFG_{ALL}$, so *Oracle* does not exist.

The same idea handles $L_1 \subseteq L_2$. Asking whether $\Sigma^* \subseteq L(G)$ is asking whether $L(G) = \Sigma^*$.

### PDA Minimization

$$
PDA_{MIN} = \{\langle M_1, M_2\rangle : M_2 \text{ is a minimization of } M_1\}
$$

$M_2$ is a **minimization** of $M_1$ iff $L(M_1) = L(M_2)$ and $M_2$ is minimal. Reduce from $CFG_{ALL}$:

```text
R(<G>) =
  1. Invoke CFGtoPDAtopdown(G) to construct the description <P>
     of a PDA that accepts the language G generates.
  2. Write <P#>. P# is a PDA with a single state s that is both the
     start state and an accepting state. Add a transition from s back
     to itself on each input symbol. Never push anything onto the stack.
     L(P#) = Σ* and P# is minimal.
  3. Return <P, P#>.
```

If *Oracle* exists, then $C = Oracle(R(\langle G\rangle))$ decides $CFG_{ALL}$:

- $\langle G\rangle \in CFG_{ALL}$: $L(G) = \Sigma^{\ast}$, so $L(P) = \Sigma^{\ast} = L(P\\\#)$. Since $P\\\#$ is also minimal, $P\\\#$ is a minimization of $P$. *Oracle* accepts.
- $\langle G\rangle \notin CFG_{ALL}$: $L(G) \neq \Sigma^*$, so $L(P) \neq L(P\\\#)$. *Oracle* rejects.

No machine can decide $CFG_{ALL}$, so *Oracle* does not exist.

## Reductions from PCP

PCP is a convenient starting point for questions about grammars, because both are about strings. An instance is again $\langle P\rangle = (x_1, \ldots, x_n)(y_1, \ldots, y_n)$, where $\forall j\ (x_j \in \Sigma^+ \text{ and } y_j \in \Sigma^+)$.

Take the instance `(b, abb, aba, bbaaa)(bab, b, a, babaaa)`:

| $i$ | $X$ | $Y$ |
| --- | --- | --- |
| 1 | `b` | `bab` |
| 2 | `abb` | `b` |
| 3 | `aba` | `a` |
| 4 | `bbaaa` | `babaaa` |

### From PCP to Grammars

Build one grammar for the top strings and one for the bottom strings. For each block $i$, add

$$
S_x \rightarrow x_i S_x i \qquad S_x \rightarrow x_i i \qquad S_y \rightarrow y_i S_y i \qquad S_y \rightarrow y_i i
$$

where the trailing $i$ is a terminal symbol naming the block. For the example:

```text
Gx:  Sx -> b Sx 1        Sx -> b 1
     Sx -> abb Sx 2      Sx -> abb 2
     Sx -> aba Sx 3      Sx -> aba 3
     Sx -> bbaaa Sx 4    Sx -> bbaaa 4

Gy:  Sy -> bab Sy 1      Sy -> bab 1
     Sy -> b Sy 2        Sy -> b 2
     Sy -> a Sy 3        Sy -> a 3
     Sy -> babaaa Sy 4   Sy -> babaaa 4
```

Each string records a sequence of blocks: the concatenated strings come first, followed by the block numbers in **reverse** order. For the sequence 1, 2, 3, 2:

```text
Sx => b Sx 1
   => b abb Sx 2 1
   => b abb aba Sx 3 2 1
   => b abb aba abb 2 3 2 1
```

For the same sequence, $G_y$ generates `bab b a b 2 3 2 1`, which is different. The block numbers matter because they force a shared string to come from the same sequence on both sides.

This instance does have a solution, 1, 2. The top is `b` + `abb` = `babb` and the bottom is `bab` + `b` = `babb`, so both grammars generate `babb21`.

### Empty Intersection of Two CFLs

$$
IntEmpty = \{\langle G_1, G_2\rangle : L(G_1) \cap L(G_2) = \emptyset\}
$$

Reduce from $PCP$:

```text
R(<P>) =
  1. From P construct Gx and Gy.
  2. Return <Gx, Gy>.
```

If *Oracle* exists, then $C = \neg Oracle(R(\langle P\rangle))$ decides $PCP$:

- $\langle P\rangle \in PCP$: $P$ has at least one solution $i_1, \ldots, i_k$. Both $G_x$ and $G_y$ generate the string $w\, i_k i_{k-1}\cdots i_1$, where $w = x_{i_1}x_{i_2}\cdots x_{i_k} = y_{i_1}y_{i_2}\cdots y_{i_k}$. The intersection is nonempty. *Oracle* rejects, so $C$ accepts.
- $\langle P\rangle \notin PCP$: $P$ has no solution, so no string can be generated by both grammars. The intersection is empty. *Oracle* accepts, so $C$ rejects.

No machine can decide $PCP$, so *Oracle* does not exist.

### Ambiguity of a CFG

$$
CFG_{UNAMBIG} = \{\langle G\rangle : G \text{ is a CFG and } G \text{ is ambiguous}\}
$$

Despite the name, this language contains the **ambiguous** grammars. Reduce from $PCP$:

```text
R(<P>) =
  1. From P construct Gx and Gy.
  2. Construct G as follows:
       2.1. Add to G all the rules of both Gx and Gy.
       2.2. Add S and the two rules S -> Sx and S -> Sy.
  3. Return <G>.
```

$G$ generates $L(G_x) \cup L(G_y)$. It has every derivation of $G_x$ and every derivation of $G_y$, each with $S \Rightarrow S_x$ or $S \Rightarrow S_y$ in front.

If *Oracle* exists, then $C = Oracle(R(\langle P\rangle))$ decides $PCP$:

- $\langle P\rangle \in PCP$: $P$ has a solution, so both $G_x$ and $G_y$ generate some string $w\, i_k i_{k-1}\cdots i_1$. $G$ can derive that string in two ways, one through $S_x$ and one through $S_y$. $G$ is ambiguous and *Oracle* accepts.
- $\langle P\rangle \notin PCP$: $P$ has no solution, so no string comes from both sides. $G_x$ and $G_y$ are each unambiguous on their own, because the block numbers pin down exactly one derivation. So $G$ is unambiguous and *Oracle* rejects.

No machine can decide $PCP$, so *Oracle* does not exist.

In the running example, `babb21` has two derivations:

```text
S => Sx => b Sx 1 => b abb 2 1
S => Sy => bab Sy 1 => bab b 2 1
```

> [!TIP]
> Check the polarity before writing $C$. When a "yes" for the source language becomes a "no" for the target, as with $H$ to $CFG_{ALL}$ and $PCP$ to $IntEmpty$, use $\neg Oracle$. When the answers agree, use $Oracle$ directly.
