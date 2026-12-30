# Decision Procedures for Context-Free Languages

For regular languages, [Decision Procedures for Regular Languages](Decision%20Procedures%20for%20Regular%20Languages.md) gave algorithms that always halt with a yes or no answer. For context-free languages (CFLs), you can still decide membership, emptiness, and whether a language is infinite. Many other questions, such as whether two CFLs are equal, have no algorithm at all.

## Membership

The **membership** question: given a context-free language $L$ and a string $w$, is $w \in L$? Parsing is a special case of this, where you also want the parse tree.

There are two obvious ways to try answering it, and both can run forever.

### Trying Derivations in a Grammar

If $L$ is context-free, some context-free grammar $G$ generates it. You could try derivations in $G$ and see whether any of them produces $w$.

Take the grammar $S \to ST \mid a$ and try to derive $aaa$. A search that keeps applying the first rule does this:

$$
S \Rightarrow ST \Rightarrow STT \Rightarrow STTT \Rightarrow \cdots
$$

The sentential form keeps growing and never reaches a string of terminals, so the search never stops.

### Running a PDA

If $L$ is context-free, some PDA $M$ accepts it. You could run $M$ on $w$.

![NonHaltingPDA](assets/NonHaltingPDA.png)

Each edge is labeled input/pop/push. Between states 1 and 2, both transitions read nothing, pop nothing, and push an $a$.

$M$ can bounce between 1 and 2 forever, pushing $a$'s onto the stack without consuming any input. A simulation that follows that cycle never halts.

The fix is to put the grammar into a restricted form where you know ahead of time exactly how long a derivation of $w$ must be.

## Chomsky Normal Form

A grammar is in **Chomsky normal form** (CNF) when every rule has one of these two forms:

- $X \to a$, where $a \in \Sigma$ (a single terminal)
- $X \to BC$, where $B$ and $C$ are elements of $V - \Sigma$ (exactly two nonterminals)

> [!IMPORTANT]
> This definition allows no $\epsilon$-rules, so a grammar in Chomsky normal form cannot derive $\epsilon$.

CNF has two advantages:

- Parsers can use binary trees, since each nonterminal splits into at most two children.
- The exact length of a derivation is known from the length of the string.

![ChomskyNormalFormFullParseTree](assets/ChomskyNormalFormFullParseTree.png)

This tree derives $aabbb$. It uses 4 branching rules ($X \to BC$) and 5 rules that produce a terminal ($X \to a$), for 9 steps in total.

The same count works for any string $w$ with $|w| \geq 1$:

- You start with one nonterminal, $S$, and need $|w|$ of them, one per terminal. Each $X \to BC$ step adds one nonterminal, so you need $|w| - 1$ of those steps.
- Each of those nonterminals then becomes a terminal, which takes $|w|$ steps of the form $X \to a$.

$$
(|w| - 1) + |w| = 2 \cdot |w| - 1
$$

For $aabbb$, $|w| = 5$ and $2 \cdot 5 - 1 = 9$.

## Converting to Chomsky Normal Form

**Theorem:** For any context-free grammar $G$, there exists a context-free grammar $G'$ in Chomsky normal form such that $L(G') = L(G) - \{\epsilon\}$. If $G$ generates $\epsilon$, you handle that case separately.

The conversion has four steps, in this order:

1. Remove all $\epsilon$-rules with `removeEps`. This is the same algorithm used when reducing ambiguity in [Context-Free Grammars](Context-Free%20Grammars.md).
2. Remove all unit productions (rules of the form $A \to B$).
3. Remove all rules whose right-hand side has length greater than 1 and includes a terminal, such as $A \to aB$ or $A \to BaC$.
4. Remove all rules whose right-hand side has length greater than 2, such as $A \to BCDE$.

The order matters. Removing $\epsilon$-rules can create unit productions, so `removeEps` goes first. Removing mixed rules leaves only nonterminals on long right-hand sides, so the last step can split them into pairs.

### Removing Epsilon Productions

A variable $R$ is **nullable** if $R \Rightarrow^{*} \epsilon$. To find the set $N$ of nullable variables, start with every $X$ that has a rule $X \to \epsilon$. Then keep adding any $X$ that has a rule whose right-hand side is made up only of nullable variables, until nothing changes.

A rule is **modifiable** iff it has the form

$$
P \to \alpha R \beta, \quad \text{for some nullable } R, \quad P \neq \alpha\beta \neq \epsilon
$$

Here $\alpha$ and $\beta$ are the parts of the right-hand side before and after $R$. If $R$ can disappear, then $P \Rightarrow \alpha R \beta \Rightarrow^{*} \alpha\beta$ is possible. Adding $P \to \alpha\beta$ simulates $R$ being gone. The two conditions skip useless results: $P \to P$ does nothing, and $P \to \epsilon$ is the kind of rule you are removing.

`removeEps(G: cfg)` =

1. Let $G' = G$.
2. Find the set $N$ of nullable variables in $G'$.
3. For each modifiable rule $P \to \alpha R \beta$ of $G'$, including rules added in this step, add the rule $P \to \alpha\beta$ to $G'$.
4. Delete from $G'$ all rules of the form $X \to \epsilon$.
5. Return $G'$.

Including the newly added rules is what lets you drop several nullable variables from the same right-hand side. The result satisfies $L(G') = L(G) - \{\epsilon\}$.

**Example.** This grammar will be carried through all four steps:

$$
\begin{aligned}
S &\to aACa \\
A &\to B \mid a \\
B &\to C \mid c \\
C &\to cC \mid \epsilon
\end{aligned}
$$

Find the nullable variables:

1. $C$ is nullable because $C \to \epsilon$.
2. $B$ is nullable because $B \to C$.
3. $A$ is nullable because $A \to B$.

$S$ is not nullable, since its only right-hand side contains terminals. So $N = \{A, B, C\}$.

Now add the rules:

- From $S \to aACa$, drop $C$ to get $S \to aAa$ and drop $A$ to get $S \to aCa$. Dropping the remaining variable from either of those gives $S \to aa$.
- From $C \to cC$, drop $C$ to get $C \to c$.
- $A \to B$ and $B \to C$ are not modifiable, because dropping the variable would leave $\epsilon$.

Finally delete $C \to \epsilon$:

$$
\begin{aligned}
S &\to aACa \mid aAa \mid aCa \mid aa \\
A &\to B \mid a \\
B &\to C \mid c \\
C &\to cC \mid c
\end{aligned}
$$

### Removing Unit Productions

A **unit production** is a rule $A \to B$ whose right-hand side is a single nonterminal. To remove $X \to Y$, look at every rule $Y \to \beta$ and let $X$ go straight there with $X \to \beta$.

`removeUnits(G)` =

1. Let $G' = G$.
2. Until no unit productions remain in $G'$ do:
   1. Choose some unit production $X \to Y$.
   2. Remove it from $G'$.
   3. Consider only rules that still remain. For every rule $Y \to \beta$, where $\beta \in V^{*}$, add to $G'$ the rule $X \to \beta$ unless it is a rule that has already been removed once.
3. Return $G'$.

A newly added rule can itself be a unit production, and the loop removes it later. Refusing to re-add a rule that was already removed keeps the loop from running forever on a cycle such as $X \to Y$ and $Y \to X$.

**Example**, continuing from the output of `removeEps`:

1. Remove $A \to B$. Add $A \to C \mid c$.
2. Remove $B \to C$. Add $B \to cC$. ($B \to c$ is already there.)
3. Remove $A \to C$. Add $A \to cC$. ($A \to c$ is already there.)

`removeUnits` returns:

$$
\begin{aligned}
S &\to aACa \mid aAa \mid aCa \mid aa \\
A &\to a \mid c \mid cC \\
B &\to c \mid cC \\
C &\to cC \mid c
\end{aligned}
$$

Nothing derives $B$ anymore. Its rules stay in the grammar, which does no harm.

### Removing Mixed Rules

A **mixed rule** has a right-hand side longer than one symbol that contains a terminal. You hide each such terminal behind a new nonterminal.

`removeMixed(G)` =

1. Let $G' = G$.
2. Create a new nonterminal $T_a$ for each terminal $a$ in $\Sigma$.
3. Modify each rule whose right-hand side has length greater than 1 and that contains a terminal symbol by substituting $T_a$ for each occurrence of the terminal $a$.
4. Add to $G'$, for each $T_a$, the rule $T_a \to a$.
5. Return $G'$.

For example, replace $A \to abB$ with these three rules:

$$
\begin{aligned}
A &\to T_a T_b B \\
T_a &\to a \\
T_b &\to b
\end{aligned}
$$

You still get the same result: $A \Rightarrow T_a T_b B \Rightarrow a T_b B \Rightarrow abB$.

**Example**, continuing from the output of `removeUnits`. Rules like $A \to a$ and $B \to c$ are already in CNF, so leave them alone. Only the longer right-hand sides change. `removeMixed` returns:

$$
\begin{aligned}
S &\to T_a A C T_a \mid T_a A T_a \mid T_a C T_a \mid T_a T_a \\
A &\to a \mid c \mid T_c C \\
B &\to c \mid T_c C \\
C &\to T_c C \mid c \\
T_a &\to a \\
T_c &\to c
\end{aligned}
$$

### Removing Long Rules

A **long rule** has more than two symbols on its right-hand side. Break it into a chain of binary rules. For example, replace $A \to BCD$ with $A \to BX$ and $X \to CD$, where $X$ is a new nonterminal.

`removeLong(G)` =

1. Let $G' = G$.
2. For each rule $r$ of the form $A \to N_1 N_2 N_3 N_4 \ldots N_n$ with $n > 2$, create new nonterminals $M_2, M_3, \ldots, M_{n-1}$.
3. Replace $r$ with the rule $A \to N_1 M_2$.
4. Add the rules $M_2 \to N_2 M_3$, $M_3 \to N_3 M_4$, $\ldots$, $M_{n-1} \to N_{n-1} N_n$.
5. Return $G'$.

Each $M_i$ stands for the rest of the right-hand side, $N_i \ldots N_n$. A right-hand side of length $n$ needs $n - 2$ new nonterminals, and each long rule gets its own.

**Example**, continuing from the output of `removeMixed`. Only three rules are long. Here the new nonterminals are named $S_1$ through $S_4$:

| Long rule | Replacement rules |
| --- | --- |
| $S \to T_a A C T_a$ | $S \to T_a S_1$, $S_1 \to A S_2$, $S_2 \to C T_a$ |
| $S \to T_a A T_a$ | $S \to T_a S_3$, $S_3 \to A T_a$ |
| $S \to T_a C T_a$ | $S \to T_a S_4$, $S_4 \to C T_a$ |

`removeLong` returns this grammar, which is in Chomsky normal form:

$$
\begin{aligned}
S &\to T_a S_1 \mid T_a S_3 \mid T_a S_4 \mid T_a T_a \\
S_1 &\to A S_2 \\
S_2 &\to C T_a \\
S_3 &\to A T_a \\
S_4 &\to C T_a \\
A &\to a \mid c \mid T_c C \\
B &\to c \mid T_c C \\
C &\to T_c C \mid c \\
T_a &\to a \\
T_c &\to c
\end{aligned}
$$

## Deciding Membership Using a Grammar

With a fixed derivation length, trying every derivation becomes a finite search.

`decideCFLusingGrammar(L: CFL, w: string)` =

1. If given a PDA $M$, build $G$ so that $L(G) = L(M)$.
2. If $w = \epsilon$ then if $S_G$ is nullable then accept, else reject.
3. If $w \neq \epsilon$ then:
   1. Construct $G'$ in Chomsky normal form such that $L(G') = L(G) - \{\epsilon\}$.
   2. If $G'$ derives $w$, it does so in $2 \cdot |w| - 1$ steps. Try all derivations in $G'$ of $2 \cdot |w| - 1$ steps. If one of them derives $w$, accept. Otherwise reject.

Step 2 checks the empty string on the original grammar, because the conversion drops it. $S_G$ is the start symbol of $G$, and $\epsilon \in L(G)$ exactly when $S_G \Rightarrow^{*} \epsilon$.

Step 3 always halts. $G'$ has finitely many rules, so there are only finitely many derivations of any fixed length. This brute-force search is slow, but it proves that membership is decidable.

**Example** with the grammar from above:

- $w = \epsilon$: $S$ is not nullable, so reject.
- $w = aca$: $|w| = 3$, so try derivations of $2 \cdot 3 - 1 = 5$ steps. One of them works, so accept:

$$
S \Rightarrow T_a S_4 \Rightarrow a S_4 \Rightarrow a C T_a \Rightarrow a c T_a \Rightarrow aca
$$

- $w = ca$: no derivation of 3 steps produces it, so reject.

## Emptiness

Given a context-free language $L$, is $L = \emptyset$?

A nonterminal is **productive** if it can derive some string of terminals (including $\epsilon$). `removeunproductive(G)` deletes every nonterminal that cannot, along with every rule that mentions one. It works bottom-up:

1. Mark as productive every nonterminal that has a rule whose right-hand side contains only terminals (or is $\epsilon$).
2. Keep marking any nonterminal that has a rule whose right-hand side contains only terminals and already-marked nonterminals, until nothing changes.
3. Remove all unmarked nonterminals and every rule that uses one.

`decideCFLempty(G: context-free grammar)` =

1. Let $G' = $ `removeunproductive(G)`.
2. If $S$ is not present in $G'$ then return True, else return False.

If $S$ was removed, $S$ cannot derive any terminal string, so the language is empty. If $S$ survived, it derives at least one string.

For example, in $S \to aA$ and $A \to bS$, neither nonterminal is ever marked. Both are removed, $S$ is gone, and `decideCFLempty` returns True. Add the rule $A \to b$ and $A$ becomes productive, then $S$ does too, so the answer is False.

## Finiteness

Given a context-free language $L$, is $L$ infinite? The approach is the same as the simulation approach for regular languages: check every string in a bounded window of lengths.

### The Pumping Length

$k$ is the pumping length from the context-free pumping theorem in [Context-Free or Not](Context-Free%20or%20Not.md). Any $w \in L$ with $|w| \geq k$ can be written as $w = uvxyz$ with $vy \neq \epsilon$, $|vxy| \leq k$, and $uv^q xy^q z \in L$ for every $q \geq 0$.

You can compute $k$ from the grammar. If $G$ has $n$ nonterminals and branching factor $b$ (the length of its longest right-hand side), then $k = b^{n+1}$.

### The Procedure

`decideCFLinfinite(G: context-free grammar)` =

1. Lexicographically enumerate all strings in $\Sigma^{*}$ of length greater than $k$ and less than or equal to $2k$.
2. If, for any such string $w$, `decideCFL(L, w)` returns True then return True. $L$ is infinite.
3. If, for all such strings $w$, `decideCFL(L, w)` returns False then return False. $L$ is not infinite.

Here $L = L(G)$, and `decideCFL` is a membership procedure such as `decideCFLusingGrammar`.

Why the window $k < |w| \leq 2k$ is enough:

- **A string in the window means $L$ is infinite.** That string is longer than $k$, so it can be pumped. Pumping $vy$ in again and again gives infinitely many longer strings in $L$.
- **An infinite $L$ has some string in the window.** Take a shortest string in $L$ that is longer than $k$. Suppose it were longer than $2k$. Pumping $vy$ out removes between 1 and $k$ symbols, which leaves a shorter string in $L$ that is still longer than $k$. That contradicts the choice of the shortest one, so its length must be at most $2k$.

### A Second Emptiness Test

`decideCFLempty2(G: context-free grammar)` uses the same idea to decide whether $L = \emptyset$:

1. Check for strings of length up to $k$.
2. If `decideCFL(L, w)` returns True for any such $w$, return False. Otherwise return True.

If $L$ is nonempty, take a shortest string in it. That string cannot be pumpable, because pumping $vy$ out would give an even shorter one. So its length is less than $k$, and checking up to $k$ finds it.

## Undecidable Questions About CFLs

Membership, emptiness, and infiniteness are decidable for CFLs. The following questions are **undecidable**, meaning no algorithm can answer them correctly for every input:

- Is $L = \Sigma^{*}$?
- Is the complement of $L$ context-free?
- Is $L$ regular?
- Is $L_1 = L_2$?
- Is $L_1 \subseteq L_2$?
- Is $L_1 \cap L_2 = \emptyset$?
- Is $L$ inherently ambiguous? (Is every grammar for $L$ ambiguous?)
- Is $G$ ambiguous? (Does some string have more than one parse tree in $G$?)

Several of these were decidable for regular languages. The tricks used there relied on complement and intersection, and context-free languages are not closed under either operation. You will see how to prove questions like these undecidable in [Undecidable Languages Beyond Turing Machines](Undecidable%20Languages%20Beyond%20Turing%20Machines.md).
