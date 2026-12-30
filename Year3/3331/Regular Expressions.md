# Regular Expressions

A [finite state machine](Finite%20State%20Machines.md) describes a regular language by accepting its strings. A **regular expression** describes the same kind of language as a short string, a pattern that says which strings belong to the language. The language that a regular expression defines is written $L$.

## Defining Regular Expressions

The regular expressions over an alphabet $\Sigma$ are all and only the strings that can be obtained as follows:

1. $\emptyset$ is a regular expression
2. $\epsilon$ is a regular expression
3. Every element $a \in \Sigma$ is a regular expression
4. If $\alpha$ and $\beta$ are regular expressions, then so is $\alpha\beta$ (concatenation)
5. If $\alpha$ and $\beta$ are regular expressions, then so is $\alpha \cup \beta$ (union)
6. If $\alpha$ is a regular expression, then so is $\alpha^{*}$ (Kleene star)
7. If $\alpha$ is a regular expression, then so is $\alpha^{+}$
8. If $\alpha$ is a regular expression, then so is $(\alpha)$

Rules 2 and 7 are conveniences. $\epsilon$ can be written as $\emptyset^{*}$, and $\alpha^{+}$ can be written as $\alpha\alpha^{*}$.

Union is sometimes written with $+$ or `|` instead of $\cup$, so $\alpha + \beta$ can mean $\alpha \cup \beta$. In that notation $+$ sits between two expressions. The $+$ in rule 7 comes after a single expression.

If $\Sigma = \{a, b\}$, all of these are regular expressions:

- $\emptyset$
- $\epsilon$
- $a$
- $(a \cup b)^{*}$
- $abba \cup \epsilon$

The last two are built from the bottom up. For $(a \cup b)^{*}$, start with $a$ and $b$, combine them into $a \cup b$, wrap that as $(a \cup b)$, and then add the star.

## Regular Expressions Define Languages

So far a regular expression is only a string. Its **semantic interpretation** is the **language** $L(\alpha)$ that the regular expression $\alpha$ expresses:

1. $L(\emptyset) = \emptyset$
2. $L(\epsilon) = \{\epsilon\}$
3. $L(c) = \{c\}$, where $c \in \Sigma$
4. $L(\alpha\beta) = L(\alpha)L(\beta)$
5. $L(\alpha \cup \beta) = L(\alpha) \cup L(\beta)$
6. $L(\alpha^{*}) = (L(\alpha))^{*}$
7. $L(\alpha^{+}) = L(\alpha\alpha^{*}) = L(\alpha)(L(\alpha))^{*}$
8. $L((\alpha)) = L(\alpha)$

The same symbols appear on both sides with different jobs. On the left, $\cup$ and $*$ are characters in a regular expression. On the right, they are operations on sets of strings.

- $\emptyset$ is the empty language, with no strings in it. $\{\epsilon\}$ is a language with exactly one string, the empty string.
- $L(\alpha)L(\beta)$ is the set of all strings $xy$ with $x \in L(\alpha)$ and $y \in L(\beta)$.
- $\alpha^{*}$ means zero or more repetitions, and $\alpha^{+}$ means one or more. If $L(\alpha) = \emptyset$, then $L(\alpha^{+}) = \emptyset$ too. Otherwise $L(\alpha^{+})$ is every string formed by concatenating one or more strings drawn from $L(\alpha)$.

### From Expression to Language

To work out $L((a \cup b)^{*}b)$, apply the rules from the outside in:

$$
\begin{aligned}
L((a \cup b)^{*}b) &= L((a \cup b)^{*})\,L(b) \\
&= (L((a \cup b)))^{*}\,L(b) \\
&= (L(a) \cup L(b))^{*}\,L(b) \\
&= (\{a\} \cup \{b\})^{*}\,\{b\} \\
&= \{a, b\}^{*}\{b\}
\end{aligned}
$$

This is every string over $\{a, b\}$ that ends in $b$.

More examples:

$$
L(a^{*}b^{*}) = L(a^{*})L(b^{*}) = \{a\}^{*}\{b\}^{*} = \{a^{n}b^{m} : n, m \geq 0\}
$$

Any number of $a$'s followed by any number of $b$'s.

$$
L((a \cup b)^{*}) = \{a, b\}^{*}
$$

Every string over $\{a, b\}$, including $\epsilon$.

$$
L((a \cup b)^{*}a^{*}b^{*}) = \{a, b\}^{*}
$$

The extra $a^{*}b^{*}$ adds nothing new. Both stars can contribute $\epsilon$, so the $(a \cup b)^{*}$ part alone already covers every string.

$$
L((a \cup b)^{*}abba(a \cup b)^{*}) = \{w \in \{a, b\}^{*} : w \text{ contains } abba\}
$$

Anything can come before and after $abba$.

### From Language to Expression

Now go the other way: given a language, write a regular expression for it.

**Even length.**

$$
L = \{w \in \{a, b\}^{*} : \lvert w \rvert \text{ is even}\}
$$

An even-length string is some number of two-symbol blocks. In set notation,

$$
L = (\{aa\} \cup \{ab\} \cup \{ba\} \cup \{bb\})^{*} = (\{a, b\}\{a, b\})^{*}
$$

Either form translates directly:

$$
(aa \cup ab \cup ba \cup bb)^{*} \qquad \text{or} \qquad ((a \cup b)(a \cup b))^{*}
$$

Zero repetitions gives $\epsilon$, which has even length 0. One language can have many correct regular expressions.

**Odd number of $a$'s.**

$$
L = \{w \in \{a, b\}^{*} : w \text{ contains an odd number of } a\text{'s}\}
$$

An odd number is $1 + 2k$ for some $k \geq 0$. Write one $a$ on its own and repeat a block that holds exactly two $a$'s. Put $b^{*}$ everywhere, since $b$'s don't affect the count:

$$
b^{*}ab^{*}(ab^{*}ab^{*})^{*} \qquad \text{or} \qquad b^{*}(ab^{*}ab^{*})^{*}ab^{*}
$$

### More Examples

$$
L((aa^{*}) \cup \epsilon) = \{a\}^{+}\cup\{\epsilon\} = \{a\}^{*}
$$

One or more $a$'s, or the empty string, is the same as zero or more $a$'s.

$$
L((a \cup \epsilon)^{*}) = \{a, \epsilon\}^{*} = \{a\}^{*}
$$

Adding $\epsilon$ inside a star changes nothing.

**No more than one $b$.**

$$
L = \{w \in \{a, b\}^{*} : \text{there is no more than one } b \text{ in } w\}
$$

Split into the case with no $b$ and the case with exactly one:

$$
a^{*} \cup a^{*}ba^{*}
$$

Factoring out the shared $a^{*}$ gives the shorter $a^{*}(b \cup \epsilon)a^{*}$.

**No two consecutive letters the same.**

$$
L = \{w \in \{a, b\}^{*} : \text{no two consecutive letters in } w \text{ are the same}\}
$$

These are alternating strings like $abab\ldots$ and $baba\ldots$. Repeat the block $ba$, and allow an optional $a$ in front and an optional $b$ at the end:

$$
(\epsilon \cup a)(ba)^{*}(b \cup \epsilon)
$$

Every piece can be $\epsilon$, so the empty string is included. The four choices of the optional ends cover all combinations:

| Front | End | Strings |
| --- | --- | --- |
| $\epsilon$ | $\epsilon$ | $\epsilon$, $ba$, $baba$, ... |
| $a$ | $\epsilon$ | $a$, $aba$, $ababa$, ... |
| $\epsilon$ | $b$ | $b$, $bab$, $babab$, ... |
| $a$ | $b$ | $ab$, $abab$, $ababab$, ... |

## Operator Precedence

Regular expressions group their operators the same way arithmetic does:

| Precedence | Regular expressions | Arithmetic expressions |
| --- | --- | --- |
| Highest | Kleene star | Exponentiation |
| Middle | Concatenation | Multiplication |
| Lowest | Union | Addition |

![OperatorPrecedenceInRegularExpressions](assets/OperatorPrecedenceInRegularExpressions.png)

In the tree for $ab^{*} \cup cd^{*}$, each star applies only to the symbol right before it, and union sits at the root. So the expression reads as $(a(b^{*})) \cup (c(d^{*}))$, just as $xy^{2} + ij^{2}$ reads as $(x(y^{2})) + (i(j^{2}))$.

### The Details Matter

Moving parentheses or stars changes the language.

$$
a^{*} \cup b^{*} \neq (a \cup b)^{*}
$$

$a^{*} \cup b^{*}$ allows only strings made of a single repeated symbol, like $aaa$ or $bb$. $(a \cup b)^{*}$ also allows mixed strings like $ab$.

$$
(ab)^{*} \neq a^{*}b^{*}
$$

$(ab)^{*}$ repeats the pair $ab$, giving $\epsilon, ab, abab, \ldots$. $a^{*}b^{*}$ puts all the $a$'s before all the $b$'s, so it allows $aab$ and rules out $abab$.

Small changes in a language's description matter too.

$$
L_1 = \{w \in \{a, b\}^{*} : \text{every } a \text{ is immediately followed by a } b\}
$$

**Regular expression for $L_1$:** glue each $a$ to the $b$ that must follow it.

$$
(b^{*}abb^{*})^{*} \qquad \text{or} \qquad (b \cup ab)^{*}
$$

**FSM for $L_1$:** two states are enough. The start state $q_0$ is accepting. The state $q_1$ remembers that the last symbol was an $a$ still waiting for its $b$.

| State | On $a$ | On $b$ | Accepting |
| --- | --- | --- | --- |
| $q_0$ | $q_1$ | $q_0$ | Yes |
| $q_1$ | dead state | $q_0$ | No |

$$
L_2 = \{w \in \{a, b\}^{*} : \text{every } a \text{ has a matching } b \text{ somewhere}\}
$$

**Neither a regular expression nor an FSM is possible for $L_2$.** Matching each $a$ with a $b$ anywhere means keeping count of an unbounded number of symbols, and an FSM has only finitely many states. [Regular or Not](Regular%20or%20Not.md) shows how to prove that.

## Kleene's Theorem

Finite state machines and regular expressions define the same class of languages.

**Theorem 6.3 (Kleene's theorem):** The class of languages that can be defined with regular expressions is exactly the class of regular languages.

The proof has two directions, and each one is a construction:

1. For every regular expression there is a corresponding FSM
2. For every FSM there is a corresponding regular expression

## Regular Expression to FSM

**Thompson's construction** turns any regular expression into an NDFSM. It is simpler than the construction in the textbook. Every NDFSM it builds has:

- a starting state with no incoming edges
- exactly one accepting state, with no outgoing edges

Keeping every machine in that shape means any machine can be plugged into a bigger one. The construction follows the definition of regular expressions by **structural induction**: build machines for the basic expressions, then combine them for each operator.

### Basic Blocks

![BasicBlock1](assets/BasicBlock1.png)

For $\emptyset$, nothing connects the start state to the accepting state, so no string is accepted. For a single symbol $a \in \Sigma$, one transition labelled $a$ connects them. The machine for $\epsilon$ has the same shape with an $\epsilon$ transition.

### Concatenation

For $\alpha = \beta\gamma$, connect the accepting state of $\beta$'s machine to the start state of $\gamma$'s machine with an $\epsilon$ transition.

![ConcatenationBlock](assets/ConcatenationBlock.png)

The old accepting state of $\beta$ stops being accepting. The handwritten alternative merges that state with the start of $\gamma$ and skips the extra $\epsilon$ transition.

### Union

For $\alpha = \beta \cup \gamma$, put the two machines in parallel.

![UnionBlock](assets/UnionBlock.png)

A new start state branches on $\epsilon$ into either machine, and both machines exit on $\epsilon$ into one new accepting state.

### Kleene Star

For $\alpha = \beta^{*}$, the machine has to allow $\epsilon$, $\beta$, $\beta\beta$, and so on.

![KleeneStarBlock](assets/KleeneStarBlock.png)

The bottom $\epsilon$ edge skips $\beta$ entirely, and the top $\epsilon$ edge loops back for another repetition. The new start and accepting states keep those loops off the outside of the machine, so it still has no incoming edges at the start and no outgoing edges at the end.

### Example: Building a Machine Bottom Up

Build the NDFSM for $\alpha = (aa \cup b)^{*}$:

1. Build the basic blocks for $a$, a second $a$, and $b$
2. Concatenate the two $a$ blocks to get $aa$
3. Take the union of $aa$ and $b$ to get $aa \cup b$
4. Wrap that union in the Kleene star construction

![RegularExpressionToNDFSM](assets/RegularExpressionToNDFSM.png)

Each step's pieces are still visible in the finished machine. The result has plenty of extra states and $\epsilon$ edges, which you can clean up by converting to a DFSM and [minimizing](State%20Minimization.md).

## FSM to Regular Expression

The other direction of Kleene's theorem is also a construction. The key idea is to let arbitrary regular expressions label the transitions of an FSM. Then you **rip out** states one at a time and rewrite the remaining transitions so the machine still accepts the same strings.

![RipOutStateExample](assets/RipOutStateExample.png)

To get from $q_1$ to $q_3$, $M$ reads an $a$, any number of $b$'s, and another $a$. After $q_2$ is ripped out, a single transition labelled $ab^{*}a$ does the same job.

### The Heuristic Algorithm

`fsmtoregexheuristic`($M$: FSM) =

1. Remove unreachable states from $M$
2. If $M$ has no accepting states, then return $\emptyset$
3. If the start state of $M$ is part of a loop, create a new start state $s$ and connect $s$ to $M$'s start state via an $\epsilon$ transition
4. If $M$ has more than one accepting state, or there are any transitions out of any of them, create a new accepting state and connect each of $M$'s accepting states to it via an $\epsilon$ transition. The old accepting states no longer accept
5. If $M$ has only one state, then return $\epsilon$
6. Until only the start state and the accepting state remain, do:
   1. Select $rip$ (not $s$ or an accepting state)
   2. Remove $rip$ from $M$
   3. Modify the transitions among the remaining states so $M$ accepts the same strings
7. Return the regular expression that labels the one remaining transition from the start state to the accepting state

The last substep is left vague on purpose here. The worked example does it by hand, and `fsmtoregex` below makes it precise.

### Worked Example

**Add a new start and a new accepting state.** State 1 is part of a loop, and both 1 and 2 are accepting.

| Before | After |
| --- | --- |
| ![FSMBefore1](assets/FSMBefore1.png) | ![FSMAfter1](assets/FSMAfter1.png) |

State 4 is the new start and state 5 is the only accepting state. Neither is part of a loop. Now remove states 3, 2, and 1, replacing them with transitions labelled by larger and larger regular expressions.

**Remove state 3.**

| Before | After |
| --- | --- |
| ![FSMBefore2](assets/FSMBefore2.png) | ![FSMAfter2](assets/FSMAfter2.png) |

![RemoveState3Explanation](assets/RemoveState3Explanation.png)

Only one path goes through state 3: from 2 on $a$, around the loop on $a$ any number of times, and on to 1 on $b$. That becomes $aa^{*}b$ from 2 to 1.

**Remove state 2.**

| Before | After |
| --- | --- |
| ![FSMBefore3](assets/FSMBefore3.png) | ![FSMAfter3](assets/FSMAfter3.png) |

![RemoveState2Explanation](assets/RemoveState2Explanation.png)

Three paths go through state 2, and each one starts with the $a$ from 1 to 2:

- $a$ then $b$ back to 1 gives $ab$
- $a$ then $aa^{*}b$ back to 1 gives $aaa^{*}b$
- $a$ then $\epsilon$ to 5 gives $a$

The first two both go from 1 to 1, so they merge into one self-loop labelled $ab \cup aaa^{*}b$.

**Remove state 1.**

| Before | After |
| --- | --- |
| ![FSMBefore4](assets/FSMBefore4.png) | ![FSMAfter4](assets/FSMAfter4.png) |

Going from 4 to 5 means reading $\epsilon$, taking the loop any number of times, and then leaving on $\epsilon$ or $a$. The leading $\epsilon$ drops out, and the final regular expression is

$$
(ab \cup aaa^{*}b)^{*}(a \cup \epsilon)
$$

## The fsmtoregex Algorithm

`fsmtoregex` replaces the vague step with one formula. For that formula to apply everywhere, the machine first has to be put into a standard form.

### Standardizing the Machine

From every state other than the accepting state, there must be exactly one transition to every state (including itself) except the start state. Put the other way around, into every state other than the start state there must be exactly one transition from every state (including itself) except the accepting state.

So nothing enters the start state and nothing leaves the accepting state, and every other pair has exactly one transition.

1. If there is more than one transition from $p$ to $q$, **collapse** them into one. Separate transitions labelled $a$ and $b$ become a single transition labelled $a \cup b$.
2. If any required transition is missing, **add** it with the label $\emptyset$.

![StandardizedFSMBeforeRipping](assets/StandardizedFSMBeforeRipping.png)

The original machine had only the transitions $1 \xrightarrow{a} 2$, $1 \xrightarrow{b} 4$, $4 \xrightarrow{b} 2$, $2 \xrightarrow{b} 2$, and $2 \xrightarrow{a} 3$. The four $\emptyset$ transitions fill in the gaps. A transition labelled $\emptyset$ can never be taken, so the language stays the same. These transitions exist only to make the machine complete for the formula. When you work by hand, you can skip them.

### Ripping Out a State

Choose a state $rip$, remove it, and restore the machine's functionality. For any pair of remaining states $p$ and $q$, there are two ways $M$ could get from $p$ to $q$:

- Take the transition that went directly from $p$ to $q$
- Take the transition from $p$ to $rip$, loop from $rip$ back to itself zero or more times, and then take the transition from $rip$ to $q$

Let $R(p, q)$ be the regular expression currently labelling the transition from $p$ to $q$. The new label $R'(p, q)$ is the union of those two routes:

$$
R'(p, q) = R(p, q) \cup R(p, \mathit{rip})\,R(\mathit{rip}, \mathit{rip})^{*}\,R(\mathit{rip}, q)
$$

| Piece | Meaning |
| --- | --- |
| $R(p, q)$ | Go directly from $p$ to $q$ |
| $\cup$ | or |
| $R(p, \mathit{rip})$ | Go from $p$ to $rip$, then |
| $R(\mathit{rip}, \mathit{rip})^{*}$ | Loop from $rip$ back to itself any number of times, then |
| $R(\mathit{rip}, q)$ | Go from $rip$ to $q$ |

> [!WARNING]
> Add parentheses when you plug expressions into this formula. If $R(\mathit{rip}, \mathit{rip}) = ab$, the loop is $(ab)^{*}$, and if $R(p, \mathit{rip}) = a \cup b$, it has to be written $(a \cup b)$ before you concatenate anything to it.

### Applying the Formula

In the standardized machine above, let $\mathit{rip} = 2$. For the transition from 1 to 3:

$$
\begin{aligned}
R'(1, 3) &= R(1, 3) \cup R(1, \mathit{rip})\,R(\mathit{rip}, \mathit{rip})^{*}\,R(\mathit{rip}, 3) \\
&= R(1, 3) \cup R(1, 2)\,R(2, 2)^{*}\,R(2, 3) \\
&= \emptyset \cup a\,b^{*}\,a \\
&= ab^{*}a
\end{aligned}
$$

The same formula updates the other three remaining transitions:

$$
\begin{aligned}
R'(4, 3) &= \emptyset \cup b\,b^{*}\,a = bb^{*}a \\
R'(1, 4) &= b \cup a\,b^{*}\,\emptyset = b \\
R'(4, 4) &= \emptyset \cup b\,b^{*}\,\emptyset = \emptyset
\end{aligned}
$$

Now rip out state 4 to finish:

$$
\begin{aligned}
R'(1, 3) &= R(1, 3) \cup R(1, 4)\,R(4, 4)^{*}\,R(4, 3) \\
&= ab^{*}a \cup b\,\emptyset^{*}\,bb^{*}a \\
&= ab^{*}a \cup bbb^{*}a
\end{aligned}
$$

Here $\emptyset^{*} = \epsilon$, so the loop disappears. The cleanup rules used in these steps are listed under Simplifying Regular Expressions.

### The Full Algorithm

`fsmtoregex`($M$: FSM) =

1. Let $M'$ be `standardize`($M$: FSM)
2. Return `buildregex`($M'$)

`standardize`($M$: FSM) =

1. Remove unreachable states from $M$
2. If necessary, create a new start state
3. If necessary, create a new accepting state
4. If there is more than one transition between states $p$ and $q$, collapse them
5. If any transitions are missing, create them with label $\emptyset$

`buildregex`($M$: FSM) =

1. If $M$ has no accepting states, then return $\emptyset$
2. If $M$ has only one state, then return $\epsilon$
3. Until only the start and accepting states remain, do:
   1. Select some state $rip$ of $M$ other than the start and accepting states
   2. For every transition from $p$ to $q$, if neither $p$ nor $q$ is $rip$, compute the new label $R'(p, q) = R(p, q) \cup R(p, \mathit{rip})\,R(\mathit{rip}, \mathit{rip})^{*}\,R(\mathit{rip}, q)$
   3. Remove $rip$ and all transitions into and out of it
4. Return the regular expression that labels the transition from the start state to the accepting state

Any order of ripping gives a correct answer, though some orders give much shorter expressions.

## Regular Expressions in Perl

Programming languages and tools like Perl, `grep`, and text editors use an extended regex syntax. Most of it is shorthand for the operators above. Here $a$, $b$, and $c$ stand for any regex.

### Operators and Quantifiers

| Syntax | Name | Description |
| --- | --- | --- |
| `abc` | Concatenation | Matches $a$, then $b$, then $c$ |
| $\texttt{a}\ \vert\ \texttt{b}\ \vert\ \texttt{c}$ | Union (or) | Matches $a$ or $b$ or $c$ |
| `a*` | Kleene star | Matches 0 or more $a$'s |
| `a+` | At least one | Matches 1 or more $a$'s |
| `a?` | Optional | Matches 0 or 1 $a$'s |
| `a{n,m}` | Replication | Matches at least $n$ but no more than $m$ $a$'s |
| `a*?` | Parsimonious | Turns off greedy matching so the shortest match is selected |
| `a+?` | Parsimonious | Same as `a*?`, but matches at least one $a$ |

A quantifier applies only to the single item right before it, so write `(abc)*` to repeat all of `abc`. By default quantifiers are **greedy** and match as much as they can. On the text `aaa`, `a+` matches `aaa` while `a+?` matches just `a`.

### Wildcards, Anchors, and Character Classes

| Syntax | Name | Description |
| --- | --- | --- |
| `.` | Wildcard | Matches any character except newline |
| `^` | Left anchor | Anchors the match to the beginning of a line or string |
| `$` | Right anchor | Anchors the match to the end of a line or string |
| `[a-z]` | Character range | Matches any single character in the range, assuming a collating sequence |
| `[^a-z]` | Negated range | Matches any single character not in the range |
| `\d` | Digit | Matches any single digit, i.e. `[0-9]` |
| `\D` | Nondigit | Matches any single nondigit character, i.e. `[^0-9]` |
| `\w` | Word character | Matches any single letter, digit, or underscore, i.e. `[a-zA-Z0-9_]` |
| `\W` | Nonword character | Matches any character in `[^a-zA-Z0-9_]` |
| `\s` | Whitespace | Matches any whitespace character (space, tab, newline, etc.) |
| `\S` | Nonwhitespace | Matches any character not matched by `\s` |

### Escapes and Boundaries

| Syntax | Name | Description |
| --- | --- | --- |
| `\n` | Newline | Matches newline |
| `\r` | Return | Matches carriage return |
| `\t` | Tab | Matches tab |
| `\f` | Formfeed | Matches formfeed |
| `\b` | Backspace | Matches backspace inside `[]` |
| `\b` | Word boundary | Matches a word boundary outside `[]` |
| `\B` | Nonword boundary | Matches a position that is not a word boundary |
| `\0` | Null | Matches a null character |
| `\nnn` | Octal | Matches an ASCII character with octal value `nnn` |
| `\xnn` | Hexadecimal | Matches an ASCII character with hexadecimal value `nn` |
| `\cX` | Control | Matches an ASCII control character, such as `\cC` for Ctrl-C |
| `\char` | Quote | Matches the symbol `char` literally, as in `\.` and `\\` |

### Groups and Backreferences

| Syntax | Name | Description |
| --- | --- | --- |
| `(a)` | Store | Matches $a$ and stores the matched string in the next variable |
| `\1` | Variable | Matches whatever the first parenthesized expression matched |
| `\2` | Variable | Matches whatever the second parenthesized expression matched |
| ... | Variable | The same for all remaining variables |

## Using Regular Expressions in the Real World

These examples come from Jeffrey Friedl's *Mastering Regular Expressions* (O'Reilly, 1997). Spaces inside a regex are literal characters, so the patterns below are written without extra spaces.

### Matching Numbers

```text
-?([0-9]+(\.[0-9]*)?|\.[0-9]+)
```

- `-?` allows an optional minus sign
- `[0-9]+(\.[0-9]*)?` is one or more digits, optionally followed by a decimal point and zero or more digits. This covers `42`, `3.14`, and `7.`
- `\.[0-9]+` is a decimal point followed by one or more digits, which covers `.5`

The backslash in `\.` matters. A bare `.` would match any character.

### Matching IP Addresses

```text
([0-9]{1,3}(\.[0-9]{1,3}){3})
```

`[0-9]{1,3}` is a group of one to three digits. `(\.[0-9]{1,3}){3}` repeats a dot and another group exactly three times, giving four groups in total, as in `192.168.0.1`. This checks only the shape, so it also matches the invalid address `999.999.999.999`.

### Finding Doubled Words

```text
([A-Za-z]+)\s+\1
```

`([A-Za-z]+)` captures a word, `\s+` matches the whitespace after it, and `\1` requires that same word again. This finds `the the` in `I saw the the cat`. Without boundaries it also finds `the the` inside `the theory`, so in practice you would write `\b([A-Za-z]+)\s+\1\b`.

Backreferences like `\1` go beyond what formal regular expressions can do. Requiring an arbitrarily long word to be repeated exactly needs unbounded memory, which no FSM has.

## Simplifying Regular Expressions

Two regular expressions are equal here when they define the same language. These identities are what you use to clean up the output of `fsmtoregex`.

### Union

Regular expressions describe sets, so union follows the usual set laws:

- Union is **commutative**: $\alpha \cup \beta = \beta \cup \alpha$
- Union is **associative**: $(\alpha \cup \beta) \cup \gamma = \alpha \cup (\beta \cup \gamma)$
- $\emptyset$ is the **identity** for union: $\alpha \cup \emptyset = \emptyset \cup \alpha = \alpha$
- Union is **idempotent**: $\alpha \cup \alpha = \alpha$

### Concatenation

- Concatenation is **associative**: $(\alpha\beta)\gamma = \alpha(\beta\gamma)$
- $\epsilon$ is the **identity** for concatenation: $\alpha\epsilon = \epsilon\alpha = \alpha$
- $\emptyset$ is a **zero** for concatenation: $\alpha\emptyset = \emptyset\alpha = \emptyset$

Concatenation is not commutative, since $ab \neq ba$.

Concatenation **distributes** over union:

- $(\alpha \cup \beta)\gamma = (\alpha\gamma) \cup (\beta\gamma)$
- $\gamma(\alpha \cup \beta) = (\gamma\alpha) \cup (\gamma\beta)$

Running this backwards factors out a shared piece. The earlier result $ab^{*}a \cup bbb^{*}a$ becomes $(a \cup bb)b^{*}a$.

### Kleene Star

- $\emptyset^{*} = \epsilon$
- $\epsilon^{*} = \epsilon$
- $(\alpha^{*})^{*} = \alpha^{*}$
- $\alpha^{*}\alpha^{*} = \alpha^{*}$
- $(\alpha \cup \beta)^{*} = (\alpha^{*}\beta^{*})^{*}$

## Finding Patterns in Text

Converting regular expressions to FSMs gives a practical way to search text. Here $\Sigma$ is shorthand for the union of every symbol in the alphabet, so $\Sigma^{*}$ means any string at all. In each case the recipe is the same:

1. Write a regular expression for the strings you want
2. Convert it to an NDFSM with Thompson's construction
3. Convert the NDFSM to a DFSM
4. Minimize the DFSM

The resulting DFSM reads each character of the text once, so the search takes time linear in the length of the text.

### Pattern Matching

Given a pattern $p$ and a text $T$, does $p$ occur as a substring of $T$?

Build a DFSM $M$ for $L(\Sigma^{*}p\Sigma^{*})$. Then $p$ occurs in $T$ iff $M$ accepts $T$. The two $\Sigma^{*}$'s allow anything before and after the pattern.

For $p = abcabb$ over $\Sigma = \{a, b, c\}$, this is the minimal DFSM that accepts $L(\Sigma^{*}abcabb\Sigma^{*})$:

![DFSMPatternMatchingExample](assets/DFSMPatternMatchingExample.png)

Each state $q_i$ means the last $i$ characters read are the first $i$ characters of $abcabb$. Once $M$ reaches $q_6$, it stays there on every input, because the pattern has been found and the rest of $T$ doesn't matter.

On a mismatch, $M$ falls back to the state for the longest suffix that could still start the pattern:

- Reading $a$ in $q_2$, $q_4$, or $q_5$ goes to $q_1$, since that $a$ could begin a new occurrence
- Reading $c$ in $q_5$ (after `abcab`) goes to $q_3$, since the text now ends in `abc`
- Other mismatches go back to $q_0$

For example, on $T = cabcabcabb$:

| Read | $c$ | $a$ | $b$ | $c$ | $a$ | $b$ | $c$ | $a$ | $b$ | $b$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| State | $q_0$ | $q_1$ | $q_2$ | $q_3$ | $q_4$ | $q_5$ | $q_3$ | $q_4$ | $q_5$ | $q_6$ |

The fallback from $q_5$ to $q_3$ reuses the `ab` already read, and $M$ ends in $q_6$, so $T$ contains the pattern.

### Pattern Searching

Given a pattern $p$ and a text $T$, find **all** occurrences of $p$ as a substring of $T$.

Build a DFSM $M$ for $L(\Sigma^{*}p)$ and run $M$ on $T$. This language is every string that ends with $p$. Each time $M$ enters an accepting state, an occurrence of $p$ ends at the current position in $T$. Record that position and keep going.

For $p = abcabb$, this is the minimal DFSM that accepts $L(\Sigma^{*}abcabb)$:

![PatternSearchingDFSM](assets/PatternSearchingDFSM.png)

The only difference from the matching machine is at $q_6$. Instead of looping forever, $q_6$ moves on: $a$ goes to $q_1$ to start a new occurrence, and $b$ or $c$ goes to $q_0$.

On $T = abcabbabcabb$, $M$ is in $q_6$ after character 6 and again after character 12, so it reports both occurrences. The matching machine would only say that at least one exists.

### Multiple Patterns

To handle several patterns $p_1, p_2, \ldots, p_k$ in a single pass over $T$, replace $p$ with their union.

**Multi-pattern matching:** does any of the patterns occur as a substring of $T$? Build a DFSM for

$$
L(\Sigma^{*}(p_1 \cup p_2 \cup \cdots \cup p_k)\Sigma^{*})
$$

**Multi-pattern searching:** find all occurrences of all the patterns as substrings of $T$. Build a DFSM for

$$
L(\Sigma^{*}(p_1 \cup p_2 \cup \cdots \cup p_k))
$$

The parentheses around the union are required. Without them, $\Sigma^{*}p_1 \cup p_2$ would attach $\Sigma^{*}$ only to $p_1$.

For example, with $p_1 = cat$ and $p_2 = dog$, the matching DFSM for $\Sigma^{*}(cat \cup dog)\Sigma^{*}$ accepts `hotdogs` and rejects `cow`. The searching DFSM for $\Sigma^{*}(cat \cup dog)$ enters an accepting state after `cat` and again after `dog` in `catxdog`. To report which pattern was found, label each accepting state with the patterns that end there.
