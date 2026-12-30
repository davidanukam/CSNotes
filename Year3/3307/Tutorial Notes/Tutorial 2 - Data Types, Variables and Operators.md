# Tutorial 2 - Data Types, Variables and Operators

Every C++ variable is declared with a **data type**, which fixes what the variable can store and which operations apply to it. Most of this will look familiar if you know C or Java.

## Data Types

| Data type | Keyword | Size (bytes) | Example values |
| --- | --- | --- | --- |
| Integer | `int` | 4 | `-100`, `0`, `42` |
| Floating-point | `float` | 4 | `3.14`, `-0.01` |
| Double-precision float | `double` | 8 | `3.14159`, `0.0001` |
| Character | `char` | 1 | `'A'`, `'b'`, `'7'` |
| Boolean | `bool` | 1 (or more) | `true`, `false` |
| Wide character | `wchar_t` | 2 or 4 | `L'A'`, `L'Z'` |

These are typical sizes. Only `char` is guaranteed to be exactly 1 byte. `wchar_t` is 2 bytes on Windows and 4 on Linux.

## Declaration and Initialization

```cpp
int age;                     // Declaration only
int count = 25;              // Declaration with initialization
int x = 10, y = 20, z = 30;  // Several variables of the same type
```

An uninitialized local variable holds an indeterminate value, so give every variable a value before reading it. Pick names that say what the variable is for.

## Constants

A `const` variable cannot be changed after it is initialized. Named constants make code easier to read and maintain.

```cpp
const double PI = 3.14159;
// PI = 3.0;  // Compile error
```

## Type Conversion

**Explicit conversion**, or casting, is a conversion you ask for:

```cpp
double x = 3.14;
int y = (int) x;               // y is 3
int z = static_cast<int>(x);   // Same result, in modern C++ style
```

Converting a floating-point value to `int` truncates toward zero, so `(int) 3.6` is also `3`.

**Implicit conversion** happens automatically when types are mixed:

```cpp
int a = 10;
double b = a;  // b is 10.0
```

## Operators

### Arithmetic Operators

`+`, `-`, `*`, `/`, and `%` (modulo, the remainder of integer division).

```cpp
int a = 5, b = 2;
int sum = a + b;                // 7
int quotient = a / b;           // 2, integer division drops the fraction
int remainder = a % b;          // 1
double exact = (double) a / b;  // 2.5
```

### Relational Operators

**Relational operators** compare two values and return a `bool`.

| Operator | Meaning |
| --- | --- |
| `==` | Equal to |
| `!=` | Not equal to |
| `>` | Greater than |
| `<` | Less than |
| `>=` | Greater than or equal to |
| `<=` | Less than or equal to |

```cpp
int x = 5, y = 10;
bool result = (x > y);  // false
```

A single `=` is the **assignment** operator. Compound forms such as `x += 2` combine arithmetic with assignment.

### Logical Operators

Logical operators combine boolean expressions: `&&` (AND), `||` (OR), and `!` (NOT).

```cpp
bool a = true, b = false;
bool both = a && b;    // false
bool either = a || b;  // true
bool notA = !a;        // false
```

### Increment and Decrement

`++` adds 1 to a variable and `--` subtracts 1. On its own line, `i++;` and `++i;` do the same thing. The position matters when you use the result of the expression.

| Form | Name | Value of the expression |
| --- | --- | --- |
| `i++` | Post-increment | Old value, then `i` goes up |
| `++i` | Pre-increment | New value after `i` goes up |
| `i--` | Post-decrement | Old value, then `i` goes down |
| `--i` | Pre-decrement | New value after `i` goes down |

```cpp
int i = 10;
int post = i++;  // post is 10, i is 11
int pre = ++i;   // pre is 12, i is 12
```

## Input from the User

`cin` reads from the console with the `>>` operator.

```cpp
#include <iostream>
using namespace std;

int main() {
    int number;
    cout << "Enter a number: ";
    cin >> number;
    cout << "You entered: " << number << endl;
    return 0;
}
```

Chain `>>` to read several values, separated by spaces or newlines. The types can differ:

```cpp
int a, b;
cin >> a >> b;

string name;
int age;
cin >> name >> age;
cout << "Your name is " << name << " and your age is " << age << endl;
```

Reading a `string` with `>>` stops at the first whitespace.

## Type Inference with auto

Since C++11, `auto` lets the compiler deduce a variable's type from its initializer. It saves typing when the type is long or complicated.

```cpp
auto x = 10;       // int
auto pi = 3.14;    // double
auto flag = true;  // bool
```

The type is fixed at compile time, so an `auto` variable needs an initializer and keeps that type afterward.

## Scope

A variable's **scope** is the region of the program where it can be accessed.

- **Local scope:** a variable declared inside a block `{}` exists only within that block.
- **Global scope:** a variable declared outside all functions is accessible from anywhere after its declaration.

```cpp
int globalVar = 5;      // Global scope

int main() {
    int localVar = 10;  // Local to main
}
```
