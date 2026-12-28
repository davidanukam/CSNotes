# Parallel Architecture

ILP inside one core has mostly topped out. This lecture moves the performance story to **parallel architectures**: SIMD, multiprocessors, multi-core chips, cache coherence, false sharing, and multithreading.

## Why multicore

Recall the walls from earlier in the course:

- Processor-memory gap
- Power wall
- Moore’s law failing?

One of the great ideas in computer architecture is performance via parallelism. Two newer reasons show up here:

- ILP has hit a peak within current power and thermal constraints.
- Vector operations and SIMD processors can be leveraged, but that limits parallelism to a single instruction type.

![MulticorePerformancePlot](assets/MulticorePerformancePlot.png)

Notice frequency and power flattening after about 2005 while transistor count and core count keep rising, and parallel application performance keeps climbing after sequential performance stalls.

### SIMD processors

**SIMD processors** are sometimes called **vector processors**. Not every SIMD processor is a vector processor.

They execute a **Single Instruction** on **Multiple Data** elements. In a vector processor the data elements must be adjacent.

**SSE** (Streaming SIMD Extension) extends x86 for vectorized instructions on modern Intel and AMD CPUs.

The loop

```c
int i = 0;
for (i; i < n; i++) {
    A[i] += 10;
}
```

can be unrolled

```c
int i = 0;
for (i; i < n; i += 4) {
    A[i] += 10;
    A[i+1] += 10;
    A[i+2] += 10;
    A[i+3] += 10;
}
```

and executed using a 128-bit ($4 \times 32$-bit int) vectorized instruction. One instruction adds 10 to four adjacent ints.

### Flynn’s taxonomy

**Flynn’s taxonomy** characterizes an architecture’s parallelism by instruction streams and data streams.

| | Single instruction stream | Multiple instruction streams |
| --- | --- | --- |
| Single data stream | SISD | MISD |
| Multiple data streams | SIMD | MIMD |

- **SISD:** the normal architecture, basic von Neumann architecture.
- **SIMD:** a single instruction applied to multiple data elements. Sometimes called a vector processor.
- **MISD:** obscure and not usually used. A data pipeline where each stage performs a different operation.
- **MIMD:** a multiprocessor. Multiple processors fetch different instructions and operate on different data.

## Multiprocessors and multi-core processors

### Multiprocessors

**Multiprocessors** belong to the MIMD type. They have multiple, independent processors executing different instructions or programs. A computer with literally multiple processors.

### Multi-core processors

**Multi-core processors** are still MIMD, but they differ from multiprocessors.

They are also called a **chip-level multiprocessor**: the processor itself has multiple processors (**cores**). Contrast that with superscalar, which is only SISD. Each core can execute a completely different instruction stream.

![MultiCoreProcessorCaches](assets/MultiCoreProcessorCaches.png)

Notice each core has private 32 KB I&D L1 caches and a private 256 KB L2, while the 8 MB L3 cache is shared by all four cores.

![ModernMultiCoreCircuitry](assets/ModernMultiCoreCircuitry.png)

Notice each core has a separate L2 cache, the L3 cache is one shared region at the bottom, and the memory controller sits along the top.

### Multiprocessor versus multi-core

Each processor in a multiprocessor system can also be multi-core.

To the operating system, each core is seen as an independent processor. Cores within a processor usually share some cache. That gives better performance to processes which need to share information, for example multiple threads within a single process.

### Simultaneous multi-threading

**Simultaneous multi-threading (SMT)** is hardware-level support within a single core to handle multiple threads at once.

- One SMT core presents itself to the OS as multiple processors, one for each possible thread.
- Intel calls this **hyperthreading**.
- The hardware is not necessarily completely duplicated the way cores are, but there is some redundancy in the datapath.
- It is sort of like superscalar for ILP, except the instructions come from different instruction streams.

![SimultaneousMultithreading](assets/SimultaneousMultithreading.png)

Notice Thread 0 and Thread 1 each have an instruction queue, and the hardware scheduler mixes instructions from both queues into one execution pipeline.

### Pros and cons of multi-(core) processors

- Possible throughput increases are substantial.
- They allow multi-tasking in the OS.
- Parallelism tackles the power wall, Moore’s law, and performance bottlenecks.

The limits:

- A single program cannot always make use of multiple cores or processors.
- You must program explicitly for parallelism. Parallel programming is hard.
- You must explicitly program for **thread-level parallelism (TLP)**.
- Some tools try to help: compiler vectorization, Open-MP, Cilk.
- There is still only one global memory.

### Multi-core configurations

![MultiCoreConfigurations](assets/MultiCoreConfigurations.png)

Notice the four layouts differ in which cache level is private and which is shared: dedicated L1 only, dedicated L2, shared L2, or private L2 with a shared L3.

- (a) Dedicated L1 cache: each core has its own L1-D and L1-I. L2, main memory, and I/O are shared.
- (b) Dedicated L2 cache: each core has private L1 and L2. Main memory and I/O are shared.
- (c) Shared L2 cache: private L1s, one L2 shared by every core.
- (d) Shared L3 cache: private L1 and L2, one L3 shared by every core.

## Cache coherency

### The problem

If each processor (core) has its own (L1) cache, then it also has its own copy of memory.

If two cores both have a copy, how does one core get the write updates of another core? This is the problem of **cache coherence**.

Writing back to lower levels of cache which are shared by multiple processors (cores) is not sufficient. Changes also have to be propagated among cores. This is particularly a problem if that lowest level is very slow memory.

Cache coherency is usually performed on a per cache block basis, not per memory word or address.

### Coherency and consistency

**Coherency:** if processor P1 reads a value of a particular memory address after processor P2 writes to it (and no other writes have occurred to that address), then P1 must read the value P2 wrote.

**(Sequential) consistency:** all writes to a memory address must be performed in some sequential order.

Coherency is about what value is read. Consistency is about when the value is written.

A cache coherency solution needs two parts:

- **Write propagation:** writes to a cache block must be propagated to other copies of that same cache block in other caches.
- **Transaction serialization:** reads and writes to a particular address must be seen by all processors in the same order.

### Snooping policies

Whenever a processor reads from or writes to a lower level of cache, those transactions are broadcast on some shared global bus.

A **snooping policy** (also called **bus sniffing**) has all cores monitor this bus for all requests and responses, and act accordingly.

- **Write invalidate protocol:** when a write is broadcast, all other cores which share a copy of the address being written to invalidate their copies.
- **Write update protocol:** when a write is broadcast, all other cores which share a copy of that address update their local copy with the value which was broadcast.

In either case, serialization is handled by mutually exclusive access to the global bus. A core stalls if the bus is busy.

### Invalidate versus update

Consider multiple writes to the same memory address without any reads. Consider also writes to adjacent memory words within a single cache block.

Both of these cases are common, due to temporal and spatial locality. Both of these cases require multiple update signals and new values to be sent across the bus. Only one invalidate signal would be needed in either case.

Bus bandwidth is a precious resource. Invalidate protocols are preferred because they need less bandwidth. Modern CPUs use invalidate protocols over update protocols.

## The MESI protocol

**MESI** is an invalidate snooping protocol which adds several optimizations to further reduce bus bandwidth.

A normal cache has a “valid” state and, if it uses a write-back policy, a “dirty” state. MESI adds **Exclusive** and **Shared** states. M corresponds to dirty, I corresponds to invalid.

If a cache block is Exclusive, the core can avoid broadcasting a write. MESI is described by looking at what happens on read misses, read hits, write misses, and write hits.

Each cache block in each processor’s cache has one of 4 states:

- **Modified:** the cache block is exclusively owned by the processor and is dirty (it differs from main memory).
- **Exclusive:** the cache block is exclusively owned by the processor and is clean (the same value as main memory).
- **Shared:** the cache block is shared between multiple processors and is clean.
- **Invalid:** the cache block was loaded into cache but its value is no longer valid.

### MESI read hit

The cache block’s state is one of M, E, or S to be considered a hit. Nothing to do: just return the value and do not change states. If the state is M, the cache block is dirty, and that is fine for this particular core.

### MESI read miss

**Case 1: no copies anywhere.**

- The requesting core waits for a response from lower level memory.
- The value is stored in cache with state E.

**Case 2: one cache has an E copy.**

- The snooping cache hears the read request and puts a copy of the value on the bus.
- The access to lower level memory is abandoned.
- The requesting core reads the value from the bus.
- Both cores set the cache block’s state to S.

**Case 3: several caches have an S copy.**

- One snooping cache hears the request and puts a copy on the bus.
- The access to lower level memory is abandoned.
- The requesting core reads the value from the bus and sets its state to S.
- All copies are still in state S.

**Case 4: one cache has an M copy.**

- The snooping cache hears the read request and puts a copy on the bus.
- The access to lower level memory is abandoned.
- The requesting core reads the value from the bus and sets its state to S.
- The snooping core sets its state to S and writes the updated value back to main memory.

### MESI write hit

The cache block’s state is one of M, E, or S to be considered a hit.

**If in M state:**

- The cache block is exclusively owned and already dirty.
- Update the cache value. No state change.

**If in E state:**

- The cache block is exclusively owned and clean.
- Update the cache value, set the state to M.

**If in S state:**

- The cache block is shared but clean.
- The requesting core broadcasts an invalidate on the bus.
- Snooping cores with an S copy change to I.
- The requesting core updates the cache value and sets the state to M.

### MESI write miss

This one is tricky. The core needs to read first and then write.

**Case 1: no other copies.**

- Read from main memory, write the new value in cache, set the state to M.

**Case 2: other copy is in E state, or other copies are in S state.**

- The requesting cache requests **Read With Intent To Modify** (RWITM).
- The snooping cache(s) hear the RWITM request, put a copy on the bus, and set their own state to I.
- The requester reads the value from the bus, updates the value, and sets the state to M.

**Case 3: other copy in M state.**

- The snooping cache hears RWITM, puts a copy on the bus, writes back to main memory, and sets its own state to I.
- The requester reads the value from the bus, updates the value, and sets the state to M.

### MESI worked example

Consider a system with 3 processors where all processors are referencing the same cache block. Using MESI, fill the table with the cache block’s state in each processor’s cache.

| Request | P1 | P2 | P3 | Data Supplier |
| --- | --- | --- | --- | --- |
| Initially | - | - | - | - |
| P1 Read | E | - | - | Main Mem. |
| P1 Write | M | - | - | - |
| P3 Read | S | - | S | P1 Cache |
| P3 Write | I | - | M | - |
| P1 Read | S | - | S | P3 Cache |
| P3 Read | S | - | S | - |
| P2 Read | S | S | S | P1 or P3 Cache |

Walk the rows:

1. **P1 Read.** No other cache has the block, so P1 loads from main memory into E.
2. **P1 Write.** The block is Exclusive, so P1 writes with no bus invalidate and moves E to M.
3. **P3 Read.** P1 has the only copy, and it is Modified. P1 puts the value on the bus, writes it back to main memory, and both P1 and P3 go to S. The data supplier is P1’s cache.
4. **P3 Write.** P3’s copy is Shared, so P3 broadcasts an invalidate. P1’s copy becomes I. P3 updates the value and becomes M.
5. **P1 Read.** P3 has the Modified copy. P3 supplies the value, writes back, and both cores go to S.
6. **P3 Read.** P3 already holds the block in S, so this is a read hit. No state change, and no data supplier is needed.
7. **P2 Read.** P1 and P3 both have S copies. One of them puts the value on the bus. P2 loads it as S. All three copies stay S.

## False sharing

### Block size and cache coherency

Memory is always moved to and from a cache as a full cache block. In MESI, a write invalidates an entire cache block.

Cache blocks larger than 1 word can cause **false sharing**.

- Two cores are writing to different memory addresses that just happen to be in the same cache block.
- False sharing disproportionately increases cache misses in write-invalidate schemes.
- It can cause thrashing of invalidate signals.
- It is not a problem if cores share a cache. In modern processors, each core has its own L1 cache.

![FalseSharingCacheBlock](assets/FalseSharingCacheBlock.png)

Notice Core 1 writing A and Core 2 writing B inside the same 4-word cache block, so each write invalidates the other core’s copy even though the cores never touch the same word.

### True sharing versus false sharing

**True sharing** is caused by communication of data between threads.

- Data is truly invalidated and must be read again.
- It would still occur if the cache block size was 1 word.

**False sharing** is caused by multiple processors writing to different memory addresses within a single cache block.

- The cache block is shared, but no word within the block is actually shared.
- The miss would not occur if the cache block size was 1 word.
- Invalidation on each write causes a cache miss for the other processor.
- This goes back and forth, which is thrashing.

### Multiprocessor cache performance

![MultiprocessorCachePerformance](assets/MultiprocessorCachePerformance.png)

Notice memory cycles per instruction growing with processor count, with true sharing and false sharing taking a larger share of the bar as more processors join.

### False sharing example

Let `x1` and `x2` belong in the same cache block. Processor 1 and Processor 2 each want to access either `x1` or `x2`. Assume both processors begin with the cache block loaded into cache.

| Time | P1 | P2 | True, False, Hit? Why? |
| --- | --- | --- | --- |
| 1 | Write `x1` | | Hit; invalidate `x1` in P2 |
| 2 | | Read `x2` | False miss; `x1` is irrelevant to P2 |
| 3 | Write `x1` | | Hit; `x1` is irrelevant to P2 |
| 4 | | Write `x2` | False miss; `x1` is irrelevant to P2 |
| 5 | Read `x2` | | True miss; invalidate `x2` in P1 |

At time 1, P1 really writes `x1`, so the invalidate of P2’s copy is ordinary coherence traffic, and P1’s write is a hit. At time 2, P2 only wanted `x2`. It misses because P1 wrote a different word in the same block, so this is a false miss. Time 3 is the same story in reverse: P1 writes `x1` again, and the lecture marks it a hit. Time 4 is another false miss: P2 writes `x2`, and `x1` is still irrelevant to P2. Time 5 is a true miss: P2 wrote `x2`, so P1’s later read of `x2` is a real communication of that word.

### Combating false sharing

**Change the algorithm**

- Change the “stride” of the loop to access data in a different cache line.
- Re-evaluate: do these threads really need to be accessing memory which is this close together?
- Have different threads access different, far away parts of memory.

**Change the data structure**

- Add “padding” to data structures so that data is better aligned in memory (with respect to a memory word or cache line).

## Multithreading

### What is multithreading?

**Multithreading** is not multi-core or multiprocessor. Together they give us performance.

Multithreading is a programming model which allows for multiple, concurrent **threads** of execution, each with their own context.

- **Thread:** the smallest processing unit that can be scheduled by the OS.
- **Context:** a thread’s own and unique local variables, PC, register values, and stack.
- Threads within the same process share an address space (heap).
- **Process:** an instance of a program being executed. Usually handled by the operating system, and it requires a lot of overhead to instantiate and set up properly. A process can contain many threads.

![MultithreadingMemoryModel](assets/MultithreadingMemoryModel.png)

Notice each thread has its own stack and local variables, while both stacks can point at objects in the shared heap inside the process address space.

![ThreadPrivateAndSharedMemory](assets/ThreadPrivateAndSharedMemory.png)

Notice each thread can keep a private region while still sharing one shared-memory region inside the process.

### Multithreading and multi-core

Using multiple threads does not require multiple cores (processors).

A single processor can handle multiple threads via **time-division multiplexing**: sharing of time on the datapath between threads. This requires **context switching**: updating the state of the processor’s register file, PC, stack pointer, and so on, to match the thread’s context.

With multiple cores (processors), threads can run simultaneously.

- Each core/processor has its own registers, so there is no context switching.
- If the number of threads exceeds the number of processors (cores), then multiple threads must run on one processor (core) via context switching.

Thread scheduling is hard. Generally the OS and hardware handle this.

- **Preemptive scheduling:** threads are interrupted and context switches are forced.
- **Non-preemptive scheduling**, also called **cooperative scheduling:** threads yield themselves to allow others to run. Threads are not interrupted.

### Context switching

To switch contexts, the context/state being switched from must first be saved.

Generally this stores all the values of the registers, PC, and so on, in some special data structure (for example a process control block) and stores that somewhere in memory, usually in the operating system’s memory address space.

Context switching is expensive, particularly if the threads are not from the same process. An operating system can also switch between multiple processes.

### Data races

Via MESI, cache coherency is a known problem. If two threads both attempt to write to the same memory location at the same time, one must be first. Recall transaction serialization. The remaining question is: what order do the writes occur? That is **non-determinism**.

```cpp
void setAddress(int* addr, int val) {
    *addr = val;
}

int main(int argc, char** argv) {
    int* p = new int[1];
    *p = 0;
    std::thread t1(setAddress, p, 1);
    std::thread t2(setAddress, p, 2);
    t1.join();
    t2.join();
    std::cerr << "p: " << *p << "\n";
    return 0;
}
```

![DataRacesInAction](assets/DataRacesInAction.png)

Notice most runs print `p: 2` and one run prints `p: 1`, because the last writer wins and which thread writes last depends on the schedule.

### More data races

If multiple threads are reading and writing, the threads need **synchronization**.

```cpp
void incrAddr(int* address) {
    int val = *address;
    val++;
    *address = val;
}

int main(int argc, char** argv) {
    int* p = new int[1];
    *p = 0;
    std::thread t1(incrAddr, p);
    std::thread t2(incrAddr, p);
    t1.join();
    t2.join();
    std::cerr << "p: " << *p << "\n";
    return 0;
}
```

The possible printed values of `p` are 1 or 2, which is non-determinism. A context switch can occur between reading from the address and writing back the updated result.

### Scheduling multiple threads

The interleaving of instructions for multiple threads being executed simultaneously is non-deterministic.

**Case 1:** the final value is 2.

| Time Step | Thread 1 | Thread 2 |
| --- | --- | --- |
| 1 | `val = *addr` | |
| 2 | `val++` | |
| 3 | `*addr = val` | |
| 4 | | `val = *addr` |
| 5 | | `val++` |
| 6 | | `*addr = val` |

Thread 1 reads 0, writes 1. Thread 2 then reads 1 and writes 2.

**Case 2:** the final value is 1.

| Time Step | Thread 1 | Thread 2 |
| --- | --- | --- |
| 1 | `val = *addr` | |
| 2 | `val++` | |
| 3 | | `val = *addr` |
| 4 | `*addr = val` | |
| 5 | | `val++` |
| 6 | | `*addr = val` |

The address was read twice before it was ever updated. Both threads read 0 from `*addr` and both write 1 to `*addr`.

### Fixing data races

To fix data races we need **thread synchronization**.

- Only one thread can execute some **critical section** at one time.
- This is called **mutual exclusion**.

We generally use **locks** whose “ownership” allows a thread to access a critical section. If a thread tries to “lock” (take / own / capture) a lock that is already locked by another thread, it waits for the lock to be unlocked and then tries to lock it again.

```cpp
std::mutex mutex;
void incrAddr(int* address) {
    mutex.lock(); // wait here until successful lock
    int val = *address;
    val++;
    *address = val;
    mutex.unlock();
}
```

Now the read, increment, and write happen as one critical section, so the Case 2 interleaving cannot sneak in.

### Implementing a lock

A **semaphore** is a counter used to control access to a critical section. Locks usually use a specialized **binary semaphore**: its value is 0 or 1.

The simplest lock is a **spinlock**. It waits by “spinning” until the lock can be acquired.

A bad, non-working, but simple example:

```cpp
void spinlock::lock() {
    int spins = 0;
    while (this.semaphore == 1) {
        ++spins;
    }
    this.semaphore = 1;
}
```

If multiple threads are spinning on the same spinlock, which one is first to set the semaphore to 1 (which one owns the lock)? Which one goes back to spinning? The check and the set are two separate steps, so two threads can both see 0 and both decide they own the lock.

### Better lock implementation: test and set

**Test and set** is an atomic operation that sets a variable’s value, returning its old value.

**Atomic:** an operation (many instructions) which is viewed as happening instantly across all threads. It cannot be interrupted by a context switch.

`this.setSemaphore()` is atomic.

```cpp
void spinlock::lock() {
    int spins = 0;
    while (this.semaphore == 1) {
        ++spins;
    }
    int oldVal = this.setSemaphore(1);
    if (oldVal == 1) {
        // another thread got there first
        this.lock();
    }
}
```

The spin loop still waits while the lock looks taken. After that, `setSemaphore(1)` both writes 1 and returns the old value in one atomic step. If `oldVal` is 1, another thread got there first, and this thread tries the whole lock again.

> [!WARNING]
> The first spinlock is the lecture’s non-working example. Checking `semaphore == 1` and then writing `this.semaphore = 1` is two steps, so two threads can both think they acquired the lock. Test-and-set exists so that the take happens as one atomic operation.

### Automatic multithreading

Some tools exist to automatically parallelize code:

- Cilk (GCC 5-7)
- OpenMP (GCC 4.2+)

These tools are good, but they cannot replace a fine-tuned implementation by a human. Writing efficient parallel code is even harder than getting it working in the first place. Automatic tuning of parallel code is one of the instructor’s current research topics.

```cpp
void parallelAdd(int* a, int n) {
    // cilk_for: each loop iteration done in parallel
    cilk_for (int i = 0; i < n; ++i) {
        a[i] += 10;
    }
}
```

## Summary

- Serial execution has hit many walls: memory, power, ILP.
- Parallelism is needed for performance.
- One processor can give us vectorized instructions (SIMD).
- Multi-core and multiprocessor (MIMD) give us a way to effectively use multithreading.
- Cache coherency is a problem with multiple cores, and it can be fixed with snooping policies such as MESI.
- False sharing impacts cache performance.
- Multithreading leads to parallelism on multiprocessors, which leads to performance.

Want more? CS4402 - Distributed and Parallel Systems.
