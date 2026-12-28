# Decidable and Semidecidable Languages

The language picture is now four nested classes: regular languages inside context-free languages, context-free languages inside **D**, and **D** inside **SD**. [The Halting Problem](The%20Halting%20Problem.md) put $H$ in SD and outside D. This lecture fills in the rest of that picture: which languages sit where, how D and SD behave under complement, and how enumeration is another way to say the same thing.

## Every CF Language is in D

**Theorem:** The set of context-free languages is a proper subset of D.

**Proof:**

- Every context-free language is decidable, so the context-free languages are a subset of D.
- There is at least one language, $A^nB^nC^n$, that is decidable but not context-free.

So the context-free languages are a proper subset of D.

A CFG can be converted to a PDA, and a PDA can be simulated by a Turing machine that always finishes. $A^nB^nC^n$ needs a machine that counts three blocks, which a stack cannot do, but a TM can. We already built that TM, and we also built a Markov algorithm for the same language.

## Languages That Look Obvious

Almost every obvious language that is in SD is also in D:

- $A^nB^nC^n = \{a^n b^n c^n : n \ge 0\}$
- $\{wcw : w \in \{a, b\}^*\}$
- $\{ww : w \in \{a, b\}^*\}$
- $\{w = x*y=z : x, y, z \in \{0, 1\}^* \text{ and, when } x, y, \text{ and } z \text{ are viewed as binary numbers, } xy = z\}$

Each of those has a Turing machine that can check the string and then halt with yes or no.

But there are languages that are in SD but not in D:

- $H = \{\langle M, w\rangle : M \text{ halts on input } w\}$

## D and SD

The lecture draws SD as a disk, D as a smaller disk inside it, $H$ in the leftover ring, and $\neg$SD as the gray outside. Three claims go with that picture:

1. D is a subset of SD. In other words, every decidable language is also semidecidable.
2. There exists at least one language that is in SD/D, the donut in the picture.
3. There exist languages that are not in SD. In other words, the gray area of the figure is not empty.

## Subset Relationships between D and SD

**1.** There exists at least one SD language that is not D.

That language is $H$. The previous lecture proved both halves: $H$ is semidecidable, and $H$ is not decidable.

**2.** Every language that is in D is also in SD.

If $L$ is in D, then there is a Turing machine $M$ that decides it, by definition. But $M$ also semidecides it. A decider already accepts every string in $L$. On a string not in $L$ it rejects, and rejecting is one of the two allowed "does not accept" behaviors of a semidecider.

So $D \subseteq SD$, and the inclusion is proper.

## Languages That Are Not in SD

**Theorem:** There are languages that are not in SD.

**Proof:** Assume any nonempty alphabet $\Sigma$.

- There is a countably infinite number of SD languages over $\Sigma$.
- There is an uncountably infinite number of languages over $\Sigma$.

So there are more languages than there are languages in SD. Thus there must exist at least one language that is in $\neg$SD.

The countable half is the same counting we used for Turing machines: each SD language has at least one semidecider, and the legal machine descriptions can be listed. The uncountable half is the set of all languages over $\Sigma$. Most languages have no Turing machine at all, not even a looping one.

## Closure of D Under Complement

**Theorem:** The set D is closed under complement.

**Proof:** (by construction) If $L$ is in D, then there is a deterministic Turing machine $M$ that decides it. $M$ has a yes state and a no state.

From $M$, we construct $M'$ to decide $\neg L$: keep the same states and transitions, and swap the labels on those two halting states. Where $M$ said yes, $M'$ says no. Where $M$ said no, $M'$ says yes.

This works because, by definition, $M$ is:

- deterministic
- complete

Deterministic means the swapped machine still has one path on every input. Complete means $M$ always reaches yes or no, so $M'$ always reaches no or yes. Since $M'$ decides $\neg L$, $\neg L$ is in D.

## SD is Not Closed Under Complement

Can we use the same technique?

A semidecider $M$ for $L$ may have a yes state and no no state. On strings outside $L$ it is allowed to loop. If we swap yes into no, the looping runs still loop. The new machine $M'$ would reject strings that $M$ accepted, and it would still fail to halt on some strings that $M$ looped on. Those looping strings are exactly the ones we now need to accept if we want $\neg L$. Swapping labels does not create a halt that was never there.

Suppose we had both:

- $M_L$, a semidecider for $L$
- $M_{\neg L}$, a semidecider for $\neg L$

Then we could decide $L$. How? Run them together. One of the two languages contains $w$, so one of the two machines will eventually accept. Accept if $M_L$ accepts. Reject if $M_{\neg L}$ accepts.

If SD were closed under complement, every SD language would have both semideciders, so every SD language would also be in D. But we know that there is at least one language, $H$, that is in SD but not in D. Contradiction.

The handwritten chain on the slide is the same argument:

$$L, \neg L \in SD \ \Rightarrow\ L \in D \ \Rightarrow\ \neg L \in D$$

which cannot hold for every SD language, because $H$ is the counterexample.

## D iff the Language and Its Complement Are in SD

**Theorem:** A language is in D iff both the language and its complement are in SD.

$$L \in D \ \Leftrightarrow\ L, \neg L \in SD$$

**Proof:**

**1.** $L$ in D implies $L$ and $\neg L$ are in SD.

- $L$ is in SD because $D \subseteq SD$.
- D is closed under complement.
- So $\neg L$ is also in D and thus in SD.

**2.** $L$ and $\neg L$ are in SD implies $L$ is in D.

- $M_1$ semidecides $L$.
- $M_2$ semidecides $\neg L$.
- To decide $L$:
  - Run $M_1$ and $M_2$ in parallel on $w$.
  - Exactly one of them will eventually accept.

If $M_1$ accepts, then $w \in L$, so accept. If $M_2$ accepts, then $w \notin L$, so reject. The two machines cannot both accept, and they cannot both loop, because $w$ is in exactly one of $L$ and $\neg L$. Parallel here means dovetailing the two simulations so a loop on one side cannot freeze the other side.

The slide marks the mixed cases as impossible: $L$ and $\neg L$ cannot both sit outside SD, and they cannot split across the D boundary in a way that leaves one in SD and the other outside. Either both are in SD, in which case $L$ is in D, or at least one of them is outside SD.

## A Language That Is Not in SD

**Theorem:** The language

$$\neg H = \{\langle M, w\rangle : \text{TM } M \text{ does not halt on input string } w\}$$

is not in SD.

**Proof:**

- $H$ is in SD.
- If $\neg H$ were also in SD then $H$ would be in D.
- But $H$ is not in D.
- So $\neg H$ is not in SD.

This is the concrete language that fills the gray region. The counting argument said some non-SD language exists. $\neg H$ is one we can name.

> [!IMPORTANT]
> Complement of a language of machine encodings is taken inside the well-formed encodings, as in [The Halting Problem](The%20Halting%20Problem.md). So $\neg H$ is "well-formed $\langle M, w\rangle$ pairs where $M$ loops on $w$," not "every garbage string plus the looping pairs."

## Enumeration

**Enumerate** means list. We look at Turing machines as generators.

We say that Turing machine $M$ **enumerates** the language $L$ iff, for some fixed, non-halting state $p$ of $M$:

$$L = \{w : (s, \varepsilon) \vdash_M^* (p, w)\}$$

Whenever the machine enters $p$, the string on the tape is enumerated. The start configuration is a blank tape. The machine may print the same string more than once, and it may print strings in any order. What matters is that every string of $L$ eventually appears on the tape in state $p$.

If $L$ is finite, then $M$ eventually halts.

A language is **Turing-enumerable** iff there is a Turing machine that enumerates it.

### Example of enumeration

Consider a **printing** subroutine: $P$ is a Turing machine that enters state $p$ and then continues.

Let $L = a^*$. $M_1$ and $M_2$ both enumerate $L$:

![EnumerationOfAStar](assets/EnumerationOfAStar.png)

$M_1$ is the machine $>PaR$, with a loop back to the print. It prints $\varepsilon$, then writes an $a$ and moves right, prints $a$, writes another $a$, prints $aa$, and so on. The enumerated list is

$$\varepsilon,\ a,\ aa,\ aaa,\ \ldots$$

$M_2$ is a longer machine that prints, writes, walks, and prints again. The lecture’s trace is

$$\varepsilon,\ a,\ aaa,\ aa,\ \ldots$$

Same language, different order, and the tape may hold extra marks that the print step is allowed to ignore as long as the string being enumerated is the one the definition asks for. Enumeration does not require lexicographic order.

## SD and Turing Enumerable

**Theorem:** A language is in SD iff it is Turing-enumerable.

### Turing-enumerable implies SD

Let $M$ be the Turing machine that enumerates $L$. We convert $M$ to a machine $M'$ that semidecides $L$:

1. Save input $w$.
2. Begin enumerating $L$. Each time an element of $L$ is enumerated, compare it to $w$. If they match, accept.

If $w \in L$, it eventually appears, and $M'$ accepts. If $w \notin L$, it never appears, and $M'$ loops. That is exactly a semidecider.

### SD implies Turing-enumerable: the first try

If $L \subseteq \Sigma^*$ is in SD, then there is a Turing machine $M$ that semidecides $L$.

A procedure $E$ to enumerate all elements of $L$:

1. Enumerate all $w \in \Sigma^*$ lexicographically. For $\Sigma = \{a, b\}$ that list is $\varepsilon, a, b, aa, ab, ba, bb, \ldots$
2. As each string is enumerated, use $M$ to check it. If $M$ accepts, print the string.

The slide then asks: does this work?

No. $M$ is only a semidecider. On a string that is not in $L$, $M$ may loop. If the enumerator waits for $M$ to finish on that string, it never gets to the later strings that are in $L$. Those later strings would never be printed.

### Dovetailing

The fix is **dovetailing**: never wait for one simulation to finish. Start many simulations, and give each of them one more step on every round.

The lecture’s table, for $\Sigma = \{a, b\}$, looks like this. Each column is a string, and $[k]$ means "run step $k$ of $M$ on that string":

| Round | $\varepsilon$ | $a$ | $b$ | $aa$ | $ab$ | $ba$ |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | $[1]$ | | | | | |
| 2 | $[2]$ | $[1]$ | | | | |
| 3 | $[3]$ | $[2]$ | $[1]$ | | | |
| 4 | $[4]$ | $[3]$ | $[2]$ | $[1]$ | | |
| 5 | $[5]$ | $[4]$ | $[3]$ | $[2]$ | $[1]$ | |
| 6 | $[6]$ | $[5]$ | $[4]$ | $[3]$ | $[2]$ | $[1]$ |

The slide underlines $b\ [3]$. That simulation has finished by step 3, so later rounds skip it. A string whose simulation accepts is printed at that moment. A string whose simulation loops keeps receiving steps, and it never blocks the columns to its right, because those columns keep getting their own turns.

### The corrected enumerator

If $L \subseteq \Sigma^*$ is in SD, then there is a Turing machine $M$ that semidecides $L$.

A procedure to enumerate all elements of $L$:

1. Enumerate all $w \in \Sigma^*$ lexicographically.
2. As each string $w_i$ is enumerated:
   1. Start up a copy of $M$ with $w_i$ as its input.
   2. Execute one step of each $M_i$ initiated so far, excluding only those that have previously halted.
   3. Whenever an $M_i$ accepts, output $w_i$.

Every string of $L$ is eventually started, and every accepting simulation eventually gets enough steps to accept, so every member of $L$ is eventually printed. Strings not in $L$ are never printed, whether their simulations reject or loop.

## Lexicographic Enumeration

$M$ **lexicographically enumerates** $L$ iff $M$ enumerates the elements of $L$ in lexicographic order.

A language $L$ is **lexicographically Turing-enumerable** iff there is a Turing machine that lexicographically enumerates it.

Example: $A^nB^nC^n = \{a^n b^n c^n : n \ge 0\}$.

Lexicographic enumeration:

$$\varepsilon,\ abc,\ aabbcc,\ aaabbbccc,\ \ldots$$

The empty string comes first, then the $n = 1$ string, then $n = 2$, and so on. That happens to be increasing $n$ as well, because each later string is longer, and equal-length strings of this language do not compete.

## Lexicographically Enumerable = D

**Theorem:** A language is in D iff it is lexicographically Turing-enumerable.

### D implies lexicographically TE

Let $M$ be a Turing machine that decides $L$. Then $M'$ lexicographically generates the strings in $\Sigma^*$ and tests each using $M$. It outputs those that are accepted by $M$. Thus $M'$ lexicographically enumerates $L$.

This works because $M$ is a decider: every test finishes. The generator never gets stuck on one candidate, so the next string in lexicographic order is always reached. Accepted strings therefore appear in lexicographic order.

### Lexicographically TE implies D

Let $M$ be a Turing machine that lexicographically enumerates $L$. Then, on input $w$, $M'$ starts up $M$ and waits until:

- $M$ generates $w$ (so $M'$ accepts),
- $M$ generates a string that comes after $w$ (so $M'$ rejects), or
- $M$ halts (so $M'$ rejects).

Thus $M'$ decides $L$.

If $w \in L$, the enumerator eventually prints $w$, because it prints every member and it prints them in order. If $w \notin L$, then either some later string appears, which proves $w$ was skipped, or the enumerator finishes, which means $L$ is finite and $w$ was not among the printed strings. In every case $M'$ halts with the right answer.

A plain enumerator is not enough for this test. $M_2$ above printed $aaa$ before $aa$, so seeing $aaa$ would not tell you that $aa$ is missing. Lexicographic order is what makes "something after $w$ appeared" a proof that $w$ is out.

## Language Summary

The closing picture adds the new tools:

| Class | In | Out |
| --- | --- | --- |
| SD | semideciding TM, enumerable | reduction |
| D | deciding TM, lexicographic enumeration, $L$ and $\neg L$ in SD | diagonalize, reduction |
| Context-free | CF grammar, PDA, closure | pumping, closure |
| Regular | regular expression, FSM | pumping, closure |

$A^nB^nC^n$ is the running example of a decidable language that is not context-free. $H$ is the running example of a semidecidable language that is not decidable. $\neg H$ is the running example of a language that is not even semidecidable. Reductions, which the next lectures use to place more languages, are marked on the slide as the next "out" tools for D and SD.
