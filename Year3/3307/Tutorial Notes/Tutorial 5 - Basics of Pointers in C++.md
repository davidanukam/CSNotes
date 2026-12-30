# Tutorial 5 - Basics of Pointers in C++

A **pointer** is a variable that stores the memory address of another variable. Through that address you can read and change the value stored there.

## Memory

Memory is a sequence of bytes, each with its own address. A variable takes up as many bytes as its type needs: typically 4 for `int` (32 bits), 1 for `char` (8 bits), and 4 for `float` (32 bits).

Take `int b = 8;`.

![MemoryAddressesExample|300](../assets/MemoryAddressesExample.png)

`b` occupies the four bytes from 146 to 149. Its address is the lowest one, 146. A `char`, such as `char g;`, would need only a single byte.

C++ lets you get these addresses and operate on them, which is what pointers are for.

## Pointer Basics

Two operators do most of the work:

- `&a` is the **address-of** operator. It gives the address of `a`.
- `*p` is the **dereference** operator. It gives access to the value `p` points to.

In a declaration like `int *p;`, the `*` is part of the type and means "`p` is a pointer to `int`."

```cpp
int a;
int *p;

p = &a;  // p now holds the address of a
a = 5;

cout << "&a: " << &a << endl;
cout << "p: " << p << endl;
cout << "*p: " << *p << endl;
```

Using the simplified addresses from the diagram below:

```text
&a: 149
p: 149
*p: 5
```

![PointerInMemoryExample|260](../assets/PointerInMemoryExample.png)

`p` is a variable of its own, stored at address 23, and its contents are the address of `a`. This sketch is loose about layout. In real memory `a` would be addressed by its lowest byte and `p` would take several bytes, usually 8 on a 64-bit system. Real addresses also print in hexadecimal and vary between runs.

## Dereferencing

Assigning through a dereferenced pointer changes the original variable. Continuing the example:

```cpp
*p = 8;
cout << "*p (after change): " << *p << endl;  // 8
cout << "a (after change): " << a << endl;    // 8
```

`p` still holds 149. Only the value at that address changed.

You can also initialize a pointer where you declare it:

```cpp
int a = 5;
int *p = &a;

cout << "Value of a: " << a << endl;
cout << "Value using *p: " << *p << endl;

*p = 10;
cout << "New value of a: " << a << endl;
```

```text
Value of a: 5
Value using *p: 5
New value of a: 10
```

### Other Types

Each pointer is declared with the type of the data it points to, and dereferencing works the same way for all of them.

```cpp
char c = 'X';
char *pc = &c;
*pc = 'Y';        // c is now 'Y'

double d = 3.14;
double *pd = &d;
*pd = 6.28;       // d is now 6.28
```

Assigning `&c` to an `int*` is a compile error.

## Pointer Arithmetic

Adding 1 to a pointer moves it forward by one element of its type. For an `int*`, that is `sizeof(int)` bytes.

```cpp
int a = 10;
int *p = &a;

cout << "Address p is " << p << endl;
cout << "Value at address p is " << *p << endl;
cout << "Size of integer is " << sizeof(int) << " bytes" << endl;
cout << "Address p+1 is " << p + 1 << endl;
cout << "Value at address p+1 is " << *(p + 1) << endl;  // Undefined behavior
```

One run on a 64-bit machine:

```text
Address p is 0xa43fbff804
Value at address p is 10
Size of integer is 4 bytes
Address p+1 is 0xa43fbff808
Value at address p+1 is 1069545476
```

The address went up by 4. The same step moves a `char*` by 1 byte and a `double*` by 8.

> [!WARNING]
> Forming `p + 1` from a single variable is allowed, but dereferencing it is undefined behavior. The garbage value above is just whatever happened to be in that memory. Use `*(p + 1)` only when the next element really exists, as inside an array.

## Why Pointers Are Strongly Typed

An address alone only says where a value starts. To read or modify that value, the compiler needs to know how many bytes to use and how to interpret them. The pointer's type supplies both, along with the step size for arithmetic.

For example, `int a = 105;` is stored as the 32-bit pattern `00000000 00000000 00000000 01101001`. Given the starting address, an `int*` reads all four bytes as one integer.

### Reading One Integer Two Ways

Casting an `int*` to a `char*` keeps the same address and changes how the bytes are read.

```cpp
int a = 1025;
int *p = &a;

cout << "Size of integer is " << sizeof(int) << " bytes" << endl;
cout << "Address = " << p << ", value = " << *p << endl;
cout << "Address = " << p + 1 << endl;

char *p0 = (char*)p;  // Same address, now read one byte at a time

cout << "Size of char is " << sizeof(char) << " byte" << endl;
cout << "Address = " << (void*)p0 << ", value = " << (int)*p0 << endl;
cout << "Address = " << (void*)(p0 + 1) << ", value = " << (int)*(p0 + 1) << endl;
```

```text
Size of integer is 4 bytes
Address = 0x5d9afffe0c, value = 1025
Address = 0x5d9afffe10
Size of char is 1 byte
Address = 0x5d9afffe0c, value = 1
Address = 0x5d9afffe0d, value = 4
```

1025 is `0x00000401`, or `00000000 00000000 00000100 00000001` in binary. On a **little-endian** machine, which includes x86, the least significant byte comes first:

| Address | Byte | Decimal |
| --- | --- | --- |
| `X` (where `p0` points) | `0x01` | 1 |
| `X+1` | `0x04` | 4 |
| `X+2` | `0x00` | 0 |
| `X+3` | `0x00` | 0 |

`*p` combines all four bytes into 1025, while `*p0` reads only the first byte and gets 1. `p + 1` jumps 4 bytes and `p0 + 1` moves 1 byte. Reading through `p0 + 1` is safe here because that byte is still inside `a`.

The two casts in the output lines are there for printing. `cout` treats a `char*` as a C string, so `(void*)p0` makes it print an address. `(int)*p0` prints the byte as a number.

## Pointers to Pointers

Since a pointer is itself a variable, another pointer can hold its address. Each extra `*` in the type adds a level, and each `*` in an expression follows one level.

```cpp
int x = 5;
int *p = &x;
*p = 6;

int **q = &p;
int ***r = &q;

cout << *p << endl;
cout << *q << endl;
cout << **q << endl;
cout << **r << endl;
cout << ***r << endl;
```

Suppose memory is laid out like this:

| Variable | Type | Stored at | Contents |
| --- | --- | --- | --- |
| `x` | `int` | 200 | 6 |
| `p` | `int*` | 208 | 200 |
| `q` | `int**` | 216 | 208 |
| `r` | `int***` | 224 | 216 |

```text
r (224) --> q (216) --> p (208) --> x (200) = 6
```

With those addresses, the program prints:

| Expression | Reaches | Output |
| --- | --- | --- |
| `*p` | `x` | 6 |
| `*q` | `p` | 200 |
| `**q` | `x` | 6 |
| `**r` | `p` | 200 |
| `***r` | `x` | 6 |

Read `**r` from the inside out: `r` holds 216, `*r` is the contents of 216 (208), and `**r` is the contents of 208 (200). One more `*` reaches 6. Assigning `***r = 9;` would set `x` to 9.
