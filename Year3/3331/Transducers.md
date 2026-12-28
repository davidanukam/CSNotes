# Transducers

An ordinary FSM answers yes or no: after reading $w$, is the current state accepting? A **transducer** reads the same kind of string and **emits output** while it runs. The two kinds in these notes differ by **when** that output appears.

## Moore Machines

A **Moore machine** is

$$
M = (K, \Sigma, O, \delta, D, s, A)
$$

- $K$ is a finite set of states
- $\Sigma$ is the input alphabet
- $O$ is the output alphabet
- $s \in K$ is the start state
- $A \subseteq K$ is the set of accepting states
- $\delta : K \times \Sigma \rightarrow K$ is the transition function
- $D : K \rightarrow O^{*}$ is the **output function**

$M$ outputs each time it **lands in a state**. After reading a string of length $n$, a Moore machine has produced $n+1$ pieces of output: one for the start state, then one more after each input symbol.

$M$ **computes** a function $f(w)$ when, on input $w$, its concatenated output is exactly $f(w)$.

The extra piece is $D$. Everything else is the same shape as a DFSM. Acceptance is still there, so a Moore machine can still accept a language, but the point of the transducer is the output string.

## A Simple US Traffic Light Controller

![TrafficLightController](assets/TrafficLightController.png)

The machine cycles through green, yellow, and red. From $G$ it waits 70 seconds and moves to $Y$, then 10 seconds and moves to $R$, then 80 seconds and returns to $G$. The Moore output is the colour of the state the machine is sitting in: while it is in $G$, the light is green.

The slide does not mark a start state. The cycle is the whole controller.

## Mealy Machines

A **Mealy machine** is

$$
M = (K, \Sigma, O, \delta, s, A)
$$

- $K$ is a finite set of states
- $\Sigma$ is the input alphabet
- $O$ is the output alphabet
- $s \in K$ is the start state
- $A \subseteq K$ is the set of accepting states
- $\delta : K \times \Sigma \rightarrow K \times O^{*}$ is the transition function

There is no separate output function $D$. $M$ outputs each time it **takes a transition**. A transition is drawn as $\texttt{input}/\texttt{output}$: reading $c$ on that edge both moves the machine and writes the output string.

On a string of length $n$, a Mealy machine produces $n$ pieces of output, one per symbol. As with a Moore machine, $M$ computes $f(w)$ when its output sequence on $w$ is $f(w)$.

A handwritten sketch on the slide labels a transition $c/\alpha$: the machine reads $c$ and writes $\alpha$.

## An Odd Parity Generator

The lecture asks: after every four bits, output a fifth bit so that each group of four bits has **odd parity**. The Mealy machine below echoes the input and inserts that parity bit.

![OddParityGenerator](assets/OddParityGenerator.png)

Edges are labelled `input/output`. The start state is accepting, so a complete group of four bits returns to a state that is allowed to stop. After three bits the machine is in one of two states, marked even or odd by the number of 1s seen so far.

The first three bits of each group are copied: `0/0` or `1/1`. The fourth bit does two jobs at once. It is copied, and the parity bit is appended:

- from the even state: `0/01` or `1/10`
- from the odd state: `0/00` or `1/11`

Then the machine returns to the start and begins the next group.

Lecture input:

$$
0010 \quad 1100 \quad 0000 \quad 1111
$$

Group `0010` has one 1 after three bits, so it is in the odd state. The fourth bit `0` takes `0/00`, and the group becomes `00100`, which has one 1. Group `1100` is even after three bits, so the fourth bit `0` takes `0/01` and the group becomes `11001`. Group `0000` becomes `00001`. Group `1111` is odd after three bits, so the fourth bit `1` takes `1/11` and the group becomes `11111`. Each five-bit output has an odd number of 1s.

## A Bar Code Scanner

A scanner sees a sequence of white and black samples, $\Sigma = \{W, B\}$, and must recover the bits of a bar code. A narrow black bar followed by white is a 0. Two black samples followed by white is a 1. A third black sample is an error. After an error, two whites in a row resynchronize the scanner.

![BarCodeScanner](assets/BarCodeScanner.png)

This is a Mealy machine. Most transitions write $\epsilon$. The bit is emitted on the white edge that ends a bar:

- $\texttt{Start} \xrightarrow{W/\epsilon} \texttt{Start}$ and $\texttt{Start} \xrightarrow{B/\epsilon} \texttt{1B}$
- $\texttt{1B} \xrightarrow{W/0} \texttt{1W}$ and $\texttt{1B} \xrightarrow{B/\epsilon} \texttt{2B}$
- $\texttt{2B} \xrightarrow{W/1} \texttt{1W}$ and $\texttt{2B} \xrightarrow{B/\texttt{error}} \texttt{D}_1$
- $\texttt{1W} \xrightarrow{W/\epsilon} \texttt{Start}$ and $\texttt{1W} \xrightarrow{B/\epsilon} \texttt{1B}$
- $\texttt{D}_1 \xrightarrow{B/\epsilon} \texttt{D}_1$ and $\texttt{D}_1 \xrightarrow{W/\epsilon} \texttt{D}_2$
- $\texttt{D}_2 \xrightarrow{B/\epsilon} \texttt{D}_1$ and $\texttt{D}_2 \xrightarrow{W/\epsilon} \texttt{Start}$

State `1B` means one black has been seen in the current bar. State `2B` means two blacks have been seen. $\texttt{D}_1$ and $\texttt{D}_2$ remember how many whites have been seen since the error. The slide does not mark accepting states: the useful result is the stream of 0s, 1s, and errors.

## English Morphology

The last example is a morphological analyser. The input is a word followed by the end marker `#`. Letter edges consume the next letter and write nothing. Tag edges write a morphological tag and usually consume nothing, which is why they are labelled $\epsilon$ on the input side.

![EnglishMorphology](assets/EnglishMorphology.png)

The shared prefix is `lea`. After `lear`, `#` produces `+N` then `+SG`: `lear` is a singular noun. After `leaf`, `s#` produces `+N` then `+PL`.

`leave` splits. As a noun it can be `leave#` with `+N +SG`, or `leaves` with `+N +PL`. As a verb it can be `leave#` with `+V` and an empty output on `#`, or `leaves` with `+V +3SG`.

`lean#` can be `+ADJ` or `+V`. `leans` is the verb form, tagged `+V +3SG`. Every terminal state on the slide is accepting.
