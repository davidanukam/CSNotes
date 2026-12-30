# Lecture 2 - Encapsulation and Coupling

Two things decide how easy an object-oriented program is to change. The first is how well each class protects its own insides. The second is how classes depend on each other. Encapsulation handles the first, and the way you wire up dependencies controls the second, which is **coupling**.

## Encapsulation

**Encapsulation** bundles data (attributes) and the methods that operate on that data into a single unit, the class. It also restricts access to some of the object's parts. Other objects cannot reach in and read or modify the internal state directly, so that state stays protected.

### Data Hiding

**Data hiding** uses access modifiers to control who can touch a class's attributes and methods.

| Modifier | Inside the same class | Inside derived classes | Outside the class |
| --- | --- | --- | --- |
| `private` | Yes | No | No |
| `protected` | Yes | Yes | No |
| `public` | Yes | Yes | Yes |

Members of a C++ `class` are `private` by default, which is why several examples below leave the keyword out.

### Getters and Setters

Outside code reads and modifies private members through public **getter** and **setter** methods. Because every change has to go through a method, the class can validate the new value or run extra logic before accepting it.

```cpp
class Person {
private:
    string name;  // Private data member

public:
    // Getter: read the private member
    string getName() {
        return name;
    }

    // Setter: modify the private member
    void setName(string newName) {
        name = newName;
    }
};
```

This setter only assigns the value. The benefit shows up when you add a check, for example rejecting an empty `newName`. Every caller gets that check automatically.

### Benefits

- **Security:** other code cannot interfere with or manipulate an object's data by accident.
- **Maintainability:** you can change the internal implementation without affecting the rest of the program, as long as the public interface stays the same.
- **Reusability:** a self-contained class with a clear public interface is easier to drop into another program.

### Example: Bank Account

A bank account should never hold a negative balance. `BankAccount` keeps `balance` private and puts a validation check in every method that can change it.

```cpp
#include <iostream>
using namespace std;

class BankAccount {
private:
    double balance;  // Can't be accessed directly from outside

public:
    BankAccount(double initial_balance) {
        if (initial_balance >= 0)
            balance = initial_balance;
        else
            balance = 0;
    }

    // Getter: read-only access
    double getBalance() {
        return balance;
    }

    // Write access with validation
    void deposit(double amount) {
        if (amount > 0) {
            balance += amount;
        }
    }

    // Write access with validation
    void withdraw(double amount) {
        if (amount > 0 && amount <= balance) {
            balance -= amount;
        }
    }
};
```

There is no `setBalance()`. `deposit()` and `withdraw()` play the role of setters, and each one enforces its own rule. Invalid amounts are silently ignored.

```cpp
int main() {
    BankAccount account(1000);

    cout << "Initial Balance: $" << account.getBalance() << endl;

    account.deposit(500);
    cout << "After Deposit: $" << account.getBalance() << endl;

    account.withdraw(200);
    cout << "After Withdrawal: $" << account.getBalance() << endl;

    return 0;
}
```

```text
Initial Balance: $1000
After Deposit: $1500
After Withdrawal: $1300
```

If `main()` then called `account.withdraw(5000)` or `account.deposit(-50)`, the checks would fail and the balance would stay at 1300. Writing `account.balance = -100;` would not compile. Since every path to `balance` goes through the constructor or one of these methods, the balance can never go negative.

## Conceptual Integrity

A system has **conceptual integrity** when one consistent, unified vision runs through the whole project. Successful systems tend to have it. To keep that consistency, a single source (typically one architect or a small design group) controls the design decisions.

This is encapsulation applied to a whole project:

- The system's complexity is hidden behind a simpler, unified interface, the same way a class hides its internals behind public methods.
- The core complexity of the design is isolated, so the rest of the team can focus on implementation without second-guessing design decisions.

**Modularization** supports this. You break a large system into smaller, manageable modules. Each module has a well-defined interface and keeps its internal details hidden, just as classes and objects encapsulate complexity in OOP.

## Coupling Choices: From Concretions to Abstractions

Suppose a `Checkout` class needs a payment processor. Two independent decisions determine how tightly `Checkout` is coupled to it:

1. **What type does `Checkout` depend on?** A **concrete** class like `Paypal`, or an **abstraction** like an `IPaymentProcessor` interface.
2. **Who creates the dependency?** `Checkout` can **instantiate** it internally, or receive it from outside. Receiving it from outside is called **injection**.

Combining those answers gives four styles, from tightest to loosest coupling.

### Concrete + Instantiate

`Checkout` hardcodes a concrete payment class and creates it itself. This is the tightest and least flexible option.

```cpp
class Paypal {
public:
    void pay(double amount) {
        std::cout << "Paid $" << amount << " with Paypal\n";
    }
};

class Checkout {
    Paypal processor;   // OWNED concrete member (composition)
public:
    void process(double amount) {
        processor.pay(amount);   // Calls Paypal::pay()
    }
};

int main() {
    Checkout c;
    c.process(50.0);   // Hardwired to Paypal
}
```

```text
Paid $50 with Paypal
```

`processor` is stored by value, so it is built and destroyed together with `Checkout`. That ownership is **composition**. Switching to another payment provider means editing `Checkout`, and a test cannot replace `Paypal` with a fake.

### Concrete + Inject

Now `Checkout` receives an existing `Paypal` through its constructor. `Paypal` itself is unchanged.

```cpp
class Checkout {
    Paypal& processor;  // Aggregation: holds reference
public:
    Checkout(Paypal& p) : processor(p) {}
    void process(double amount) {
        processor.pay(amount);   // Calls Paypal::pay()
    }
};

int main() {
    Paypal paypal;
    Checkout c(paypal);   // Inject concrete object
    c.process(75.0);
}
```

```text
Paid $75 with Paypal
```

`Checkout` no longer creates or owns the processor. It holds a reference to one that lives elsewhere, which is **aggregation**. The caller can configure the `Paypal` object or share it between several checkouts. The type is still fixed, though, so `Checkout` remains tied to `Paypal`.

A reference member has to be bound in the constructor's initializer list (`: processor(p)`), because a reference cannot be left empty and assigned later.

### Abstract + Instantiate

Next, introduce an abstraction. `IPaymentProcessor` is an interface, and both payment providers implement it.

```cpp
class IPaymentProcessor {
public:
    virtual ~IPaymentProcessor() = default;
    virtual void pay(double amount) = 0;
};

class Paypal : public IPaymentProcessor {
public:
    void pay(double amount) override {
        std::cout << "Paid $" << amount << " with Paypal\n";
    }
};

class Stripe : public IPaymentProcessor {
public:
    void pay(double amount) override {
        std::cout << "Paid $" << amount << " with Stripe\n";
    }
};
```

`= 0` makes `pay()` pure virtual, so every concrete subclass must implement it. The virtual destructor makes it safe to delete a derived object through a base pointer.

`Checkout` still creates the concrete processors internally:

```cpp
class Checkout {
    Paypal p1;   // Composition: creates concretes
    Stripe p2;
public:
    Checkout() : p1(), p2() {}
    void process(double amount) {
        // Calls both concretes
        p1.pay(amount/2);
        p2.pay(amount/2);
    }
};

int main() {
    Checkout c;
    c.process(100.0);
}
```

```text
Paid $50 with Paypal
Paid $50 with Stripe
```

In this version `Checkout` does not even use the interface. A more typical form of Abstract + Instantiate stores the dependency as the abstraction and picks the concrete class inside the constructor:

```cpp
class Checkout {
    std::unique_ptr<IPaymentProcessor> processor;  // Needs <memory>
public:
    Checkout() : processor(std::make_unique<Paypal>()) {}
    void process(double amount) {
        processor->pay(amount);   // Polymorphic call
    }
};
```

Here `process()` is polymorphic, but the constructor still names `Paypal`. The design gains polymorphism and stays rigid, because changing providers still requires editing `Checkout`.

### Abstract + Inject

The best option combines both improvements. `Checkout` depends only on `IPaymentProcessor`, and the concrete processor is injected. The interface and the two implementations stay the same.

```cpp
class Checkout {
    IPaymentProcessor& processor;   // Aggregation: depends on abstraction
public:
    Checkout(IPaymentProcessor& p) : processor(p) {}
    void process(double amount) {
        processor.pay(amount);   // Calls the chosen concrete's pay()
    }
};

int main() {
    Paypal paypal;
    Stripe stripe;

    Checkout c1(paypal);   // Inject Paypal
    Checkout c2(stripe);   // Inject Stripe

    c1.process(120.0);
    c2.process(80.0);
}
```

```text
Paid $120 with Paypal
Paid $80 with Stripe
```

This follows the **Dependency Inversion Principle (DIP)**: high-level code like `Checkout` and low-level code like `Paypal` both depend on an abstraction. See [SOLID Principles](Lecture%206%20-%20SOLID%20Principles.md) for the full principle and [Dependency Injection](Lecture%207%20-%20Dependency%20Injection.md) for more ways to inject.

The refactoring works because of three changes together:

- The member's type is the interface, so `Paypal` and `Stripe` appear nowhere in `Checkout`.
- The member is a reference, so `processor.pay(amount)` dispatches at runtime to whichever subclass was passed in.
- Creation moved out to `main()`, the one place that knows the concrete types.

To add a new provider, write another subclass of `IPaymentProcessor` and pass it in. `Checkout` does not change. A test can pass in a fake processor the same way, which makes this the most flexible and testable style.

> [!WARNING]
> When a class holds a reference to an injected object, that object must live at least as long as the class using it. In the example, `paypal` and `stripe` are declared before `c1` and `c2`, so they are destroyed after them.

### Comparing the Four Styles

| Style | What happens | Relationship | Result |
| --- | --- | --- | --- |
| Concrete + Instantiate | `Checkout` creates a `Paypal` itself | Composition | Tightest coupling, least flexible |
| Concrete + Inject | `Checkout` receives a `Paypal` | Aggregation | No creation inside, still tied to a concrete type |
| Abstract + Instantiate | `Checkout` depends on `IPaymentProcessor` but still creates concretes | Composition | Polymorphism, still rigid |
| Abstract + Inject (best) | `Checkout` depends on `IPaymentProcessor` and gets concretes injected | Aggregation | Follows DIP, most flexible and testable |

The guiding principle is to **couple to abstractions**.

## Interfaces, Parameters, or Concretes

Interfaces are not free. Before building a class hierarchy, ask what kind of variation you actually have.

| Approach | Use when | How | Trade-off |
| --- | --- | --- | --- |
| **Interface** | Behavior varies (different algorithms) | Separate classes implement one abstraction, and consumers couple to it | Flexible, extensible, testable; enables polymorphism and DIP |
| **Parameter** | Only data varies (numbers, labels, configs) | Keep one class and configure it through constructor arguments or fields | Lightweight and clear; avoids a subclass explosion over trivial differences |
| **Concrete** | Toy or simple case, tiny app, one-off utility | One plain class with no abstraction | Smallest approach, but consumers are tied to it and swapping behavior later is harder |

The rule of thumb: behavior calls for an interface, data calls for a parameter, and a toy or simple case can stay concrete.

## Logger Examples

Three versions of a logger put that rule into practice.

### Data Variation Under an Existing Abstraction

Here an `ILogger` interface already exists, and someone has written one subclass per log level.

```cpp
class ILogger {
public:
    virtual ~ILogger() = default;
    virtual void log(const std::string& msg) const = 0;
};

// Both print to console; only the prefix differs. This is just data.
class DebugLogger : public ILogger {
public:
    void log(const std::string& msg) const override {
        std::cout << "[DEBUG] " << msg << "\n";
    }
};

class ErrorLogger : public ILogger {
public:
    void log(const std::string& msg) const override {
        std::cout << "[ERROR] " << msg << "\n";
    }
};
```

`DebugLogger` and `ErrorLogger` run identical code. Only the label differs, so adding `INFO` and `WARN` would mean two more copies of the same class.

The fix keeps the interface and replaces both subclasses with one parameterized class. The level becomes a constructor argument.

```cpp
// One class; the level is DATA (constructor arg)
class ConsoleLogger : public ILogger {
    std::string level;
public:
    explicit ConsoleLogger(std::string lvl) : level(std::move(lvl)) {}
    void log(const std::string& msg) const override {
        std::cout << "[" << level << "] " << msg << "\n";
    }
};

int main() {
    ConsoleLogger debug("DEBUG");  // data = "DEBUG"
    ConsoleLogger error("ERROR");  // data = "ERROR"

    ILogger& l1 = debug;           // Callers couple to abstraction
    ILogger& l2 = error;

    l1.log("System booted.");
    l2.log("Disk failure!");
}
```

```text
[DEBUG] System booted.
[ERROR] Disk failure!
```

The output is identical to the two-subclass version. To do this refactoring yourself, find the piece that differs between the subclasses, move it into a field set by the constructor, and delete the duplicates. A new level is now just `ConsoleLogger info("INFO");`. Because `ILogger` stays, any caller that uses the interface is unaffected.

Two C++ details: `explicit` stops a string from being implicitly converted into a logger, and `std::move(lvl)` transfers the string's contents into `level` without copying them.

### Data Variation With No Abstraction

The smallest approach drops the interface entirely and uses a single concrete class.

```cpp
class Logger {                    // No interface here
    std::string level;
public:
    explicit Logger(std::string lvl) : level(std::move(lvl)) {}
    void log(const std::string& msg) const {
        std::cout << "[" << level << "] " << msg << "\n";
    }
};

int main() {
    Logger debug("DEBUG");        // Data-only variation handled by ctor arg
    Logger error("ERROR");

    debug.log("Starting up...");
    error.log("Something went wrong!");
}
```

```text
[DEBUG] Starting up...
[ERROR] Something went wrong!
```

This is minimal and fine for a tiny app. The cost is that callers depend on the concrete `Logger`. If you later want a different logging behavior, such as writing to a file, you will have to refactor those callers.

### Behavioral Variation With an Interface and Injection

Writing to the console and writing to a file are different algorithms, so each gets its own class under the same `ILogger` interface. `FileLogger` needs `<fstream>`.

```cpp
// Concrete #1: console behavior
class ConsoleLogger : public ILogger {
public:
    void log(const std::string& msg) const override {
        std::cout << "[CONSOLE] " << msg << "\n";
    }
};

// Concrete #2: file behavior (different algorithm)
class FileLogger : public ILogger {
    std::string filename;
public:
    explicit FileLogger(std::string fn) : filename(std::move(fn)) {}
    void log(const std::string& msg) const override {
        std::ofstream out(filename, std::ios::app);
        out << "[FILE] " << msg << "\n";
    }
};
```

`std::ios::app` opens the file in append mode, so each message is added to the end. Notice that both ideas coexist here: the destination type is behavior and gets a subclass, while the file name is data and stays a constructor parameter.

The high-level consumer, `AuditService`, depends only on `ILogger` and receives its logger through constructor injection.

```cpp
class AuditService {
    ILogger& logger;                  // Injected dependency (aggregation)
public:
    explicit AuditService(ILogger& l) : logger(l) {}
    void record(const std::string& msg) { logger.log(msg); }  // Polymorphic call
};

int main() {
    ConsoleLogger console;
    FileLogger file("audit.log");

    AuditService a(console);          // Inject console
    AuditService b(file);             // Inject file

    a.record("User logged in.");
    b.record("Transaction completed.");
}
```

The console shows:

```text
[CONSOLE] User logged in.
```

And `audit.log` contains:

```text
[FILE] Transaction completed.
```

This is the Abstract + Inject style again. The same `record()` code produces two different behaviors, and a third kind of logger would need no change to `AuditService`.

### Comparing the Logger Designs

| Situation | Design | What you get |
| --- | --- | --- |
| Interface exists, only data varies | Keep the interface, use one parameterized class | No subclasses for mere labels; callers stay coupled to the abstraction |
| Tiny app, only data varies | No abstraction, one parameterized concrete class | Least code; callers depend on a concretion |
| Behavior differs | Interface plus dependency injection | Implementations can be swapped freely |
