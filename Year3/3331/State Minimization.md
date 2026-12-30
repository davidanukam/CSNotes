# State Minimization

Many different DFSMs can accept the same language. **State minimization** finds the one with the fewest states. As in [Finite State Machines](Finite%20State%20Machines.md), a DFSM is $M = (K, \Sigma, \delta, s, A)$: states, alphabet, transition function, start state, and accepting states.

![ConsiderMinimalMachine](assets/ConsiderMinimalMachine.png)

Is this six-state machine minimal? It is hard to tell by looking, so we will come back to it once we have an algorithm.

## Two Ways to Remove States

Shrinking a DFSM takes two steps:

1. Get rid of **unreachable states**.
2. Get rid of **redundant states**.

### Unreachable States

A state is **unreachable** if no path of transitions leads to it from the start state. The machine can never be in that state, so deleting it changes nothing.

![UnreachableStateExample](assets/UnreachableStateExample.png)

State 3 has a transition out to state 2, but nothing leads into state 3, so it is useless.

Unreachable states are hard to spot directly. It is easier to find all the **reachable** states and treat everything left over as unreachable:

1. Let $R = \{s\}$, the set containing only the start state.
2. For every $q \in R$ and every $c \in \Sigma$, add $\delta(q, c)$ to $R$.
3. Repeat step 2 until $R$ stops growing.
4. The unreachable states are $K - R$. Remove them and their outgoing transitions.

In the example, $R$ starts as $\{1\}$. Following $a$ adds 2, and following $b$ from 2 only leads back to 1. So $R = \{1, 2\}$ and $K - R = \{3\}$.

### Redundant States

Two states are **equivalent**, and so one of them is redundant, if every string in $\Sigma^{*}$ has the same fate no matter which of the two states the machine starts from. Either the string is accepted from both, or it is rejected from both. Equivalent states can be merged into one.

![RedundantStateExample](assets/RedundantStateExample.png)

States 2 and 3 on the right behave the same way. The sketch on the left merges them into one accepting state, and the transitions between them become a self-loop on $b$.

**The simple case** is when two states are both accepting (or both rejecting) and have identical transitions out.

| State | On $a$ | On $b$ |
| --- | --- | --- |
| $q_1$ (start, accepting) | $q_2$ | $q_3$ |
| $q_2$ | $q_1$ | $q_1$ |
| $q_3$ | $q_1$ | $q_1$ |

$q_2$ and $q_3$ are both rejecting, and both go to $q_1$ on $a$ and on $b$. Merge them into one state that $q_1$ reaches on $a$ or $b$ and that returns to $q_1$ on $a$ or $b$.

**The harder case** is when the transitions go to different states but the outcomes are still the same.

![HarderRedundantStates](assets/HarderRedundantStates.png)

On $b$, state 2 goes to 3 and state 3 goes to 2. The targets differ, but both are accepting states that behave alike.

From either state, any string of $b$'s ends in an accepting state, and any string containing an $a$ is rejected because there is no transition for it. So 2 and 3 are equivalent even though their transitions point to different states. To handle cases like this systematically, we need a precise idea of equivalence.

## Finding a Minimal DFSM

There are two versions of the problem:

1. Given a regular language, find a minimal DFSM for it.
2. Given a DFSM, find a minimal DFSM equivalent to it.

Start with the first. Given a language, the plan is to:

- Define **equivalence classes** of strings with respect to that language.
- Prove that there is always a DFSM, unique up to the naming of its states, with exactly as many states as there are equivalence classes.
- Describe an algorithm for finding that DFSM.

## Equivalence of Strings

Two strings are **equivalent**, or **indistinguishable**, with respect to a language $L$ if, no matter what you tack onto the right of both, either both results are in $L$ or neither is.

This matches what the states of an FSM have to remember. A state summarizes the prefix read so far. If two prefixes have the same future for every possible suffix, the machine has no reason to tell them apart.

Take these two strings:

1. $ababab$
2. $baabab$

**If $L = \{w \in \{a, b\}^{*} : |w| \text{ is even}\}$, are they equivalent?** Yes. Both have length 6, so after adding the same suffix $z$ both have length $6 + |z|$. If $|z|$ is even, both results are in $L$. If $|z|$ is odd, neither is.

**If $L = \{w \in \{a, b\}^{*} : \text{every } a \text{ is immediately followed by } b\}$, are they equivalent?** No. Tack on $\epsilon$: $ababab \in L$, but $baabab \notin L$ because it contains $aa$. One suffix that separates them is enough.

### The Formal Definition

For all $x, y \in \Sigma^{*}$:

$$
x \approx_L y \quad \text{iff} \quad \forall z \in \Sigma^{*}\ (xz \in L \text{ iff } yz \in L)
$$

$z$ ranges over every possible suffix, including $\epsilon$. So a string in $L$ and a string outside $L$ are never equivalent.

## An Equivalence Relation on Strings

$\approx_L$ is an **equivalence relation** because it has all three required properties.

**Reflexive:** every string is equivalent to itself.

$$
\forall x \in \Sigma^{*}\ (x \approx_L x)
$$

This holds because $\forall x, z \in \Sigma^{*}\ (xz \in L \leftrightarrow xz \in L)$.

**Symmetric:** the order of the two strings does not matter.

$$
\forall x, y \in \Sigma^{*}\ (x \approx_L y \rightarrow y \approx_L x)
$$

This holds because $\leftrightarrow$ can be flipped:

$$
\forall x, y, z \in \Sigma^{*}\ ((xz \in L \leftrightarrow yz \in L) \leftrightarrow (yz \in L \leftrightarrow xz \in L))
$$

**Transitive:** equivalence chains through a shared string.

$$
\forall x, y, w \in \Sigma^{*}\ (((x \approx_L y) \land (y \approx_L w)) \rightarrow (x \approx_L w))
$$

This holds because $\leftrightarrow$ chains too:

$$
\forall x, y, w, z \in \Sigma^{*}\ (((xz \in L \leftrightarrow yz \in L) \land (yz \in L \leftrightarrow wz \in L)) \rightarrow (xz \in L \leftrightarrow wz \in L))
$$

### Equivalence Classes Partition All Strings

An **equivalence class** of $\approx_L$ is a group of strings that are all equivalent to each other. We write $[x]$ for the class containing $x$, and sometimes list members inside the brackets, as in $[a, b, \ldots]$.

Because $\approx_L$ is an equivalence relation:

- No equivalence class of $\approx_L$ is empty.
- Each string in $\Sigma^{*}$ is in exactly one equivalence class of $\approx_L$.

Together these mean $\approx_L$ defines a **partition** of $\Sigma^{*}$: the classes do not overlap, and their union is all of $\Sigma^{*}$.

Within one class, either every string is in $L$ or no string is. So $L$ itself is the union of some of the classes.

## Examples of Equivalence Classes

All of these examples use $\Sigma = \{a, b\}$. A good way to find the classes is to list strings in order of length ($\epsilon, a, b, aa, ab, ba, bb, \ldots$) and put each one in an existing class or start a new one.

### Even Length

$$
L = \{w \in \Sigma^{*} : |w| \text{ is even}\}
$$

- $[\epsilon, aa, ab, ba, bb, aaaa, aaab, \ldots]$: even length
- $[a, b, aaa, aab, aba, abb, \ldots]$: odd length

Only the parity of the length matters, so there are two classes.

### Every a Followed by b

$$
L = \{w \in \Sigma^{*} : \text{every } a \text{ is immediately followed by } b\}
$$

| Class | Which strings |
| --- | --- |
| $[\epsilon, b, abb, \ldots]$ | All strings in $L$ |
| $[a, abbba, \ldots]$ | Strings that end in $a$ and have no earlier $a$ that is not followed by $b$ |
| $[aa, abaa, \ldots]$ | Strings that contain at least one $aa$ |

Why three classes? Take one representative from each:

- $z = \epsilon$ separates $\epsilon$ from $a$: $\epsilon \in L$ and $a \notin L$.
- $z = \epsilon$ also separates $\epsilon$ from $aa$.
- $z = b$ separates $a$ from $aa$: $ab \in L$ and $aab \notin L$.

Both $a$ and $aa$ are outside $L$, but $a$ can still be fixed by adding $b$, and $aa$ cannot. The last class is a **dead** class: no suffix can bring its strings into $L$.

### A Language Given by a Regular Expression

$$
L = aab^{*}a
$$

Ask what suffix each prefix still needs.

| Class | Which strings | Suffixes $z$ with $xz \in L$ |
| --- | --- | --- |
| $[\epsilon]$ | Nothing read yet | $aab^{*}a$ |
| $[a]$ | One $a$ read | $ab^{*}a$ |
| $[aa, aab, aabb, \ldots]$ | Strings of the form $aab^{*}$ | $b^{*}a$ |
| $[aaa, aaba, aabba, \ldots]$ | All strings in $L$ | Only $\epsilon$ |
| $[b, ab, aaaa, aabbab, \ldots]$ | Everything else (dead) | None |

There are five classes. $aa$ and $aab$ share a class because both need the same suffixes, $b^{*}a$. The first two classes hold a single string each, since no other prefix is at that point in the pattern.

### More Than One Class in the Language

$$
L = \{w \in \Sigma^{*} : \text{no two adjacent characters are the same}\}
$$

| Class | Members | Meaning | In $L$? |
| --- | --- | --- | --- |
| $[0]$ | $[\epsilon]$ | The empty string | Yes |
| $[1]$ | $[a, aba, ababa, \ldots]$ | Alternating strings ending in $a$ | Yes |
| $[2]$ | $[b, ab, bab, abab, \ldots]$ | Alternating strings ending in $b$ | Yes |
| $[3]$ | $[aa, abaa, ababb, \ldots]$ | Strings containing $aa$ or $bb$ | No |

Classes $[0]$, $[1]$, and $[2]$ are all subsets of $L$, and $[3] \cap L = \emptyset$. So $L = [0] \cup [1] \cup [2]$.

$\epsilon$ and $a$ are both in $L$, but $z = a$ separates them: $\epsilon a = a \in L$ and $aa \notin L$. Likewise $z = b$ separates $\epsilon$ from $b$, and $z = a$ separates $a$ from $b$.

### Infinitely Many Classes

Does $\approx_L$ always have a finite number of classes? Consider

$$
L = \{a^{n}b^{n} : n \geq 0\}
$$

and the strings $\epsilon, a, b, aa, aba, aaa, aaaa, aaaaa$.

Take $a^{n}$ and $a^{m}$ with $n \neq m$, and tack on $z = b^{n}$:

$$
a^{n}b^{n} \in L \qquad a^{m}b^{n} \notin L
$$

So each of $\epsilon, a, a^{2}, a^{3}, a^{4}, \ldots$ is in a different class. There are infinitely many choices of $n$, so $\approx_L$ has **infinitely many** equivalence classes. The strings $b$ and $aba$ share one dead class, since no suffix fixes them.

## The Best We Can Do

**Theorem 5.4:** Let $L$ be a regular language and let $M$ be a DFSM that accepts $L$. Then the number of states in $M$ is greater than or equal to the number of equivalence classes of $\approx_L$.

**Proof:**

1. Suppose $M$ has fewer states than there are equivalence classes of $\approx_L$.
2. By the pigeonhole principle, some state $q$ is reached by strings $x$ and $y$ from two different classes.
3. Since $x$ and $y$ are in different classes, some $z$ has exactly one of $xz$ and $yz$ in $L$.
4. But $M$ is in $q$ after reading either string, so its behavior on $z$ is identical for both. $M$ accepts both $xz$ and $yz$ or rejects both.
5. That contradicts the assumption that $M$ accepts $L$. So $M$ has at least as many states as there are classes.

A DFSM is allowed to have more states than this. It just is not minimal.

## The Best Is Unique

**Theorem 5.5:** Let $L$ be a regular language over some alphabet $\Sigma$. Then there is a DFSM $M$ that accepts $L$ and has precisely $n$ states, where $n$ is the number of equivalence classes of $\approx_L$. Any other DFSM that accepts $L$ must either have more states than $M$ or be equivalent to $M$ except for state names.

This applies to deterministic machines. A nondeterministic FSM can have fewer states.

### The Construction

The proof builds $M = (K, \Sigma, \delta, s, A)$ directly from the classes:

- $K$ contains $n$ states, one for each equivalence class of $\approx_L$.
- $s = [\epsilon]$, the equivalence class of $\epsilon$.
- $A = \{[x] : x \in L\}$.
- $\delta([x], a) = [xa]$. From the state containing $x$, reading the symbol $a$ moves to the state containing $xa$.

Here $a$ stands for any symbol in $\Sigma$. The number of accepting states equals the number of classes whose strings are in $L$. Every other class becomes a rejecting state, including the dead class if there is one.

### Why the Construction Works

**1. $K$ is finite.** Since $L$ is regular, some DFSM $M'$ with a finite number of states $m$ accepts it. By Theorem 5.4, $n \leq m$, so $K$ is finite.

**2. $\delta$ is a function.** It is defined for every (state, input) pair, because $xa$ always lands in some class. It also gives a unique value, no matter which member of the class we pick. If $x \approx_L y$, then for every $z$:

$$
x(az) \in L \text{ iff } y(az) \in L
$$

So $(xa)z \in L$ iff $(ya)z \in L$, which means $xa \approx_L ya$ and $[xa] = [ya]$.

**3. $L(M) = L$.** First show that for any $w = w_1 w_2 \cdots w_m \in \Sigma^{*}$, reading $w$ from the start state ends in $[w]$:

$$
([\epsilon], w) \vdash_M^{*} ([w], \epsilon)
$$

Each step applies $\delta([x], a) = [xa]$:

$$
\begin{aligned}
&([\epsilon], w_1 w_2 \cdots w_m) \\
\vdash_M\ &([w_1], w_2 w_3 \cdots w_m) \\
\vdash_M\ &([w_1 w_2], w_3 \cdots w_m) \\
\vdash_M\ &\cdots \\
\vdash_M\ &([w_1 w_2 \cdots w_m], \epsilon) = ([w], \epsilon)
\end{aligned}
$$

Then

$$
M \text{ accepts } w \iff [w] \in A = \{[x] : x \in L\} \iff w \in L
$$

The last step works because all strings in a class agree on membership in $L$.

**4. No smaller machine $M^{\\\#}$ accepts $L$.** This follows directly from Theorem 5.4.

**5. No different machine $M^{\\\#}$ with $n$ states accepts $L$.** Each of the $n$ classes needs its own state, and there are exactly $n$ states, so each state of $M^{\\\#}$ corresponds to exactly one class. For $M^{\\\#}$ to accept $L$:

- Its start state must be the one for $[\epsilon]$.
- Its accepting states must be the ones for classes in $L$.
- From the state for $[x]$, reading $a$ must lead to the state for $[xa]$.

So $M^{\\\#}$ is the same machine as $M$, possibly with different state names.

### Example: No Adjacent Characters the Same

Apply the construction to $L = \{w \in \{a, b\}^{*} : \text{no adjacent characters are the same}\}$.

- $K = \{[0], [1], [2], [3]\}$
- $s = [0] = [\epsilon]$
- $A = \{[0], [1], [2]\}$, so there are three accepting states.

To fill in $\delta$, pick a representative $x$ from each class and see where $xa$ and $xb$ land. For example, $\delta([\epsilon], a) = [a]$, which is $[1]$, and $\delta([a], b) = [ab]$, which is $[2]$.

| State | Representative | On $a$ | On $b$ |
| --- | --- | --- | --- |
| $[0]$ (start, accepting) | $\epsilon$ | $[1]$ ($a$) | $[2]$ ($b$) |
| $[1]$ (accepting) | $a$ | $[3]$ ($aa$) | $[2]$ ($ab$) |
| $[2]$ (accepting) | $b$ | $[1]$ ($ba$) | $[3]$ ($bb$) |
| $[3]$ | $aa$ | $[3]$ ($aaa$) | $[3]$ ($aab$) |

![EquivalenceClassExample3](assets/EquivalenceClassExample3.png)

Each state is one equivalence class. States 1 and 2 alternate while the characters alternate, and a repeated character leads to the dead state 3.

## The Myhill-Nerode Theorem

**Theorem 5.6 (Myhill-Nerode):** A language is regular iff the number of equivalence classes of $\approx_L$ is finite.

**Proof:** show both directions.

- **If $L$ is regular, then $\approx_L$ has finitely many classes.** Some DFSM $M$ with a finite number of states $m$ accepts $L$. By Theorem 5.4, the number of classes is at most $m$, so it is finite.
- **If $\approx_L$ has finitely many classes, then $L$ is regular.** The construction from Theorem 5.5 builds a DFSM that accepts $L$, so $L$ is regular.

This is why $\{a^{n}b^{n} : n \geq 0\}$ is not regular: we found infinitely many classes for it. Counting classes is one of the ways to show a language is regular in [Regular or Not](Regular%20or%20Not.md).

## Minimizing an Existing DFSM

So far we know that:

1. For any regular language $L$, there is a minimal machine $M_L$ that accepts it.
2. $|K|$ of $M_L$ equals the number of equivalence classes of $\approx_L$.
3. We can construct $M_L$ from $\approx_L$.
4. $M_L$ is unique up to the naming of its states.

That is not enough in practice. If all you have is a tangled DFSM like the one at the top of this note, you do not know $\approx_L$. We need a way to minimize $M$ directly.

There are two approaches:

- **Collapse:** start with $M$ and merge redundant states one at a time until the machine is minimal.
- **Overcluster:** start by putting all the states of $M$ into just two groups, accepting and nonaccepting. Then keep splitting those groups until every distinction that $L$ requires has been made.

We will use the overclustering approach.

### Equivalent States

Two states are equivalent, and so **mergeable**, written $q \equiv p$, iff for all strings $w \in \Sigma^{*}$ either $w$ drives $M$ to an accepting state from both $q$ and $p$, or $w$ drives $M$ to a rejecting state from both.

This is the same idea as $\approx_L$, moved from strings to states.

The simple three-state machine from earlier accepts $L = \{w \in \{a, b\}^{*} : |w| \text{ is even}\}$. Here $q_2 \equiv q_3$:

- $w = \epsilon$: both reject.
- Any nonempty $w$: the first character sends both to $q_1$, so the rest of $w$ behaves identically.

$q_1 \not\equiv q_2$, because $w = \epsilon$ is accepted in $q_1$ and rejected in $q_2$.

## Approximating Equivalence

We cannot test every string in $\Sigma^{*}$. Instead, build $\equiv$ as the limit of a sequence of approximating equivalence relations $\equiv_0, \equiv_1, \equiv_2, \ldots$, where $n$ is the length of the longest input strings considered so far.

Start with $\epsilon$ and increase the length by 1 each round. Begin with very coarse groups and split them as longer strings reveal differences.

- $p \equiv_0 q$ iff they behave equivalently on $\epsilon$, meaning both are accepting or both are rejecting.
- $p \equiv_1 q$ iff they are $\equiv_0$ and also behave equivalently on every string of length 1. Any single character sends both to an accepting state or both to a rejecting state. In other words, it sends them to states that are $\equiv_0$ to each other.
- $p \equiv_2 q$ iff they are $\equiv_1$ and also behave equivalently on every string of length 2. That happens when the first character sends them to states that are $\equiv_1$ to each other, since those states then agree on the remaining character.
- And so on for longer strings.

More precisely, for all $p, q \in K$ and any $n \geq 1$, $q \equiv_n p$ iff

1. $q \equiv_{n-1} p$, and
2. $\forall a \in \Sigma\ (\delta(p, a) \equiv_{n-1} \delta(q, a))$.

Condition 1 keeps every distinction found earlier, so $p \equiv_n q$ means the two states agree on all strings of length **at most** $n$. Groups only ever split.

Once $\equiv_{n} = \equiv_{n-1}$, no later round can change anything, because each round depends only on the one before it. That relation is $\equiv$. This must happen eventually, since $K$ is finite and every round before the last adds at least one group.

## The MinDFSM Algorithm

`MinDFSM` turns this idea into an algorithm. Here $[q]$ means the class that currently contains state $q$.

```text
MinDFSM(M: DFSM) =
1. classes := {A, K - A}
2. While there exist E ∈ classes, p, q ∈ E, c ∈ Σ
         with [δ(p, c)] ≠ [δ(q, c)] do
3.     split E such that [p] ≠ [q]
4.     remove E from classes
5.     add the subclasses of E to classes
6. return M* = (classes, Σ, δ_M*, [s_M], {[q] : q ∈ A_M})
```

$\delta_{M^{*}}$ is built from the original transitions: if $\delta_M(q, c) = p$, then $\delta_{M^{*}}([q], c) = [p]$.

Walking through it:

1. Start with the accepting states in one class and the nonaccepting states in the other. This is $\equiv_0$. If one of the two groups is empty, drop it.
2. Look for a class $E$ where two states $p$ and $q$ go to different classes on the same symbol $c$.
3. Split $E$ according to behavior on $c$. States whose targets on $c$ are in the same class stay together, and states whose targets are in different classes are separated.
4. Replace $E$ with those subclasses and go back to step 2. A split can expose a new difference in some other class, so keep checking.
5. When no class can be split, each class becomes one state of $M^{*}$. The start state is the class containing $s_M$, and the accepting states are the classes containing states from $A_M$.

> [!IMPORTANT]
> The input DFSM must be complete, with a transition for every state and symbol. Add a dead state for missing transitions first. Also remove unreachable states beforehand, because `MinDFSM` only merges states and would keep an unreachable one.

## Worked Example: Minimizing a Six-State DFSM

![MimizingDFSMByUsingEquivalentClassesExample](assets/MimizingDFSMByUsingEquivalentClassesExample.png)

The machine starts in state 1, and states 2 and 4 are accepting. The three rounds below the diagram are worked out next.

| State | On $a$ | On $b$ | Accepting? |
| --- | --- | --- | --- |
| 1 (start) | 2 | 4 | No |
| 2 | 3 | 6 | Yes |
| 3 | 2 | 4 | No |
| 4 | 6 | 5 | Yes |
| 5 | 2 | 4 | No |
| 6 | 6 | 6 | No |

### Round 0

$$
\equiv_0 = \{[1, 3, 5, 6], [2, 4]\}
$$

$[1, 3, 5, 6]$ holds the nonaccepting states and $[2, 4]$ holds the accepting states.

### Round 1

$$
\equiv_1 = \{[1, 3, 5], [6], [2, 4]\}
$$

**Split 6 from 1, 3, and 5.** On $a$, states 1, 3, and 5 all go to 2, which is accepting. State 6 goes to 6, which is rejecting. So the string $a$ alone separates them. The symbol $b$ shows the same difference: 1, 3, and 5 go to the accepting state 4, and 6 stays in 6.

**Keep 1, 3, and 5 together.** All three go to 2 on $a$ and to 4 on $b$.

**Keep 2 and 4 together for now.** On $a$, 2 goes to 3 and 4 goes to 6. On $b$, 2 goes to 6 and 4 goes to 5. Under $\equiv_0$, all of those targets are in $[1, 3, 5, 6]$. Any single character from 2 or from 4 ends in a rejecting state.

### Round 2

$$
\equiv_2 = \{[1, 3, 5], [2], [4], [6]\}
$$

**Split 2 from 4.** Now that 6 is in its own class, the targets differ:

- On $a$, 2 goes to 3 in $[1, 3, 5]$, and 4 goes to 6 in $[6]$.
- On $b$, 2 goes to 6 in $[6]$, and 4 goes to 5 in $[1, 3, 5]$.

The string $aa$ shows the difference. From 2 it goes $2 \to 3 \to 2$ and is accepted. From 4 it goes $4 \to 6 \to 6$ and is rejected.

**Keep 1, 3, and 5 together.** Their transitions are identical, so no split elsewhere can separate them.

### Stopping

Another round gives $\equiv_3 = \equiv_2$. Every class except $[1, 3, 5]$ has a single state, and $[1, 3, 5]$ cannot be split. So $\equiv$ is $\equiv_2$.

### The Result

Each class becomes one state. The start state is $[1, 3, 5]$, and the accepting states are $[2]$ and $[4]$. For example, $\delta_M(2, a) = 3$ becomes $\delta_{M^{*}}([2], a) = [1, 3, 5]$.

| State | On $a$ | On $b$ |
| --- | --- | --- |
| $[1, 3, 5]$ (start) | $[2]$ | $[4]$ |
| $[2]$ (accepting) | $[1, 3, 5]$ | $[6]$ |
| $[4]$ (accepting) | $[6]$ | $[1, 3, 5]$ |
| $[6]$ | $[6]$ | $[6]$ |

![MinimalDFSMResult](assets/MinimalDFSMResult.png)

Six states have become four. Now it is easy to see what the machine accepts: strings of odd length made of pairs $aa$ or $bb$ followed by one final $a$ or $b$.

## Back to the First Machine

The machine at the top of this note has these transitions, with 6 as the only accepting state:

| State | On $a$ | On $b$ |
| --- | --- | --- |
| 1 (start) | 2 | 3 |
| 2 | 4 | 3 |
| 3 | 2 | 4 |
| 4 | 5 | 6 |
| 5 | 6 | 2 |
| 6 | 4 | 1 |

- $\equiv_0 = \{[1, 2, 3, 4, 5], [6]\}$
- $\equiv_1 = \{[1, 2, 3], [4], [5], [6]\}$. Only 4 accepts on $b$, and only 5 accepts on $a$.
- $\equiv_2 = \{[1], [2], [3], [4], [5], [6]\}$. State 2 goes to 4 on $a$, state 3 goes to 4 on $b$, and state 1 does neither.

Every state ends up alone, so that machine was already minimal.

## Summary

- Given any regular language $L$, there exists a minimal DFSM $M$ that accepts $L$.
- $M$ is unique up to the naming of its states.
- Given any DFSM $M$, the algorithm `MinDFSM` constructs a minimal DFSM that also accepts $L(M)$.
