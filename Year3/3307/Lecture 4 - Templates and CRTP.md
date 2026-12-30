# Lecture 4 - Templates and CRTP

**Templates** let you write generic code in C++: one function or class that works with many types. You write the logic once with a placeholder for the type, and the compiler fills in the real type. That cuts out duplicated code and makes it easier to reuse.

There are two basic kinds, **function templates** and **class templates**. The same mechanism also supports design techniques that choose behavior at compile time: policy-based design, CRTP, and mixins.

## Function Templates

Suppose you need a `max` function for `int`, `double`, and `char`. Without templates you would write three overloads with identical bodies. A function template covers all of them:

```cpp
template <typename T>
T max(T a, T b) {
    return (a > b) ? a : b;
}
```

- `template <typename T>` tells the compiler that a template follows.
- `T` is a placeholder type.
- The actual type is worked out from the arguments when you call the function.

```cpp
int main() {
    std::cout << max(3, 7) << '\n';      // T = int
    std::cout << max(4.5, 2.1) << '\n';  // T = double
    std::cout << max('a', 'z') << '\n';  // T = char, compared by ASCII value
    return 0;
}
```

```text
7
4.5
z
```

Because both parameters are `T`, both arguments must have the same type. `max(3, 4.5)` fails to compile, since the compiler deduces `int` from one argument and `double` from the other.

The name `max` is fine here. With `using namespace std;` it can clash with `std::max`, so a distinct name such as `myMax` is safer in larger programs.

## Class Templates

A class template applies the same idea to a whole class. `T` can be used for data members, parameters, and return types.

```cpp
template <typename T>
class Box {
private:
    T value;

public:
    void set(T val) { value = val; }
    T get() const { return value; }  // const: does not modify the object
};
```

You normally give the type in angle brackets when you create an object:

```cpp
int main() {
    Box<int> intBox;
    intBox.set(10);
    std::cout << intBox.get() << '\n';

    Box<std::string> strBox;
    strBox.set("hello");  // const char* converts to std::string
    std::cout << strBox.get() << '\n';
    return 0;
}
```

```text
10
hello
```

### Template Instantiation

**Instantiation** is the compiler generating real code from a template for a specific type. Writing `Box<int>` produces a class that behaves as if you had written this:

```cpp
class Box_int {
private:
    int value;

public:
    void set(int val) { value = val; }
    int get() const { return value; }
};
```

`Box<std::string>` produces a second, separate class. `Box<int>` and `Box<std::string>` are unrelated types, which matters later for CRTP.

## Template Parameters

A **template parameter** passes a type (or even a compile-time value) into a function or class, much like an ordinary parameter passes a value. You leave the type open, and the compiler fills it in from how the template is used.

A template can take several parameters. This one `add` replaces separate versions for `int`, `double`, and `std::string`, and it lets the two inputs have different types:

```cpp
template <typename T, typename U>
T add(T a, U b) {
    return a + b;
}
```

In `add(3, 4.5)`, `T` is `int` and `U` is `double`.

### Watch the Return Type

This version always returns `T`, so the result is converted to the type of the first argument.

```cpp
auto result = add(3, 4.5);  // a + b is 7.5, returned as the int 7
add(5, 'A');                // 'A' is ASCII 65, so 5 + 65 = 70
add(4.5, 3);                // T = double, returns 7.5
```

> [!WARNING]
> `auto result` only copies the type that `add` returns. Since `add(3, 4.5)` returns an `int`, `result` is the `int` 7 and the `.5` is lost.

To keep the natural type of `a + b`, let the compiler deduce the function's return type:

```cpp
template <typename T, typename U>
auto add(T a, U b) {
    return a + b;
}
```

With this version, `auto result = add(3, 4.5);` gives the `double` 7.5.

## Policy-Based Design

**Policy-based design** injects custom behavior into a class through template parameters. The pieces are composed at compile time, so there is no runtime overhead from virtual calls.

### The Problem

A `Printer` class prints messages and should also log them. Sometimes logging goes to the console, sometimes to a file, and sometimes it is off.

Hardcoding one logger inside `Printer` ties the two together. Writing `ConsolePrinter`, `FilePrinter`, and `SilentPrinter` duplicates the printing code. The usual object-oriented fix is an `ILogger` interface with virtual functions, which works but adds an inheritance hierarchy and a virtual call on every log.

### Participants

| Participant | Role | In the example |
| --- | --- | --- |
| Policy | A small class that supplies one piece of behavior | `ConsoleLogger`, `NullLogger`, `FileLogger` |
| Host | A class template that takes a policy and delegates to it | `Printer<LogPolicy>` |
| Client | Picks the combination when creating the host | `main` |

### Policies

Each policy is an independent class. The only requirement is that it offers the static `log` function the host calls.

```cpp
#include <iostream>
#include <string>

class ConsoleLogger {
public:
    static void log(const std::string& message) {
        std::cout << "[Console] " << message << std::endl;
    }
};

class NullLogger {
public:
    static void log(const std::string&) {
        // Do nothing: disables logging
    }
};

class FileLogger {
public:
    static void log(const std::string& message) {
        std::cout << "[File] (simulated) " << message << std::endl;
        // Real code would write to a file here
    }
};
```

### Host

```cpp
template <typename LogPolicy>
class Printer {
public:
    void print(const std::string& msg) {
        LogPolicy::log("Printing: " + msg);  // delegate logging to the policy
        std::cout << msg << std::endl;       // the actual printing
    }
};
```

### Using It

```cpp
int main() {
    Printer<ConsoleLogger> consolePrinter;
    consolePrinter.print("Hello from ConsoleLogger!");

    Printer<NullLogger> silentPrinter;
    silentPrinter.print("This one has no logging");

    Printer<FileLogger> filePrinter;
    filePrinter.print("This message is logged as if to a file");
    return 0;
}
```

```text
[Console] Printing: Hello from ConsoleLogger!
Hello from ConsoleLogger!
This one has no logging
[File] (simulated) Printing: This message is logged as if to a file
This message is logged as if to a file
```

When the compiler instantiates `Printer<ConsoleLogger>`, `LogPolicy::log(...)` becomes a direct call to `ConsoleLogger::log(...)`. The compiler can inline that call. For `NullLogger`, the empty body can be optimized away.

### Pros and Cons

| Benefit | Why it matters |
| --- | --- |
| Compile-time switch | No virtual function overhead |
| Reusable policies | Write a policy once and reuse it across many host classes |
| No inheritance | Policies need no shared base class |
| Flexible | Add a new policy, or combine several, without editing the host |

The costs:

- The choice is fixed at compile time. You cannot swap a policy while the program runs.
- `Printer<ConsoleLogger>` and `Printer<NullLogger>` are different types, so they are awkward to store together.
- Each combination generates its own code, and a policy with the wrong interface produces long template errors.

Use policy-based design when behavior varies but is known at compile time and speed matters. It is the compile-time counterpart of the [Strategy pattern](Lecture%2017%20-%20Observer%20and%20Strategy%20Patterns.md), which holds a strategy object and can change it at runtime.

## CRTP

The **Curiously Recurring Template Pattern (CRTP)** is when a base class is templated on its derived class. The child passes itself as a template argument to the parent:

```text
class Child : public Base<Child>
```

This gives **static polymorphism**: the base can call into the derived class, as with virtual functions, but the call is resolved at compile time. It is also used for code reuse and for enforcing an interface at compile time.

### The Problem

Several sensors share the same logging routine, and each supplies its own data. Copying `log()` into every sensor duplicates code. The usual fix is a base class with a pure virtual `getData()`:

```cpp
class LoggerBase {
public:
    void log() { std::cout << "[LOG] " << getData() << std::endl; }
    virtual std::string getData() const = 0;
    virtual ~LoggerBase() = default;
};
```

That works, but every object carries a vtable pointer and each call to `getData()` goes through a vtable lookup. If the concrete type is always known at compile time, that cost buys nothing.

### Participants

- **CRTP base** (`LoggerBase<Derived>`): holds the shared algorithm and calls the derived class through a `static_cast`.
- **Derived class** (`TemperatureSensor`, `PressureSensor`): inherits from the base with itself as the argument and supplies the required method.
- **Client** (`main`): calls the inherited method on a derived object.

### Base Class

```cpp
#include <iostream>
#include <string>

template <typename Derived>
class LoggerBase {
public:
    // Implemented in the base, but calls Derived's method
    void log() {
        std::cout << "[LOG] " << static_cast<Derived*>(this)->getData() << std::endl;
    }
};
```

Inside `LoggerBase`, `this` has type `LoggerBase<Derived>*`, which has no `getData()`. The `static_cast<Derived*>` turns it into a pointer to the derived type. The cast is safe as long as every user follows the pattern, because a `LoggerBase<TemperatureSensor>` only exists as part of a `TemperatureSensor`.

### Derived Classes

```cpp
class TemperatureSensor : public LoggerBase<TemperatureSensor> {
public:
    std::string getData() const {
        return "Temperature: 22.5°C";
    }
};

class PressureSensor : public LoggerBase<PressureSensor> {
public:
    std::string getData() const {
        return "Pressure: 101.3 kPa";
    }
};
```

It looks odd to use `TemperatureSensor` before the class is finished. It works because the body of `log()` is instantiated later, when `log()` is called and the derived class is complete.

### Using It

```cpp
int main() {
    TemperatureSensor temp;
    temp.log();

    PressureSensor pressure;
    pressure.log();
    return 0;
}
```

```text
[LOG] Temperature: 22.5°C
[LOG] Pressure: 101.3 kPa
```

For `temp.log()`:

1. `temp` inherits `log()` from `LoggerBase<TemperatureSensor>`.
2. `log()` casts `this` to `TemperatureSensor*`.
3. The compiler binds `getData()` directly to `TemperatureSensor::getData()`.
4. `log()` prints the shared `[LOG]` prefix and the returned string.

If a derived class forgets `getData()`, instantiating `log()` is a compile error. That is the compile-time interface enforcement.

### CRTP Compared with Virtual Functions

| Feature | CRTP | Virtual functions |
| --- | --- | --- |
| Performance | Fast, no vtable, calls can be inlined | Slower, needs a vtable lookup |
| Runtime polymorphism | Not supported | Supported |
| When the call is bound | Compile time | Runtime |
| Interface checking | Compile error if the needed method is missing when the base method is used | Compile error if a pure virtual method is not overridden |
| Flexibility | Combines with other template techniques, such as mixins | Fixed inheritance hierarchy |

> [!NOTE]
> You may see virtual functions described as "not enforced until runtime." What happens at runtime is the choice of which function to call. The interface itself is checked at compile time: you cannot instantiate a class that leaves a pure virtual function unimplemented.

### Drawbacks and When to Use It

- Each derived class has its own base type, so you cannot keep a `std::vector<LoggerBase*>` of mixed sensors.
- Code that should accept any sensor has to be a template itself.
- A copy-paste slip like `class B : public Base<A>` makes the `static_cast` invalid.
- The syntax is harder to read, and each instantiation adds code.

Use CRTP when the concrete type is known at compile time and you want shared code or polymorphism without virtual dispatch. Use virtual functions when objects of different types must be chosen or mixed at runtime. The flow here, where the base fixes the steps and the child fills one in, is a compile-time version of the [Template Method pattern](Lecture%2019%20-%20Chain%20of%20Responsibility,%20Template%20Method%20and%20Combined%20Patterns.md).

## Mixins

A **mixin** is a class that adds reusable behavior to another class without acting as its parent in a traditional inheritance hierarchy. Think of mixins as plug-in building blocks that you stack to give a class extra abilities.

### The Problem

Unrelated classes may all want logging, timestamps, or both. In a single inheritance tree you end up with a bloated base class or a subclass for every combination (`LoggedComponent`, `TimedComponent`, `LoggedTimedComponent`). Copying the methods into each class duplicates code.

With mixins, each ability lives in its own small class, and a component inherits from exactly the ones it needs. The participants are the **mixin classes**, which each provide one ability, and the **host class**, which inherits from them and uses their methods.

### One Mixin

```cpp
#include <iostream>
#include <string>

template <typename Derived>
class LoggerMixin {
public:
    void log(const std::string& msg) {
        std::cout << "[LOG] " << msg << std::endl;
    }
};

class MyComponent : public LoggerMixin<MyComponent> {
public:
    void run() {
        log("Running MyComponent task...");
        std::cout << "Doing actual work..." << std::endl;
    }
};

int main() {
    MyComponent comp;
    comp.run();
    return 0;
}
```

```text
[LOG] Running MyComponent task...
Doing actual work...
```

This uses the CRTP shape. `Derived` goes unused in this simple example. It is there so that a mixin can call back into its host with `static_cast<Derived*>(this)`, and so that each host gets its own distinct mixin type.

### Stacking Mixins

```cpp
template <typename Derived>
class TimestampMixin {
public:
    void printTime() {
        std::cout << "[TIME] 2025-09-17 16:00" << std::endl;
    }
};

class AdvancedComponent
    : public LoggerMixin<AdvancedComponent>,
      public TimestampMixin<AdvancedComponent> {
public:
    void run() {
        printTime();
        log("Advanced task running...");
    }
};
```

Calling `run()` on an `AdvancedComponent` prints:

```text
[TIME] 2025-09-17 16:00
[LOG] Advanced task running...
```

### Pros, Cons, and When to Use Them

Mixins let you pick features modularly, reuse them across unrelated classes, and pay no runtime cost. On the downside, two mixins with the same method name create ambiguity, a long list of mixins makes it hard to see where behavior comes from, and the set of abilities is fixed at compile time.

Use mixins for optional, self-contained abilities that many unrelated classes share. The [Decorator pattern](Lecture%2011%20-%20Decorator%20and%20Composite%20Patterns.md) solves a similar problem at runtime by wrapping objects.

### Mixins, Inheritance, and CRTP

| Feature | Mixins | Classic inheritance | CRTP |
| --- | --- | --- | --- |
| Multiple behaviors | Easily stackable | Often hard to scale | Usually the mechanism inside mixins |
| Performance | Compile-time (fast) | Vtable overhead when virtual | No runtime overhead |
| Flexibility | Choose features modularly | Rigid hierarchy | Good for enforcing APIs |
| Main purpose | Add abilities to a class | Model an "is-a" relationship | Let a base call its derived class |

Mixins and CRTP overlap. A mixin is a design goal (adding behavior), and CRTP is a technique often used to build one.

## Template Specialization

**Template specialization** provides a custom implementation of a template for a specific type. The generic version, called the **primary template**, handles most types, and the compiler picks the specialized version whenever the type matches.

### Function Template Specialization

```cpp
#include <iostream>
#include <string>

// Primary template
template <typename T>
void printType(const T& value) {
    std::cout << "Generic type: " << value << std::endl;
}

// Full specialization for std::string
template <>
void printType<std::string>(const std::string& value) {
    std::cout << "Specialized string type: " << value << std::endl;
}

int main() {
    printType(42);
    printType(3.14);
    printType(std::string("Hi"));
}
```

```text
Generic type: 42
Generic type: 3.14
Specialized string type: Hi
```

The empty `template <>` marks a **full specialization**, where every template parameter is fixed. The primary template must be declared first.

The `std::string("Hi")` wrapper is needed. A bare `"Hi"` deduces `T` as `char[3]`, so it would use the generic version.

### Class Template Specialization

```cpp
template <typename T>
class Storage {
public:
    void print(const T& data) {
        std::cout << "Generic Storage: " << data << std::endl;
    }
};

// Replaces the generic template when T is bool
template <>
class Storage<bool> {
public:
    void print(bool data) {  // by value: bool is cheap to copy
        std::cout << "Specialized Storage: "
                  << (data ? "true" : "false")
                  << std::endl;
    }
};

int main() {
    Storage<int> s1;
    s1.print(123);

    Storage<bool> s2;
    s2.print(true);
}
```

```text
Generic Storage: 123
Specialized Storage: true
```

Without the specialization, `std::cout` would print `true` as `1`. A specialized class is a completely separate definition. It inherits nothing from the primary template, so you must write every member it needs, and its signatures may differ (here `bool` by value). A function specialization has to keep the primary template's signature.

### Partial Specialization

**Partial specialization** customizes a class template for a whole family of types that match a pattern. Some template parameter stays open.

```cpp
template <typename T>
class Wrapper {
public:
    void print() {
        std::cout << "Generic Wrapper" << std::endl;
    }
};

// Matches any pointer type, such as int* or double*
template <typename T>
class Wrapper<T*> {
public:
    void print() {
        std::cout << "Pointer Wrapper" << std::endl;
    }
};

int main() {
    Wrapper<int> a;
    a.print();

    Wrapper<int*> b;
    b.print();
}
```

```text
Generic Wrapper
Pointer Wrapper
```

For `Wrapper<int*>`, the pattern `T*` matches and `T` inside the specialization is `int`. Both versions could apply, and the compiler chooses the more specialized one.

| | Full specialization | Partial specialization |
| --- | --- | --- |
| Syntax | `template <> class Storage<bool>` | `template <typename T> class Wrapper<T*>` |
| Matches | One exact type | Every type that fits a pattern |
| Open parameters | None | At least one |
| Allowed for | Class and function templates | Class templates only |

For functions, use overloading where you would want partial specialization.

### When to Use Specialization

- You want a generic default with different logic for certain types, such as `bool` or `char*`.
- You want dispatch based on type at compile time.
- You are writing type traits or other metaprogramming code. For example, an `IsPointer<T>` trait can hold `false` in the primary template and `true` in a `T*` partial specialization.
