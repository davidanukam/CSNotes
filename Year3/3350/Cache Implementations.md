## Cache Design Questions

We are going to answer these in this course

1. How best to organize the memory block (a.k.a lines) inside the cache?
2. To which block (line) of the cache does a given (main) memory address map?
	- Note: Since the cache is a subset of the main memory, multiple memory addresses can map to the same cache location
3. How do we know if a block of the main memory currently has a copy in cache?
4. How do we quickly find a particular copy of main memory (memory address contents) in the cache?

## General Organization of a Cache Memory

![CacheMemoryStructureExample](assets/CacheMemoryStructureExample.png)

- How do we get the exact location of the block (line) we need?
	- First, use the **set** index (calculated from the address of the first byte)
	- Then, we can use the **tag** to find the exact location in the given set and the given line.

![CacheCapacityFormula](assets/CacheCapacityFormula.png)

## Memory-Cache Mapping (Addressing Cache Memories)

![AddressingCacheExample](assets/AddressingCacheExample.png)

The data word at the *m*-bit address A is in cache if the tag bits in one of the $<\text{valid}>$ lines in set $<\text{set index}>$ match $<\text{tag}>$

The word contents begin at offset $<\text{block offset}>$ bytes from the beginning of the block

**Address Mapping**:

block address = $<\text{tag}> || <\text{set index}>$

set # = (block address) mod R
- just take the "s bits" as set index

**Block Offset**:

| x   | y         |
| --- | --------- |
| 0   | 000...000 |
| 1   | 000...001 |
| 2   | 000...010 |
| ... | ...       |
| B-1 | ...       |

**Word Address**: Viewing the main memory as a succession of bytes

**Byte Address**:

![ByteAddressVsWordAdress](assets/ByteAddressVsWordAdress.png)

I'm kinda not getting this so I'll add a simple Explanation:

From $1^{st}$ year, we know that **8 Bits = 1 Byte**

$\underbrace{00000000}_{1 \ \text{Byte} \ = \ 8 \ \text{Bits}}$

A **Word** is a natural unit of data used by a processor, which often spans multiple bytes (*N* bytes) and is based on the number of bits a processor has (e.g. a **16**-bit processor means 1 Word = **16** *bits* = **2** *bytes*).

e.g. *N* = 8 (1 **Word** = 8 **Bytes**) -> I used 8 in this example because it will make sense in a couple sentences so keep reading:

$\underbrace{\underbrace{00000111}_{1 \ \text{Byte}}, \underbrace{00000110}_{1 \ \text{Byte}}, \underbrace{00000101}_{1 \ \text{Byte}}, \underbrace{00000100}_{1 \ \text{Byte}}, \underbrace{00000011}_{1 \ \text{Byte}}, \underbrace{00000010}_{1 \ \text{Byte}}, \underbrace{00000001}_{1 \ \text{Byte}}, \underbrace{00000000}_{1 \ \text{Byte}}}_{1 \ \text{Word} \ = \ 8 \ \text{Bytes} \ (64 \ \text{bits})}$

Okay so the **Word** in this example is equal to a large number (made from the **64 bits (8 Bytes)**) but that number could be whatever (we don't really care right now).

All we want to know is *where* that word is in the **Word Address**.

So to find the **Byte Address** (where this word is located in memory) we can multiple the **Word Address** *X* for a **Word** with *N* **Bytes**: $N \times X$

So in this case (assuming the common **64-bit** computer):
- We chose *N* = 8 because to get the size of a **Word**, you take the *M* from the *M*-bit computer and divide it by **8** (because again, **8 bits = 1 Byte**). This tells you the number of **Bytes** a **Word** has for that given processor (or computer architecture).

Lets say this **Word** is at **Word Address** 16 (0x10)

Therefore the **Byte Address** of this **Word** = $N \times X = 8 \times 16 = 128$ (0x80)

## Types of Cache Organization

**Direct-Mapped**:

- N = 1 (One line per set)
- Each memory address is mapped to exactly one line in the cache
- $b = log_2(B)$
- $R = C/B$
- $s = log_2(R)$
- $t = m - s - b$

**Fully Associative**:

- R = 1 (allow a memory address to be mapped to any cache block)
- Tag is whole address except block offset
- $b = log_2(B)$
- $s = 0$
- $N = C/B$
- $t = m - b$

**N-way set associative (We use this most of the time**):

- N is typically 2, 4, 8, or 16 (sometimes 32)
- A memory block maps to a specific set but can be placed in any way of that set (so there are N choices of mapping).
- $b = log_2(B)$
- $s = log_2(R)$
- $R = C/(B \times N)$
- $t = m - s- b$

## Why Middle Bits For Set Index?

![DirectMappedCacheExplainer](assets/DirectMappedCacheExplainer.png)

**High-Order Bit Indexing**:

Underlined bits are the set (so which of the 4 sets to go to)
Non-underlined bits are the set (so which line)

**Middle-Order Bit Indexing**:

Underlined bits are the tag (so which line)
Non-underlined bits are the set (so which of the 4 sets to go to)

**SO WE USE MIDDLE-ORDER BIT INDEXING!!!**

Oh! Lets see an example for a **Direct-Mapped Cache**

![DirectMappedCacheExample](assets/DirectMappedCacheExample.png)

The cache starts empty. $B = 1$, $R = 4$, so the set index is the low 2 bits and the tag is the high 2 bits. The addresses are $0, 1, 2, 3, 4, 3, 4, 15$.

| Address | Binary | Set | Tag | Result |
| --- | --- | --- | --- | --- |
| 0 | 0000 | 00 | 00 | miss, install Mem(0) |
| 1 | 0001 | 01 | 00 | miss, install Mem(1) |
| 2 | 0010 | 10 | 00 | miss, install Mem(2) |
| 3 | 0011 | 11 | 00 | miss, install Mem(3) |
| 4 | 0100 | 00 | 01 | miss, evict Mem(0), install Mem(4) |
| 3 | 0011 | 11 | 00 | hit |
| 4 | 0100 | 00 | 01 | hit |
| 15 | 1111 | 11 | 11 | miss, evict Mem(3) |

8 requests, 2 hits, 6 misses. Hit rate $2/8 = 25\\\%$.

## Bigger Blocks

Same addresses, but now the line holds two bytes, so $B = 2$ and the block offset is 1 bit. $R = 2$, so the set index is 1 bit, and the tag is still 2 bits.

Address 0 and address 1 sit in the same block. The miss on 0 brings in both, and the next access, 1, is a hit. The same thing happens for 2 and 3, and again for 3 and 4.

8 requests, 4 hits, 4 misses. Hit rate $50\\\%$. Spatial locality paid for the wider line: the second byte of a block was already there when the program asked for it.

A line can get too wide. For a fixed cache size, a bigger block means fewer blocks. Once the block is a large fraction of the cache, the miss rate goes up because capacity misses go up.

### Circuit sizes from the slides

- $B = 4$ (one 32-bit word per line) and $2^{10} = 1024$ sets, so the set index is 10 bits.
- $B = 16$ (four 32-bit words per line) and $2^8 = 256$ sets, so the set index is 8 bits. Cache size is 1K words: 256 blocks, 4KB of data.

## Thrashing

Direct mapped, $B = 1$, $R = 4$, 2-bit tag. The access stream is

$$
0, 4, 0, 4, 0, 4, 0, 4
$$

$0 = 0000$ and $4 = 0100$. Both have set index 00 and different tags. Each access evicts the block the next access wants. 8 requests, 8 misses, 100% miss rate. That is **thrashing**: conflict misses, because two addresses map to the same line and the program keeps alternating between them.

### The 2-way fix

Make the cache 2-way set associative. $N = 2$, $B = 1$, and now $R = 2$, so the set index is 1 bit. Addresses 0 and 4 still land in the same set, but that set has two ways, so both blocks can stay.

The first access to 0 misses. The first access to 4 misses. After that, every 0 and every 4 hits. 8 requests, 2 misses, 75% hit rate. Associativity solved the conflict.

A 4-way example on the slides uses $2^8 = 256$ sets, four ways each, one word per block.

## What Associativity Costs

On a miss, a set with more than one way has to choose a victim.

- **LRU** (least recently used) evicts the block unused for the longest time. Hardware tracks which way was used more recently. For 2-way, that is one bit per set: set it when a block is referenced, and clear the other way's bit.
- **FIFO** (first in, first out) can be a circular buffer or a counter.

An $N$-way cache also pays for $N$ comparators and for the MUX that picks the matching way. That MUX sits on the path before the data is available. In a direct-mapped cache the block is already selected while the tag is being checked. In a set-associative cache you cannot assume a hit and recover later. The comparisons have to finish first.

Doubling the associativity, for a fixed cache size and a fixed line size:

- doubles the blocks per set
- halves the number of sets
- drops 1 bit from the set index
- adds 1 bit to the tag

The jump that pays off most is direct mapped to 2-way, which the slides put at more than a 20% reduction in miss rate.

## Two Processors

| | Intel Nehalem | AMD Barcelona |
| --- | --- | --- |
| L1 | 32KB per core, 64B blocks, split I$ and D$ | 64KB per core, 64B blocks, split I$ and D$ |
| L1 associativity | 4-way I, 8-way D, ~LRU | 2-way, LRU |
| L1 write policy | write-back, write-allocate | write-back, write-allocate |
| L2 | 256KB per core, 64B blocks, unified | 512KB per core, 64B blocks, unified |
| L2 associativity | 8-way, ~LRU | 16-way, ~LRU |
| L2 write policy | write-back, write-allocate | write-back, write-allocate |
| L3 | 8MB shared, 64B blocks, unified | 2MB shared, 64B blocks, unified |
| L3 associativity | 16-way | 32-way, evict the block shared by the fewest cores |
| L3 write policy | write-back, write-allocate | write-back, write-allocate |

## Handling Hits

A read hit, for an instruction or for data, is the case we want. Do nothing special.

A write hit has two policies.

**Write-through** keeps the cache and the backing memory consistent. The write goes into the cache and also on to the next lower level. A naive write-through is slow, because every store waits for that lower level. A **write buffer** sits between the levels, and the processor stalls only when the buffer is full.

**Write-back** lets the cache and memory disagree. The write updates the cache block and marks it **dirty**. The lower level is updated only when that dirty block is evicted. The slides say this takes two cycles, one for the write and one to check for eviction and the dirty bit, and a write buffer is still required.

## Handling Misses

A read miss stalls the processor, fetches the block from the next lower level, installs it in the cache, passes the word up, and then resumes.

A write miss stalls and then follows one of two policies.

- **Write allocate**: fetch the block, install it, and write the new word into it. The install and the write can happen together.
- **No-write allocate**: do not fetch the block. Write straight to the lower level, or to a write buffer, then resume.

## Three Kinds of Misses

- **Compulsory** (cold) misses are the first reference to a block, including cold starts and process migration. A larger block reduces them, but the miss penalty grows and the miss rate can rise.
- **Capacity** misses happen when the cache cannot hold every block the program is using. A larger cache reduces them, and may increase access time.
- **Conflict** misses happen when several addresses map to the same line. More associativity, or a larger cache or block, reduces them, and may increase access time. A larger cache has more sets, so fewer addresses share a line.

## Reducing the Effect of a Miss

$$
\text{AMAT} = \text{hit time} + \text{miss rate} \times \text{miss penalty}
$$

The slides reuse the earlier numbers: 1 cycle L1 hit, 2% L1 miss rate, 5 cycle L2 hit, 5% L2 miss rate, 100 cycle memory.

Without L2: $1 + 0.02 \times 100 = 3$.

With L2: $1 + 0.02 \times (5 + 0.05 \times 100) = 1.2$.

L1 has been around for a long time. L2 showed up on Intel Celeron in 1999, at 128KB. L3 appeared in 2003, expensive then, and became standard with Nehalem in 2008.

L1 and L2 are designed for different jobs.

- L1 minimizes hit time, so the clock can be fast. Smaller capacity, smaller blocks.
- L2 reduces the miss penalty of L1 by missing to memory less often. Larger capacity, larger blocks, higher associativity.
- The L2 hit time *is* the L1 miss penalty, so L2 hit time still matters, just less than L2 miss rate.
- L3 makes the L2 miss rate a bit less important, because an L2 miss often hits in L3.

### Three ways to improve AMAT

1. Reduce hit time: smaller cache, smaller block, direct mapped. On a write miss, no-write-allocate skips the cache and writes the buffer, which makes a later read awkward. Write-allocate uses the write buffer to write the lower cache.
2. Reduce miss rate: larger cache, larger block (16 to 64 bytes is typical), more associativity, and a **victim cache**, a small buffer of blocks that were just evicted.
3. Reduce miss penalty: smaller blocks, a write buffer, checking the write buffer or the victim cache on a read miss, multiple cache levels, faster main memory, and more bandwidth between levels.

The design space is cache size, block size, associativity, replacement policy, write-through versus write-back, and write allocation. The right point depends on the program and on the cost of the hardware. Simplicity often wins.

## The Questions, Again

1. Where can a block go? Direct mapped: one line, found by the index, one tag compare. Set associative: one set, found by the index, then compare every tag in the set. Fully associative: anywhere, so compare every tag in the cache.
2. Which block is replaced on a miss? Direct mapped has one choice. Otherwise: random, LRU, or FIFO. LRU is easy and ideal for 2-way. Past about 4-way, the LRU comparisons get expensive.
3. What happens on a write? Write-through or write-back on a hit, write-allocate or no-write-allocate on a miss, usually with a write buffer.

A typical exam question gives a list of memory references and asks for the cache state after each one. Walk the trace the way the $B = 1$ example does: split the address into tag, set, and offset, then record hit or miss.

