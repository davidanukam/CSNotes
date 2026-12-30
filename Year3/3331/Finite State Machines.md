# Finite State Machines

A **finite state machine (FSM)**, also called a **finite automaton**, is a machine with a finite amount of memory. Everything it remembers about the input so far is stored in its current state.

FSMs sit at the center of the hierarchy of languages and machines from [Theory of Computation](Theory%20of%20Computation.md):

- **Regular languages** are the simplest class. FSMs accept them and [regular expressions](Regular%20Expressions.md) describe them.
- **Context-free languages** contain the regular languages. Pushdown automata accept them, and they are more complex, which is useful for compilers.
- **Decidable (D) and semidecidable (SD) languages** are the much more complex outer layers, handled by Turing machines.

## Finite Automata

Here is an FSM for a vending machine. One soda costs 25 cents, the machine takes no pennies, and it holds at most 45 cents of credit.

![FSMExampleForAVendingMachine](assets/FSMExampleForAVendingMachine.png)

Each state records how many cents of credit the customer has. The inputs are a nickel (N), a dime (D), a quarter (Q), and the soda button (S). Pressing S with at least 25 cents dispenses a soda and subtracts 25. Pressing it with less leaves the machine where it is. The drawing leaves out many of the transitions to stay readable.

How to read an FSM diagram:

- The machine switches states by reading input symbols. Each arrow is labeled with the symbol that triggers it.
- The **initial state** has an arrow pointing into it from nowhere.
- A **final state** is drawn with two circles.

## DFSM (Deterministic Finite State Machine)

A **deterministic finite state machine (DFSM)** is a five-tuple $M = (K, \Sigma, \delta, s, A)$, where

- $K$ is a **finite** set of **states**
- $\Sigma$ is an **alphabet**
- $s \in K$ is the **initial state**
- $A \subseteq K$ is the set of **accepting (final) states**
- $\delta$ is the **transition function** from $(K \times \Sigma)$ to $K$

$$
\delta : K \times \Sigma \rightarrow K
$$

$\delta(p, a) = q$ means that if $M$ is in state $p$ and reads $a$, it moves to state $q$. In a diagram that is an arrow $p \xrightarrow{a} q$.

The machine is deterministic because $\delta$ is a function. From any state, each input symbol leads to exactly one next state. There is no choice, and there are no $\epsilon$ transitions.

### Accepting by a DFSM

Informally, $M$ **accepts** a string $w$ iff $M$ ends up in some element of $A$ when it has finished reading $w$. Otherwise it rejects $w$.

The **language** accepted by $M$, written $L(M)$, is the set of all strings accepted by $M$.

### Configurations

A **configuration** of a DFSM $M$ is an element of

$$
K \times \Sigma^{*}
$$

It is a snapshot of the two things that can affect $M$'s future behavior:

- its current state, from $K$
- the input still left to read, from $\Sigma^{*}$

The **initial configuration** of $M$ on input $w$ is $(s, w)$: the machine is in its start state and the whole string is unread.

### The Yields Relations

The **yields-in-one-step** relation $\vdash_M$ describes one move of the machine:

$$
(q, w) \vdash_M (q', w')
$$

iff

- $w = aw'$ for some symbol $a \in \Sigma$, and
- $\delta(q, a) = q'$

So one step consumes the first unread symbol $a$, follows the transition for $a$, and leaves the rest of the string $w'$.

$\vdash_M^{*}$ is the reflexive, transitive closure of $\vdash_M$. $C \vdash_M^{*} C'$ means $C$ reaches $C'$ in zero or more steps.

### Computations

A **computation** by $M$ is a finite sequence of configurations $C_0, C_1, \ldots, C_n$ for some $n \geq 0$ such that

- $C_0$ is an initial configuration,
- $C_n$ has the form $(q, \epsilon)$ for some state $q \in K_M$, and
- $C_0 \vdash_M C_1 \vdash_M C_2 \vdash_M \ldots \vdash_M C_n$.

The computation starts with the full input and stops once nothing is left to read.

### Accepting and Rejecting Formally

A DFSM $M$ **accepts** a string $w$ iff

$$
(s, w) \vdash_M^{*} (q, \epsilon), \text{ for some } q \in A
$$

A DFSM $M$ **rejects** a string $w$ iff

$$
(s, w) \vdash_M^{*} (q, \epsilon), \text{ for some } q \notin A
$$

Then $L(M) = \{w \in \Sigma^{*} : M \text{ accepts } w\}$.

**Theorem:** Every DFSM $M$, on input $w$, halts in $|w|$ steps.

Each step uses up exactly one symbol, so after $|w|$ steps the input is empty and the machine stops.

### An Example Computation

This FSM accepts odd integers written in decimal. "even" stands for the digits 0, 2, 4, 6, 8 and "odd" stands for 1, 3, 5, 7, 9.

![FSMToAcceptOddIntegers](assets/FSMToAcceptOddIntegers.png)

$q_0$ means the last digit read was even (or nothing has been read), and the accepting state $q_1$ means the last digit was odd. Only the last digit decides whether a number is odd.

On input 235, the computation is

$$
(q_0, 235) \vdash_M (q_0, 35) \vdash_M (q_1, 5) \vdash_M (q_1, \epsilon)
$$

1. Read 2, which is even, and stay in $q_0$.
2. Read 3, which is odd, and move to $q_1$.
3. Read 5, which is odd, and stay in $q_1$.

Thus $(q_0, 235) \vdash_M^{*} (q_1, \epsilon)$. Since $q_1 \in A$, the machine accepts 235. It took 3 steps for a 3-symbol input.

## Regular Languages

A **language** is **regular** iff it is accepted by some **FSM**.

### Every a Followed by a b

$$
L = \{w \in \{a, b\}^{*} : \text{every } a \text{ is immediately followed by a } b\}
$$

![FSMExample1](assets/FSMExample1.png)

$q_0$ is the accepting state where no $a$ is waiting. Reading an $a$ moves to $q_1$, where the machine needs a $b$ next. A $b$ returns to $q_0$, and a second $a$ goes to $q_2$, a **trap (dead) state** that the machine can never leave.

### Parity Checking

$$
L = \{w \in \{0, 1\}^{*} : w \text{ has odd parity}\}
$$

![FSMExample2](assets/FSMExample2.png)

A string has odd parity when it contains an odd number of 1's. $q_0$ means an even count so far and $q_1$ means an odd count. Each 1 flips between them, and 0's change nothing.

### No More Than One b

$$
L = \{w \in \{a, b\}^{*} : w \text{ contains at most one } b\}
$$

![FSMExample3](assets/FSMExample3.png)

$q_0$ means zero $b$'s, $q_1$ means one $b$, and $d$ means two or more. The first two states accept, and $a$'s never change the state.

> [!NOTE]
> For a DFSM, $\epsilon \in L(M)$ iff the start state $s$ is an accepting state. With no input to read, the computation is just $(s, \epsilon)$, so the start state decides.

### Checking Consecutive Characters

$$
L = \{w \in \{a, b\}^{*} : \text{no two consecutive characters are the same}\}
$$

![FSMExample4](assets/FSMExample4.png)

$q_1$ remembers that the last character was $a$, and $q_2$ remembers that it was $b$. Alternating characters bounce between $q_1$ and $q_2$. A repeated character sends the machine to the dead state $d$.

### Dead States

A **dead state** is a nonaccepting state with no way out. You send the machine there as soon as the prefix it has read makes acceptance impossible.

$$
L = \{w \in \{a, b\}^{*} : \text{every } a \text{ region in } w \text{ is of even length}\}
$$

![FSMExample5](assets/FSMExample5.png)

An $a$ region is a maximal run of consecutive $a$'s. $q_0$ means the current region has even length and $q_1$ means odd length. If a $b$ arrives in $q_1$, it closes off an odd-length region, so the machine goes to $d$.

$$
L = \{w \in \{a, b\}^{*} : \text{every } b \text{ in } w \text{ is surrounded by } a\text{'s}\}
$$

![FSMExample6](assets/FSMExample6.png)

Every $b$ must sit inside an $aba$, so any string that starts with $b$ is out. The four states in this sketch work like this:

- The start state accepts, because $\epsilon$ has no $b$'s. An $a$ moves right and a $b$ goes to the dead state.
- The middle state accepts and means the last character was $a$. More $a$'s stay there, and a $b$ moves to the rightmost state.
- The rightmost state rejects and means a $b$ is waiting for its closing $a$. An $a$ returns to the middle state, and another $b$ goes to the dead state.
- The dead state at the bottom loops on $a$ and $b$.

### Floating Point Numbers

The language of floating point numbers is regular. Example strings are `+3.0`, `3.0`, `0.3E1`, `0.3E+1`, `-0.3E+1`, and `-3E8`.

![FloatingPointNumberDFSM](assets/FloatingPointNumberDFSM.png)

Here $d$ stands for any digit from 0 to 9. Reading left to right, the machine allows

1. an optional sign, `+` or `-`
2. one or more digits (the first accepting state)
3. an optional fraction: a `.` followed by one or more digits (the second accepting state)
4. an optional exponent: `E`, an optional sign, and one or more digits (the third accepting state)

The states right after a sign, a `.`, or an `E` are nonaccepting, so strings like `3.` and `3E+` are rejected. This machine also accepts plain integers such as `42`.

### DFSMs Are Complete

The transition function of a DFSM is always **complete**: $\delta(q, a)$ is defined for every state $q$ and every symbol $a$.

When a diagram leaves out a transition, that transition goes to a dead state. Diagrams often hide those arrows for clarity.

![DFSMsAreComplete](assets/DFSMsAreComplete.png)

This is the floating point machine with every missing transition drawn in. For example, the start state sends `E` and `.` to the dead state, and the dead state loops on every symbol.

## FSMs in Practice

The "symbols" an FSM reads can be messages or events in a real system.

### A Simple Communication Protocol

![CommunicationProtocolFSM](assets/CommunicationProtocolFSM.png)

A valid session starts with Open. After that, Request and Reply can alternate any number of times. Close ends the session, either while idle or while a reply is still pending.

For example, Open, Request, Reply, Close is accepted. Reply before Open, or two Requests in a row, has no arrow and is rejected.

### Controlling a Soccer-Playing Robot

An FSM can also be the controller for a robot, such as a robot dog playing soccer. Each state is a behavior, and each transition is an event the robot observes.

![SoccerRobotController](assets/SoccerRobotController.png)

There is no accepting state here, because the controller just keeps running. The main flow is:

- **Searching:** the robot scans with its head. If that takes too long, it turns its body. After a full turn without seeing the ball, it walks toward where the global map says the ball is.
- **Approaching:** whenever the ball is seen, the robot walks toward it. If it loses the ball, it goes back to scanning.
- **Kicking:** once near the ball, it either turns with the ball under its chin or kicks directly.
- **Recovering:** after a forward kick it chases the ball again. After a sideways or backward kick it turns to look for it.

## Programming FSMs

The main design rule is to **cluster strings that share a "future."** If two prefixes $w_1$ and $w_2$ lead to acceptance on exactly the same suffixes, they belong in the same state.

### Even a's and Odd b's

$$
L = \{w \in \{a, b\}^{*} : w \text{ contains an even number of } a\text{'s and an odd number of } b\text{'s}\}
$$

All that matters about the prefix is the parity of the number of $a$'s and the parity of the number of $b$'s. That gives $2 \times 2 = 4$ states.

![EvenAsAndOddBsFSMExample](assets/EvenAsAndOddBsFSMExample.png)

Each $a$ moves horizontally to flip the $a$ parity, and each $b$ moves vertically to flip the $b$ parity. Only the even-$a$, odd-$b$ state accepts.

### Vowels in Alphabetical Order

$$
L = \{w \in \{a\text{-}z\}^{*} : \text{all five vowels, } a, e, i, o, \text{ and } u, \text{ occur in } w \text{ in alphabetical order}\}
$$

![VowelsInAlphaOrderFSMExample](assets/VowelsInAlphaOrderFSMExample.png)

Each state remembers which vowel the machine is waiting for next. State S waits for $a$, state A waits for $e$, and so on. Any other letter loops in place, which is what $\Sigma - \{a\}$ means. Once $u$ arrives, the machine stays in the accepting state.

This machine looks for the five vowels in that order as a subsequence, so other letters, including stray vowels, may appear in between. For example, `facetious` and `abstemious` are accepted.

### Complementing FSMs

$$
L = \{w \in \{a, b\}^{*} : w \text{ does not contain the substring } aab\}
$$

It is easier to build the DFSM for $\neg L = \{w \in \{a, b\}^{*} : w \text{ contains } aab\}$ and then complement it.

![ComplementFSMExample](assets/ComplementFSMExample.png)

This is the machine for $\neg L$. $q_1$ means the input ends in one $a$, $q_2$ means it ends in at least two $a$'s, and $q_3$ means $aab$ has been seen.

To complement a complete DFSM, **flip the accepting and rejecting states**. The new set of accepting states is $K - A$.

![ComplementFlippedFSMExample](assets/ComplementFlippedFSMExample.png)

This is the machine for $L$. The transitions are identical, and now $q_0$, $q_1$, and $q_2$ accept while $q_3$ rejects.

> [!WARNING]
> Flipping states only works on a complete DFSM. If the diagram hides a dead state, draw it in first, because that dead state becomes accepting in the complement.

### A Building Security System

$$
L = \{\text{event sequences such that the alarm should sound}\}
$$

![BuildingSecuritySystemFSM](assets/BuildingSecuritySystemFSM.png)

The alarm sounds in the two accepting states, 4 and 5. The system is disarmed in state 1 and armed in state 2.

- Breaking glass while armed goes straight to state 5.
- Opening the door while armed goes to state 3, which gives a 30-second grace period. Disarming in time returns to state 1. Otherwise the alarm sounds in state 4.
- Disarming after an alarm leads to state 6, where the owner can check the status before resetting to state 1.

### FSMs Before Computers

Machines with a finite number of states are much older than computers. Examples include the Antikythera mechanism (ancient Greece), the Prague astronomical clock (the Orloj, originally built in 1410), the abacus, and the Jacquard loom (1801).

## The Missing Letter Language

Let $\Sigma = \{a, b, c, d\}$ and

$$
L_{\text{Missing}} = \{w : \text{there is a symbol } a_i \in \Sigma \text{ not appearing in } w\}
$$

For example, $abcab$ is in $L_{\text{Missing}}$ because $d$ is missing, and $dcba$ is not.

A DFSM for this language has to remember exactly which letters it has seen so far, since it cannot know in advance which one will be missing. With four letters there are $2^4 = 16$ possible subsets, so the DFSM needs 16 states. Every state accepts except the one where all four letters have appeared.

That is tedious to draw. A [nondeterministic FSM](#nondeterministic-finite-state-machines) makes it much easier, as shown in [the NDFSM for the missing letter language](#ndfsm-for-the-missing-letter-language).

## Nondeterministic Finite State Machines

A **nondeterministic FSM (NDFSM)** is $M = (K, \Sigma, \Delta, s, A)$, where

- $K$ is a **finite** set of **states**
- $\Sigma$ is an **alphabet**
- $s \in K$ is the **initial state**
- $A \subseteq K$ is the set of **accepting states**
- $\Delta$ is the **transition relation**, a **finite subset** of $(K \times (\Sigma \cup \{\epsilon\})) \times K$

$\Delta$ is a relation because the same state and the same input can lead to several different states, or to none. A transition is written $(q, a, p)$.

$\epsilon$ is a string, so $\epsilon \in \Sigma^{*}$ and $\epsilon \notin \Sigma$. That is why the definition adds it separately with $\Sigma \cup \{\epsilon\}$.

### Accepting by an NDFSM

$M$ **accepts** a string $w$ iff there exists some path along which $w$ drives $M$ to some element of $A$.

- If at least one path finishes reading $w$ in an accepting state, $w$ is accepted.
- If every path rejects or gets stuck, $w$ is rejected.

As before, $L(M)$ is the set of all strings accepted by $M$.

### Sources of Nondeterminism

![NDFSMExample](assets/NDFSMExample.png)

This fragment shows both sources of nondeterminism:

- **Competing transitions:** from $q_0$, reading $a$ can go to $q_2$ or to $q_3$.
- **Epsilon transitions:** from $q_0$, the machine may move to $q_1$ on $\epsilon$ without reading anything, or stay and read its input in $q_0$.

An NDFSM may also have no transition at all for some symbol. A path that reaches such a point dies.

### Two Ways to Analyze an NDFSM

To decide whether an NDFSM accepts a string, you can

- **explore a search tree** of configurations, branching at every choice, or
- **follow all paths in parallel**.

Both are worked through on a full example in [Analyzing Nondeterministic FSMs](#analyzing-nondeterministic-fsms).

## Designing NDFSMs

### Optional Substrings

$$
L = \{w \in \{a, b\}^{*} : w \text{ is made up of an optional } a \text{ followed by } aa \text{ followed by zero or more } b\text{'s}\}
$$

![NFSMOptionalSubstringsExample](assets/NFSMOptionalSubstringsExample.png)

From $q_0$ to $q_1$, the $a$ arrow includes the optional $a$ and the $\epsilon$ arrow skips it. The rest of the machine reads the required $aa$ and then any number of $b$'s.

### Multiple Sublanguages

$$
L = \{w \in \{a, b\}^{*} : w = aba \text{ or } |w| \text{ is even}\}
$$

![NFSMMultipleSublanguagesExample](assets/NFSMMultipleSublanguagesExample.png)

The top branch accepts $aba$ and the bottom branch accepts even-length strings. To express **or**, build one submachine per condition and connect a new start state to each of them with an $\epsilon$ transition. This is an inclusive or, since one accepting path is enough.

### NDFSM for the Missing Letter Language

![TheMissingLetterLanguageNDFSMExample](assets/TheMissingLetterLanguageNDFSMExample.png)

Before reading anything, the machine guesses which letter will be missing. Each branch loops on every letter except the guessed one. For example, $q_1$ guesses that $a$ is missing and loops on $b, c, d$.

If the guessed letter shows up, that branch dies. As long as some letter never appears, its branch survives and the string is accepted. Five states do the job of sixteen.

### Pattern Matching

$$
L = \{w \in \{a, b, c\}^{*} : \exists x, y \in \{a, b, c\}^{*} \ (w = x\,abcabb\,y)\}
$$

![DFSMPatternMatchingExample](assets/DFSMPatternMatchingExample.png)

In the DFSM, $q_i$ means the last $i$ characters match the first $i$ characters of $abcabb$. Every mismatch needs an arrow back to the longest prefix that still matches. After $abcab$, a $c$ gives $...abcabc$, whose suffix $abc$ matches the first three characters, so $q_5$ goes back to $q_3$.

![NDFSMPatternMatchingExample](assets/NDFSMPatternMatchingExample.png)

The NDFSM guesses where the pattern starts. The loop on $q_0$ reads $x$, the chain $q_1$ through $q_6$ reads $abcabb$, and the loop on $q_6$ reads $y$. A wrong guess just dies, so no back arrows are needed.

### Multiple Keywords

$$
L = \{w \in \{a, b\}^{*} : \exists x, y \in \{a, b\}^{*} : w = x\,abbaa\,y \text{ or } w = x\,baba\,y\}
$$

![MultipleKeywordsNDFSM](assets/MultipleKeywordsNDFSM.png)

Each keyword gets its own chain out of the shared start state $q_0$. The top chain spells $abbaa$ and the bottom chain spells $baba$. Adding another keyword only means adding another chain.

### Checking from the End

$$
L = \{w \in \{a, b\}^{*} : \text{the fourth to the last character is } a\}
$$

![CheckingFromTheEndNDFSM](assets/CheckingFromTheEndNDFSM.png)

The machine guesses that the current $a$ is the fourth from the end, then reads exactly three more characters of any kind. If the guess was too early, there is input left in the accepting state and that path dies. If it was too late, the path stops short.

### Another Pattern Matching Example

$$
L = \{w \in \{0, 1\}^{*} : w \text{ is the binary encoding of a positive integer that is divisible by 16 or is odd}\}
$$

Split this into two conditions on the end of the string:

- **Odd:** $w$ ends in $1$. Any string ending in $1$ is already positive.
- **Positive and divisible by 16:** $w$ ends in $0000$ and has a $1$ somewhere before those zeros. The $1$ rules out strings like $0000$, which encode zero.

One NDFSM that combines them:

```text
Start in q0. q0 loops on 0, which skips any leading zeros.
q0 --1--> q1

Odd branch:
q1 --ε--> o1          (accepting: the string so far ends in 1)
o1 --1--> o1
o1 --0--> o0          (the string so far ends in 0)
o0 --0--> o0
o0 --1--> o1

Divisible-by-16 branch (a 1 has already been read):
q1 --ε--> d0
d0 --0,1--> d0
d0 --0--> d1 --0--> d2 --0--> d3 --0--> d4     (d4 accepting)
```

For example, $101$ is accepted through $o1$, and $10000$ (sixteen) is accepted through $d4$. $110$ and $0000$ are rejected.

### Combining Two NDFSMs

$$
\begin{aligned}
L_1 &= \{w \in \{a, b\}^{*} : aa \text{ occurs in } w\} \\
L_2 &= \{x \in \{a, b\}^{*} : bb \text{ occurs in } x\} \\
L_3 &= \{y \in \{a, b\}^{*} : y \in L_1 \text{ or } y \in L_2\}
\end{aligned}
$$

$M_1$ and $M_2$ are small pattern matchers. $M_3$ joins them with $\epsilon$ transitions from a new start state.

```text
M1:  p0 (loop a,b) --a--> p1 --a--> p2 (accepting, loop a,b)

M2:  r0 (loop a,b) --b--> r1 --b--> r2 (accepting, loop a,b)

M3:  s --ε--> p0   (then all of M1)
     s --ε--> r0   (then all of M2)
```

The machine used below for simulation is a variant of $M_3$. It shares one loop on the start state and leaves off the loops on the accepting states, so it accepts strings that end in $aa$ or $bb$.

## Analyzing Nondeterministic FSMs

Does the machine in the top right of this figure accept $baaba$? Only state 4 accepts, and one accepting path is enough.

![AnalyzingNondeterministicFSMSExample](assets/AnalyzingNondeterministicFSMSExample.png)

Yes, it accepts. The accepting path is

$$
1 \xrightarrow{b} 3 \xrightarrow{a} 3 \xrightarrow{a} 3 \xrightarrow{b} 2 \xrightarrow{a} 4
$$

Its transitions are: $1 \xrightarrow{a} 1$, $1 \xrightarrow{b} 2$, $1 \xrightarrow{b} 3$, $2 \xrightarrow{a} 2$, $2 \xrightarrow{a} 4$, $2 \xrightarrow{b} 3$, $3 \xrightarrow{a} 3$, $3 \xrightarrow{b} 2$, and $4 \xrightarrow{b} 3$.

**Explore a search tree.** Each node is a configuration, and each child is one possible next step. You can search depth first and backtrack from dead ends. The tree can grow quickly because the same configuration, such as $(3, a)$, may appear in several branches.

**Follow all paths in parallel.** Keep the **set** of all states the machine could be in:

| Read so far | Possible states |
| --- | --- |
| (nothing) | $\{1\}$ |
| $b$ | $\{2, 3\}$ |
| $ba$ | $\{2, 3, 4\}$ |
| $baa$ | $\{2, 3, 4\}$ |
| $baab$ | $\{2, 3\}$ |
| $baaba$ | $\{2, 3, 4\}$ |

The final set contains 4, so $baaba$ is accepted. Each set and symbol lead to exactly one next set, so tracking sets is **deterministic**. This is the idea behind the subset construction below.

## Dealing with Epsilon Transitions

$\epsilon$-transitions change state without using any input symbols. To track sets of states, we need to know every state reachable for free.

$$
eps(q) = \{p \in K : (q, w) \vdash_M^{*} (p, w)\}
$$

The unread input $w$ is the same on both sides, so every step in between was an $\epsilon$-transition. Equivalently, $eps(q)$ is the closure of $\{q\}$ under the relation

$$
\{(p, r) : \text{there is a transition } (p, \epsilon, r) \in \Delta\}
$$

$q$ itself is always in $eps(q)$.

### An Algorithm to Compute eps

```text
Compute eps(q: state)
    result = {q}
    While there exists some p ∈ result and some r ∉ result
          and some transition (p, ε, r) ∈ Δ do:
        Insert r into result
    Return result
```

The set starts with just $q$ and grows along $\epsilon$ arrows that leave it. Because a state is only added if it is not already in `result`, the loop stops even when the $\epsilon$ arrows form a cycle.

### An Example of eps

![EPS(q)Example](assets/EPS(q)Example.png)

The $\epsilon$ arrows form the cycle $q_0 \to q_1 \to q_2 \to q_0$. $q_3$ has no outgoing $\epsilon$ arrow.

To compute $eps(q_0)$:

1. Start with `result` $= \{q_0\}$.
2. $(q_0, \epsilon, q_1)$ adds $q_1$, giving $\{q_0, q_1\}$.
3. $(q_1, \epsilon, q_2)$ adds $q_2$, giving $\{q_0, q_1, q_2\}$.
4. $(q_2, \epsilon, q_0)$ leads to a state already in `result`, so stop.

The same cycle gives the same set from any of its three states:

- $eps(q_0) = \{q_0, q_1, q_2\}$
- $eps(q_1) = \{q_0, q_1, q_2\}$
- $eps(q_2) = \{q_0, q_1, q_2\}$
- $eps(q_3) = \{q_3\}$

## Simulating an NDFSM

```text
ndfsmsimulate(M: NDFSM, w: string) =
1. current-state = eps(s)
2. For each symbol c of w do:
   2.1 next-state = ∅
   2.2 For each state q in current-state do:
           For each state p such that (q, c, p) ∈ Δ do:
               next-state = next-state ∪ eps(p)
   2.3 current-state = next-state
3. If current-state contains any state in A, then accept
   else reject
```

Each round takes one step on the symbol $c$ from every current state, then adds everything reachable by $\epsilon$ from the states just entered.

### Simulation Example

![SimulatingANDFSMExample](assets/SimulatingANDFSMExample.png)

Here $eps(0) = \{0, 1, 4\}$ and $eps(i) = \{i\}$ for $1 \leq i \leq 6$. States 3 and 6 accept. Simulate on $w = abb$:

| Step | Transitions taken | `current-state` |
| --- | --- | --- |
| Start | none | $\{0, 1, 4\}$ |
| Read $a$ | $(0, a, 0)$, $(1, a, 2)$ | $eps(0) \cup eps(2) = \{0, 1, 2, 4\}$ |
| Read $b$ | $(0, b, 0)$, $(4, b, 5)$ | $eps(0) \cup eps(5) = \{0, 1, 4, 5\}$ |
| Read $b$ | $(0, b, 0)$, $(4, b, 5)$, $(5, b, 6)$ | $eps(0) \cup eps(5) \cup eps(6) = \{0, 1, 4, 5, 6\}$ |

The final set contains 6, so $abb$ is accepted. State 2 drops out on the first $b$ because it has no $b$ transition.

## NDFSM and DFSM Equivalence

Every DFSM is already an NDFSM that happens to make no choices, so

$$
\{\text{languages accepted by a DFSM}\} \subseteq \{\text{languages accepted by an NDFSM}\}
$$

The more interesting direction is the reverse.

**Theorem 5.3:** For each NDFSM, there is an **equivalent** DFSM.

So nondeterminism adds no power. NDFSMs are often easier to build and DFSMs are easier to run, which makes it practical to build an NDFSM first and convert it.

### The Subset Construction

**Proof (by construction):** Given an NDFSM $M = (K, \Sigma, \Delta, s, A)$, construct a DFSM $M' = (K', \Sigma, \delta', s', A')$ where

$$
\begin{aligned}
K' &= \mathcal{P}(K) \\
s' &= eps(s) \\
A' &= \{Q \subseteq K : Q \cap A \neq \emptyset\} \\
\delta'(Q, a) &= \bigcup \{eps(p) : p \in K \text{ and } (q, a, p) \in \Delta \text{ for some } q \in Q\}
\end{aligned}
$$

This is called the **subset construction**. Each state of $M'$ is a subset of the states of $M$.

- $K'$ is the power set of $K$, all possible subsets.
- $s'$ is every state $M$ could be in before reading anything.
- A subset accepts if at least one of its members accepts.
- $\delta'(Q, a)$ is exactly one round of `ndfsmsimulate`.

After reading any string $w$, the single state of $M'$ is the set of all states $M$ could be in. So $M'$ accepts $w$ iff $M$ does.

### The ndfsmtodfsm Algorithm

Most of the $2^{|K|}$ subsets are usually unreachable. In practice, build only the reachable ones:

1. Compute the $eps(q)$'s.
2. Compute $s' = eps(s)$.
3. Compute $\delta'$.
4. Compute $K'$, a subset of $\mathcal{P}(K)$.
5. Compute $A' = \{Q \in K' : Q \cap A \neq \emptyset\}$.

In full:

```text
ndfsmtodfsm(M: NDFSM) =
1. For each state q in K do:
   1.1 Compute eps(q)
2. s' = eps(s)
3. Compute δ':
   3.1 active-states = {s'}
   3.2 δ' = ∅
   3.3 While there exist Q ∈ active-states and c ∈ Σ
         with δ'(Q, c) unknown do:
           new-state = ∅
           For each state q in Q do:
               For each state p such that (q, c, p) ∈ Δ do:
                   new-state = new-state ∪ eps(p)
           δ'(Q, c) = new-state
           active-states = active-states ∪ {new-state}
4. K' = active-states
5. A' = {Q ∈ K' : Q ∩ A ≠ ∅}
```

If no transition applies, `new-state` is $\emptyset$, which becomes the dead state of $M'$.

### Worked Example of ndfsmtodfsm

![NDFSMToDFSMExample](assets/NDFSMToDFSMExample.png)

The NDFSM on top is the one from the simulation example, and the DFSM below is what `ndfsmtodfsm` builds from it.

**Steps 1 and 2.** $eps(0) = \{0, 1, 4\}$ and $eps(i) = \{i\}$ for the rest, so $s' = \{0, 1, 4\}$.

**Step 3.** Fill in $\delta'$ for each new subset. Every subset contains 0, so every result contains $eps(0) = \{0, 1, 4\}$.

| $Q$ | $\delta'(Q, a)$ | $\delta'(Q, b)$ |
| --- | --- | --- |
| $\{0, 1, 4\}$ | $\{0, 1, 2, 4\}$ | $\{0, 1, 4, 5\}$ |
| $\{0, 1, 2, 4\}$ | $\{0, 1, 2, 3, 4\}$ | $\{0, 1, 4, 5\}$ |
| $\{0, 1, 4, 5\}$ | $\{0, 1, 2, 4\}$ | $\{0, 1, 4, 5, 6\}$ |
| $\{0, 1, 2, 3, 4\}$ | $\{0, 1, 2, 3, 4\}$ | $\{0, 1, 4, 5\}$ |
| $\{0, 1, 4, 5, 6\}$ | $\{0, 1, 2, 4\}$ | $\{0, 1, 4, 5, 6\}$ |

Two of those entries in detail:

- $\delta'(\{0, 1, 4\}, b)$: 0 goes to 0 and 4 goes to 5, so the result is $eps(0) \cup eps(5) = \{0, 1, 4, 5\}$.
- $\delta'(\{0, 1, 4, 5, 6\}, a)$: 0 goes to 0 and 1 goes to 2. States 4, 5, and 6 have no $a$ transition. The result is $eps(0) \cup eps(2) = \{0, 1, 2, 4\}$.

**Step 4.** $K'$ is the five subsets in the table, out of $2^7 = 128$ possible subsets.

**Step 5.** $A = \{3, 6\}$, so $A' = \{\{0, 1, 2, 3, 4\}, \{0, 1, 4, 5, 6\}\}$. The first means the input ends in $aa$ and the second means it ends in $bb$.

## State Blowup

### Exponential Growth

Sometimes the DFSM really does need exponentially many states. Take $L_{\text{Missing}}$ over an alphabet with $|\Sigma| = n$. The NDFSM needs $n + 1$ states: a start state and one branch per letter.

The DFSM built from it tracks which branches are still alive. Each time a new letter appears, one branch dies.

| After this many distinct characters | New DFSM states | Count |
| --- | --- | --- |
| 0 | 1 | $1$ |
| 1 | $\binom{n}{n-1}$ | $n$ |
| 2 | $\binom{n}{n-2}$ | $n(n-1)/2$ |
| 3 | $\binom{n}{n-3}$ | $n(n-1)(n-2)/6$ |

The binomial coefficient $\binom{n}{n-k}$ counts the ways to choose which $n - k$ branches survive after $k$ distinct characters. After up to $n - 1$ distinct characters, the total is

$$
\binom{n}{n} + \binom{n}{n-1} + \cdots + \binom{n}{1} = 2^n - 1
$$

All of those states accept. Once all $n$ characters have appeared, no branch survives, which adds one dead state for a total of $2^n$. For $n = 4$ that is 15 accepting states plus 1 dead state.

### Another Hard Example

$$
L = \{w \in \{a, b\}^{*} : \text{the fourth to the last character is } a\}
$$

![ChangeThisNDFSMToADFSM](assets/ChangeThisNDFSMToADFSM.png)

This is the five-state NDFSM from earlier. Number its states 0 through 4 from left to right, with 4 accepting. There are no $\epsilon$ transitions, so $eps(i) = \{i\}$.

Being in state $i$, for $1 \leq i \leq 4$, means the character $i$ positions back was an $a$. State 0 is always present. So each subset records which of the last four characters were $a$'s.

The first few steps of `ndfsmtodfsm`:

| $Q$ | Recent $a$'s | $\delta'(Q, a)$ | $\delta'(Q, b)$ |
| --- | --- | --- | --- |
| $\{0\}$ | none | $\{0, 1\}$ | $\{0\}$ |
| $\{0, 1\}$ | 1 back | $\{0, 1, 2\}$ | $\{0, 2\}$ |
| $\{0, 2\}$ | 2 back | $\{0, 1, 3\}$ | $\{0, 3\}$ |
| $\{0, 1, 2\}$ | 1 and 2 back | $\{0, 1, 2, 3\}$ | $\{0, 2, 3\}$ |
| $\{0, 3\}$ | 3 back | $\{0, 1, 4\}$ | $\{0, 4\}$ |
| $\{0, 4\}$ | 4 back | $\{0, 1\}$ | $\{0\}$ |

The general rule for any subset $Q$ is to shift every member from 1 to 3 up by one, drop 4, keep 0, and add 1 if the new character is $a$. For example, $\delta'(\{0, 1, 3\}, b) = \{0, 2, 4\}$.

Each of states 1, 2, 3, and 4 can independently be in or out of the subset, so all $2^4 = 16$ combinations are reachable. The 8 subsets that contain 4 are accepting.

This blowup cannot be avoided, even with [state minimization](State%20Minimization.md). A DFSM does not know when the input will end, so it has to remember the last four characters, and there are 16 possibilities. In general, checking the $n$th character from the end takes $n + 1$ states in an NDFSM and $2^n$ states in a DFSM.
