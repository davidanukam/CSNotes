# Decision Procedures for Regular Languages

Once a language is regular, a lot of questions about it can be answered by an algorithm. This lecture is those algorithms: membership, emptiness, totality, finiteness, equivalence, and minimality. They sit on top of the FSM constructions from [Finite State Machines](Finite%20State%20Machines.md), [State Minimization](State%20Minimization.md), and the closure constructions from [Regular or Not](Regular%20or%20Not.md).

## Decision Procedures

A **decision procedure** is an algorithm whose result is a Boolean value: true or false. It must:

- **Halt**
- Be **correct**

An algorithm that sometimes loops, or that sometimes answers the wrong way, is not a decision procedure.

Important decision procedures exist for regular languages:

- Given an FSM $M$ and a string $s$, does $M$ accept $s$?
- Given a regular expression $\alpha$ and a string $w$, does $\alpha$ generate $w$?

Those two are the membership questions. The rest of the lecture asks questions about a whole language, not about one string.

## Membership

We can answer the membership question by running an FSM.

We must be careful. Take this NDFSM, which starts in $q_0$:

![MembershipEpsilonCycleNdfsm](assets/MembershipEpsilonCycleNdfsm.png)

The $\epsilon$ arrows cycle between $q_0$ and $q_1$. The slide also writes $a$ under $q_0$ and $b$ under $q_2$, with no loop arrow drawn.

| From | Read | To |
| --- | --- | --- |
| $q_0$ | $\epsilon$ | $q_1$ |
| $q_0$ | $b$ | $q_2$ |
| $q_1$ | $\epsilon$ | $q_0$ |
| $q_2$ | $a, \epsilon$ | $q_1$ |

There is an $\epsilon$-cycle $q_0 \rightarrow q_1 \rightarrow q_0$. A simulator that keeps following $\epsilon$-transitions without remembering where it has already been can loop forever on that cycle, even though the input string is finite. Membership is decidable only if the simulator itself is a decision procedure: it has to halt.

So `ndfsmsimulate` has to take $\epsilon$-closure as a set of states. Once $q_0$ and $q_1$ are both in the current set, the cycle does not create a new state, and the simulation moves on.

```text
decideFSM(M: FSM, w: string) =
    If ndfsmsimulate(M, w) accepts then return True
    else return False.

decideregex(α: regular expression, w: string) =
    From α, use regextofsm to construct an FSM M
    such that L(α) = L(M).
    Return decideFSM(M, w).
```

So a regular expression membership question becomes an FSM membership question. `regextofsm` is Thompson's construction from the regular-expression lecture: it always produces an FSM for $L(\alpha)$, and then `decideFSM` answers.

## Emptiness, Totality, Finiteness, Equivalence

The next questions are about the language as a whole:

- Given an FSM $M$, is $L(M)$ empty?
- Given an FSM $M$, is $L(M) = \Sigma_M^{*}$?
- Given an FSM $M$, is $L(M)$ finite?
- Given an FSM $M$, is $L(M)$ infinite?
- Given two FSMs $M_1$ and $M_2$, are they equivalent?

Infinite is the negation of finite, so one procedure covers both. Totality is the $\Sigma_M^{*}$ question.

## Emptiness

**Emptiness:** given an FSM $M$, is $L(M)$ empty?

Two solutions.

### Graph Analysis

1. Mark all states that are reachable via some path from the start state of $M$.
2. If at least one marked state is an accepting state, return False. Else return True.

If no accepting state is reachable, no string can drive $M$ into $A$, so $L(M) = \emptyset$. If some accepting state is reachable, the labels along that path spell a string in $L(M)$. This works for an NDFSM directly. You do not have to determinize first.

### Simulation

1. Let $M' = ndfsmtodfsm(M)$.
2. For each string $w$ in $\Sigma^{*}$ such that $|w| < |K_{M'}|$ do:  
   Run `decideFSM(M', w)`.
3. If $M'$ accepts at least one such string, return False. Else return True.

Why only strings shorter than the number of states? If a DFSM accepts any string at all, it accepts a string whose accepting path never repeats a state. A simple path uses at most $|K_{M'}| - 1$ transitions, so that string has length less than $|K_{M'}|$. Checking every string in that finite window is enough. There are only finitely many of them, so the loop halts.

If one of those shorter strings is accepted, the language is not empty. If none of them is accepted, the language is empty.

## Totality

**Totality:** given an FSM $M$, is $L(M) = \Sigma_M^{*}$?

$M$ accepts every string over its alphabet exactly when it rejects nothing:

$$
L(M) = \Sigma_M^{*} \quad\text{iff}\quad \neg L(M) = \emptyset
$$

So:

1. Construct $M'$ to accept $\neg L(M)$.
2. Return `emptyFSM(M')`.

Building $M'$ uses the complement construction: convert to a DFSM, complete it, flip accepting and rejecting states. Then emptiness of the complement is the previous procedure. If the complement is empty, $M$ was total. If the complement accepts even one string, $M$ missed that string.

## Finiteness

**Finiteness:** given an FSM $M$, is $L(M)$ finite?

The language is infinite exactly when some cycle can be used to pump strings. The graph has to be cleaned up first, because a loop by itself is not enough.

### What a Loop Does Not Guarantee

The mere presence of a loop does not guarantee that $L(M)$ is infinite. The loop might be:

- labeled only with $\epsilon$, so walking it does not make a longer string
- unreachable from the start state
- not on a path to an accepting state, so you can loop forever and still never accept

Any of those loops can sit in the machine while $L(M)$ stays finite.

### Graph Analysis

1. $M' = ndfsmtodfsm(M)$.
2. $M'' = minDFSM(M')$.
3. Mark all states in $M''$ that are on a path to an accepting state.
4. Considering only marked states, determine whether there are any cycles in $M''$.
5. If there are cycles, return False. Else return True.

Determinizing kills $\epsilon$-only loops: a DFSM has no $\epsilon$-transitions. Minimizing throws out unreachable states, and it also collapses dead ends, so the remaining unmarked junk is gone from the useful part of the machine. After that, a cycle among states that can still reach an accepting state is a real pump. You can ride the cycle extra times and still finish in $A$, which produces infinitely many accepted strings. If the marked part is a DAG, every accepted string is bounded by the length of the longest path, so $L(M)$ is finite.

The procedure returns True when $L(M)$ **is** finite. Cycles mean infinite, so the answer to "is it finite?" is False.

### Simulation

1. $M' = ndfsmtodfsm(M)$.
2. For each string $w$ in $\Sigma^{*}$ such that $|K_{M'}| \leq |w| \leq 2 \cdot |K_{M'}| - 1$ do:
3. Run `decideFSM(M', w)`.
4. If $M'$ accepts at least one such string, return False. Else return True.

This is the pumping window. If $L(M')$ is infinite, some accepted string has length at least $|K_{M'}|$. Pump $y$ out of a long accepted string until the length lands between $|K_{M'}|$ and $2|K_{M'}| - 1$. The pumped string is still accepted. So if the whole window is rejected, no accepted string can be long enough to pump, and $L(M)$ is finite.

If some string in the window is accepted, that string is at least as long as the number of states, so the accepting path repeated a state, and that loop can be pumped. Then $L(M)$ is infinite, and the finite test returns False.

## Equivalence

**Equivalence:** given two FSMs $M_1$ and $M_2$, are they equivalent? In other words, is $L(M_1) = L(M_2)$?

Two solutions.

### Canonical Minimal DFSMs

A regular language has a unique minimal DFSM, up to renaming of states. So convert both machines to that canonical form and compare the graphs.

```text
equalFSMs1(M1: FSM, M2: FSM) =
    1. M1' = buildFSMcanonicalform(M1).
    2. M2' = buildFSMcanonicalform(M2).
    3. If M1' and M2' are equal, return True, else return False.
```

`buildFSMcanonicalform` means: determinize, then minimize. After that, the two machines accept the same language iff they are the same DFSM once the states are named consistently. If the minimized machines have different numbers of states, they are already unequal. If they have the same number of states, you still have to match the transitions, usually by walking both machines from the start state in parallel.

### Symmetric Difference

$M_1$ and $M_2$ are equivalent iff every string accepted by one is accepted by the other. That is the same as saying the **symmetric difference** is empty:

$$
\bigl(L(M_1) - L(M_2)\bigr) \cup \bigl(L(M_2) - L(M_1)\bigr) = \emptyset
$$

```text
equalFSMs2(M1: FSM, M2: FSM) =
    1. Construct MA to accept L(M1) - L(M2).
    2. Construct MB to accept L(M2) - L(M1).
    3. Construct MC to accept L(MA) ∪ L(MB).
    4. Return emptyFSM(MC).
```

Each difference uses complement and intersection. The union uses the NFA union construction. Then emptiness decides whether any string sits in one language and not the other. If $M_C$ accepts nothing, the two original machines are equivalent.

## Minimality

**Minimality:** given DFSM $M$, is $M$ minimal?

1. $M' = minDFSM(M)$.
2. If $|K_M| = |K_{M'}|$ return True; else return False.

The minimal DFSM for $L(M)$ has one state per equivalence class of $\approx_L$, and that number is as small as a DFSM for this language can be. If minimization does not remove any state, $M$ was already minimal. If minimization drops even one state, $M$ had an unreachable state or two indistinguishable states, so it was not minimal.

The input here is a DFSM. If you are handed an NDFSM, determinize it first. Minimality is a question about deterministic machines: two NDFSMs can accept the same language with different state counts even when both are "small" in their own way.

## Answering Specific Questions

The same pieces combine into decision procedures for one-off questions.

### A Nonempty String in Both Languages

Given two regular expressions $\alpha_1$ and $\alpha_2$, is

$$
\bigl(L(\alpha_1) \cap L(\alpha_2)\bigr) - \{\epsilon\} \neq \emptyset \text{ ?}
$$

1. From $\alpha_1$, construct an FSM $M_1$ such that $L(\alpha_1) = L(M_1)$.
2. From $\alpha_2$, construct an FSM $M_2$ such that $L(\alpha_2) = L(M_2)$.
3. Construct $M'$ such that $L(M') = L(M_1) \cap L(M_2)$.
4. Construct $M_{\epsilon}$ such that $L(M_{\epsilon}) = \{\epsilon\}$.
5. Construct $M''$ such that $L(M'') = L(M') - L(M_{\epsilon})$.
6. If $L(M'')$ is empty return False; else return True.

The intersection collects strings both expressions generate. Subtracting $\{\epsilon\}$ asks whether any **nonempty** string is in both. Emptiness of that difference is decidable, so the whole question is decidable.

### At Least Three Shared Strings

Given two regular expressions $\alpha_1$ and $\alpha_2$, are there at least 3 strings that are generated by both of them?

One procedure built from the tools already in this lecture:

1. From $\alpha_1$ and $\alpha_2$, construct FSMs $M_1$ and $M_2$.
2. Construct $M'$ such that $L(M') = L(M_1) \cap L(M_2)$.
3. If $L(M')$ is infinite, return True. An infinite regular language contains more than 3 strings.
4. If $L(M')$ is finite, let $M'' = ndfsmtodfsm(M')$. Count how many strings $w$ with $|w| < |K_{M''}|$ are accepted by $M''$. Return True iff that count is at least 3.

A finite language accepted by a DFSM has no accepted string of length $|K|$ or more, because a longer accepted string would pump and make the language infinite. So the short-string enumeration sees every string in the intersection. The count is finite, the finiteness test halts, and the answer is correct.

## Summary of Closure Properties

These are constructions, not yes/no questions. Each one takes FSMs and builds a new FSM for a combined language.

| Given | Construct $M_3$ such that |
| --- | --- |
| FSMs $M_1$ and $M_2$ | $L(M_3) = L(M_1) \cup L(M_2)$ |
| FSMs $M_1$ and $M_2$ | $L(M_3) = L(M_1)\, L(M_2)$ |
| FSM $M$ | $L(M_3) = (L(M))^{*}$ |
| DFSM $M$ | $L(M_3) = \neg L(M)$ |
| FSMs $M_1$ and $M_2$ | $L(M_3) = L(M_1) \cap L(M_2)$ |
| FSMs $M_1$ and $M_2$ | $L(M_3) = L(M_1) - L(M_2)$ |
| FSM $M$ | $L(M_3) = (L(M))^{R}$ |

Complement asks for a DFSM, because the flip-the-accepting-states construction needs determinism and a complete transition function. The other rows can start from NDFSMs.

## Summary of Decision Procedures

These answer questions about languages defined by FSMs. Each one halts and returns true or false.

| Question | Procedure |
| --- | --- |
| Given an FSM $M$ and a string $s$, is $s$ accepted by $M$? | `decideFSM(M, s)` |
| Given a regular expression $\alpha$ and a string $w$, does $\alpha$ generate $w$? | `decideregex(α, w)` |
| Given an FSM $M$, is $L(M)$ empty? | graph reachability, or simulate strings with $\|w\| < \|K\|$ |
| Given an FSM $M$, is $L(M) = \Sigma_M^{*}$? | complement, then emptiness |
| Given an FSM $M$, is $L(M)$ finite? | look for a useful cycle, or simulate the pumping window |
| Given two FSMs $M_1$ and $M_2$, is $L(M_1) = L(M_2)$? | compare minimal DFSMs, or test emptiness of the symmetric difference |
| Given a DFSM $M$, is $M$ minimal? | minimize and compare state counts |
