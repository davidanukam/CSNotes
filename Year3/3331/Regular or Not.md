# Regular or Not

Some languages look almost the same, and one is regular while the other is not.

$a^{*}b^{*}$ is regular. $\{a^{n}b^{n} : n \geq 0\}$ is not.

$\{w \in \{a, b\}^{*} : \text{every } a \text{ is immediately followed by } b\}$ is regular. $\{w \in \{a, b\}^{*} : \text{every } a \text{ has a matching } b \text{ somewhere}\}$ is not.

This lecture is about two jobs:

- Showing that a language **is** regular
- Showing that a language **is not** regular

Review from [Finite State Machines](Finite%20State%20Machines.md), [Regular Expressions](Regular%20Expressions.md), and [Regular Grammars](Regular%20Grammars.md): a language is regular iff some FSM accepts it, iff some regular expression defines it, iff some regular grammar generates it.

## How Many Regular Languages?

**Theorem 8.1:** There is a **countably infinite** number of regular languages.

**Proof:**

- **Upper bound:** every regular language is accepted by some FSM, and also defined by some regular expression. An FSM is a finite description, so there are only countably many FSMs. Same for regular expressions. So there are at most countably many regular languages.
- **Lower bound:** these are all different regular languages:

$$
\{a\}, \{aa\}, \{aaa\}, \{aaaa\}, \{aaaaa\}, \{aaaaaa\}, \ldots
$$

Each one is finite, and we will use that in a second. So there are at least countably infinitely many regular languages.

Put the two bounds together and the number is countably infinite.

There are **many more nonregular languages** than there are regular ones. The set of all languages over a nonempty alphabet is uncountable, and only countably many of those languages are regular.

## Showing That a Language Is Regular

### Finite Languages Are Regular

**Every finite language is regular.**

If $L = \{w_1, w_2, \ldots, w_n\}$, you can write the regular expression

$$
w_1 \cup w_2 \cup \cdots \cup w_n
$$

or just build an FSM that spells out those strings and then dies. Finite means regular.

Example from the lecture:

$$
L = L_1 \cap L_2, \quad L_1 = \{a^{n}b^{n}, n \geq 0\}, \quad L_2 = \{b^{n}a^{n}, n \geq 0\}
$$

A string in both languages would have to be $a$'s then $b$'s, and also $b$'s then $a$'s. The only string that survives is $\epsilon$, so

$$
L = \{\epsilon\}
$$

That is finite, so $L$ is regular, even though $L_1$ and $L_2$ themselves are not.

Another finite one:

$$
L = \{w \in \{0\text{-}9\}^{*} : w \text{ is the social security number of the current US president}\}
$$

There is one current president, so $L$ has one string (or none, if you want to argue about formatting). Finite, so regular. The point of the example is that "hard to know in real life" is a different question from "regular."

### Five Ways to Show Regularity

To show that $L$ is regular, do one of these:

1. Construct an FSM for $L$ (DFA or NFA both work)
2. Construct a regular grammar for $L$
3. Construct a regular expression for $L$
4. Show that the number of equivalence classes of $\approx_L$ is finite
5. Use **closure theorems**

The first four are "build a finite description." The fifth is "start from languages you already know are regular, then combine them."

## Closure Properties of Regular Languages

The regular languages are **closed** under:

- Union
- Concatenation
- Kleene star
- Complement
- Intersection
- Difference
- Reverse

Union, concatenation, and Kleene star are the regular operations. If $L_1$ and $L_2$ are regular, they have regular expressions $\alpha_1$ and $\alpha_2$, and then $\alpha_1 \cup \alpha_2$, $\alpha_1\alpha_2$, and $\alpha_1^{*}$ are regular expressions too. That is closure for those three.

The lecture spends its time on the ones that need a construction.

### Complement

**Closure under complement ($\neg$):** if $L$ is regular, so is $\neg L$.

1. Construct a DFSM for $L$
2. Complete the DFSM
3. Flip accepting states to get a DFSM for $\neg L$

The machine has to be deterministic **and** complete. If a transition is missing, a string that needs it is rejected by the original machine, and it would still be rejected after the flip. Sending every missing transition to a trap state fixes that, because the trap state becomes accepting.

Example: an NDFSM where state 1 loops on $b$, and on $a$ goes to either state 2 or accepting state 4. State 2 goes to accepting state 3 on $b$. This accepts $b^{*}a(b \cup \epsilon)$.

![ComplementNdfsmExample](assets/ComplementNdfsmExample.png)

State 1 can stay on $b$, or read $a$ and split to state 2 or accepting state 4. State 2 reaches accepting state 3 on $b$.

1. Convert to a DFSM with states $\{1\}$, $\{2, 4\}$, and $\{3\}$. The last two are accepting.
2. Complete it: $\{2, 4\}$ on $a$ and $\{3\}$ on $a$ or $b$ go to a trap state.
3. Flip: now $\{1\}$ and the trap state are accepting, and $\{2, 4\}$ and $\{3\}$ reject.

### Intersection

**Closure under intersection:** if $L_1$ and $L_2$ are regular, so is $L_1 \cap L_2$.

Write intersection using operations we already closed:

$$
L_1 \cap L_2 = \neg(\neg L_1 \cup \neg L_2)
$$

Complement, union, complement again. The Venn picture is the shaded overlap of the two circles.

![RegularIntersectionVenn](assets/RegularIntersectionVenn.png)

The shaded lens is $L_1 \cap L_2$: strings that sit in both circles.

You can also build a product machine that tracks a state of $M_1$ and a state of $M_2$ at the same time, and accept only when both components accept. Same theorem, different construction.

### Difference

**Closure under difference:**

$$
L_1 - L_2 = L_1 \cap \neg L_2
$$

If both languages are regular, the complement of $L_2$ is regular, and then the intersection is regular. The shaded region is $L_1$ with the $L_2$ circle cut out of it.

![RegularDifferenceVenn](assets/RegularDifferenceVenn.png)

The red hatching is the left crescent: strings in $L_1$ that are not in $L_2$. The blue hatching marks the complement of $L_2$.

### Reverse

Reverse is closed too: if $L$ is regular, so is $L^{R} = \{w^{R} : w \in L\}$.

### Use Operations: An Example

Let

$$
L = \{w \in \{a, b\}^{*} : w \text{ contains an even number of } a\text{'s and an odd number of } b\text{'s and all } a\text{'s come in runs of three}\}
$$

Split the description:

- $L_1 = \{w \in \{a, b\}^{*} : w \text{ contains an even number of } a\text{'s and an odd number of } b\text{'s}\}$
- $L_2 = \{w \in \{a, b\}^{*} : \text{all } a\text{'s come in runs of three}\}$

Then $L = L_1 \cap L_2$.

$L_1$ is regular: a 4-state DFSM can track the parity of $a$'s and the parity of $b$'s. $L_2$ is regular: the machine only has to remember whether it is currently inside a run of $a$'s, and reject a run whose length is not a multiple of 3. Intersection of regular languages is regular, so $L$ is regular.

This is the useful direction of a closure theorem: regular pieces in, regular combination out.

## Don't Try to Use Closure Backwards

One closure theorem:

If $L_1$ and $L_2$ are regular, then so is $L = L_1 \cap L_2$.

If $L$ is regular, what can we say about $L_1$ and $L_2$ when $L = L_1 \cap L_2$?

Nothing.

Sometimes both pieces happen to be regular:

$$
ab = ab \cap (a \cup b)^{*} \qquad \text{(they are regular)}
$$

Sometimes one piece is not:

$$
ab = ab \cap \{a^{n}b^{n}, n \geq 0\} \qquad \text{(they may not be regular)}
$$

$\{ab\}$ is regular. $\{a^{n}b^{n}\}$ is not. The intersection is still regular because the regular language $\{ab\}$ cut the nonregular language down to one string.

> [!WARNING]
> Closure runs one way. Regular inputs give a regular output. A regular output does not tell you the inputs were regular. The same warning applies to union, concatenation, and the rest: $L_1 \cup L_2$ can be regular even when $L_1$ and $L_2$ are not.

## Showing That a Language Is Not Regular

Every regular language can be accepted by some FSM. An FSM has a **finite** amount of memory. It can record only finitely many essential properties of the prefix it has seen so far.

Example:

$$
\{a^{n}b^{n}, n \geq 0\} \text{ is not regular}
$$

To accept that language, the machine would have to remember the exact number of $a$'s so it can match the same number of $b$'s. $n$ is unbounded, so a finite set of states cannot store that count.

The only way to generate or accept an **infinite** language with a finite description is to use:

- Kleene star, in a regular expression, or
- cycles, in an automaton

That forces some kind of simple repetitive cycle inside the strings.

**Fact:** If a DFSM $M = (K, \Sigma, \delta, s, A)$ accepts a string of length $|K|$ or greater, then that string will force $M$ to visit some state more than once (thus traversing at least one loop).

A DFSM reads one symbol per step. A string of length $|K|$ visits $|K| + 1$ states, counting the start. There are only $|K|$ states, so some state repeats. The repeated state is a loop, and whatever substring was read around that loop can be repeated.

## The Pumping Theorem for Regular Languages

**Theorem 8.6 (Pumping Theorem).** If $L$ is regular, then there exists $k \geq 1$ such that any $w \in L$ with $|w| \geq k$ can be written as $w = xyz$, for some $x, y, z \in \Sigma^{*}$, such that

- $|xy| \leq k$
- $y \neq \epsilon$
- $\forall q \geq 0,\ xy^{q}z \in L$

$k$ is the pumping length. The first $k$ symbols of a long string in $L$ contain a nonempty piece $y$ that you can pump: drop it ($q = 0$), keep it once (the original string), or repeat it $q$ times. Every one of those strings is still in $L$.

**Proof sketch:** choose $k = |K|$ for a DFSM that accepts $L$. Reading the first $k$ symbols visits $k + 1$ states, so some state $t$ is used twice. Let $x$ be the prefix that first reaches $t$, let $y$ be the nonempty string read on the loop back to $t$, and let $z$ be the rest of $w$. Then $|xy| \leq k$, $y \neq \epsilon$, and looping $q$ times still ends in the same accepting state, so $xy^{q}z \in L$.

![RegularPumpingLoop](assets/RegularPumpingLoop.png)

The prefix $x$ first reaches $t$, the loop $y$ returns to $t$, and the suffix $z$ leaves $t$ for the accepting state.

If you pump **out** ($q = 0$), the picture is just $x$ then $z$: skip the loop. If you pump **in**, you walk the $y$ loop extra times before reading $z$.

### Example: AnBn Is Not Regular

Let $L = \{a^{n}b^{n} : n \geq 0\}$. Suppose $L$ is regular, and let $k$ be the number from the Pumping Theorem.

Choose $w = a^{k}b^{k}$. Then $|w| = 2k \geq k$, and $w \in L$.

The theorem says $w = xyz$ with $|xy| \leq k$ and $y \neq \epsilon$. The first $k$ symbols of $w$ are all $a$'s, so

$$
x = a^{m},\quad y = a^{n},\quad z = a^{k-m-n}b^{k}
$$

for some $m \geq 0$ and $n \geq 1$.

Pump in with $q = 2$:

$$
xy^{2}z = a^{m} a^{2n} a^{k-m-n} b^{k} = a^{k+n}b^{k}
$$

Now there are $k + n$ $a$'s and only $k$ $b$'s, and $n \geq 1$, so $xy^{2}z \notin L$.

You can also pump out with $q = 0$:

$$
xz = a^{k-n}b^{k} \notin L
$$

Either way the Pumping Theorem claims $xy^{q}z \in L$ for every $q$, and we found a $q$ that breaks that. Contradiction. Therefore $L$ is not regular.

## Using the Pumping Theorem

If $L$ is regular, then every long string in $L$ is pumpable. To show that $L$ is not regular, we find **one** long string that is not pumpable.

To use the Pumping Theorem to show that a language $L$ is not regular:

1. Choose a string $w$ where $|w| \geq k$. Since we do not know what $k$ is, we must state $w$ in terms of $k$.
2. Consider **all** possibilities for $y$.
3. In each case choose a $q$ such that $xy^{q}z$ is not in $L$.

The adversary picks $k$, and the adversary also picks the split $xyz$. Your $w$ and your $q$ have to work against every legal split.

### Balanced Parentheses

$$
\text{Bal} = \{w \in \{), (\}^{*} : \text{the parens are balanced}\}
$$

The lecture writes the alphabet as $\{), (\}$. A balanced string has matching parentheses, properly nested. One string in Bal is

$$
(())()((())())()
$$

Bal is not regular. Choose

$$
w = (^{k})^{k}
$$

Then $|w| = 2k \geq k$, and $w \in \text{Bal}$.

Any legal $y$ sits inside the first $k$ characters, and those characters are all $($. So $y = (^{p}$ for some $p \geq 1$, and

$$
x = (^{m},\quad z = (^{k-m-p})^{k}
$$

Pump in with $q = 2$:

$$
xy^{2}z = (^{k+p})^{k}
$$

That string has $k + p$ opening parentheses and only $k$ closing parentheses, so it is not balanced. Hence $xy^{2}z \notin \text{Bal}$.

Pumping out also works: $xz = (^{k-p})^{k}$ has too few opening parentheses. One bad pumped string is enough. Therefore Bal is not regular.

### PalEven

$$
\text{PalEven} = \{ww^{R} : w \in \{a, b\}^{*}\}
$$

These are the even-length palindromes. A short string such as $w = abba$ is a bad choice: its length is 4, and we do not know whether $k \leq 4$. It also does not force $y$ into a homogeneous prefix.

Choose instead

$$
w = a^{k}bba^{k}
$$

Then $w = (a^{k}b)(ba^{k}) = uu^{R}$ with $u = a^{k}b$, so $w \in \text{PalEven}$, and $|w| = 2k + 2 \geq k$.

The first $k$ symbols are all $a$'s, so every legal $y$ is $a^{p}$ for some $p \geq 1$, and $xy$ is still inside that first block of $a$'s.

Pump in with $q = 2$:

$$
xy^{2}z = a^{k+p}bba^{k}
$$

The reverse of that string is $a^{k}bba^{k+p}$. The pumped string starts with $k+p$ $a$'s, so position $k+1$ is still an $a$. The reverse starts with only $k$ $a$'s, so position $k+1$ of the reverse is a $b$. The string is not a palindrome, so $xy^{2}z \notin \text{PalEven}$.

Therefore PalEven is not regular.

### More a's Than b's

Let $L = \{a^{n}b^{m} : n > m\}$. (The exponents are the usual $n, m \geq 0$, with the inequality $n > m$.)

This looks like the regular language $a^{*}b^{*}$, but the extra requirement is a comparison of the two counts, and an FSM cannot keep that comparison for unbounded $n$ and $m$.

Choose a string that is **barely** in $L$:

$$
w = a^{k+1}b^{k}
$$

Then $n = k + 1 > k = m$, so $w \in L$, and $|w| = 2k + 1 \geq k$.

The first $k$ symbols are $a$'s, so $y = a^{p}$ for some $p \geq 1$. Pump **out** with $q = 0$:

$$
xz = a^{k+1-p}b^{k}
$$

Now the number of $a$'s is $k + 1 - p \leq k$, and the number of $b$'s is still $k$, so the $a$ count is no longer strictly bigger than the $b$ count. Hence $xz \notin L$.

Pumping in would add even more $a$'s and keep the string in $L$, which is why $q = 0$ is the useful choice here. Therefore $L$ is not regular.

### A Prime Number of a's

$$
L = \{a^{n} : n \text{ is prime}\} = \{w = a^{n} : n \text{ is prime}\}
$$

Let $w = a^{j}$, where $j$ is a prime number greater than $k + 1$. Then $w \in L$ and $|w| = j \geq k$.

Write $w = xyz$ with $|xy| \leq k$ and $y \neq \epsilon$. Every pumped string is still some $a^{\ell}$, and the Pumping Theorem says each of those lengths is prime:

- $|x| + |z|$ is prime
- $|x| + |y| + |z|$ is prime
- $|x| + 2|y| + |z|$ is prime
- $|x| + 3|y| + |z|$ is prime, and so forth

We have $xy^{q}z \in L$ for any $q$. Choose $q = |x| + |z|$. Then the length of $xy^{q}z$ is

$$
\begin{align*}
|x| + |z| + q|y|
&= |x| + |z| + (|x| + |z|)|y| \\
&= (|x| + |z|)(1 + |y|)
\end{align*}
$$

Both factors are integers greater than 1: $|x| + |z| = |w| - |y| \geq j - k > 1$, and $1 + |y| \geq 2$ because $y \neq \epsilon$. So $(|x| + |z|)(1 + |y|)$ is **not** prime, and $xy^{q}z \notin L$. Contradiction. Therefore $L$ is not regular.

The hypothesis $j > k + 1$ is there so that pumping out still leaves a length bigger than 1. If you only asked $j > k$, then $|x| + |z|$ could theoretically be 1, and 1 is not prime either, but the lecture's choice keeps the product argument clean.

## Using the Pumping Theorem Effectively

To choose $w$:

- Choose a $w$ that is in the part of $L$ that makes it **not** regular. For Bal, PalEven, and $\{a^{n}b^{n}\}$, that is the part where two unbounded counts have to match.
- Choose a $w$ that is only **barely** in $L$. For $\{a^{n}b^{m} : n > m\}$, $w = a^{k+1}b^{k}$ sits right on the edge, so pumping out falls out of the language.
- Choose a $w$ with as **homogeneous** as possible an initial region of length at least $k$. A solid block of $a$'s at the front forces $y$ to be $a^{p}$, so you only have one case to kill.

To choose $q$:

- Try letting $q$ be either $0$ or $2$
- If that doesn't work, analyze $L$ to see if there is some other specific value that will work. The prime-length language needed $q = |x| + |z|$. The next section needs a factorial.

## Using the Closure Properties with Pumping

The two most useful closure properties for this job are:

- Intersection
- Complement

How to use them: assume a language $L$ is regular and then

- Show the intersection with a known regular language is **not** regular
- Show that the complement is not regular

If the assumption produces a language we already proved nonregular, the assumption is false.

### Equal Numbers of a's and b's

$$
L = \{w \in \{a, b\}^{*} : \\\#_{a}(w) = \\\#_{b}(w)\}
$$

If $L$ were regular, then

$$
L' = L \cap a^{*}b^{*} = \{a^{n}b^{n} : n \geq 0\}
$$

would also be regular, because $a^{*}b^{*}$ is regular and regular languages are closed under intersection. But $\{a^{n}b^{n}\}$ is not regular. Therefore $L$ is not regular.

Intersecting with $a^{*}b^{*}$ throws away every mixed string such as $abab$ and leaves only the matched runs, which is the hard part of $L$.

### Unequal Numbers of a's and b's

$$
L = \{a^{i}b^{j} : i, j \geq 0 \text{ and } i \neq j\}
$$

Try to use the Pumping Theorem by letting $w = a^{k+1}b^{k}$. That string is in $L$, but it is a bad choice. The first $k$ symbols are $a$'s, so $y = a^{p}$ with $p \geq 1$. If $p = 1$, then $q = 0$ gives $a^{k}b^{k} \notin L$. But if $p > 1$, $q = 0$ overshoots to fewer $a$'s than $b$'s, and any $q \geq 2$ adds even more $a$'s. No choice of $q$ makes the counts equal, so this $w$ does not work.

A pumping proof that works: let

$$
w = a^{k}b^{k+k!}
$$

Then $w \in L$, because $k \neq k + k!$, and $|w| \geq k$. Every legal $y$ sits in the first $k$ characters, so $y = a^{p}$ for some nonzero $p$ with $p \leq k$.

Let

$$
q = \frac{k!}{p} + 1
$$

that is, pump **in** $k!/p$ extra copies of $y$. The quotient $k!/p$ is an integer because $1 \leq p \leq k$, so $p$ divides $k!$.

The number of $a$'s in the new string is

$$
k + \left(\frac{k!}{p}\right)p = k + k!
$$

and the number of $b$'s is still $k + k!$. So the pumped string is

$$
a^{k+k!}b^{k+k!}
$$

which has equal numbers of $a$'s and $b$'s, and so is not in $L$. Therefore $L$ is not regular.

An easier way uses complement. If $L$ is regular, then so is $\neg L$. Is $\neg L$ regular?

$$
\neg L = A^{n}B^{n} \cup \{\text{out of order}\}
$$

where $A^{n}B^{n}$ means $\{a^{n}b^{n} : n \geq 0\}$, and "out of order" means every string over $\{a, b\}$ that is not of the form $a^{*}b^{*}$.

If $\neg L$ is regular, then so is

$$
L' = \neg L \cap a^{*}b^{*} = \{a^{n}b^{n} : n \geq 0\}
$$

That intersection keeps only the in-order strings that are **not** in $L$, which are exactly the strings with equal counts. $\{a^{n}b^{n}\}$ is not regular, so $\neg L$ is not regular, so $L$ is not regular.

### When Pumping Is Not Enough

$$
L = \{a^{i}b^{j}c^{k} : i, j, k \geq 0 \text{ and } (i \neq 1 \text{ or } j = k)\}
$$

Every string in $L$ of length at least 1 is pumpable. The lecture's choices of $y$:

- If $i = 0$: $y = b$ or $y = c$
- If $i = 1$ or $i > 2$: $y = a$
- If $i = 2$: $y = aa$

Why those choices work:

- If $i = 0$, the string is $b^{j}c^{k}$. Pumping a single $b$ or a single $c$ keeps $i = 0$, and $i \neq 1$, so the pumped string stays in $L$.
- If $i = 1$ **and** $j = k$, pumping one leading $a$ changes $i$ to $0, 2, 3, \ldots$, all of which have $i \neq 1$, so the string stays in $L$ even though $j = k$ is still true.
- If $i > 2$, pumping one $a$ gives $i - 1 \geq 2$ or $i + 1 > 2$, so $i$ stays different from $1$.
- If $i = 2$, pumping a single $a$ **out** would produce $i = 1$. If we also had $j \neq k$, that pumped string would leave $L$. Pumping the block $aa$ instead sends $i$ to $0$ or to $4, 6, \ldots$, and $i \neq 1$ still holds.

So the Pumping Theorem cannot be used to prove that $L$ is not regular. Pumping is a property every regular language has. A language can have that property and still fail to be regular.

The closure theorems help. Suppose we guarantee that $i = 1$. If $L$ is regular, then so is

$$
L' = L \cap ab^{*}c^{*}
$$

because $ab^{*}c^{*}$ is regular. Intersecting forces $i = 1$, so the condition $(i \neq 1 \text{ or } j = k)$ collapses to $j = k$:

$$
L' = \{ab^{j}c^{k} : j, k \geq 0 \text{ and } j = k\} = \{ab^{n}c^{n} : n \geq 0\}
$$

Now use the Pumping Theorem to show that $L'$ is not regular.

Assume $L'$ is regular, and let $k$ be the pumping length. Choose

$$
w = ab^{k}c^{k}
$$

Then $w \in L'$ and $|w| = 2k + 1 \geq k$.

Any legal split has $|xy| \leq k$, so $xy$ is a prefix of $ab^{k-1}$ when $k \geq 1$. There are two cases.

**Case 1:** $y$ contains the leading $a$. Pump out with $q = 0$. Then $xz$ does not start with $a$, so $xz \notin L'$.

**Case 2:** $y$ is a nonempty block of $b$'s, so $y = b^{p}$ with $p \geq 1$. Pump in with $q = 2$:

$$
xy^{2}z = ab^{k+p}c^{k}
$$

Now the number of $b$'s is not equal to the number of $c$'s, so $xy^{2}z \notin L'$.

Every legal $y$ pumps out of $L'$. Therefore $L'$ is not regular. If $L$ were regular, $L'$ would be regular. Contradiction. Therefore $L$ is not regular.

> [!NOTE]
> The Pumping Theorem is a one-way test. If some long string cannot be pumped, $L$ is not regular. If every long string can be pumped, $L$ might still be nonregular, and that is exactly what happens for $\{a^{i}b^{j}c^{k} : i \neq 1 \text{ or } j = k\}$.
