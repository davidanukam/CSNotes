# GPU Architecture

Multicores and multiprocessors still leave a lot of work on the table when the problem is a huge pile of similar operations. This lecture is **GPU architectures**: hardware accelerators, SIMT, warps, the GPU memory hierarchy, coalescing, shared memory, bank conflicts, and tensor cores.

## Introduction

### Hardware accelerators

Demands for performance require adaptations in hardware and programming beyond multicores and multiprocessors.

**Hardware accelerators** are specialized hardware that can perform certain operations more efficiently than general-purpose CPUs.

- Graphics Processing Units; **GPUs**
- Field Programmable Gate Arrays; **FPGAs**
- Application-Specific Integrated Circuits; **ASICs**

The tradeoff is efficiency versus flexibility. An ASIC can be extremely efficient for one job. A CPU stays flexible and handles everything.

### Heterogeneous computing

Combining a general-purpose CPU (the **host**) with a hardware accelerator (the **device**) in a single computer system gives rise to **heterogeneous computing**.

![HeterogeneousComputing](assets/HeterogeneousComputing.png)

Notice serial code staying on the host while a parallel kernel is launched onto the device, which runs many copies of that kernel before control returns to the host.

### General purpose programming on GPUs

From the mid-2000s, graphics cards have been used for more than graphics. The hardware is specialized and optimized for **matrix and vector operations**, which shows up in scientific computing, AI and machine learning, cryptography, and similar workloads. The lecture names CUDA and OpenCL as the programming interfaces for that general-purpose GPU work.

### Different styles of GPU

Based on the organization of the microarchitecture, datapaths, and so on, different GPUs have better performance for specific tasks. The split can be floating-point versus integer, and half- versus single- versus double-precision.

NVIDIA gives several GPU flavours specialized to different purposes:

- **GeForce:** consumer-level graphics, video games
- **Quadro/RTX:** high-end workstation, digital media, scientific computing
- **Tesla/Data Center GPUs:** not for graphics. HPC, scientific computing, supercomputers

### CPU versus GPU organization

![CpuVsGpuOrganization](assets/CpuVsGpuOrganization.png)

Notice the CPU spending a large fraction of the chip on control and cache with a handful of ALUs, while the GPU spends almost the whole chip on functional units.

| | CPU | GPU |
| --- | --- | --- |
| Parallelism in the chip | SMT, superscalar, multicore | Dozens to hundreds of FUs |
| Memory transactions | Minimize latency | Maximize bandwidth |
| “Working memory” of a problem | $\sim$10s of MBs | Hundreds of MBs to GBs |
| How memory delay is handled | Multi-level cache hierarchy minimizes AMAT | Massive parallelism hides memory latency with independent computation |

## GPU microarchitectures

### NVIDIA microarchitecture history

![NvidiaMicroarchitectureHistory](assets/NvidiaMicroarchitectureHistory.png)

Notice peak Tflops/s climbing from Tesla and Fermi through Kepler, Maxwell, Pascal, and Turing, with TITAN RTX near 16 Tflops/s and GTX 8800 near the bottom.

The chart is labelled in Tflops/s and groups cards by architecture: TESLA, FERMI, KEPLER, MAXWELL, PASCAL, TURING. Later architectures and higher-end cards in the same family sit higher on the plot.

### SIMT

**SIMT**, **Single Instruction Multiple Threads**, combines SIMD processing with hardware multithreading.

At the lowest level, a GPU datapath looks like a vector or SIMD processor, with many parallel lanes. SIMT allows:

- SIMD hardware to operate on non-contiguous data
- Branching and conditional execution through masking

Context switching occurs very frequently and very quickly, possibly after each individual instruction.

### Streaming multiprocessor

A **Streaming Multiprocessor (SM)** is one SIMD processor of many on a GPU.

Each SM has many **streaming processors**, or **CUDA cores**, or **SIMD lanes**.

In the Fermi microarchitecture, there are 32 cores/lanes per SM. The datapath has 4 “branches”:

- 2 groups of 16 cores
- 1 group of 16 load/store units
- 1 group of 4 SFUs

The SM has 32,768 registers, which is 1024 registers per core, and that supports very fast context switching.

There are limitations on what kinds of operations can occur at once: only 16 load/store units, and 4 **special function units**.

![StreamingMultiprocessor](assets/StreamingMultiprocessor.png)

Notice the Fermi SM has an instruction cache, warp schedulers, a large register file, 32 CUDA cores, LD/ST units, SFUs, TEX units, and 64 KB of shared memory / L1 cache.

### Threading model for GPUs

- **Thread:** a single core/lane within an SM. One instruction being executed on one data item.
- **Warp:** a group of 32 threads which execute together on an SM.
- **Thread block:** a collection of warps which are assigned to an SM. The warp scheduler switches between different warps to hide memory latency with computation (recall dynamic superscalar).
- **Kernel grid:** a collection of blocks executing on a GPU.

![GpuThreadingModel](assets/GpuThreadingModel.png)

Notice a thread running on a core, a thread block running on a streaming multiprocessor, and a kernel grid running on the complete GPU.

### Warp scheduling

- Fermi scheduled a half-warp per scheduler per cycle.
- Post-Fermi, each scheduler issues one warp per cycle.
- In Maxwell, dispatch up to 2 warp instructions per cycle.

### Instruction replay

**Instruction replay** means issuing a warp instruction multiple times. Multiple cycles may be needed to execute a full warp of instructions.

Numeric examples from the lecture:

- Load and store: $32$ threads $/ 8$ units $= 4$ cycles.
- SFU (`log`, `sin`, `cos`, etc.): $32$ threads $/ 8$ units $= 4$ cycles.
- Double precision FP: $32$ threads $/ 16$ units $= 2$ cycles. There are 32 cores, but each core is only 32-bits wide.

So a 32-thread warp does not always finish in one cycle. If the SM only has 8 load/store units, the warp’s 32 loads are replayed across 4 cycles.

### Warp divergence

If threads in a warp do not all execute the same instruction, apply a **warp mask** so that some threads within a warp do nothing.

```c
if (threadIdx.x < 4) {
    A;
    B;
} else {
    X;
    Y;
}
Z;
```

![WarpDivergence](assets/WarpDivergence.png)

Notice Pre-Volta running the then-path and else-path as two masked stretches before reconverging on Z, while Post-Volta can interleave the masked sides and still run Z after the branch.

On the Pre-Volta picture, A and B run only on the threads that took the `if`, then X and Y run only on the threads that took the `else`, then the warp reconverges for Z. The Post-Volta picture still uses masking, but the two sides of the branch can be interleaved instead of running as two fully separate stretches.

## GPU memory organization

### Maxwell architecture

![MaxwellArchitecture](assets/MaxwellArchitecture.png)

Notice four GPCs around a central L2 cache, with memory controllers on the sides and a PCI Express 3.0 host interface along the top.

### GPU memory hierarchy

- **L1 Cache:** on-chip data cache per SM, shared by all active warps.
- **Shared Memory:** specially allocated memory within L1 that is shared between threads of a thread block.
- **L2 Cache:** on-chip cache that is shared by all SMs.
- **Device Memory:** DRAM-based main memory on the GPU card.
- **System Memory:** the main memory of the computer.

![GpuMemoryHierarchy](assets/GpuMemoryHierarchy.png)

Notice each SM has its own L1, all of those L1s feed one L2, then GPU memory, then system memory.

### L1 and shared memory

Programs can reserve space within L1 for **shared memory** between threads in a thread block.

- This enables very fast inter-thread communication.
- Allocated shared memory fills contiguous cache lines.

L1 cache read/write ports are implemented as **banks**.

- Each bank can be accessed simultaneously.
- Access to the same bank must be serialized. That is a **bank conflict**.
- Bandwidth is 32 bits per bank per clock cycle.

![SharedMemoryBanks](assets/SharedMemoryBanks.png)

Notice T0–T31 hitting words 0–31 one per bank, while word 1 and word 33 both sit in BANK 1 so those two accesses have to be serialized.

### Coalesced memory transactions

Memory transactions between device memory and L2 are wide: 48 bytes Pre-Pascal, 512 bytes Post-Pascal.

If the data being accessed by threads in a warp is not contiguous, the worst case requires one serialized transaction per thread.

Access contiguous and aligned data for **coalesced transactions**. The lecture calls this “inter-thread spatial locality”: neighbouring threads in the warp should touch neighbouring addresses.

![CoalescedMemoryTransactions](assets/CoalescedMemoryTransactions.png)

Notice the warp’s addresses all falling in the cache-line range from 128 to 256, so they collapse into a small number of wide coalesced transactions.

## Recent advancements

### Tensor cores

Starting from Volta, **tensor cores** were added to directly support deep learning.

Each tensor core contains 64 **FMA** units: **fused multiply-add**. Each FMA unit is limited to 16-bit floating point numbers. A tensor core is one of the four processing blocks of a Volta SM.

![VoltaTensorCores](assets/VoltaTensorCores.png)

Notice one Volta processing block has FP64, INT, FP32, and two tensor cores, and the 4×4 tiles on the left are the matrix FMA $D = A \times B + C$.

### Tensor cores: FMA

Logically, a tensor core organizes its FMA units in a $4 \times 4 \times 4$ grid to compute a $4 \times 4$ matrix FMA.

Warp-level operations can be used to compute a $16 \times 16 \times 16$ FMA by repeated tensor core $4 \times 4 \times 4$ instructions.

$$
D = A \times B + C
$$

![TensorCoreFma](assets/TensorCoreFma.png)

Notice A and B are FP16, C and D can be FP16 or FP32, and the Volta tensor picture stacks those 4×4 tiles into the 3D FMA grid.

### Tensor cores: Turing

INT4 and INT8 precision in Turing tensor cores improves throughput.

![TuringTensorCores](assets/TuringTensorCores.png)

Notice Pascal as the baseline, then Turing FP16 at 8× throughput, Turing INT8 at 16×, and Turing INT4 at 32×.

### Tensor cores: Ampere

![AmpereTensorCores](assets/AmpereTensorCores.png)

Notice each Ampere panel comparing a V100 operation with the A100 tensor-core version: FP16 with sparsity 6×, TF32 with sparsity 20×, FP64 2.5×, and INT8 with sparsity 20×.

The Ampere slide is a throughput comparison against V100:

- NVIDIA V100 Tensor Core FP16 versus NVIDIA A100 Tensor Core FP16 with sparsity: 6× throughput
- NVIDIA V100 FP32 versus NVIDIA A100 Tensor Core TF32 with sparsity: 20× throughput
- NVIDIA V100 FP64 versus NVIDIA A100 Tensor Core FP64: 2.5× throughput
- NVIDIA V100 INT8 versus NVIDIA A100 Tensor Core INT8 with sparsity: 20× throughput

### Sparse tensor cores

Selection of non-zero elements allows hardware to dynamically compress data with no software intervention.

![SparseTensorCores](assets/SparseTensorCores.png)

Notice dense weights being pruned to 2:4 sparsity, compressed into non-zero values plus indices, and then used by the sparse tensor core to select matching activations for the dot-product.

The 2:4 pattern is the numeric detail on the slide: 2 non-zero and 2 zeros out of 4 entries. After compression, the sparse tensor core does not multiply the zeros. It selects the matching activations using the stored indices.
