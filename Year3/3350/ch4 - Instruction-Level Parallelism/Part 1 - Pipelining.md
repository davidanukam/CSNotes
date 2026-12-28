# Pipelining

This lecture is Chapter 4, Instruction-Level Parallelism, Part 1. The single-cycle datapath finishes one instruction before the next one starts. Pipelining keeps several instructions in flight at once, each in a different stage of the datapath.

## Instruction-Level Parallelism

**Instruction-level parallelism (ILP)** is a measure of the number of instructions a computer architecture can perform simultaneously.

ILP is usually achieved dynamically, after compile time, by the processor itself manipulating the program execution. Circuitry and the matching control signals have to be added so the processor can run many instructions at once and handle that dynamic behaviour.

ILP shows up in several ways. This chapter looks at:

- **Pipelining:** execution of multiple instructions in parallel by a single execution unit
- **Superscalar execution:** execution of multiple instructions in parallel by using multiple execution units
- **VLIW (very long instruction word):** the program explicitly specifies instructions to execute in parallel, for example one addition, one multiplication, and two loads
- **Register renaming:** a technique that can expose more opportunities for ILP by eliminating false data dependencies
- **Branch prediction:** circuitry that guesses which way a branch (an if–then–else structure) will go before this is known definitively

This part is about pipelining. The lesson goals are:

- Single-cycle vs multi-cycle vs pipelined datapath
- Pipelining as a way to achieve parallelism
- The circuitry that enables multi-cycle datapaths, which in turn enables pipelining, and that decreases the minimum clock cycle time
- Pipelining metrics: latency, throughput, ideal speedup, actual speedup

## What Pipelining Means

We already pipelined combinational circuits: break the circuit up, reduce the propagation delay, insert a register to store intermediate results, and raise the clock frequency.

![CombinationalCircuitPipelining](../assets/CombinationalCircuitPipelining.png)

The right circuit stores the adder result in `reg2`, so the adder and the shifter can work on different values in the same cycle.

The same word gets used in a few related ways:

- **Unix pipe:** pass data from one program to another, like `ls -la | grep "foo.txt"`
- **Data pipeline:** a sequential series of processing elements (CPUs, circuits, programs) where the output of one is passed as the input to another. Buffer storage sits between elements to hold temporary data
- **Pipelining:** a technique for ILP where each stage of the datapath is always kept busy. Instructions are overlapped

On the RISC datapath, each stage is executing a different instruction. Five stages means five instructions executed at once.

![RiscPipelineOverlap](../assets/RiscPipelineOverlap.png)

The highlighted column is one clock cycle: the first instruction is in WB, the second in MEM, the third in EX, the fourth in ID, and the fifth in IF.

## Laundry Analogy

The lecture uses four loads of laundry, A, B, C, and D. Each load needs Wash, Dry, Fold, and Put-away, and each stage takes 30 minutes.

### Sequential laundry

Each load is finished before the next one starts: Wash A, Dry A, Fold A, Put-away A, then the same for B, and so on.

![LaundrySequential](../assets/LaundrySequential.png)

Doing the four loads one after another takes 8 hours.

### Pipelined laundry

Each stage still processes loads one at a time, but the loads overlap. There is no dependency between drying load A and washing load B. While A is being put away, B is being folded, C is drying, and D is washing.

![LaundryPipeline](../assets/LaundryPipeline.png)

The overlapped schedule finishes the same four loads in 3.5 hours.

### Terms from the analogy

![LaundryFillDrain](../assets/LaundryFillDrain.png)

Fill time is the stretch at the start where not every laundry stage is busy yet, and drain time is the stretch at the end after the last load has started.

- **Pipelining:** many tasks (loads of laundry) being executed simultaneously using different resources (washer, dryer, and so on)
- **Latency:** time to complete a single task. This does not change. Each load by itself still takes 2 hours
- **Throughput:** number of tasks that can be completed in one unit of time. This increases
- Potential speedup via pipelining equals the number of stages in the pipeline
- Actual speedup never exactly equals the potential
- **Fill time:** time taken to fill the pipeline. Initially, not every stage is used
- **Drain time:** time taken to empty the pipeline. Not all stages are used once the last task begins

A faster washing machine does not raise the pipeline speed. If the washer now takes 20 minutes, the dryer still takes 30 minutes, and the washer has to wait for the dryer before the load can move on. The pipeline is limited by the slowest stage.

## The Five RISC Stages

![RiscDatapathFiveStages](../assets/RiscDatapathFiveStages.png)

The RISC datapath is split into IF, ID, EX, MEM, and WB, drawn underneath as instruction cache, register file, ALU, data cache, and register write-back.

- **IF:** instruction fetch
- **ID:** decode / register read
- **EX:** execute
- **MEM:** memory access
- **WB:** register write

## Single-Cycle Datapath

On the single-cycle datapath the clock cycle has to be long enough for the **critical path**, the time for data to pass through the entire datapath.

The lecture assumes:

- Accessing memory takes 200 ps, and ALU propagation delay is 200 ps. That covers IF, EX, and MEM
- Accessing registers takes 100 ps. That covers ID and WB

The minimum clock cycle is the sum of all stages, because some instructions use every stage:

$$
200 + 100 + 200 + 200 + 100 = 800\text{ps}
$$

| Instr. | IF | ID | EX | MEM | WB | Total |
| --- | --- | --- | --- | --- | --- | --- |
| R-type | 200ps | 100ps | 200ps | - | 100ps | 600ps |
| Branch | 200ps | 100ps | 200ps | - | - | 500ps |
| sw | 200ps | 100ps | 200ps | 200ps | - | 700ps |
| lw | 200ps | 100ps | 200ps | 200ps | 100ps | 800ps |

`lw` is the long one, so the single-cycle clock is 800ps. Every instruction, including a branch that only needs 500ps, waits out that same 800ps cycle.

Ways to improve datapath performance listed on the slide:

- Clock frequency
- Parallel execution of instructions via overlap: pipelining
- Superscalar, VLIW (later)
- Branch prediction (later)

## Multi-Cycle Datapath and Pipeline Registers

The combinational-circuit review is the same idea again: break up the circuit, insert a register for the intermediate result, and raise the clock frequency.

![MultiCycleDatapathRegisters](../assets/MultiCycleDatapathRegisters.png)

The MIPS multi-cycle datapath places a pipeline register between stages: IF/ID after fetch, ID/EX after decode, EX/MEM after execute, and MEM/WB after memory.

Those **pipeline registers** (also called inter-stage registers) hold the values a later stage still needs after the earlier stage has moved on to the next instruction. The PC is updated from the branch/jump mux, and the system clock drives every pipeline register.

On the multi-cycle datapath the clock cycle only has to cover the slowest stage. With the same stage times as above, the minimum clock cycle is 200ps.

| Instr. | IF | ID | EX | MEM | WB | Total |
| --- | --- | --- | --- | --- | --- | --- |
| R-type | 200ps | 100ps | 200ps | - | 100ps | 600ps |
| Branch | 200ps | 100ps | 200ps | - | - | 500ps |
| sw | 200ps | 100ps | 200ps | 200ps | - | 700ps |
| lw | 200ps | 100ps | 200ps | 200ps | 100ps | 800ps |

ID and WB only need 100ps, but the clock is still 200ps because IF, EX, and MEM need that long. A `lw` still takes 800ps of work. The difference is that each 200ps tick advances the instruction by one stage, so another instruction can enter IF on the next tick.

## Why Pipelining, Once Frequency Hits a Wall

Increasing clock frequency is limited by energy issues. We could keep splitting the datapath into more stages, but that:

- requires more registers
- increases complexity in the datapath and controller design, which is overhead
- is still limited by the slowest stage (memory)

The other route is to use the parallelism pipelining already gives. Overlapping instruction execution yields fewer cycles per instruction (CPI).

The classic performance equation is:

$$
\text{CPU time} = \text{Instruction\_count} \times \text{CPI} \times \text{clock cycle}
$$

or

$$
\text{CPU time} = \text{Instruction\_count} \times \text{CPI} / \text{clock rate}
$$

## RISC Pipeline Timing

The idea is to overlap instructions: start the next one before the former completes.

| | Cycle 1 | Cycle 2 | Cycle 3 | Cycle 4 | Cycle 5 | Cycle 6 | Cycle 7 | Cycle 8 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| lw | IFetch | Dec | Exec | Mem | WB | | | |
| sw | | IFetch | Dec | Exec | Mem | WB | | |
| add | | | IFetch | Dec | Exec | Mem | WB | |

![RiscPipelineTiming](../assets/RiscPipelineTiming.png)

In this schedule `sw` still walks through WB and `add` still walks through Mem, even though those stages do no useful work for those instructions, and the slide marks Cycle 6 as wasted.

Some instructions waste a cycle as they flow through unused stages. In the example, Cycle 6 is wasted: `sw` is in WB and `add` is in Mem, and neither instruction needs that stage.

- **Latency:** time to complete one instruction. Pipelining does not decrease it. Latency may actually increase slightly if each stage originally did not take the same amount of time
- **Throughput:** number of instructions that can be completed in some amount of time. This increases with pipelining
- Once the pipeline is full, CPI can equal 1

## Worked Timing: Three Loads

The lecture compares three `lw` instructions on the two datapaths. \(T_c\) is the clock cycle time.

![PipelineWithWithout](../assets/PipelineWithWithout.png)

On the single-cycle datapath each load occupies a full 800ps, while the pipelined datapath starts the next load every 200ps and finishes the third load at 1400ps.

Single-cycle, \(T_c = 800\)ps:

- Each `lw` takes 800ps
- Three loads take \(3 \times 800 = 2400\)ps

Pipelined, \(T_c = 200\)ps:

- The first load still needs five 200ps stages, so it finishes at 1000ps
- Each later load starts 200ps after the previous one
- The third load finishes at 1400ps

The stages are uneven: ID and WB are only 100ps, and the clock is set by the 200ps stages.

## Speedup

![PipelineFillDrain](../assets/PipelineFillDrain.png)

Fill time is the time until every stage holds an instruction, and drain time is the time after the last instruction enters until the pipeline empties.

- Potential speedup via pipeline parallelism equals the number of stages. 5 stages means 5x potential speedup
- A pipeline is full when every stage is occupied by an instruction. A stage does not have to be doing useful work
- Fill time and drain time reduce actual speedup

If the time for each stage is the same, and enough instructions are processed that fill time is negligible:

$$
\text{Ideal Speedup} = \text{Number of Stages}
$$

Otherwise:

$$
\text{Actual Speedup} = \frac{\text{Time to complete}_{\text{single-cycle}}}{\text{Time to complete}_{\text{pipelined}}}
$$

A single-cycle datapath always has latency less than or equal to a multi-cycle or pipelined datapath. In the numbers above, one `lw` is 800ps on the single-cycle machine and \(5 \times 200 = 1000\)ps once every stage is charged a full 200ps tick.

### Three `lw` instructions

- Single-cycle datapath: 800ps clock cycle
- Pipelined: 200ps clock cycle
- Uneven stage times: ID and WB are only 100ps
- 3 `lw` instructions

$$
\text{Actual Speedup} = \frac{2400}{1400} = 1.714
$$

### One million `lw` instructions

$$
\text{Actual Speedup} = \frac{1000000 \times 800}{1000000 \times 200 + 800} \approx 4
$$

The \(+ 800\) is the leftover fill cost. With a million instructions that cost barely moves the ratio, and the speedup sits near 4 rather than the ideal 5, because the clock is 200ps while a single-cycle `lw` was 800ps.

## Calculating Pipelined Time

Start from the classic equation:

$$
\text{CPU time} = \text{Instruction\_count} \times \text{CPI} \times \text{clock cycle}
$$

Time for pipelined execution, assuming no stalls or hazards:

$$
\text{Time}_{\text{pipelined}} = \text{Fill time} + (\text{IC} \times \text{clock cycle})
$$

- Once the pipeline is full, one instruction completes every cycle, so CPI is 1. That is the \(\text{IC} \times 1 \times \text{clock cycle}\) part
- The pipeline is only not full during fill time or drain time
- Fill time = Drain time = \((\text{number of stages} - 1) \times \text{clock cycle}\)
- This assumes the number of instructions is greater than the number of stages

For the three-load example, fill time is \((5 - 1) \times 200 = 800\)ps, and

$$
\text{Time}_{\text{pipelined}} = 800 + (3 \times 200) = 1400\text{ps}
$$

which is the same 1400ps used in the speedup calculation.

## Recap From the Lecture

- Pipelining is the simultaneous execution of multiple instructions, each in a different stage of the datapath
- Pipelining gives increased clock frequency by using a multi-cycle datapath, limited by the slowest stage
- Pipelining gives essentially a CPI of 1
- Speedup has to account for fill time and drain time
- All of this assumed there are no conflicts between instructions, hardware, or circuits. Pipeline hazards severely impact performance and potential speedup, which is Part 2
