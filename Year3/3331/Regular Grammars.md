# Regular Grammars

## Grammars

- Grammars are **rewriting systems** that produce strings
- **Non-terminals** do the work. The lecture writes them in upper case
- **Terminals** form the final strings. The lecture writes them in lower case

E.g.

1. $S \rightarrow Sa$
2. $S \rightarrow \epsilon$

$S$ is the non-terminal and $a$ is the terminal.

A **grammar** $G$ is a quadruple $(V, \Sigma, R, S)$:

- $V$ is the rule alphabet, which contains the non-terminals and the terminals
- $\Sigma$, the set of terminals, is a subset of $V$
- $R$ is a finite set of **rules** of the form $X \rightarrow Y$, with $X, Y \in V^{*}$. $X$ can be rewritten as $Y$
- $S \in V - \Sigma$ is the **start symbol**

### How to Derive Strings

Start with $S$ and apply rules, rewriting the left-hand side by the right-hand side, until only terminals remain.

$$
S \overset{1}{\Rightarrow} Sa \overset{1}{\Rightarrow} Saa \overset{1}{\Rightarrow} Saaa \overset{2}{\Rightarrow} aaa
$$

## Regular Grammars

In a **regular grammar**, every rule in $R$ must:

- have a left-hand side that is a single non-terminal
- have a right-hand side that is:
	- $\epsilon$, or
	- a single terminal, or
	- a single terminal followed by a single non-terminal

Legal: $S \rightarrow a$, $S \rightarrow \epsilon$, and $T \rightarrow aS$

Not legal: $S \rightarrow aSa$ and $aSa \rightarrow T$

The **language** defined by a grammar is the set of all terminal strings that can be obtained by starting from $S$ and applying the rules.

## Regular Grammar Example

For $L = \{w \in \{a, b\}^{*} : |w| \text{ is even}\}$:

```text
S → ε | aT | bT
T → a | b | aS | bS
```

![RegularGrammarExample](assets/RegularGrammarExample.png)

$S \rightarrow \epsilon$ is in the grammar because the empty string has length 0, which is even.

An FSM transition from state $S$ to state $T$ on $a$ becomes the grammar rule $S \rightarrow aT$.

$T \rightarrow a$ and $T \rightarrow b$ exist because $T$ means the string so far has odd length, and one more $a$ or $b$ finishes an even-length string. State $S$ is accepting, so after an even-length string the grammar can stop with $S \rightarrow \epsilon$. Reading another $a$ or $b$ from $S$ goes to $T$ instead, which is why the grammar has $S \rightarrow aT$ and $S \rightarrow bT$ rather than $S \rightarrow a$ and $S \rightarrow b$.

## Regular Languages and Regular Grammars

**Theorem:** The class of languages that can be defined with regular grammars is exactly the regular languages.

**Proof:** By two constructions.

### Regular Grammar to FSM

`grammartofsm`($G = (V, \Sigma, R, S)$) builds an NDFSM $M$:

1. Create in $M$ a separate state for each non-terminal in $V$
2. The start state is the state corresponding to $S$
3. If any rule in $R$ has the form $X \rightarrow a$ for some $a \in \Sigma$, create a new state labelled $\\\#$
4. For each rule of the form $X \rightarrow aY$, add a transition from $X$ to $Y$ labelled $a$
5. For each rule of the form $X \rightarrow a$, add a transition from $X$ to $\\\#$ labelled $a$
6. For each rule of the form $X \rightarrow \epsilon$, mark state $X$ as accepting
7. Mark state $\\\#$ as accepting

The result can be nondeterministic. Rules $S \rightarrow aS$ and $S \rightarrow aB$ both leave $S$ on $a$, so $M$ can stay in $S$ or move to $B$.

### FSM to Regular Grammar

The other direction is similar. Each state becomes a non-terminal. A transition $q \xrightarrow{a} p$ becomes the rule $q \rightarrow ap$. An accepting state $q$ also gets the rule $q \rightarrow \epsilon$. The state for the start state becomes the start symbol. Optionally, a transition $q \xrightarrow{a} p$ into an accepting state $p$ can also be written as $q \rightarrow a$.

## Strings that End with aaaa

$$
L = \{w \in \{a, b\}^{*} : w \text{ ends with the pattern } aaaa\}
$$

Grammar:

$$
\begin{align*}
S &\rightarrow aS \\
S &\rightarrow bS \\
S &\rightarrow aB \\
B &\rightarrow aC \\
C &\rightarrow aD \\
D &\rightarrow a
\end{align*}
$$

![StringsThatEndWithAAAA](assets/StringsThatEndWithAAAA.png)

`grammartofsm` makes a state for $S$, $B$, $C$, and $D$, plus the extra accepting state $\\\#$ because $D \rightarrow a$. From $S$, an $a$ can either stay in $S$ or start the suffix in $B$. $S \rightarrow bS$ is the $b$ loop on the start state. There are no $b$ edges out of $B$, $C$, or $D$, so a $b$ in the middle of a candidate suffix kills that path. The path that stayed in $S$ can still start a new guess on a later $a$.

## One Character Missing

![OneCharacterMissingExample](assets/OneCharacterMissingExample.png)

This grammar is over $\{a, b, c\}$. $S$ can start a string that never uses one of the three letters:

- $A$ never reads $a$, so strings that reach $A$ are missing $a$
- $B$ never reads $b$
- $C$ never reads $c$

$S$, $A$, $B$, and $C$ all have $\epsilon$ rules, so all four states are accepting. The empty string is missing every character.

## Conversions

![CompleteConversionMap](assets/CompleteConversionMap.png)

Regular grammars and NDFSMs convert into each other, as `grammartofsm` just showed. Thompson's construction turns a regular expression into an NDFSM, and ripping states turns an NDFSM back into a regular expression.

Subset construction turns an NDFSM into a DFSM, and the $\equiv$ relation minimizes that DFSM. A minimal DFSM can also be built straight from a regular language using the equivalence classes of $\approx_L$. Those steps are in [Finite State Machines](Finite%20State%20Machines.md) and [State Minimization](State%20Minimization.md).
