# Tutorial 3 - Control Flow

**Control flow** is the order in which a program's statements run. Conditionals choose between paths, and loops repeat a block.

## Conditionals

### If and Else

An `if` block runs only when its condition is true. The optional `else` block runs when it is false.

```cpp
int number = 3;
if (number > 5) {
    cout << "Number is greater than 5." << endl;
} else {
    cout << "Number is less than or equal to 5." << endl;
}
```

This prints `Number is less than or equal to 5.` With `number = 10`, the first branch runs.

### Else If

`else if` checks several conditions in order. Only the first true branch runs, and `else` catches everything left over. It is written as two words.

```cpp
int number = 10;
if (number > 10) {
    cout << "Number is greater than 10." << endl;
} else if (number == 10) {
    cout << "Number is exactly 10." << endl;
} else {
    cout << "Number is less than 10." << endl;
}
```

### Nested If

The inner condition is checked only when the outer one is true.

```cpp
int number = 15;
if (number > 0) {
    if (number % 2 == 0) {
        cout << "Positive even number." << endl;
    } else {
        cout << "Positive odd number." << endl;
    }
} else {
    cout << "Number is not positive." << endl;
}
```

This prints `Positive odd number.`

### Ternary Operator

The **ternary operator** `condition ? expression1 : expression2` is a compact `if`/`else` that produces a value. It gives `expression1` when the condition is true and `expression2` otherwise.

```cpp
int age = 18;
string result = (age >= 18) ? "Adult" : "Minor";
cout << result << endl;  // Adult
```

### Switch

A `switch` picks a branch by matching one variable against a list of constant values. `default` runs when nothing matches.

```cpp
int day = 2;
switch (day) {
    case 1:
        cout << "Monday" << endl;
        break;
    case 2:
        cout << "Tuesday" << endl;
        break;
    default:
        cout << "Another day" << endl;
}
```

`switch` works on integer-like types such as `int`, `char`, and enums. Use `if`/`else if` for strings and ranges.

> [!WARNING]
> Without `break`, execution falls through into the next case. Dropping the `break` after `case 2` would print both `Tuesday` and `Another day`.

## Loops

A loop repeats its body while a condition holds. All three loops below print `Iteration 0` through `Iteration 4`.

### For Loop

A `for` loop suits a known number of repetitions. Its header has three parts:

- **Initialization** (`int i = 0`) runs once at the start.
- **Condition** (`i < 5`) is checked before each iteration.
- **Update** (`i++`) runs after each iteration.

```cpp
for (int i = 0; i < 5; i++) {
    cout << "Iteration " << i << endl;
}
```

### While Loop

A `while` loop checks its condition before each iteration, so it may run zero times. You manage the counter yourself.

```cpp
int i = 0;
while (i < 5) {
    cout << "Iteration " << i << endl;
    i++;
}
```

### Do-While Loop

A `do`-`while` loop checks the condition after the body, so the body always runs at least once. Note the semicolon after the condition.

```cpp
int i = 0;
do {
    cout << "Iteration " << i << endl;
    i++;
} while (i < 5);
```

If `i` started at 10, the `while` loop would print nothing and the `do`-`while` loop would print `Iteration 10` once.

### Break and Continue

`break` exits the loop immediately. `continue` skips the rest of the current iteration and moves on to the next one.

```cpp
for (int i = 0; i < 10; i++) {
    if (i == 5) {
        break;
    }
    cout << i << endl;  // 0 1 2 3 4
}

for (int i = 0; i < 10; i++) {
    if (i == 5) {
        continue;
    }
    cout << i << endl;  // 0 1 2 3 4 6 7 8 9
}
```

In a `for` loop, `continue` still runs the update step. In a `while` loop it jumps straight back to the condition, so skipping over the update can cause an infinite loop.

### Nested Loops

The inner loop runs to completion for every iteration of the outer loop.

```cpp
for (int i = 1; i <= 3; i++) {
    for (int j = 1; j <= 3; j++) {
        cout << i << " " << j << endl;
    }
}
```

```text
1 1
1 2
1 3
2 1
2 2
2 3
3 1
3 2
3 3
```
