# Undecidability II

In [Undecidability](Undecidability.md) we built a separate reduction for each new language we wanted to show was not in D. Rice's theorem replaces most of that work with one result. The same limits carry over to ordinary programs, and reductions from $\neg H$ let us show that a language is not even in SD.

## Is There a Pattern?

Look back at the acceptance questions we already know are undecidable:

| Question | Language | Property of $L(M)$ |
| --- | --- | --- |
| Does $L$ contain some particular string $w$? | $A = \{\langle M, w\rangle : \text{TM } M \text{ accepts } w\}$ | $w \in L(M)$ |
| Does $L$ contain $\varepsilon$? | $A_\varepsilon = \{\langle M\rangle : \text{TM } M \text{ accepts } \varepsilon\}$ | $\varepsilon \in L(M)$ |
| Does $L$ contain any strings at all? | $A_{ANY} = \{\langle M\rangle : \text{there exists at least one string that TM } M \text{ accepts}\}$ | $L(M) \ne \emptyset$ |
| Does $L$ contain all strings over some alphabet $\Sigma$? | $A_{ALL} = \{\langle M\rangle : \text{TM } M \text{ accepts all inputs}\}$ | $L(M) = \Sigma^*$ |

Each one asks about $L(M)$, the language that $M$ accepts, and none of them can be decided. That pattern holds in general.

## Rice's Theorem

**Rice's theorem:** Any nontrivial property of the SD languages is undecidable.

Put another way, any language that can be described as

$$
\{\langle M\rangle : P(L(M)) = \text{True}\}
$$

for any nontrivial property $P$ is not in D.

A **nontrivial property** is one that is true for some SD languages and false for others. A property that is true for all of them, or false for all of them, is trivial. For example, "$L(M)$ is in SD" holds for every TM, so a machine that always accepts decides it.

$P$ looks only at the language $L(M)$. Two different machines that accept the same language must get the same answer.

### Applying Rice's Theorem

To use Rice's theorem to show that a language $L$ is not in D:

1. Specify the property $P$.
2. Show that the domain of $P$ is the SD languages, so $P : SD \rightarrow \{\text{True}, \text{False}\}$.
3. Show that $P$ is nontrivial:
   1. Give at least one SD language for which $P$ is true.
   2. Give at least one SD language for which $P$ is false.

> [!NOTE]
> Rice's theorem only tells you that a language is not in D. To find out whether it is in SD, you still need a semidecider or a proof that it is outside SD.

### Where Rice's Theorem Applies

The first five examples ask directly about $L(M)$, so Rice's theorem applies and each is not in D.

| # | Language | $P$ is true for | $P$ is false for |
| --- | --- | --- | --- |
| 1 | $\{\langle M\rangle : L(M) \text{ contains only even length strings}\}$ | $\{aa\}$ | $\{a\}$ |
| 2 | $\{\langle M\rangle : L(M) \text{ contains an odd number of strings}\}$ | $\{a\}$ | $\emptyset$ |
| 3 | $\{\langle M\rangle : L(M) \text{ contains all strings that start with } a\}$ | $a\Sigma^*$ | $\emptyset$ |
| 4 | $\{\langle M\rangle : L(M) \text{ is infinite}\}$ | $a^*$ | $\{a\}$ |
| 5 | $\{\langle M\rangle : L(M) \text{ is regular}\}$ | $a^*$ | $A^nB^n$ |

The remaining five need a closer look:

6. $\{\langle M\rangle : M \text{ contains an even number of states}\}$. **Does not apply.** This is a property of the machine $M$. Two machines with different numbers of states can accept the same language. It is in D: count the states in $\langle M\rangle$.
7. $\{\langle M\rangle : M \text{ has an odd number of symbols in its tape alphabet}\}$. **Does not apply.** Again this is about the machine itself. It is in D: count the tape symbols in $\langle M\rangle$.
8. $\{\langle M\rangle : M \text{ accepts } \varepsilon \text{ within 100 steps}\}$. **Does not apply.** One machine can accept $\varepsilon$ in 5 steps and another in 500, even if they accept the same language. It is in D: simulate $M$ on $\varepsilon$ for at most 100 steps.
9. $\{\langle M\rangle : M \text{ accepts } \varepsilon\}$. **Applies.** Without the step bound, this just says $\varepsilon \in L(M)$, which is true for $\{\varepsilon\}$ and false for $\emptyset$.
10. $\{\langle M_a, M_b\rangle : L(M_a) = L(M_b)\}$. **Applies through a subproblem.** Rice's theorem is stated for one machine, but we can fix $M_b$ to be a machine that accepts everything. Then the question becomes whether $L(M_a) = \Sigma^*$, a nontrivial property of one language. Since that subproblem is undecidable, so is the full problem.

### Proof of Rice's Theorem

Let $P$ be any nontrivial property of the SD languages. We reduce $H$ to $L_P$ and assume an *Oracle* that decides $L_P$:

$$
H = \{\langle M, w\rangle : \text{TM } M \text{ halts on input string } w\}
$$

$$
L_P = \{\langle M\rangle : P(L(M)) = T\}
$$

Here $T$ means true and $F$ means false. Either $P(\emptyset) = T$ or $P(\emptyset) = F$. Start with the case $P(\emptyset) = F$. Since $P$ is nontrivial, there is some SD language $L_T$ such that $P(L_T) = T$. Let $M_T$ be a Turing machine that semidecides $L_T$.

```text
R(<M, w>) =
  1. Construct <M#>, so M#(x) operates as follows:
       1.1. Copy its input x to another track for later.
       1.2. Erase the tape.
       1.3. Write w on the tape.
       1.4. Run M on w.
       1.5. Put x back on the tape and run M_T on x.
  2. Return <M#>.
```

$C = Oracle(R(\langle M, w\rangle))$ decides $H$:

- If $\langle M, w\rangle \in H$, then $M$ halts on $w$ and $M\\\#$ reaches step 1.5, so it behaves exactly like $M_T$. Then $L(M\\\#) = L(M_T) = L_T$ and $P(L(M\\\#)) = P(L_T) = T$. *Oracle* accepts.
- If $\langle M, w\rangle \notin H$, then $M$ does not halt on $w$ and $M\\\#$ gets stuck in step 1.4. It accepts nothing, so $L(M\\\#) = \emptyset$ and $P(L(M\\\#)) = P(\emptyset) = F$. *Oracle* rejects.

So $R$ maps instances inside $H$ to machines inside $L_P$, and instances outside $H$ to machines outside $L_P$. No machine can decide $H$, so *Oracle* cannot exist.

**The other case, $P(\emptyset) = T$.** Pick an SD language $L_T$ with $P(L_T) = F$ and use the same construction. Now the mapping is crossed: instances inside $H$ land outside $L_P$, and instances outside $H$ land inside $L_P$. Flip the answer, so $C = \neg Oracle(R(\langle M, w\rangle))$ decides $H$.

## Is the Language of a TM Regular?

$$
L_{REG} = \{\langle M\rangle : L(M) \text{ is regular}\}
$$

This is the same language as $TM_{REG}$ from [Undecidability](Undecidability.md).

### Using Rice's Theorem

1. $P(L)$ is True if $L$ is regular and False otherwise.
2. The domain of $P$ is the SD languages, since those are the languages accepted by some TM.
3. $P$ is nontrivial: $P(a^*) = \text{True}$ and $P(A^nB^n) = \text{False}$.

So $L_{REG}$ is not in D.

### Reduction from H, with Flipping

"Is $L$ regular?" is true for $\emptyset$, so the direct reduction follows the $P(\emptyset) = T$ case. $A^nB^n = \{a^n b^n : n \ge 0\}$ plays the role of $L_T$.

```text
R(<M, w>) =
  1. Construct the description <M#>, where M#(x) operates as follows:
       1.1. Save x for later.
       1.2. Erase the tape.
       1.3. Write w on the tape.
       1.4. Run M on w.
       1.5. Put x back on the tape.
       1.6. If x ∈ A^nB^n then accept, else reject.
  2. Return <M#>.
```

Step 1.4 is a gate. If $M$ halts on $w$, $M\\\#$ goes further and accepts $A^nB^n$. If $M$ does not halt, $M\\\#$ gets stuck at the gate and accepts $\emptyset$.

If *Oracle* decides $L_{REG}$, then $C = \neg Oracle(R(\langle M, w\rangle))$ decides $H$:

- If $\langle M, w\rangle \in H$, then $M\\\#$ reaches step 1.5 and accepts $x$ iff $x \in A^nB^n$. $A^nB^n$ is not regular, so *Oracle* rejects and $C$ accepts.
- If $\langle M, w\rangle \notin H$, then $M\\\#$ gets stuck in step 1.4 and $L(M\\\#) = \emptyset$. $\emptyset$ is regular, so *Oracle* accepts and $C$ rejects.

No machine to decide $H$ can exist, so neither does *Oracle*.

### Reduction from H, without Flipping

We can avoid flipping by accepting $A^nB^n$ before the gate and everything else after it.

```text
R(<M, w>) =
  1. Construct the description <M#>, where M#(x) operates as follows:
       1.1. If x ∈ A^nB^n then accept, else:
       1.2. Erase the tape.
       1.3. Write w on the tape.
       1.4. Run M on w.
       1.5. Accept.
  2. Return <M#>.
```

If *Oracle* exists, $C = Oracle(R(\langle M, w\rangle))$ decides $H$. $M\\\#$ immediately accepts all strings in $A^nB^n$.

- If $\langle M, w\rangle \in H$, then $M\\\#$ accepts everything else in step 1.5. So $L(M\\\#) = \Sigma^*$, which is regular. *Oracle* accepts.
- If $\langle M, w\rangle \notin H$, then $M\\\#$ gets stuck in step 1.4 on every other string. So $L(M\\\#) = A^nB^n$, which is not regular. *Oracle* rejects.

### Any Nonregular Language Works

Replace $A^nB^n$ in step 1.1 with any other nonregular language that a TM can decide, such as $WW = \{ww : w \in \{a, b\}^*\}$. The argument is unchanged:

- If $\langle M, w\rangle \in H$, then $L(M\\\#) = \Sigma^*$, which is regular. *Oracle* accepts.
- If $\langle M, w\rangle \notin H$, then $L(M\\\#) = WW$, which is not regular. *Oracle* rejects.

### Is the Language of a TM Context-Free?

$$
L_{CF} = \{\langle M\rangle : L(M) \text{ is context-free}\}
$$

Use the same construction with a language that is not context-free, $A^nB^nC^n = \{a^n b^n c^n : n \ge 0\}$.

```text
R(<M, w>) =
  1. Construct the description <M#>, where M#(x) operates as follows:
       1.1. If x ∈ A^nB^nC^n then accept, else:
       1.2. Erase the tape.
       1.3. Write w on the tape.
       1.4. Run M on w.
       1.5. Accept.
  2. Return <M#>.
```

If *Oracle* decides $L_{CF}$, then $C = Oracle(R(\langle M, w\rangle))$ decides $H$:

- If $\langle M, w\rangle \in H$, then $M\\\#$ accepts everything else in step 1.5. So $L(M\\\#) = \Sigma^*$, which is context-free. *Oracle* accepts.
- If $\langle M, w\rangle \notin H$, then $M\\\#$ gets stuck in step 1.4 on every other string. So $L(M\\\#) = A^nB^nC^n$, which is not context-free. *Oracle* rejects.

No machine to decide $H$ can exist, so neither does *Oracle*. Rice's theorem gives the same answer, since $P(\Sigma^*) = \text{True}$ and $P(A^nB^nC^n) = \text{False}$.

## Undecidable Questions about Programs

The same limits apply to real programs. None of these questions about a program $P$ can be decided in general:

1. Does $P$, when running on $x$, halt?
2. Might $P$ get into an infinite loop on some input?
3. Does $P$, when running on $x$, ever output a 0? Or anything at all?
4. Are $P_1$ and $P_2$ equivalent?
5. Does $P$, when running on $x$, ever assign a value to $n$?
6. Does $P$ ever reach a code segment $S$ on any input? In other words, can we chop $S$ out?
7. Does $P$ reach $S$ on every input? In other words, can we guarantee that $S$ happens?

### Reducing TM Questions to Program Questions

$$
EqPrograms = \{\langle P_a, P_b\rangle : P_a \text{ and } P_b \text{ are } PL \text{ programs and } L(P_a) = L(P_b)\}
$$

In any general-purpose programming language $PL$, we can build $SimUM$, a $PL$ program that implements the [Universal Turing Machine](Universal%20Turing%20Machine.md) $U$. $SimUM$ can simulate an arbitrary TM, so we can turn any TM into a program with the same behavior.

**Theorem:** $EqPrograms$ is not in D.

**Proof:** Reduce from $EqTMs = \{\langle M_a, M_b\rangle : L(M_a) = L(M_b)\}$.

```text
R(<Ma, Mb>) =
  1. Build P1, a PL program that, on w, returns SimUM(Ma, w).
  2. Build P2, a PL program that, on w, returns SimUM(Mb, w).
  3. Return <P1, P2>.
```

If *Oracle* decides $EqPrograms$, then $C = Oracle(R(\langle M_a, M_b\rangle))$ decides $EqTMs$. $C$ is correct because $L(P_1) = L(M_a)$ and $L(P_2) = L(M_b)$:

- If $\langle M_a, M_b\rangle \in EqTMs$, then $L(M_a) = L(M_b)$, so $L(P_1) = L(P_2)$. *Oracle* accepts.
- If $\langle M_a, M_b\rangle \notin EqTMs$, then $L(M_a) \ne L(M_b)$, so $L(P_1) \ne L(P_2)$. *Oracle* rejects.

No machine to decide $EqTMs$ can exist, so neither does *Oracle*.

### Does a TM Reach a Given State?

Question 6 above, whether a program ever reaches code segment $S$, has a TM version:

$$
L_2 = \{\langle M, q\rangle : M \text{ reaches } q \text{ on some input}\}
$$

This asks about the states $M$ passes through, so we use a reduction from $H_{ANY}$.

```text
R(<M>) =
  1. Build <M#> so that M# is identical to M except that, if M has a
     transition ((q1, c1), (q2, c2, d)) and q2 is a halting state
     other than h, replace that transition with ((q1, c1), (h, c2, d)).
  2. Return <M#, h>.
```

If *Oracle* exists, then $C = Oracle(R(\langle M\rangle))$ decides $H_{ANY}$. $R$ only rewrites transitions in $\langle M\rangle$, so it can be implemented as a TM. $C$ is correct because $M\\\#$ reaches $h$ iff $M$ would reach some halting state:

- If $\langle M\rangle \in H_{ANY}$, then there is some string on which $M$ halts, so there is some string on which $M\\\#$ reaches $h$. *Oracle* accepts.
- If $\langle M\rangle \notin H_{ANY}$, then there is no string on which $M$ halts, so there is no string on which $M\\\#$ reaches $h$. *Oracle* rejects.

No machine to decide $H_{ANY}$ can exist, so neither does *Oracle*.

Compare this with $L_q$ in [Undecidability](Undecidability.md). $L_q$ only asks whether some transition into $q$ exists, which you can check by reading $\delta$. $L_2$ asks whether a real run of $M$ ever gets to $q$.

## Non-SD Languages

There are uncountably many non-SD languages and only countably infinitely many TMs, so only countably many SD languages. The class of non-SD languages is therefore much bigger than SD. Regular languages sit inside context-free languages, which sit inside D, which sits inside SD. Everything outside SD is non-SD.

![DiagramOfLanguagesAndMachines](assets/DiagramOfLanguagesAndMachines.png)

The nested rings stop at SD. Turing machines fill the SD ring, including the D ring inside it, and every language outside that outer ring is non-SD.

Non-SD languages usually involve either an **infinite search** or **knowing that a TM will loop forever**:

- $\neg H = \{\langle M, w\rangle : \text{TM } M \text{ does not halt on } w\}$ requires knowing that $M$ loops.
- $\{\langle M\rangle : L(M) = \Sigma^*\}$ requires checking infinitely many strings.
- $\{\langle M\rangle : \text{TM } M \text{ halts on nothing}\}$ requires both.

There are two ways to prove that $L$ is not in SD:

1. Show that $L$ is the complement of a language in $SD \setminus D$ (also written $SD - D$), meaning a language in SD but not in D.
2. Reduce a known non-SD language to $L$.

### Complement of a Language in SD but Not D

Recall from [Decidable and Semidecidable Languages](Decidable%20and%20Semidecidable%20Languages.md):

$$
L, \neg L \in SD \Rightarrow L, \neg L \in D
$$

So if a language sits in the ring between D and SD, its complement has to sit outside SD. That is how we placed $\neg H$ outside SD, and it works the same way for the complement of $H_{ANY}$.

**Theorem:** $H_{\neg ANY} = \{\langle M\rangle : \text{there does not exist any string on which TM } M \text{ halts}\}$ is not in SD.

**Proof:** $\neg H_{\neg ANY} = H_{ANY} = \{\langle M\rangle : \text{there exists at least one string on which TM } M \text{ halts}\}$. We already know that $H_{ANY}$ is in SD and not in D. If $H_{\neg ANY}$ were in SD, then $H_{ANY}$ would be in D. It isn't, so $H_{\neg ANY}$ is not in SD.

### Using Reduction

**Theorem:** If there is a reduction $R$ from $L_1$ to $L_2$ and $L_1$ is not in SD, then $L_2$ is not in SD.

To use it:

1. Choose a language $L_1$ that is known not to be in SD, usually $\neg H$.
2. Hypothesize a *semideciding* TM *Oracle* for $L_2$.
3. Build $R$ so that $C = Oracle(R(x))$ semidecides $L_1$.

> [!WARNING]
> You cannot flip the answer of a semideciding *Oracle*. On inputs outside $L_2$, *Oracle* may loop, and no amount of swapping turns a loop into an accept. Design $R$ so that instances in $L_1$ map straight to instances in $L_2$.

### Reducing to the Language of Machines That Never Halt

Here is $H_{\neg ANY}$ again, this time by reduction from $\neg H$.

```text
R(<M, w>) =
  1. Construct the description <M#> of M#(x):
       1.1. Erase the tape.
       1.2. Write w on the tape.
       1.3. Run M on w.
  2. Return <M#>.
```

If *Oracle* exists, then $C = Oracle(R(\langle M, w\rangle))$ semidecides $\neg H$. $M\\\#$ ignores its input and halts on everything or on nothing, depending on whether $M$ halts on $w$.

- If $\langle M, w\rangle \in \neg H$, then $M$ does not halt on $w$, so $M\\\#$ halts on nothing. *Oracle* accepts.
- If $\langle M, w\rangle \notin \neg H$, then $M$ halts on $w$, so $M\\\#$ halts on everything. *Oracle* does not accept.

No machine to semidecide $\neg H$ can exist, so neither does *Oracle*.

## Machines That Accept Exactly a Given Language

$$
A_{anbn} = \{\langle M\rangle : L(M) = A^nB^n\}
$$

Keep the two languages apart. $A^nB^n = \{\varepsilon, ab, a^2b^2, \ldots\}$ contains strings like `aaabbb` and is in D. $A_{anbn}$ contains encodings of Turing machines, which look like this:

```text
(q00,a00,q01,a00,→),
(q00,a01,q00,a10,→),
(q00,a10,q01,a01,←),
(q00,a11,q01,a10,←),
(q01,a00,q00,a01,→),
(q01,a01,q01,a10,→),
(q01,a10,q01,a11,←),
(q01,a11,q11,a01,←)
```

### A Backwards Attempt

We reduce $\neg H$ to $A_{anbn}$. Here is a first try:

```text
R(<M, w>) =
  1. Construct the description <M#>, where M#(x) operates as follows:
       1.1. Copy the input x to another track for later.
       1.2. Erase the tape.
       1.3. Write w on the tape.
       1.4. Run M on w.
       1.5. Put x back on the tape.
       1.6. If x ∈ A^nB^n then accept, else loop.
  2. Return <M#>.
```

- If $\langle M, w\rangle \in \neg H$, then $M\\\#$ gets stuck in step 1.4 and $L(M\\\#) = \emptyset$. *Oracle* does not accept.
- If $\langle M, w\rangle \notin \neg H$, then $L(M\\\#) = A^nB^n$. *Oracle* accepts.

The answers are backwards. This $R$ reduces $H$ to $A_{anbn}$, and we cannot fix it by flipping a semidecider.

### The Correct Reduction

Accept $A^nB^n$ before running $M$, so that looping leaves exactly $A^nB^n$.

```text
R(<M, w>) =
  1. Construct the description <M#>, where M#(x) operates as follows:
       1.1. If x ∈ A^nB^n then accept. Else:
       1.2. Erase the tape.
       1.3. Write w on the tape.
       1.4. Run M on w.
       1.5. Accept.
  2. Return <M#>.
```

If *Oracle* exists, then $C = Oracle(R(\langle M, w\rangle))$ semidecides $\neg H$. $M\\\#$ immediately accepts all strings in $A^nB^n$.

- If $\langle M, w\rangle \in \neg H$, then $M$ does not halt on $w$. $M\\\#$ accepts the strings in $A^nB^n$ in step 1.1 and gets stuck in step 1.4 on everything else. So $L(M\\\#) = A^nB^n$. *Oracle* accepts.
- If $\langle M, w\rangle \notin \neg H$, then $M$ halts on $w$ and $L(M\\\#) = \Sigma^*$. *Oracle* does not accept.

No machine to semidecide $\neg H$ can exist, so neither does *Oracle*.

## Halting on All Inputs Is Not in SD

$$
H_{ALL} = \{\langle M\rangle : \text{TM } M \text{ halts on } \Sigma^*\}
$$

### A Backwards Attempt

```text
R(<M, w>) =
  1. Construct the description <M#>, where M#(x) operates as follows:
       1.1. Erase the tape.
       1.2. Write w on the tape.
       1.3. Run M on w.
  2. Return <M#>.
```

- If $\langle M, w\rangle \in \neg H$, then $M\\\#$ gets stuck in step 1.3 and halts on nothing. *Oracle* does not accept.
- If $\langle M, w\rangle \notin \neg H$, then $M\\\#$ halts on everything. *Oracle* accepts.

This is backwards too, and we cannot flip the answer. We need $M\\\#$ to halt on everything exactly when $M$ loops on $w$.

### The Correct Reduction: Bounded Simulation

The trick is to give $M$ a step limit that grows with the length of $x$.

```text
R(<M, w>) =
  1. Construct the description <M#>, where M#(x) operates as follows:
       1.1. Copy the input x to another track for later.
       1.2. Erase the tape.
       1.3. Write w on the tape.
       1.4. Run M on w for |x| steps or until M naturally halts.
       1.5. If M naturally halted, then loop.
       1.6. Else halt.
  2. Return <M#>.
```

If *Oracle* exists, then $C = Oracle(R(\langle M, w\rangle))$ semidecides $\neg H$:

- If $\langle M, w\rangle \in \neg H$, then no matter how long $x$ is, $M$ will not halt in $|x|$ steps. For every input $x$, $M\\\#$ reaches step 1.6, so it halts on everything. *Oracle* accepts.
- If $\langle M, w\rangle \notin \neg H$, then $M$ halts on $w$ in some number of steps $n$. On inputs shorter than $n$, $M\\\#$ reaches step 1.6 and halts. On all inputs of length $n$ or greater, $M\\\#$ loops in step 1.5. So $M\\\#$ does not halt on everything. *Oracle* does not accept.

For example, if $M$ halts on $w$ after 5 steps, $M\\\#$ halts on inputs of length 0 through 4 and loops on every input of length 5 or more. Since $\Sigma^*$ has strings of every length, some input is always long enough to expose a halt.

## Equivalence of TMs Is Not in SD

We already know $EqTMs = \{\langle M_a, M_b\rangle : L(M_a) = L(M_b)\}$ is not in D. To show it is not in SD, reduce from $\neg H$ and build two machines that agree only when $M$ loops on $w$.

```text
R(<M, w>) =
  1. Construct the description <M#>:
       1.1. Erase the tape.
       1.2. Write w on the tape.
       1.3. Run M on w.
       1.4. Accept.
  2. Construct the description <M?>:
       2.1. Loop.
  3. Return <M#, M?>.
```

If *Oracle* exists, then $C = Oracle(R(\langle M, w\rangle))$ semidecides $\neg H$. $M?$ accepts nothing, so $L(M?) = \emptyset$.

- If $\langle M, w\rangle \in \neg H$, then $M\\\#$ gets stuck in step 1.3 and $L(M\\\#) = \emptyset = L(M?)$. *Oracle* accepts.
- If $\langle M, w\rangle \notin \neg H$, then $M\\\#$ accepts everything, so $L(M\\\#) = \Sigma^* \ne L(M?)$. *Oracle* does not accept.

## Classifying Similar-Looking Languages

Small changes in wording can move a language between D, SD but not D, and not in SD. Each group below reuses the names $L_1, L_2, \ldots$ for new languages.

### The Details Matter

| Language | Class | Why |
| --- | --- | --- |
| $L_1 = \{\langle M\rangle : M \text{ has an even number of states}\}$ | D | Count the states in $\langle M\rangle$ without running $M$. |
| $L_2 = \{\langle M\rangle : \lvert \langle M\rangle \rvert \text{ is even}\}$ | D | Measure the length of the encoding string $\langle M\rangle$. |
| $L_3 = \{\langle M\rangle : \lvert L(M) \rvert \text{ is even}\}$ | not in SD | Knowing the exact size of $L(M)$ means knowing that no more strings will be accepted. $\neg H \le_M L_3$ below. |
| $L_4 = \{\langle M\rangle : M \text{ accepts all even length strings}\}$ | not in SD | There are infinitely many even length strings to check. $\neg H \le_M L_4$ below. |

To prove that $L_3$ is not in SD, show $\neg H \le_M L_3$:

```text
R(<M, w>) =
  1. Construct the description <M#>, where M#(x) operates as follows:
       1.1. Copy the input x to another track for later.
       1.2. Erase the tape.
       1.3. Write w on the tape.
       1.4. Run M on w.
       1.5. If x = ε then accept. Else loop.
  2. Return <M#>.
```

- If $\langle M, w\rangle \in \neg H$, then $M\\\#$ gets stuck in step 1.4. $L(M\\\#) = \emptyset$ and $|L(M\\\#)| = 0$, which is even. *Oracle* accepts.
- If $\langle M, w\rangle \notin \neg H$, then $L(M\\\#) = \{\varepsilon\}$ and $|L(M\\\#)| = 1$, which is odd. *Oracle* does not accept.

For $L_4$, show $\neg H \le_M L_4$ using the bounded simulation from $H_{ALL}$:

```text
R(<M, w>) =
  1. Construct the description <M#>, where M#(x) operates as follows:
       1.1. Copy the input x to another track for later.
       1.2. Erase the tape.
       1.3. Write w on the tape.
       1.4. Run M on w for |x| steps or until M naturally halts.
       1.5. If M halted naturally, then loop.
       1.6. Else accept.
  2. Return <M#>.
```

- If $\langle M, w\rangle \in \neg H$, then $M$ never halts within $|x|$ steps. $M\\\#$ accepts every $x$, including all even length strings. *Oracle* accepts.
- If $\langle M, w\rangle \notin \neg H$, then $M$ halts on $w$ in $n$ steps. $M\\\#$ loops on every $x$ with $|x| \ge n$, which includes even length strings. *Oracle* does not accept.

### Accepting, Rejecting, Halting, and Looping

Rejecting means that $M$ halts and says no. Looping means that $M$ never halts.

| Language | Class | Why |
| --- | --- | --- |
| $L_1 = \{\langle M, w\rangle : M \text{ rejects } w\}$ | SD but not D | Run $M$ on $w$ and accept if $M$ rejects. It is not in D because $H$ reduces to it: build $M\\\#$ that runs $M$ on $w$ and then rejects. |
| $L_2 = \{\langle M, w\rangle : M \text{ does not halt on } w\}$ | not in SD | This is $\neg H$, the complement of $H$, which is in $SD \setminus D$. |
| $L_3 = \{\langle M, w\rangle : M \text{ is a deciding TM and rejects } w\}$ | not in SD | $M$ must halt on every input, which is as hard as $H_{ALL}$. The reduction from $H_{ALL}$ is below. |

Here is a first attempt to reduce $\neg H$ to $L_3$:

```text
R(<M, w>) =
  1. Construct the description <M#>, where M#(x) operates as follows:
       1.1. Erase the tape.
       1.2. Write w on the tape.
       1.3. Run M on w.
       1.4. Reject.
  2. Return <M#, ε>.
```

- If $\langle M, w\rangle \in \neg H$, then $M\\\#$ loops on every input, so it is not a deciding TM. *Oracle* does not accept.
- If $\langle M, w\rangle \notin \neg H$, then $M\\\#$ halts and rejects every input, including $\varepsilon$. *Oracle* accepts.

The answers are backwards, and we cannot flip a semideciding *Oracle*.

Since $H_{ALL}$ is known not to be in SD, reduce from it directly.

```text
R(<M>) =
  1. Construct the description <M#>, where M#(x) operates as follows:
       1.1. Run M on x.
       1.2. Reject.
  2. Return <M#, ε>.
```

If *Oracle* exists, then $C = Oracle(R(\langle M\rangle))$ semidecides $H_{ALL}$:

- If $\langle M\rangle \in H_{ALL}$, then $M\\\#$ halts and rejects all inputs, so it is a deciding TM that rejects $\varepsilon$. *Oracle* accepts.
- If $\langle M\rangle \notin H_{ALL}$, then there is at least one input on which $M$ doesn't halt, so $M\\\#$ is not a deciding TM. *Oracle* does not accept.

No machine to semidecide $H_{ALL}$ can exist, so neither does *Oracle*.

### Three Languages Involving One String

| Language | Class | Why |
| --- | --- | --- |
| $L_1 = \{a\}$ | D | It is a finite language. A two-state FSM accepts it. |
| $L_2 = \{\langle M\rangle : M \text{ accepts } a\}$ | SD but not D | Run $M$ on $a$ and accept if $M$ accepts. It is not in D by Rice's theorem, since $a \in L(M)$ is a nontrivial property. |
| $L_3 = \{\langle M\rangle : L(M) = \{a\}\}$ | not in SD | $M$ must accept $a$ and nothing else, so we need to know that every other string is left out. $\neg H \le_M L_3$ below. |

To prove that $L_3$ is not in SD, show $\neg H \le_M L_3$:

```text
R(<M, w>) =
  1. Construct the description <M#>, where M#(x) operates as follows:
       1.1. If x = a, accept.
       1.2. Erase the tape.
       1.3. Write w on the tape.
       1.4. Run M on w.
       1.5. Accept.
  2. Return <M#>.
```

- If $\langle M, w\rangle \in \neg H$, then $M\\\#$ accepts $a$ in step 1.1 and gets stuck in step 1.4 on everything else. $L(M\\\#) = \{a\}$. *Oracle* accepts.
- If $\langle M, w\rangle \notin \neg H$, then $M\\\#$ accepts everything, so $L(M\\\#) = \Sigma^*$. *Oracle* does not accept.

### The Empty String in a Difference

$$
L = \{\langle M_a, M_b\rangle : \varepsilon \in L(M_a) - L(M_b)\}
$$

**Not in SD.** We need $M_a$ to accept $\varepsilon$ and $M_b$ not to accept it. Confirming that $M_b$ never accepts $\varepsilon$ can require knowing that $M_b$ loops forever. Reduce from $\neg H$:

```text
R(<M, w>) =
  1. Construct the description of M#(x) that operates as follows:
       1.1. Erase the tape.
       1.2. Write w.
       1.3. Run M on w.
       1.4. Accept.
  2. Construct the description of M?(x) that operates as follows:
       2.1. Accept.
  3. Return <M?, M#>.
```

Watch the order in step 3. $M?$ goes in the $M_a$ position and always has $L(M?) = \Sigma^{\ast}$. $M\\\#$ goes in the $M_b$ position, with $L(M\\\#) = \emptyset$ when $\langle M, w\rangle \in \neg H$ and $L(M\\\#) = \Sigma^{\ast}$ otherwise.

If *Oracle* semidecides $L$, then $C = Oracle(R(\langle M, w\rangle))$ semidecides $\neg H$:

- If $\langle M, w\rangle \in \neg H$, then $L(M?) - L(M\\\#) = \Sigma^* - \emptyset = \Sigma^*$, which contains $\varepsilon$. *Oracle* accepts.
- If $\langle M, w\rangle \notin \neg H$, then $L(M?) - L(M\\\#) = \Sigma^* - \Sigma^* = \emptyset$, which does not contain $\varepsilon$. *Oracle* does not accept.

## Summary of TM Problems

$SD \setminus D$ means in SD but not in D, and $\neg SD$ means not in SD.

| The Problem View | The Language View | Status |
| --- | --- | --- |
| Does TM $M$ have an even number of states? | $\{\langle M\rangle : M \text{ has an even number of states}\}$ | D |
| Does TM $M$ halt on $w$? | $H = \{\langle M, w\rangle : M \text{ halts on } w\}$ | $SD \setminus D$ |
| Does TM $M$ halt on the empty tape? | $H_\varepsilon = \{\langle M\rangle : M \text{ halts on } \varepsilon\}$ | $SD \setminus D$ |
| Is there any string on which TM $M$ halts? | $H_{ANY} = \{\langle M\rangle : \text{there exists at least one string on which TM } M \text{ halts}\}$ | $SD \setminus D$ |
| Does TM $M$ halt on all strings? | $H_{ALL} = \{\langle M\rangle : M \text{ halts on } \Sigma^*\}$ | $\neg SD$ |
| Does TM $M$ accept $w$? | $A = \{\langle M, w\rangle : M \text{ accepts } w\}$ | $SD \setminus D$ |
| Does TM $M$ accept $\varepsilon$? | $A_\varepsilon = \{\langle M\rangle : M \text{ accepts } \varepsilon\}$ | $SD \setminus D$ |
| Is there any string that TM $M$ accepts? | $A_{ANY} = \{\langle M\rangle : \text{there exists at least one string that TM } M \text{ accepts}\}$ | $SD \setminus D$ |
| Does TM $M$ accept all strings? | $A_{ALL} = \{\langle M\rangle : L(M) = \Sigma^*\}$ | $\neg SD$ |
| Do TMs $M_a$ and $M_b$ accept the same languages? | $EqTMs = \{\langle M_a, M_b\rangle : L(M_a) = L(M_b)\}$ | $\neg SD$ |
| Does TM $M$ not halt on any string? | $H_{\neg ANY} = \{\langle M\rangle : \text{there does not exist any string on which } M \text{ halts}\}$ | $\neg SD$ |
| Does TM $M$ not halt on its own description? | $\{\langle M\rangle : \text{TM } M \text{ does not halt on input } \langle M\rangle\}$ | $\neg SD$ |
| Is the language that TM $M$ accepts regular? | $TM_{REG} = \{\langle M\rangle : L(M) \text{ is regular}\}$ | $\neg SD$ |
| Does TM $M$ accept the language $A^nB^n$? | $A_{anbn} = \{\langle M\rangle : L(M) = A^nB^n\}$ | $\neg SD$ |

Three of the $\neg SD$ rows reuse tools from above:

- $A_{ALL}$: use the bounded simulation for $H_{ALL}$ and change step 1.6 to "Else accept."
- Not halting on $\langle M\rangle$: its complement, machines that halt on their own description, is in $SD \setminus D$.
- $TM_{REG}$: use the first $L_{REG}$ construction, where looping gives $\emptyset$ and halting gives $A^nB^n$, as a reduction from $\neg H$ without flipping.

When you meet a new problem, first use intuition to guess whether it is in D, $SD \setminus D$, or $\neg SD$. Intuition helps you choose a direction, and then you still have to write the proof.

## Language Summary

Each class sits inside the one above it. The "In" tools show that a language belongs to the class, and the "Out" tools show that it does not. Reduction is the tool we now have for showing that a language is outside D or outside SD.

| Class | Example | In | Out |
| --- | --- | --- | --- |
| SD | $H$ | semideciding TM, enumerable | reduction |
| D | $A^nB^nC^n$ | deciding TM, lexicographic enumeration, $L$ and $\neg L$ in SD | diagonalize, reduction |
| Context-free | $A^nB^n$ | CF grammar, PDA, closure | pumping, closure |
| Regular | $a^*b^*$ | regular expression, FSM | pumping, closure |
