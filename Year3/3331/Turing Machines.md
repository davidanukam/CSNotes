# Turing Machines

So we know that **Regular Languages** (FSMs, Regular Expressions) $\subseteq$ **Context-Free Languages** (CFGs, PDAs). So every Regular Language IS a Context-Free Language.

Well, guess what? **Turing Machines** now cover more. So now we have **Regular Languages** (FSMs, Regular Expressions) $\subseteq$ **Context-Free Languages** (CFGs, PDAs) $\subseteq$ **Decidable Languages** (D) $\subseteq$ **Semi-Decidable Languages** (SD). Unrestricted grammars and Turing Machines both describe the SD languages, so a CFL is still recognized by a Turing Machine, it is just no longer the strongest model.

![AllLanguages](assets/AllLanguages.png)

Review:
- FSMs = Finite State Machines
- CFGs = Context-Free Grammars
- PDAs = Push-Down Automata

Turing Machines span two sets, those being **Decidable** (D) and **Semi-Decidable** (SD). (We'll get into the differences later!)

The lecture wanted a new automaton that is **powerful** enough to describe all computable things (unlike FSMs and PDAs) and **simple** enough that we can reason formally about it (like FSMs and PDAs, unlike real computers).

A Turing Machine has a **finite state controller** and a tape. At each step the machine must:
- choose its next state
- write on the current square
- move left or right

The tape is unbounded, but the nonblank part is finite.

## Formal Definition

A Turing Machine M is a sextuple (K, $\Sigma$, $\Gamma$, $\delta$, s, H):
- K is a finite set of **states**
- $\Sigma$ is the **input alphabet**, which does not contain $\square$ (Blank)
- $\Gamma$ is the **tape alphabet**, which must contain $\square$ and have $\Sigma$ as a subset
- s $\in$ K is the **initial state**
- H $\subseteq$ K is the set of **halting states**
- $\delta$ is the **transition function**

![TuringMachineFormalDefinition](assets/TuringMachineFormalDefinition.png)

Some things to note:
- The input tape is infinite in both directions
- $\delta$ is a function NOT A RELATION, so this definition is for deterministic Turing machines.
- $\delta$ must be defined for all (state, input) pair unless the state is a halting state.
- IMPORTANT: Turing machines do not necessarily halt (unlike FSMs and PDAs). WHY? Because to halt, they must enter a halting state, otherwise they loop.
- Turing machines generate output so they can compute functions. (We'll see some examples later)

Example:

lets say M takes as input a string in the language $\lbrace{a^{i}b^{j}, 0 \le j \le i\rbrace}$...

and adds `b`'s as required to make the number of `b`'s equal the number of `a`'s.

Well, the input to M would look something like this:

![InputTapeExample](assets/InputTapeExample.png)

And the output should be:

![OutputTapeExample](assets/OutputTapeExample.png)

Well, hold your breath, cause this is gonna hurt.

Here is a Turing machine M that will do what we said above:

![FullTuringMachineExample](assets/FullTuringMachineExample.png)

Kind of like PDAs, we have the transition format `a`/`b`/`c` where we **read** `a` from the tape, then **write** `b` on the tape before **moving** the `tape head` (the $\uparrow$ in the two pictures above) in direction `c`.

For example, take the first transition from state 1 to state 2. We **read** $\square$ (Blank) from the tape, then we **write** $\square$ (Blank) to the tape (at the same position we just read from), then lastly, we **move** the `tape head` $\rightarrow$ (right, duh). In proper notation, it would be:

$$\delta(1, \square) = (2, \square, \rightarrow)$$

## Halting

Okay so to make this a one liner: `"Halting means that a machine finishes its computation and stops running, rather than looping infinitely."`

Basically, think of a FSM, with an **final accepting state**. It obviously halts once an input string is read and reaches that final accepting state.

However, what about if we reach a trap state? Well then we are looping infinitely, right? WRONG! Well, yes, but NO!

When we say looping infinitely, we mean that there is an **epsilon loop** (so no input is being consumed).

In a FSM, when we have a trap state, we are saying that once we reach this state, any other characters being read from our input string should remain on this state. So if our string is 10 characters long and we reach the trap state on character 4, then we read the last 6 characters but stay on the trap state and finally `not accept` the string. THIS STILL COUNTS AS HALTING!

- A DFSM M, on input w, is **guaranteed** to halt in |w| steps (because of what I just said above. No matter what, accepting or rejecting, we consume all input regardless so it halts.)
- On the other hand, A PDA M, on input w, is NOT guaranteed to halt at all. WHY? Here's an example:

If we consider M =

![NonHaltingPDA](assets/NonHaltingPDA.png)

Well, **clearly** we have an **epsilon transition** from state 1 to state 2 and another one from state 2 BACK to state 1 (so technically a loop). This means it can `loop infinitely` and therefore NEVER halt.

However, there exists an algorithm to construct an **equivalent** PDA M' that IS guaranteed to halt. The lecture states that such an algorithm exists, but does not write the algorithm.

- Lastly, a TM M, on input w, is NOT guaranteed to halt as well. This time we can confidently say that there does NOT exist an algorithm to construct a TM M' that is guaranteed to halt.

## Configurations and Yields

A **configuration** of a Turing machine $M = (K, \Sigma, \Gamma, s, H)$ is an element of:

$$K \times ((\Gamma - \{\square\})\Gamma^* \cup \{\varepsilon\}) \times \Gamma \times (\Gamma^*(\Gamma - \{\square\}) \cup \{\varepsilon\})$$

Those four parts are:
- the **state**
- the tape **up to** the scanned square
- the **scanned square**
- the tape **after** the scanned square

We drop leftover blanks on the far left and far right, so the tape part is just the finite nonblank region plus the scanned square.

Shorthand: underline the scanned square. So $(q, ab\underline{b}b)$ means state $q$, tape `abbb`, head on the third square.

Examples from lecture:
- $(q, ab, b, b) = (q, ab\underline{b}b)$
- $(q, \varepsilon, \square, aabb) = (q, \underline{\square}aabb)$

The **initial configuration** is $(s, \underline{\square}w)$.

$(q_1, w_1) \vdash_M (q_2, w_2)$ iff $(q_2, w_2)$ is derivable, via $\delta$, in one step.

For any TM M, let $\vdash_M^*$ be the reflexive, transitive closure of $\vdash_M$.

Configuration $C_1$ **yields** configuration $C_2$ if $C_1 \vdash_M^* C_2$.

A **path** through M is a sequence of configurations $C_0, C_1, \ldots, C_n$ for some $n \ge 0$ such that $C_0$ is the initial configuration and:

$$C_0 \vdash_M C_1 \vdash_M C_2 \vdash_M \ldots \vdash_M C_n$$

A **computation** by M is a path that halts.

If a computation is of length $n$ or has $n$ steps, we write $C_0 \vdash_M^n C_n$.

## Notation for Turing Machines

Okay lets speed run this. From this point onwards, I want you to think of Turing machines as a group of some basic machines. (Kind of like the phone you keep being distracted by instead of locking in. Its made up of a bunch of little "machines" that make up the whole.)

### Basic machines

Symbol writing machines:
- For each $\textbf{x} \in \Gamma$, define $M_{\textbf{x}}$, written as just **x**, to be a machine that writes **x**, then halts.

Head moving machines:
- **R**: for each $\textbf{x} \in \Gamma, \delta(s, \textbf{x}) = (s, \textbf{x}, \rightarrow)$
- **L**: for each $\textbf{x} \in \Gamma, \delta(s, \textbf{x}) = (s, \textbf{x}, \leftarrow)$

Machines that simply halt:
- **h**: just halts
- **n**: **rejects** and then halts
- **y**: **accepts** and then halts

### Checking Inputs and Combining Machines

Okay so now we need to describe how to:
- Check the tape and branch on what character we see and
- Combine the basic machines to form larger ones

To do this, we need two forms:
- $M_{1}M_{2}$:
	- Begin in start state of $M_{1}$, run $M_{1}$ until it halts, begin $M_{2}$ in its start state, run $M_{2}$ until it halts, then halt the entire machine. If EITHER FAIL TO HALT, then $M_{1}M_{2}$ fails to halt (the entire machine fails to halt).
- $M_{1} \xrightarrow{\text{<condition>}} M_{2}$
	- The same as the $M_{1}M_{2}$ form above, except that `<condition>` is checked to move from $M_{1}$ to $M_{2}$.

Alright, lets see an example:

![SimpleTMExample](assets/SimpleTMExample.png)

- So we start at the **initial (start) state** of $M_{1}$. ("**>**" marks the beginning).
- Compute until $M_{1}$ reaches a **halt state**.
- Then examine the **tape** and take the appropriate **transition** (`a` or `b`).
- We then start at the **initial (start) state** of the next machine (here its either $M_{2}$ or $M_{3}$).
- Again, we have to **halt** if any component reaches a **halt state** and has no place to go.
- However, if **ANY** component **FAILS TO HALT**, then the **ENTIRE** machine **MAY** fail to halt.

### Some Shorthands

![SomeTMShorthands](assets/SomeTMShorthands.png)

Honestly, if you've been locked in, then most of these should make sense of rip. Review FSM if needed.

I'll explain the **Variables**:
- For the first one, we're basically saying that to transition from $M_{1}$ to $M_{2}$, we need to **read** the **tape** and find any character that is NOT `a` AND then **save** that character into a variable **x**. **x** is stored elsewhere but its a variable just like in programming. So it can be referenced and used later on.
- For the second one, we're just saying that we can transition from $M_{1}$ to $M_{2}$ by either **reading** an `a` or a `b` from the **tape** and then **saving** that character into a variable **x**.
- For the third one, we are checking if the character stored in a variable **x** is the same character stored in another variable **y**. If they are the same, then we take the transition and from $M_{1}$ to $M_{2}$.

Example: $> \xrightarrow{\neg \square}\text{Rx}$
- This means to start at "**>**" (the starting position of the **tape head**) and if the character there is NOT Blank, then store the character into a variable **x** and then **move** Right and **write** that stored character in **x** on the tape at the current tape head's position (so basically overwriting the next character on the tape).
- So for example, $\underline{a}bbab, x = \text{None} \Rightarrow a\underline{b}bab, x = a \Rightarrow a\underline{a}bab$

### Some Useful Machines

![SomeUsefulMachines](assets/SomeUsefulMachines.png)

Looking at the simplified RED machines:
- $R_{\square}$: Go **Right** until you find a $\square$.
- $L_{\square}$: Go **Left** until you find a $\square$.
- $R_{\neg \square}$: Go **Right** until you find a character that is not $\square$.
- $L_{\neg \square}$: Go **Left** until you find a character that is not $\square$.

### Some More Useful Machines

![SomeMoreUsefulMachines](assets/SomeMoreUsefulMachines.png)

These are the same idea, except now we search for specific letters instead of just blank / nonblank:
- $L_a$: Find the first occurrence of `a` to the **left** of the current square.
- $R_{a,b}$: Find the first occurrence of `a` or `b` to the **right** of the current square.
- $L_{a,b}$: Find the first occurrence of `a` or `b` to the **left** of the current square, then go to $M_1$ if that character is `a`, or $M_2$ if it is `b`.
- $L_{x \leftarrow a,b}$: Find the first occurrence of `a` or `b` to the left of the current square and set $x$ to the value found.
- $L_{x \leftarrow a,b}Rx$: Do that same search, then move one square to the right and write $x$.

Okay so here's an example:

![TMTripleExample](assets/TMTripleExample.png)

Input: $\square w$, where $w \in \{1\}^*$. Output: $\square w^3$. So on $\square 111$ the machine should leave nine `1`s.

To describe it as best as I can:

- Start at "**>**"
- (1) Go Right until you find a `1` or a $\square$.
- Once you are at a `1` or a $\square$ then:
	- If the character you are at is a `1` then:
		- (over)**write** the `1` on the tape with a `#`
		- Go Right until you find a $\square$
		- (over)**write** the $\square$ on the tape with a `#`
		- Go Right once
		- (over)**write** the next **character** on the tape with a `#`
		- Go Left until you find a $\square$
		- Then go back to (1)
	- Otherwise, if the character you are at is a $\square$, then:
		- (2) Go Left once
		- If the character you are at is a `#` then:
			- (over)**write** the `#` on the tape with a `1`
			- Then go back to (2)
		- Otherwise, if the character you are at is a $\square$ then:
			- go to the **halt state** and HALT (stop)

Each leftover `1` gets replaced by three `#`s, then the `#`s get turned back into `1`s. That is how $\square 111$ becomes $\square 111111111$.

Here's another example called a **Shifting Machine**:

![ShiftingMachineExample](assets/ShiftingMachineExample.png)

$S_{\leftarrow}$ takes $\square u \square w \square$ and returns $\square uw \square$. The lecture example starts with $\square ba \square abba\ldots$ and closes the gap so the tape becomes $\square baabba\ldots$.

The machine moves right once, then:
- If the current square is not blank, save that character in $x$, write $\square$ over it, move left, write $x$, and move right. That copies one symbol of $w$ one square to the left and leaves a blank behind it.
- Repeat until the current square is blank. Then move left once so the head is sitting on the last copied character.

## Turing Machines as Language Recognizers

As convention:
- We will write the input $\text{w}$ on the tape as: $\square \text{w} \square$, where $\text{w}$ contains no $\square$'s.
- Thus, the initial configuration of M will be: (s, $\underline{\square}\text{w}$)

Let M = (K, $\Sigma$, $\Gamma$, $\delta$, s, $\lbrace{y, n\rbrace}$)

- M **accepts** a string $\text{w}$ iff (s, $\underline{\square}\text{w}$) $\vdash_M^*$ ($\text{y}$, $\text{w}'$) for some string w'
- M **rejects** a string $\text{w}$ iff (s, $\underline{\square}\text{w}$) $\vdash_M^*$ ($\text{n}$, $\text{w}$') for some string w'

## Decidable Languages

This means that M **decides** a language L $\subseteq \Sigma^{*}$ iff:
- For any string w $\in \Sigma^{*}$ it is true that:
	- if w $\in$ L then M accepts w, and
	- if w $\not\in$ L then M rejects w.

So we can say that a Language L is **decidable** iff there is a Turing Machine M that **decides** it. In this case, the language L is in **D** so we define the set **D** to be the set of all **decidable** languages.

> [!IMPORTANT]
> A deciding machine always halts. If $w \in L$ it accepts, and if $w \notin L$ it rejects.

Here's an example:

From [Context-Free or Not](Context-Free%20or%20Not.md), we know that $A^{n}B^{n}C^{n} = \lbrace{a^{n}b^{n}c^{n} : n \ge 0\rbrace}$ is NOT Context-Free (we can't use a stack to track more than 2 things). Well, guess what? We can create a Turing Machine for it now!

![DecidableLanguagesExample1](assets/DecidableLanguagesExample1.png)

The machine marks one unused `a` as `1`, then one unused `b` as `2`, then one unused `c` as `3`, and goes back to the left blank. If the letters are out of order, or one of the three letters runs out early, it rejects. When the start state finally sees only marked squares, it scans right through the `2`s and `3`s. If that scan ends on a blank, it accepts.

- $\square aabbcc$ is accepted, because there are two of each letter in the right order.
- $\square aaccb$ is rejected, because after marking the first `a` the machine looks for a `b` and finds a `c`.

Here's another one that we know is NOT Context-Free:

![DecidableLanguagesExample2](assets/DecidableLanguagesExample2.png)

$WcW = \{wcw : w \in \{a, b\}^*\}$. The machine erases the first unmatched letter of the left half, saves it in $x$, skips to the first unmatched letter after `c`, saves that in $y$, and rejects if $x \neq y$. A match gets marked `#`. After the left half is used up, leftover unmarked letters on the right, or a missing `c`, also reject.

- $\square abbcabb$ is accepted.
- $\square acabb$ is rejected, because the right half is longer than the left half.

## Semi-decidable Languages

Okay now for the last set of possible language types: **Semidecidables**

Let $\Sigma_{M}$ be the input alphabet to a Turing Machine M. Let L $\subseteq (\Sigma_{M})^{*}$.

M **semidecides** L iff, for any string w $\in (\Sigma_{M})^{*}$:
- w $\in$ L $\rightarrow$ M **accepts** w
- w $\not\in$ L $\rightarrow$ M **does not accept** w

IMPORTANT: "**does not accept**" means that M may either:
- **REJECT** or **FAIL TO HALT**

That IMPORTANT part is why these languages are **semidecidable**.

A Language L is **semidecidable** iff there is a Turing Machine that **semidecides** it. We define the set **SD** to be the set of all **semidecidable** languages.

Okay, so here's an example of a TM M that semidecides $L = b^*a(a \cup b)^*$:

![SemiDecidableExample1](assets/SemiDecidableExample1.png)

The machine just walks right. If it ever sees an `a`, it accepts. If the input string w does NOT have an `a`, then you are going to keep moving Right forever, and never halt (you know this because there is no `n` (reject) state, nor a `h` (halt) state to get to).

So then, putting on our thinking caps, how could we make another TM M' that **decides** L?

![SemiDecidableExample2](assets/SemiDecidableExample2.png)

Exactly! We can just add a $\square$ (Blank) transition to a `n` (reject) state which automatically halts after rejecting. Now a string of only `b`s, or the empty string, rejects instead of looping.

## Computing Functions

Let M = (K, $\Sigma$, $\Gamma$, $\delta$, s, $\lbrace{h\rbrace}$). Its initial configuration is (s, $\underline{\square}$w).

Define M(w) = z **iff** (s, $\underline{\square}$w) $\vdash_M^{*}$ (h, $\underline{\square}$z).

Let $\Sigma' \subseteq \Sigma$ be M's **output alphabet** (i.e., the **set of symbols** that M **MAY** leave on its **tape** when it **halts**)

Let $f$ be any function from $\Sigma^{\star}$ to $\Sigma^{\star}{'}$

M **computes $f$** iff for **all** w $\in \Sigma^{*}$, M(w) = f(w).

A **function $f$** is **recursive** or **computable** iff there is a Turing machine M that computes it. Note that M always halts here ($\lbrace{h\rbrace}$).

An example makes this easier to understand:

![ComputingFunctions](assets/ComputingFunctions.png)

Let $\Sigma = \{a, b\}$ and $f(w) = ww$. The copy machine $C$ turns $\square w$ into $\square w \square w \square$. Then $S_{\leftarrow}$ closes the middle gap, and $L_{\square}$ moves back to the blank just before $ww$. So the machine that computes $f$ is just $> C S_{\leftarrow} L_{\square}$.

## Computing Numeric Functions

For any positive integer k, $\text{value}_{k}(n)$ returns the nonnegative integer that is encoded, base k, by the string $n$

For example:
- $\text{value}_{2}(101)$ = 5
- $\text{value}_{8}(101)$ = 65

TM M computes a function $f$ from $\mathbb{N}^{m}$ to $\mathbb{N}$ iff, for some k:

$$\text{value}_{k}(M(n_1; n_2; \dots, n_{m})) = f(\text{value}_{k}(n_1), \dots, \text{value}_{k}(n_{m}))$$

Here's a quick example:

![NumericFunctions](assets/NumericFunctions.png)

$succ(n) = n + 1$, with $n$ written in binary, so $n \in 0 \cup 1\{0, 1\}^*$. Input $\square n$, output $\square (n+1)$. The lecture example is $\square 1111$, which becomes $\square 10000$.

The machine goes to the blank after $n$, steps left onto the last bit, and then:
- while it sees `1`, write `0` and keep moving left (that is the carry)
- when it sees `0` or $\square$, write `1`, then move left to the blank before the number

## Not All Functions Are Computable

![BusyBeaverFunctions](assets/BusyBeaverFunctions.png)

Let $T$ be the set of all TMs that:
- have tape alphabet $\Gamma = \{\square, 1\}$, and
- halt on a blank tape

The **busy beaver functions** $S(n)$ and $\Sigma(n)$ are:
- $S(n)$: the maximum number of steps executed by any element of $T$ with $n$ nonhalting states, when started on a blank tape, before it halts
- $\Sigma(n)$: the maximum number of `1`s left on the tape by any element of $T$ with $n$ nonhalting states, when it halts

The table grows fast: $S(1) = 1$, $S(4) = 107$, and $S(6) \ge 3 \cdot 10^{1730}$. These functions grow faster than the usual ones like $x^x$ or ${x!}^{x!}$.

## Why Bother?

Turing machines are more powerful than the other formalisms we have studied, and they are also a lot harder to work with than real computers. The lecture's point is that the same simplicity that makes them annoying to program is what lets us reason formally about what they can do. If we can show, once, that anything a real computer can do can also be done (clumsily) on a Turing machine, then we have a way to reason about what real computers can do.
