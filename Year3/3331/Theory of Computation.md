# Theory of Computation
## LANGUAGES AND STRINGS:

Why do we bother to study the theory of computation?

- The **Theory of Computation** is the study of the fundamental capabilities and limitations of computers. It’s not just about learning how to code in a specific language, rather, it’s about asking and answering abstract questions such as:
    - “What can and cannot be computed?” are there problems that are IMPOSSIBLE for any computer to solve, no matter how powerful it is?
    - “How efficiently can a problem be solved?” so if a problem CAN be solved, how much memory or time will it take?

So, we learn the fundamental rules and limits of what computers can and can’t do. This knowledge lasts forever, hence why it’s important to study the theory of computation, so if a new programming language emerges, we have some knowledge about its limitations and capabilities

So, you basically start asking yourself “Can my language do this?” and ask “Is this POSSIBLE to do, and if so, what is the best possible performance I can achieve?”

Implementations come and go. The 1950s IBM 7090 code and the 1970s IBM 360 JCL look nothing like modern programs, but the questions about what can be computed stay the same.

The lecture lists applications of the theory:

- FSMs for parity checkers, vending machines, communication protocols, and building security devices
- Interactive games as nondeterministic FSMs
- Programming languages, compilers, and context-free grammars
- Natural languages are mostly context-free. Speech understanding systems use probabilistic FSMs
- Computational biology: DNA and proteins are strings
- The undecidability of a simple security model
- Artificial intelligence: the undecidability of first-order logic

There are also limits. The sentence “This sentence is false.” is a limitation of mathematics: you cannot assign it a consistent true/false value. Computing has a similar wall. “Is my program correct?” is a question we would love a general procedure for, and later in the course we show why that procedure cannot exist for every program.

In order to process a program, a computer has to solve several problems, all based on strings of characters. It gets broken down into:

- **Lexical Analysis:** Break the code into pieces, basically break them into variables and numbers
- **Parsing:** Create a tree that corresponds to the sequence of operations that should be executed
- **Optimization:** Make the code faster or simpler
- **Termination:** Can we prove the program will ever stop?
- **Interpretation:** Actually running the program and see what it does

So, this problem:

```
int alpha, beta;
alpha = 3;
beta = (2 + 5) / 10;
```

can be broken down into this tree:

![ParseTreeExample](assets/ParseTreeExample.png)

The parse tree for `(2 + 5) / 10` does the addition first, then divides by 10.

In order to study all these different problems, we need one common way to talk about them. That framework is called **Language Recognition**

A **language** is a set of strings over an alphabet

### STRINGS:

A **string** is a finite sequence of symbols drawn from some alphabet. **A string can be empty,** we define this with $\epsilon$ (epsilon)

- an example of a string is something like 001 or cat

An **alphabet** is a finite, non empty set of symbols. An alphabet is usually defined with $\Sigma$. An alphabet CANNOT be infinitely large

- an example of alphabets can be a **binary alphabet**, which is just the set $\Sigma=\{0,1\}$

![AlphabetExampleChart](assets/AlphabetExampleChart.png)

The lecture table lists English, binary, star, and music alphabets, with a few example strings over each one.

we denote $\Sigma^*$ as the set of ALL possible strings over an alphabet $\Sigma$

- for example, if our alphabet was $\Sigma=\{0,1\}$, then
    
    $\Sigma^*=\{\epsilon, 0, 1, 00, 01, 10, 11, 000, 001, ...\}$
    

### FUNCTIONS ON STRINGS:

**Length: $|s|$** is the number of symbols (characters, letters) in $s$

- for example, $|\epsilon|=0$ or $|1001101|=7$, $|\text{hello}|=5$

$\\\#_{c}(s)$ is the number of times that $c$ occurs in $s$

- for example, $\\\#_{a}(abbaaa)$ is basically saying how many $a$’s are there in the sequence $abbaaa$?
- $\\\#_{a}(abbaaa)=4$

**Concatenation:** stick two strings together basically

- example, if $x=\text{good}$ and $y=\text{bye}$, then $xy=\text{goodbye}$, you just stick them together

usually we denote the concatenation of two strings by $xy$ but if you see $x.y$ they mean the same thing

**PROPERTIES:**

- The length of $|xy|=|x|+|y|$
    
    - take the goodbye example: $|\text{goodbye}|=7$ and $|x|+|y|=|\text{good}|+|\text{bye}|=4+3=7$
- The empty string $\epsilon$ is the identity: $x\epsilon=\epsilon x= x$
    
    - btw, an identity is basically an element that, when combined with any other element using a specific operation, leaves the other element unchanged. so, when you do 100 + 0 = 100, 0 is the identity here. Or if you do 100 x 1 = 100, 1 is the identity here
- It’s associative, meaning: $\forall s,t,w \ ((st)w = s(tw))$
    
    - example: let $s=go, t= od, w=bye$. If we do the left side first, we will get
        
        $(st)w =(good)bye=goodbye$
        
        now if we do the right side: $s(tw)=go(odbye)=goodbye$, you get the same thing!
        
- They are NOT commutative, so doing $xy=yx$ will not give you the same results in strings
    
    - example: if $s=good$ and $t=bye$, if we do $st=goodbye$, but if we do
        
        $ts=byegood$, they arent the same clearly
        

**Repetition (Power):** $w^i$ means that the string $w$ is repeated $i$ times

- example: $w^0=\epsilon$ (anything to the power of 0 is the empty string)
- $w^3=www$
- $(bye)^2=byebye$
- $a^0b^3=bbb$

**Reverse:** For each string $w$, $w^R$ is just the string written backwards

The reverse of $\epsilon$ is just $\epsilon$

- if $|w|=0$ then $w^R=w=\epsilon$
- if $|w|\ge1$ then:
    - $\exists a \in \Sigma (\exists u \in \Sigma^*(w=ua))$ so, we define $w^R=au^R$

OR IF THE SECOND THING DOESNT MAKE SENSE:

For a long string, take the first character and put it at the end of the reverse of the rest.

- example: $abc^R=c(ab)^R = cb a = cba$

**THEOREM:** The reverse of two concatenated strings is the reverse of the second string followed by the reverse of the first, $(wx)^R=x^R w^R$ given $w,x$ are strings

Example:

$(nametag)^R=(tag)^R(name)^R=gateman$

**Proof:** by induction on $|x|$.

If $|x|=0$, then $x=\epsilon$, and $(wx)^R=(w\epsilon)^R=w^R=\epsilon w^R=\epsilon^R w^R=x^R w^R$.

Assume the claim holds whenever $|x|=n$. Let $|x|=n+1$. Then $x=ua$ for some character $a$ and $|u|=n$. So:

$(wx)^R = (w(ua))^R$ rewrite $x$ as $ua$

$= ((wu)a)^R$ associativity of concatenation

$= a(wu)^R$ definition of reversal

$= a(u^R w^R)$ induction hypothesis

$= (a u^R) w^R$ associativity of concatenation

$= (ua)^R w^R$ definition of reversal

$= x^R w^R$ rewrite $ua$ as $x$

### **RELATIONS ON STRINGS:**

**Substring:** A string that appears consecutively inside another string

For example:

- $aaa$ IS a substring of the string $aaabbaaa$
- $aaaaaa$ IS NOT a substring of the string $aaabbbaaa$ (there are no consecutive $aaaaaa$’s inside the string)

**EVERY STRING IS A SUBSTRING OF ITSELF**

$\epsilon$ is a substring of every string

What is the difference between a substring and a proper substring?

- a **substring** is any consecutive sequence of characters taken from within the string, this includes:
    - the string ITSELF
    - the empty string
    - any consecutive sequence at the beginning, middle, or end
    - example: for the string $s="abc"$, all of its substrings are:
        - $\epsilon,a,b,c,ab,bc,abc$
- a **proper substring** is any substring that DOES NOT INCLUDE THE STRING ITSELF
    - example: for the string $s="abc"$, all of the proper substrings include:
        - $\epsilon,a,b,c,ab,bc$

**Prefix:** A string you can put at the beginning of another string to build it

$s$ is a prefix of $t$ if you can add something $(x)$ to the end of $s$ to get $t$ $(t=sx)$

**EVERY STRING IS A PREFIX OF ITSELF**

$\epsilon$ is a prefix of every string

What is the difference between a prefix and a proper prefix?

- a **prefix** is the consecutive sequence of characters staring from left to right that INCLUDES the string
    - example: for the string $s="abba"$, the prefixes of $abba$ are:
        - $\epsilon,a,ab,abb,abba$
- a **proper prefix** is basically all prefixes EXCEPT FOR THE ENTIRE STRING
    - example: for the string $s="abba"$, the proper prefixes are:
        - $\epsilon, a, ab,abb$

**Suffix:** A string you can put at the end of another string to build it

$s$ is a suffix of $t$ if you can add something $(x)$ to the start of $s$ to get $t$ $(t=xs)$

**EVERY STRING IS A SUFFIX OF ITSELF**

$\epsilon$ is a suffix of every string

What is the difference between a suffix and a proper suffix?

- a **suffix** is the consecutive characters starting from right to left that INCLUDES the string
    - example: for the string $s="abba"$, the suffixes are:
        - $\epsilon,a,ba,bba,abba$
- a **proper suffix** is basically all suffixes EXCEPT FOR THE ENTIRE STRING
    - example: for the string $s="abba"$, the proper suffixes are:
        - $\epsilon,a,ba,bba$

### **DEFINING A LANGUAGE:**

A **language** is a (finite or infinite) set of string over a finite alphabet $\Sigma$

Examples: Let $\Sigma=\{a,b\}$

Some languages over $\Sigma$ include:

- $\emptyset, \{\epsilon\}, \{a,b\}, \{\epsilon, a, aa, aaa, aaaaaa\}$, and many more!

The language $\Sigma^*$ contains an infinite number of string, including: $\epsilon, a, b, ab, ababaa,...$

It is important to know that $\emptyset\neq\{\epsilon\}$. $\emptyset$ has ZERO strings. $\{\epsilon\}$ has 1 string, and that string happens to have no letters.

$L\subseteq\Sigma^*$

If we say that $a\in\Sigma$, then $a$ is a letter or symbol of the alphabet.

If we say that $a\in \Sigma^*$, then $a$ is being treated as a string made from that alphabet.

- so, $\Sigma=\{a,b\}$, this means the contents are called letters
- $\Sigma^*=\{\epsilon, a, b, aa, ab, ba, bb, aaa, aab...\}$, these are all STRINGS

Some examples to make stuff more clearer:

$L=\{x\in\{a,b\}^* | \text{ all }a's\text{ precede all }b's\}$

So:

- $\epsilon,a,aa,aabbb,bb$ ARE IN L. While bb may seem like it wouldnt be there, since there are no a’s in the string, you are allowed to just put b’s, the string just happens to have zero a’s which is fine, there is no restriction on saying there HAS to be an a
- $aba,ba,abc$ are NOT in L. in the first and second one, we have an a after a b, and in the last one we have a c which is not even supposed to be there
- $\epsilon,a,aa,bb$ ARE IN L.

$L=\{x\in\{a,b\}^* | \exists y \in \{a,b\}^* | x=ya\}$

So:

- To translate this into simpler terms, this is essentially saying that the string $x$ HAS to end with an $a$
- So, $a, aaa, ba, abba$ ARE IN L
- $\epsilon, bba, bbab, abb$ are NOT in L

### The perils of using English

English descriptions can look precise and still hide the membership question. The lecture’s square language is:

$L=\{x\\\# y: x,y\in\{0,1,2,3,4,5,6,7,8,9\}^*\text{ and, when }x\text{ and }y\text{ are viewed as decimal numbers, }square(x)=y\}$

- $3\\\#9$ and $12\\\#144$ are in L
- $3\\\#8$, $12$, and $12\\\#12\\\#12$ are not in L
- $\\\#$ is missing both numbers, so it is not in L either

The lecture also writes the empty language as $L=\{\}=\emptyset$, and the one-string language $L=\{\epsilon\}$.

An English sentence language is also well specified as a set, even if membership is hard:

$L=\{w: w\text{ is a sentence in English}\}$

- Kerry hit the ball. looks like a sentence
- Colorless green ideas sleep furiously. is grammatical even though the meaning is weird
- The window needs fixed. is dialect
- Ball the Stacy hit blue. is not a sentence

A halting-problem language is the same idea for programs:

$L=\{w: w\text{ is a C program that halts on all inputs}\}$

This language is well specified. Whether we can decide what strings it contains is a later question.

What are the following languages?

$L=\{w\in\{a,b\}^* |\text{ no prefix of w contains }b\}$

- this can be: $\epsilon,a,aa,aaa,aaaa,...$

$L=\{w\in\{a,b\}^*|\text{ no prefix of w starts with an }a\}$

- the lecture writes this as $\{bw \mid w\in\{a,b\}^*\}$
- so the strings are $\epsilon$ or any string that starts with $b$: $\epsilon, b, ba, bb, bba, bbba, bbbaa,...$

$L=\{w\in \{a,b\}^*|\text{ every prefix of w starts with }a\}$

- this one is a bit tricky. $\epsilon$ is a prefix of every string, and $\epsilon$ does NOT start with $a$. So, this means $L=\emptyset$

You can use repetition in a language definition:

$L=\{a^n|n\ge0\}$

- $\epsilon, a, aa, aaa, aaaa, aaaaa,...$

**LANGUAGES ARE SETS:**

There are two main ways to computationally handle a language

- **Generator (enumerator):** A machine that LISTS OUT all the strings in the language, one by one
- **Recognizer:** A machine that takes a string as input and answers “yes” if string in language, if not, then the answer would be a “no”. obviously, this would be more useful

**ENUMERATION:**

How do they list strings?

The usually list them in **lexicographic order** (dictionary order essentially, shortest first)

- $\Sigma=\{a,b\}$, $\Sigma^*= \{\epsilon, a, b, aa, ab, ba, bb, aaa,...\}$

Example, the lexicographic enumeration of:

$\{w\in \{a,b\}^* |\ |w|\text{ is even}\}$ would be:

- $\{\epsilon, aa, ab, ba, bb, aaaa, aaab,....\}$

### **HOW LARGE IS A LANGUAGE:**

We know that the **smallest** possible language is the empty set $\emptyset$, which has ZERO strings

We also know that the **largest** possible language is $\Sigma^*$, which contains every possivle string, which would make that language infinitely large

There is a theory that states:

**If $\Sigma\ne\emptyset$, then $\Sigma^*$ is countably infinite**

Now, what the HELL does this mean?

- Let us say you have an alphabet with just two letters $\{a,b\}$, this includes:
- $\epsilon$
- All 1-letter words (cause of enumeration) $\{a,b\}$
- All 2-letter words (also, cause of enumeration) $\{aa,ab,ba,bb\}$
- All 3-letter words, and so on, FOREVER!

But, this seems impossible to count, because there is no end! the trick here is to create a list that will eventually include every possible word

So, we sort the words by LENGTH first. Then, in each list, list them in alphabetical order

It would look like:

- Length 0: $\epsilon$
- Length 1: $a,b$
- Length 2: $aa,ab,ba,bb$
- Length 3: $aaa,aab,aba,abb,baa,bab,bba,bbb$
- Length 4, you get the gist, and so on

Now, why is this list countably infinite?

- It’s a list: meaning you can number EVERY item. The first word is number 1, the epsilon , the second word is number 2 (a), the third is number 3 (b), and so on

Due to this sorting rule, every single possible string will eventually appear in the list and get assigned its own unique number. Since you can pair each string with a unique number, the set of all strings is the same size as the set of natural numbers, which makes it countably infinite

countably infinite just means you can make an infinite list of something

- every single item in the set can be given a unique number, and every number on your list will have an item

Another theorem states:

**If $\Sigma\ne\emptyset$ then the set of languages over $\Sigma$ is uncountably infinite**

**Uncountably infinite** means there are so many things that is impossible to make a list of all of them. Even an infinite list would miss something

The lecture proof is about languages, not points on a line.

The set of languages defined on $\Sigma$ is $\mathcal{P}(\Sigma^*)$, the power set of $\Sigma^*$. We already know $\Sigma^*$ is countably infinite. If $S$ is a countably infinite set, then $\mathcal{P}(S)$ is uncountably infinite. So $\mathcal{P}(\Sigma^*)$ is uncountably infinite.

That means there are uncountably many languages, even though each language is itself at most countably infinite.

All in all, uncountably infinite means that a set is so vast that its impossible to create a complete, numbered list of all elements, making it a larger type of infinite than the infinity of whole numbers.

### **DIAGONALIZATION**

We know that integers and rational numbers are countable, however, irrational numbers are uncountable.

Proof:

1. Suppose the irrational numbers WERE countable, we could list them as:
    
    $n_1,n_2,n_3,...$
    
2. Construct a new number N by ensuring:
    
    Its 1st decimal digit ≠ the 1st decimal digit of $n_1$
    
    Its 2nd decimal digit ≠ the 2nd decimal digit of $n_2$
    
    Its 3rd decimal digit ≠ the 3rd decimal digit of $n_3$
    
    …and so on
    
3. By construction, $N$ differs from every $n_i$ in at least one decimal place
    
4. So, $N$ is NOT on the list, which leads to a contradiction
    
5. Therefore, irrationals cannot be listed (they are uncountable)
    

This diagonal construction is the idea behind later proofs that some languages cannot be listed.

## FUNCTIONS ON LANGUAGES:

Since languages are sets, we can use set operations on them:

- Union
- Intersection
- Complement

We also have special language operations:

- Concatenation
- Kleene Star

### **CONCATENATION:**

> Concatenation is NOT communitive (a cat b != b cat a all the time)

If $L_1$ and $L_2$ are languages over $\Sigma$, then:

$$  
L_1L_2=\{st\ |\ s\in L_1\text{ and } t\in L_2\}  
$$

So, combine every string in the first language with every string in the second

Example:

$L_1=\{cat,dog\}, \ L_2=\{apple,pear\}$

$L_1L_2=\{catapple, catpear, dogapple, dogpear\}$

In general, concatenation is not commutative: $L_1 L_2 \neq L_2 L_1$.

The lecture also leaves $L_1=a^*$ and $L_2=b^*$ as a class exercise. The product is strings of a’s followed by strings of b’s, including $\epsilon$ from either side.

The language $\{\epsilon\}$ is like the number 1 for multiplication. Concatenating anything with $\{\epsilon\}$ gives you the original thing back

$$  
L\{\epsilon\}=\{\epsilon\}L=L  
$$

The empty language $\emptyset$ is like the number 0 for multiplication. Concatenating anything with $\emptyset$ gives you $\emptyset$

$$  
L\emptyset=\emptyset L=\emptyset  
$$

When defining languages with variables like $n$ and $m$ in $a^nb^m$, the variables are independent

For example:

We are given $L_1=\{a^n | n\ge 0\}$ and $L_2=\{b^n | n\ge 0\}$

Concatenating these two means: take one string from $L_1$ and put it directly in front of one string from $L_2$

So:

$$  
L_1L_2=\{a^nb^m | n,m\ge0\}  
$$

example:

- $n=0,m=0 \rightarrow \epsilon$
- $n=3, m=0\rightarrow aaa$
- $n=0,m=3\rightarrow bbb$
- $n=2,m=4\rightarrow aabbbb$

$L_1L_2\ne\{a^nb^n | n\ge 0\}$, obviously, they are both independent

### KLEENE STAR:

The Kleene star $(L^*)$ operation basically means “zero or more concatenations of strings from $L$”

This always includes $\epsilon$

It includes every string that can be formed by concatenating any finite number of strings from $L$

Example:

$L=\{dog,cat,fish\}$

$L^*=\{\epsilon, dog, cat, fish, dogdog, catcat, fishfish, dogcat, fishcatfish, ...\}$

### PLUS OPERATOR:

The plus operation means “one or more concatenations of strings from $L$”

$L^+=LL^*$

$L^+=L^*-\{\epsilon\}$ iff $\epsilon\not\in L$. If $\epsilon\in L$, then $L^+$ still contains $\epsilon$ because you could choose it from one of the concatenations

When we say “$L^+$ is the closure of $L$ under concatenation”, this means:

- $L^+$ contains all strings that can be formed by concatenating one or more strings from $L$
- It’s the smallest set with that property

**CONCATENATION AND REVERSE OF LANGUAGES**

$(L_1L_2)^R = L_2^RL_1^R$

The reverse of the concatenation of two languages is the concatenation of their reverses, but in the opposite order

Proof:

We know that $(xy)^R=y^Rx^R$

1. $(L_1L_2)^R$ is the set of all reversed strings $(xy)^R$ where $x\in L_1$ and $y\in L_2$
2. This equals the set: $\{y^Rx^R | x\in L_1,y\in L_2\}$
3. This set is exactly $L_2^RL_1^R$

Example:

Suppose $L_1=\{a,ab\}$ and $L_2=\{b,ba\}$ over the alphabet $\Sigma=\{a,b\}$

Let us calculate $(L_1L_2)^R$

First, find the concatenation of the two languages

$L_1L_2=\{ab,aba,abb,abba\}$

Now, let us reverse this new language:

$ab\rightarrow ba, aba\rightarrow aba, abb\rightarrow bba, abba \rightarrow abba$

So, $(L_1L_2)^R=\{ba,aba,bba,abba\}$

Let us calculate $L_2^RL_1^R$

$L_2^R=\{b,ab\}, L_1^R=\{a,ba\}$

Now, concatenate the two:

$L_2^RL_1^R=\{ba,bba,aba,abba\}$

They are the exact same!

### **SEMANTIC VS SYNTAX:**

The distinction between the form of a string (syntax) and its meaning (semantics)

For example, the language $A^nB^n=\{a^nb^n| n\ge 0\}$. While this language is well defined syntactically, what do these strings mean semantic wise? On their own, they are just patterns

**Syntax:** The formal structure, rules, and patterns of strings in a language

**Semantics:** The meaning assigned to those strings

### Semantic interpretation functions

For natural languages, we care about meaning for things like English and DNA.

For formal languages, we care about meaning for:

- Programming languages
- Network protocol languages
- Database query languages
- HTML
- BNF

A semantic interpretation function is what turns a string’s form into a meaning. $A^n B^n$ has a clear syntax. On its own it still needs a meaning assigned if we want more than the pattern.

## DECISION PROBLEMS:

A **decision problem** is any problem that has a yes/no answer

A **decision procedure** is an algorithm that solves a decision problem (always halts with the correct answer)

For example:

- The lecture example is: given an integer $n$, does $n$ have a pair of consecutive integers as factors?
- A decision problem could also be “is integer $n$ a prime”, and the decision procedure can be some algorithm that checks if $n$ is prime or not

Our main focus will be:

The **language recognition problem:** Given a language $L$ and a string $w$, is $w\in L?$

### ENCODING:

Problems that don’t look like decision problems can be recast into new problems that do look like it. EVERYTHING is a string

**Pattern matching:** Given a search string $w$ and a web document $d$, do they match? In other words, should a search engine, on input $w$, consider returning $d$?

The language to be decided:

$\{<w,d>: d\text{ is a candidate match for the query }w\}$

**Does a program always halt?** Given a program $p$, written in some standard programming language, is $p$ guaranteed to halt on all inputs?

The language to be decided:

$HP_{ALL}=\{p | p\text{ halts on all inputs}\}$, obviously, $p$ halts IFF $p\in HP_{ALL}$

Convention:

**`<X>`** represents the string encoding of the object X

**`<X,Y>`** represents the string encoding of the pair objects X and Y

**Primality testing:** Given a nonnegative integer $n$, is it prime? An instance is “Is 9 prime?” We encode each nonnegative integer as a binary string.

The language to be decided:

$PRIMES=\{w: w\text{ is the binary encoding of a prime number}\}$

**Connected graphs:** Given an undirected graph $G$, is it connected? The lecture graph has vertices 1, 2, 3, 4, 5.

Encoding: write $|V|$ as a binary number, then a list of edges, separating all binary numbers by `/`. The lecture encoding is:

`101/1/10/10/11/1/100/10/101`

The language to be decided:

$CONNECTED=\{w\in\{0,1,/\}^*: w=n_1/n_2/\ldots n_i,\text{ where each }n_i\text{ is a binary string and }w\text{ encodes a connected graph}\}$

**Protein sequence alignment:** Given a protein fragment $f$ and a complete protein molecule $p$, could $f$ be a fragment from $p$? Encode each protein as a sequence of amino-acid letters, such as `AGHTYWDNR`.

The language to be decided:

$\{<f,p>: f\text{ could be a fragment from }p\}$

Another example:  
You can transform a function computation problem into a verification problem

**Original problem:** Compute the product of two integers

**Recast as decision:** Instead of computing x * y, verify if a given answer z is correct

**Language to be decided:** $L=\{w\text{ of the form: }x\times y = z|z \text{ is any well formed integer, and }z =x \times y\}$

so it would basically be:  
L = { x * y = z such that integer_3 = int_1 x int_2 }. if int 1 times int 2 is not int 3, then it isn't in the language

- so $12\times 9=108\in L$, but $12\times 8=108\not\in L$
- the lecture also checks $12=12$, which is not of the form `integer1 x integer2 = integer3`

**Casting sorting as decision:** Transform sorting into examining a pair of lists.

$L=\{w_1 \\\# w_2: \exists n\ge 1\ (w_1\text{ and }w_2\text{ are lists of }n\text{ integers, }w_2\text{ contains the same objects as }w_1,\text{ and }w_2\text{ is sorted})\}$

- $1,5,3,9,6\\\#1,3,5,6,9 \in L$
- $1,5,3,9,6\\\#1,2,3,4,5,6,7 \notin L$

### Traditional problems and language formulations are equivalent

By equivalent we mean that either problem can be reduced to the other. If we have a machine to solve one, we can use it to build a machine to do the other, using that machine plus functions of equal or lesser power.

For the multiplication language:

- Given a multiplication machine, build the language recognition machine: compute the product of the first two integers, then check whether the third integer matches.
- Given the language recognition machine, build a multiplication machine: on input $2$ and $3$, ask whether `2x3=0`, `2x3=1`, `2x3=2`, ... is in $L$. The first yes is the product. The lecture tries `2x3=0` through `2x3=5` as no, then `2x3=6` as yes, so $2\times 3=6$.

### Languages and machines

The lecture hierarchy is nested:

- **Regular Languages**, accepted by **FSMs**
- **Context-Free Languages**, accepted by **PDAs**
- **D Languages:** Decidable Languages
- **SD Languages:** Semi-Decidable Languages
- **Turing Machines** sit across D and SD

For a language outside SD, no Turing machine can even semidecide it. We prove that such languages exist in [Decidable and Semidecidable Languages](Decidable%20and%20Semidecidable%20Languages.md).

![DiagramOfLanguagesAndMachines](assets/DiagramOfLanguagesAndMachines.png)

Regular languages sit inside context-free languages, which sit inside decidable languages, which sit inside semidecidable languages. FSMs match regular, PDAs match context-free, and Turing machines match D and SD.

An FSM can accept $a^*b^*$: loop on a’s, then switch on the first b and loop on b’s. An a after that b goes to a dead state.

![FiniteStateMachineExample](assets/FiniteStateMachineExample.png)

This FSM accepts strings of zero or more a’s followed by zero or more b’s, and rejects an a after a b.

The lecture then asks for an FSM that accepts $A^n B^n=\{a^n b^n: n\ge 0\}$ and does not draw one. An FSM has finite memory, so it cannot remember an arbitrary number of a’s in order to match the same number of b’s.

A PDA can accept $A^n B^n$. It pushes an a for each a, then pops an a for each b. If the stack empties at the same time the input ends, the string is accepted. On `aaabb`, one a is left on the stack when the input ends, so that string is rejected.

![PushdownAutomataExample](assets/PushdownAutomataExample.png)

The PDA pushes a’s and then pops them against b’s, which is exactly the extra memory $A^n B^n$ needs.

Another PDA language is **Bal**, the language of balanced parentheses.

Now try $A^n B^n C^n=\{a^n b^n c^n: n\ge 0\}$. Matching the b’s uses up the a’s on the stack, so nothing is left to match the c’s against. No PDA can accept this language.

**Turing machines**
- Turing machines have a tape that they can read and write stuff on by moving the head pointer (the arrow in this picture)

![TuringMachineTapeExample](assets/TuringMachineTapeExample.png)

The lecture tape for an $A^n B^n C^n$ machine holds the input symbols between blanks, and the finite-state controller can move the head and rewrite those cells.

A Turing machine can accept $A^n B^n C^n$. Even Turing machines have limits, though. Consider:

$\{p: p\text{ is a Java program that halts on input }0\}$

A Turing machine can run $p$ on 0 and accept if it halts. If $p$ keeps running, we never find out that it won't halt, so no machine can always answer yes or no.

**Rule of Least Power:** Use the least powerful language suitable for the given problem.

![RuleOfLeastPower](assets/RuleOfLeastPower.png)

If a finite-state machine is enough, we should use that instead of jumping to a PDA or a Turing machine.

**Grammars, Languages, and Machines**

![GrammerLanguageAndMachineGraphExample](assets/GrammerLanguageAndMachineGraphExample.png)

A grammar generates the strings of a language, and a machine accepts the strings of that language.

Three computational issues come up for every class of languages:

- Decision procedures
- Nondeterminism
- Functions on languages