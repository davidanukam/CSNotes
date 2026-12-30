# Tutorial 1 - Basic Syntax and Structure

C++ is a general-purpose language that supports procedural, object-oriented, and generic programming. It is common in systems software, games, and other performance-sensitive work.

## Program Structure

```cpp
#include <iostream>  // Preprocessor directive

// Entry point of the program
int main() {
    std::cout << "Hello, World!";  // Output to console
    return 0;                      // Exit status
}
```

- `#include <iostream>` brings in the standard input/output stream library, which provides `std::cout`.
- `main()` is where execution starts. The braces hold its body.
- `std::cout` writes to the console. The `<<` operator sends data into the stream, and `std::` names the namespace `cout` belongs to.
- `return 0` reports that the program finished successfully.

## Preprocessor Directives

**Preprocessor directives** are lines that start with `#`. They are handled before compilation begins and do not end with a semicolon.

```cpp
#include <iostream>
#define PI 3.14  // Every use of PI is replaced with 3.14
```

`#include` pulls in a header. `#define` creates a macro, which the preprocessor substitutes as plain text. For constants, [`const`](Tutorial%202%20-%20Data%20Types,%20Variables%20and%20Operators.md) is usually the better choice because the compiler type-checks it.

## Namespaces

A **namespace** groups classes, objects, and functions under one name. The C++ Standard Library lives in `std`.

You can qualify each name with `std::`, or import the whole namespace with `using namespace std;`. These two programs behave the same:

```cpp
#include <iostream>
#include <string>

int main() {
    std::string greeting = "Hello, World!";
    std::cout << greeting;
    return 0;
}
```

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string greeting = "Hello, World!";
    cout << greeting;
    return 0;
}
```

In large projects, prefer the `std::` prefix. Importing all of `std` makes it easy for your own names to collide with library names. The short fragments in these tutorials assume `using namespace std;`.

## Comments

Comments explain code or temporarily disable it.

```cpp
// Single-line comment

/* This is a
   multi-line comment */
```

## Variables and Data Types

Every variable has a type, written before its name.

```cpp
int age = 25;              // Integer
double pi = 3.14159;       // Floating point (float is the smaller alternative)
char grade = 'A';          // Single character, in single quotes
bool isPassing = true;     // true or false
string name = "Ada";       // Text, in double quotes; needs #include <string>
```

### Indexing and Updating Strings

A `string` is indexed from 0 with `[]`, and you can replace the whole string or a single character.

```cpp
string str = "hello, world";
cout << str[0] << endl;  // h
cout << str[2] << endl;  // l

str[0] = 'H';            // Update one character
cout << str << endl;     // Hello, world

str = "Geeky";           // Replace the whole string
cout << str << endl;     // Geeky
```

`endl` ends the line and flushes the output stream.

## Control Flow

Conditionals and loops decide which statements run. Here is a quick `if`/`else`, which prints `Adult` when `age` is 25:

```cpp
if (age >= 18) {
    cout << "Adult";
} else {
    cout << "Not an adult";
}
```

[Tutorial 3](Tutorial%203%20-%20Control%20Flow.md) covers the rest.

## Common Mistakes

- **Missing semicolon.** Most statements end with `;`, so write `int a = 5;`.
- **Unmatched braces.** Every `{` needs a matching `}`.
- **Wrong stream operators.** Output uses `cout << age;` and input uses `cin >> age;`. The arrows point in the direction the data flows.
