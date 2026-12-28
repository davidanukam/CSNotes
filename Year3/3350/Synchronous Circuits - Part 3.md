# Synchronous Circuits

## Part 3: State Circuits

Part 2 stayed with combinational circuits: the output was a function of the current inputs. This lecture adds memory. The outline is digital signals, the clock, flip-flops and registers, and finite state machines.

## Digital Signals

### Digitalizing a Voltage

We digitalize an analog signal (voltage) to encode it as a binary string.

- "High" voltage $\Rightarrow 1$.
- "Low" voltage $\Rightarrow 0$.

![DigitalSignalWaveform](assets/DigitalSignalWaveform.png)

The period $T$ is one high-low cycle, and the slide writes $T = 1/\mathit{freq} \approx 1\,\mathrm{ns}$.

### Transmitting Digital Signals

For our purposes, we assume the following:

- Transmission is continuous. There's always something on the wire.
- Switching is effectively instantaneous.

### Grouping Signals

Four wires can be grouped as $X_3 X_2 X_1 X_0$ and read as a sequence of binary strings.

![GroupingSignalsSequence](assets/GroupingSignalsSequence.png)

Each dashed sample column is one 4-bit value, and the five values on $X$ are $5$, $6$, $8$, $1$, and $7$.

| sample | $X_3$ | $X_2$ | $X_1$ | $X_0$ | $X$ |
| --- | --- | --- | --- | --- | --- |
| 1 | 0 | 1 | 0 | 1 | 5 |
| 2 | 0 | 1 | 1 | 0 | 6 |
| 3 | 1 | 0 | 0 | 0 | 8 |
| 4 | 0 | 0 | 0 | 1 | 1 |
| 5 | 0 | 1 | 1 | 1 | 7 |

$0101$ is $5$, $0110$ is $6$, $1000$ is $8$, $0001$ is $1$, and $0111$ is $7$.

### Signals and Circuits

Unfortunately for us, combinational circuits cause **propagation delay**.

- The more complex the circuit, the longer the delay.
- Even every gate adds some delay.
- Consequently, the output of every combinational circuit is available some time after its inputs are available.

![AdderPropagationDelay](assets/AdderPropagationDelay.png)

A $4$-bit adder takes $A = [a_3, a_2, a_1, a_0]$ and $B = [b_3, b_2, b_1, b_0]$, and $C$ appears only after the adder propagation delay.

The example values on the slide are:

| $A$ | $2$ | $5$ | $3$ | $-3$ |
| --- | --- | --- | --- | --- |
| $B$ | $2$ | $1$ | $2$ | $3$ |
| $C$ | $4$ | $6$ | $5$ | $0$ |

### Dealing with Delay

Problems with propagation delay:

1. Inputs transmit (change) instantaneously, but outputs do not.
2. When can the next circuit read the outputs and ensure it is getting the correct value?

Solution: **synchronize** the circuits via a clock.

## The Clock

### The Clock Signal

![ClockPeriodDiagram](assets/ClockPeriodDiagram.png)

During each clock period the circuit does data transfer and computation, and the state is updated at the end of the period.

The clock is a digital signal which has a precise timing for switching from $1$ to $0$, or from $0$ to $1$.

Synchronous circuits use the clock to sync their executions, and to decide when to read inputs and outputs. It is the heartbeat of a synchronous system.

### How to Synchronize

Circuits usually synchronize to the **rising edge** of the clock.

- That is, at the transition from $0$ to $1$.
- Depending on the system, one can instead sync on the **falling edge**.

![ClockRisingEdgeSamples](assets/ClockRisingEdgeSamples.png)

At the four rising edges drawn on the slide, the pair $(b_0, b_1)$ is $0,0$, then $1,0$, then $0,1$, then $1,0$.

### Clock Multipliers

We know that CPU and memory operate at different speeds. So how do they synchronize?

- One central clock is used.
- The central clock is as slow as the slowest component.
- Faster components use a **clock multiplier**.

A clock multiplier multiplies the central clock frequency so that a fast component has many internal cycles for a single clock cycle of the entire system.

Note: this is simply a technicality of implementation. Generally, we still discuss speeds based on the frequency that the CPU experiences. In this way, our old metrics still work as they always have.

## Flip-Flops and Registers

### Circuits that Remember

Sometimes values on a wire (i.e. a bit) cannot be maintained indefinitely on that wire. Values must change.

- A **computer memory** is a circuit that remembers.
- Such remembering circuits are also used within other circuits to hold a state.
- This is again the idea of modular design.

**Flip-flop:** a circuit which implements a single bit of memory. All flip-flops are based on a simple design: the inputs, combined with the current state, give the next state.

**Register:** a storage for multiple bits of memory.

### Edge-Triggered Flip-Flop

This is a flip-flop which looks at its input on the edge of the clock, and copies it on its output:

- Rising edge or positive edge (usually), or
- Falling edge or negative edge.

![EdgeTriggeredFlipFlop](assets/EdgeTriggeredFlipFlop.png)

On each rising edge of $\mathit{CLK}$, $q$ copies the value that $d$ had at that edge, and holds it until the next edge.

This is a **delay flip-flop**.

### D Flip-Flop

**Delay flip-flop:** takes input and, with some delay, sets output equal to the input.

- Simplest (conceptually) flip-flop.
- Requires constant updating to maintain state.
- Grabs input on rising edge and outputs that until next clock cycle.
- Current state does not affect next state.

| $D$ | $Q$ | $Q_{next}$ |
| --- | --- | --- |
| 0 | - | 0 |
| 1 | - | 1 |

Flip-flops usually produce next state and negation of next state simultaneously. The D flip-flop therefore has outputs $Q$ and $\overline{Q}$, and a clock input.

### T Flip-Flop

**Toggle flip-flop:** if input is $1$, toggle current state.

- Uses current state to determine next state.
- $T \equiv 0 \Rightarrow$ "Hold". Next state is same as current.
- $T \equiv 1 \Rightarrow$ "Toggle". Next state is opposite of current.

| $T$ | $Q$ | $Q_{next}$ |
| --- | --- | --- |
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

The T flip-flop has inputs $T$ and $\mathit{clk}$, and outputs $Q$ and $\overline{Q}$.

### SR Flip-Flop

**Set-Reset flip-flop**

- Two inputs, $S$ (set), $R$ (reset), synchronized by a clock.
- $S \equiv 1 \Rightarrow$ "Set". Next state is $1$.
- $R \equiv 1 \Rightarrow$ "Reset". Next state is $0$.
- $S \equiv 0 \wedge R \equiv 0 \Rightarrow$ "Hold".

| $S$ | $R$ | $Q$ | $Q_{next}$ |
| --- | --- | --- | --- |
| 0 | 0 | - | $Q$ |
| 0 | 1 | - | 0 |
| 1 | 0 | - | 1 |
| 1 | 1 | - | - |

You cannot have both $S$ and $R$ set to $1$.

### JK Flip-Flop

**JK flip-flop**

- Two inputs, $J$ (set), $K$ (reset), synchronized by a clock.
- Same as SR except with toggle.
- $J \equiv 1 \wedge K \equiv 1 \Rightarrow$ "Toggle".

| $J$ | $K$ | $Q$ | $Q_{next}$ |
| --- | --- | --- | --- |
| 0 | 0 | - | $Q$ |
| 0 | 1 | - | 0 |
| 1 | 0 | - | 1 |
| 1 | 1 | - | $\overline{Q}$ |

### Registers

A register is just a collection of flip-flops.

- Technically, this is called a **shift register**.
- $n$-bits $\Longrightarrow$ $n$ flip-flops.
- The clock pulse is connected to all flip-flops.
- Can be encoded using any type of flip-flop.

![RegisterAsFlipFlops](assets/RegisterAsFlipFlops.png)

The $n$-bit register on the left is $n$ flip-flops sharing one clock, with bits $d_{n-1}$ through $d_0$ stored as $q_{n-1}$ through $q_0$.

This example is a parallel in, parallel out register.

### PIPO Registers

**Parallel In, Parallel Out Register:** all input bits come in in parallel, and output bits get output in parallel.

- Most common.
- Input/output of each flip-flop is independent.
- Can be encoded using any type of flip-flop.

### SIPO Registers

**Serial In, Parallel Out Register:** one input bit at a time, output all bits at once.

- Input bit moves through a chain of flip-flops.
- Transitions at each clock.

![SipoRegister](assets/SipoRegister.png)

Data In enters the first D flip-flop, each clock shifts that bit into the next flip-flop, and $Q_1$ through $Q_4$ can be read all at once.

- This example uses D flip-flops.
- Sometimes it is useful to clear the entire register without waiting $n$ cycles for $n$ bits of data to shift out.
- Additional control signals can be used to set all flip-flops to $1$ ($S$) or all flip-flops to $0$ ($R$).

### SISO and PISO Registers

**Serial In, Serial Out Register:** a linear chain of flip-flops.

- Output of one flip-flop is the input of the next.
- One input bit and one output bit.
- Kind of like a conveyor belt of bits.

**Parallel In, Serial Out Register:** a linear chain of flip-flops plus control circuits.

- Data loaded in parallel: $n$ flip-flops load $n$ bits at once.
- Data output in serial: acts as SISO for output.
  - Output one bit at a time.
  - Bits are shifted one over on each output.
- Requires clock and an additional write/shift control signal.

### Timing a Flip-Flop

All gates and circuits introduce propagation delay. For flip-flops this propagation delay is called **clk-to-q delay**.

![FlipFlopClkToQDelay](assets/FlipFlopClkToQDelay.png)

After a rising edge of $\mathit{CLK}$, $q$ does not change immediately: the gap down to the new $q$ value is the clk-to-q delay.

### Data Stability

Input to a flip-flop must have a stable value around the rising edge of the clock.

- Before the rising edge: **setup time**.
- After the rising edge: **hold time**.

![FlipFlopSetupHold](assets/FlipFlopSetupHold.png)

The input $d$ has to be stable in the setup window before the rising edge and in the hold window after it.

Despite how it is shown on that slide, hold time is less than clk-to-q delay.

### Hold Time, Data Stable Time, and Clk-to-Q Delay

![FlipFlopTimingRelations](assets/FlipFlopTimingRelations.png)

Around one rising edge, $t_{su}$ is the setup window, $t_h$ is the hold window, data must stay stable across both, and $d_{cq}$ is the later clk-to-q delay on $Q$.

In the figure, $t_{su}$, $t_h$, and $d_{cq}$ stand respectively for setup time, hold time, and clk-to-q delay. $T$ is the clock period.

### Accumulator

How to accumulate values (as a big sum) in a memory? Would the following work?

![UnclockedAccumulator](assets/UnclockedAccumulator.png)

The adder output $S$ is fed straight back into one of its own inputs, so nothing stops the sum from updating again.

This doesn't work. It would spin once per the circuit's propagation delay, not once per input. We need a clock to synchronize reading from the input.

### Clocked Accumulator

1. Insert a register to store the output.
2. Only need to clock the register, not the combinational circuit.
3. The clock on the register determines when the output of the circuit actually gets stored.

![ClockedAccumulator](assets/ClockedAccumulator.png)

$X_i$ and the register output $S_{i-1}$ feed the adder, the adder produces $S_i$, and the register stores that sum on the clock, with a reset line.

We have:

$$
S_i = S_{i+1} + X_i
$$

That is the formula written on the slide. The drawing itself labels the register output $S_{i-1}$, so the stored previous sum plus the new $X_i$ is what the adder is doing in the picture.

### Timing the Accumulator

![AccumulatorTiming](assets/AccumulatorTiming.png)

After reset, $X_i$ presents $X_0$, $X_1$, $X_2$, \ldots, and the stored sum steps from $0$ to $X_0$, then $X_0+X_1$, then $X_0+X_1+X_2$.

Clock must be slow enough to include:

- Adder delay,
- Clk-to-q,
- Setup time.

### Clock Frequency of a Synchronous Circuit

![SynchronousClockFrequency](assets/SynchronousClockFrequency.png)

Current state and the inputs enter the combinational logic, the next state is stored in the register, and that stored state feeds back as the current state.

**(Max Clock Freq.)**

$$
\begin{align*}
\text{Min. Clock Period}
&= \text{Combinational Circuit Propagation Delay} \\
&\quad + \text{Setup Time} \\
&\quad + \text{Clk-To-Q}
\end{align*}
$$

### Pipeline for Performance

![PipelineAddThenShift](assets/PipelineAddThenShift.png)

The adder and the shifter sit in one clock period, so $R_i$ is only ready after the whole add/shift propagation delay.

Delay of adder and shifter is very long.

- Forces the clock cycle to be very long.
- Slows down other circuits in this synchronous system.

![PipelinedAddAndShift](assets/PipelinedAddAndShift.png)

A register between the adder and the shifter splits the work, so $S_i$ and $R_i$ can move on successive, shorter clock cycles.

- Split add and shift into two different tasks.
- Insert a register between them to store results temporarily.
- Increase clock frequency.

### General Synchronous Systems

All systems follow a general pattern: a chain of logic circuit blocks, separated by registers, controlled by a single clock.

![GeneralSynchronousSystem](assets/GeneralSynchronousSystem.png)

Each combinational block is followed by a clocked register, outputs can be taken between stages, and a dashed path marks optional feedback.

Foreshadowing for the MIPS pipeline.

## Finite State Machines

### Introduction

We know **FSMs** from logic, formal languages, and complexity.

![MealyFsmSketch](assets/MealyFsmSketch.png)

Each node is a state, and each arrow is labeled by an input and an output, such as $\mathit{IN}/\mathit{OUT}$.

- Each state of the machine is a node.
- Inputs trigger a change of state and an output.
- This is a **Mealy machine**: outputs occur on transitions.
- **Moore machines** are equivalent.
  - Output is based on current state.

### FSMs as Circuits

FSMs have three types of components: state, input, and output.

- Just like a synchronous circuit.
- The clock controls when inputs are read and the transition to the next state happens.
- $\mathit{PS}$: present state. $\mathit{NS}$: next state.

![FsmAsCircuit](assets/FsmAsCircuit.png)

The combinational logic takes the input and the present state, produces the output and the next state, and the register stores that next state on the clock.

### Implementing the Logic

Next state and output are always just some Boolean combination of input and present state. Use our normal 4-step process:

1. Build a truth table.
2. Get canonical form.
3. Simplify.
4. Draw circuit.

![FsmExampleStateDiagram](assets/FsmExampleStateDiagram.png)

From state $0$, both inputs go to state $1$; from state $1$, both inputs go to state $2$; state $2$ stays or moves to $3$; and state $3$ returns to $2$ on input $0$.

The lecture table for that machine is:

| $\mathit{PS}$ | $\mathit{In}$ | $\mathit{NS}$ | $\mathit{Out}$ |
| --- | --- | --- | --- |
| 00 | 0 | 01 | 0 |
| 00 | 1 | 01 | 1 |
| 01 | 0 | 10 | 1 |
| 01 | 1 | 10 | 1 |
| 10 | 0 | 10 | 1 |
| 10 | 1 | 11 | 1 |
| 11 | 0 | 10 | 0 |
| 11 | 1 | 11 | 1 |

Let $\mathit{PS} = PS_1 PS_0$, $\mathit{In} = I$, $\mathit{NS} = NS_1 NS_0$, and $\mathit{Out} = O$. From the truth table:

$$
\begin{align*}
NS_1
&\equiv \Sigma(2,3,4,5,6,7) \\
&\equiv \overline{PS_1} PS_0 \overline{I} + \overline{PS_1} PS_0 I + PS_1 \overline{PS_0} \overline{I} + PS_1 \overline{PS_0} I + PS_1 PS_0 \overline{I} + PS_1 PS_0 I \\
&\equiv \cdots \\
&\equiv PS_1 + PS_0
\end{align*}
$$

$$
\begin{align*}
NS_0
&\equiv \Sigma(0,1,5,7) \\
&\equiv \overline{PS_1}\,\overline{PS_0}\,\overline{I} + \overline{PS_1}\,\overline{PS_0} I + PS_1 \overline{PS_0} I + PS_1 PS_0 I \\
&\equiv \cdots \\
&\equiv \overline{PS_1}\,\overline{PS_0} + PS_1 I
\end{align*}
$$

$$
\begin{align*}
O
&\equiv \Sigma(1,2,3,4,5,7) \\
&\equiv \overline{PS_1}\,\overline{PS_0} I + \overline{PS_1} PS_0 \overline{I} + \overline{PS_1} PS_0 I + PS_1 \overline{PS_0} \overline{I} + PS_1 \overline{PS_0} I + PS_1 PS_0 I \\
&\equiv I + \overline{PS_1} PS_0 + PS_1 \overline{PS_0} \\
&\equiv I + (PS_1 \oplus PS_0)
\end{align*}
$$

![FsmNextStateCircuit](assets/FsmNextStateCircuit.png)

$NS_1$ is $PS_1$ OR $PS_0$, $NS_0$ is $(\overline{PS_1}\,\overline{PS_0})$ OR $(PS_1 I)$, and $O$ is $I$ OR $(PS_1 \oplus PS_0)$.

### FSMs are Synchronous Systems are FSMs

Essentially every synchronous system can be modelled by an FSM.

A valid design strategy for integrated circuits and specialized hardware includes:

1. Turn problem into FSM.
2. Turn FSM into truth table.
3. Turn truth table into circuit.

The lecture's full example is an elevator-controlling circuit, from the [Princeton FSM tutorial](https://www.cs.princeton.edu/courses/archive/spr06/cos116/FSM_Tutorial.pdf).
