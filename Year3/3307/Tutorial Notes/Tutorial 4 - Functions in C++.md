# Tutorial 4 - Functions in C++

A **function** is a named block of code for one task. Functions split a program into smaller pieces that you can call repeatedly without duplicating code.

## Syntax

```cpp
int add(int a, int b) {
    return a + b;
}
```

- **Return type** (`int`): the type of the value handed back to the caller.
- **Name** (`add`): used to call the function.
- **Parameters** (`int a, int b`): optional inputs. The values supplied in a call, such as `5` and `3` in `add(5, 3)`, are the **arguments**.
- **Body**: the code inside the braces.
- **Return statement**: ends the function and sends a value back.

## Declaration and Definition

The compiler must know a function's signature before it sees a call. A **declaration**, or **prototype**, gives the return type, name, and parameters without a body. The **definition** supplies the body.

```cpp
int add(int a, int b);  // Declaration

int main() {
    cout << add(5, 3) << endl;  // 8
}

int add(int a, int b) {  // Definition
    return a + b;
}
```

Prototypes go before `main()` or in a header file. Definitions go after the declaration, often in a separate source file. A function defined above its first call needs no separate prototype.

## Return Types and void

Every function has a return type. Use `void` when it returns nothing.

```cpp
int multiply(int a, int b) {
    return a * b;
}

void greet() {
    cout << "Hello, World!" << endl;
}

int main() {
    greet();
    int result = multiply(5, 5);
    cout << result << endl;  // 25
}
```

`return` is optional in a `void` function, where a bare `return;` just exits early. A non-`void` function other than `main` must return a value.

## Passing Parameters

### Pass by Value

By default the parameter is a **copy** of the argument, so changes stay inside the function.

```cpp
void increment(int num) {
    num++;  // Changes only the local copy
}

int main() {
    int value = 5;
    increment(value);
    cout << "Value: " << value << endl;  // Value: 5
}
```

### Pass by Reference

Adding `&` makes the parameter a **reference**, another name for the caller's variable. The call itself looks the same.

```cpp
void increment(int &num) {
    num++;  // Changes the caller's variable
}

int main() {
    int value = 5;
    increment(value);
    cout << "Value: " << value << endl;  // Value: 6
}
```

For large objects you only need to read, a `const` reference such as `const string &s` avoids the copy and prevents modification.

## Default Arguments

A parameter with a default value can be left out of the call.

```cpp
int add(int a, int b = 10) {
    return a + b;
}

int main() {
    cout << add(5) << endl;     // 15, b defaults to 10
    cout << add(5, 3) << endl;  // 8
}
```

Defaulted parameters come at the end of the list. If the function has a prototype, put the default there and leave it off the definition.

## Function Overloading

**Overloading** lets several functions share a name as long as their parameter lists differ in number or type. The compiler picks one based on the arguments.

```cpp
int add(int a, int b) {
    return a + b;
}

double add(double a, double b) {
    return a + b;
}

int main() {
    cout << add(5, 3) << endl;      // int version: 8
    cout << add(2.5, 3.7) << endl;  // double version: 6.2
}
```

Changing only the return type is not enough to overload a function.

## Passing a Function as a Parameter

A function can be passed through a **function pointer**, so the caller decides which operation runs.

```cpp
int add(int a, int b) {
    return a + b;
}

int multiply(int a, int b) {
    return a * b;
}

int op(int (*func)(int, int), int a, int b) {
    return func(a, b);
}

int main() {
    cout << op(add, 5, 2) << endl;       // 7
    cout << op(multiply, 5, 2) << endl;  // 10
}
```

`int (*func)(int, int)` reads as "`func` is a pointer to a function that takes two `int`s and returns an `int`." Pass the function by name, without parentheses. The parentheses around `*func` are required, since `int *func(int, int)` would declare a function returning an `int*`. [Tutorial 5](Tutorial%205%20-%20Basics%20of%20Pointers%20in%20C++.md) covers pointers in general.

## Recursion

A **recursive** function calls itself on a smaller version of the problem until it reaches a **base case** that stops the calls.

```cpp
int factorial(int n) {
    if (n <= 1) {                     // Base case
        return 1;
    } else {
        return n * factorial(n - 1);  // Recursive call
    }
}

int main() {
    cout << "Factorial of 5: " << factorial(5) << endl;  // Factorial of 5: 120
}
```

Each call waits for the one below it. Once `factorial(1)` hits the base case, the results come back up.

| Call | Waits on | Returns |
| --- | --- | --- |
| `factorial(5)` | `5 * factorial(4)` | `5 * 24 = 120` |
| `factorial(4)` | `4 * factorial(3)` | `4 * 6 = 24` |
| `factorial(3)` | `3 * factorial(2)` | `3 * 2 = 6` |
| `factorial(2)` | `2 * factorial(1)` | `2 * 1 = 2` |
| `factorial(1)` | Base case | `1` |

## Inline Functions

**Inlining** replaces a function call with the function's body, which removes the call overhead. It is aimed at small, frequently called functions.

```cpp
inline int square(int x) {
    return x * x;
}

int main() {
    cout << "Square of 5: " << square(5) << endl;  // Square of 5: 25
}
```

The `inline` keyword is only a hint. Modern compilers decide on their own what to inline. In practice, the keyword's main job is to let you define a function in a header that several source files include.
