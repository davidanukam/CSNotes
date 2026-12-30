# Lecture 13 - Adapter and Bridge Patterns

**Structural design patterns** deal with how classes and objects are composed and organized. A good structure keeps a change in one part of a system from spreading to the other parts, which makes the design more flexible and efficient.

## Structural Patterns at a Glance

The [creational patterns](Lecture%208%20-%20Singleton%20and%20Factory%20Patterns.md) (Singleton, Factory Method, Abstract Factory, [Builder](Lecture%209%20-%20Builder%20Pattern.md), and [Prototype](Lecture%2010%20-%20Prototype%20Pattern.md)) abstract and simplify object creation. Structural patterns take over once the objects exist and decide how they fit together.

| Pattern | What it does |
| --- | --- |
| Adapter | Converts one interface into another that the client can use |
| Bridge | Separates an abstraction from its implementation |
| [Flyweight](Lecture%2014%20-%20Flyweight%20Pattern.md) | Shares data to reduce memory usage |
| [Facade](Lecture%2012%20-%20Proxy%20and%20Facade%20Patterns.md) | Simplifies a complex subsystem behind one unified interface |
| Proxy | Controls access to an object, or adds functionality, by standing in for it |
| [Composite](Lecture%2011%20-%20Decorator%20and%20Composite%20Patterns.md) | Treats individual objects and groups of objects the same way |
| Decorator | Adds behavior to objects dynamically |

## The Adapter Pattern

The **Adapter** pattern lets an existing class work with an application that expects a different interface. You put a small translator class between them, much like a travel plug adapter lets one country's plug fit another country's socket.

### The Problem: An Incompatible Printer

An enterprise system generates reports and prints them through a standard interface with a `print()` method. The organization already owns a legacy printer whose proprietary interface only offers `printOld()`.

```cpp
#include <iostream>
using namespace std;

// Old interface
class OldPrinter {
public:
    void printOld() {
        cout << "Printing with Old Printer" << endl;
    }
};

// New interface expected by the client
class Printer {
public:
    virtual void print() = 0;
    virtual ~Printer() {}
};
```

```cpp
OldPrinter oldPrinter;
oldPrinter.printOld();  // Works, but bypasses the Printer interface

Printer* printer;
// printer = &oldPrinter;  // Compile error: cannot convert OldPrinter* to Printer*
```

`OldPrinter` does the right job under the wrong name and type, so the new software cannot use it directly. The virtual destructor on `Printer` makes it safe to `delete` a derived object through a `Printer*` in the examples below.

### Naive Fix 1: Refactor the Old Class

The most direct fix is to edit `OldPrinter` so that it implements `Printer`.

```cpp
class OldPrinter : public Printer {
public:
    void print() override {
        cout << "Printing with Refactored Old Printer" << endl;
    }
};

// Client: Printer* printer = new OldPrinter(); printer->print();
```

This works without any translation, but it has real costs:

- You may not be able to modify `OldPrinter` at all if it is legacy, third-party, or closed-source code.
- Editing working code can introduce bugs or compatibility problems.
- Other parts of the system that still call `printOld()` break.

### Naive Fix 2: Multiple Inheritance

Leave `OldPrinter` alone and write a new class that inherits from both.

```cpp
class PrinterAdapter : public Printer, public OldPrinter {
public:
    void print() override {
        printOld();  // Calls the inherited old method directly
    }
};

// Client: Printer* printer = new PrinterAdapter(); printer->print();
```

This is a working adapter, often called a **class adapter**, but it ties the two classes together at compile time:

- The adapter is tightly coupled to both parents.
- If both parents have methods with the same name, the names can conflict.
- Multiple inheritance gets harder to maintain as the system grows.

### Naive Fix 3: Plain Encapsulation

Wrap an `OldPrinter` inside a new class that has a `print()` method.

```cpp
class NewPrinter {
private:
    OldPrinter oldPrinter;
public:
    void print() {
        oldPrinter.printOld();
    }
};

// Client: NewPrinter printer; printer.print();
```

The method name now matches, but the type does not:

- `NewPrinter` does not implement `Printer`, so it still cannot be passed where a `Printer*` is expected.
- `NewPrinter` is hard-wired to `OldPrinter`, which limits flexibility.
- Without a shared interface there is no polymorphism, so the client cannot swap in another kind of printer.

### The Adapter Solution

The proper fix combines the good half of each attempt: inherit from the interface the client expects, and hold the old object as a member. This composition-based form is called an **object adapter**.

| Participant | Role | In this example |
| --- | --- | --- |
| Client | Uses the interface it expects | `main()` |
| Target | The interface the client expects | `Printer` |
| Adaptee | The existing class with the incompatible interface | `OldPrinter` |
| Adapter | Implements the target and forwards calls to the adaptee | `PrinterAdapter` |

`OldPrinter` and `Printer` stay exactly as they were in the first snippet. Only one class is added.

```cpp
class PrinterAdapter : public Printer {
private:
    OldPrinter* oldPrinter;  // Reference to the old printer

public:
    PrinterAdapter(OldPrinter* p) : oldPrinter(p) {}

    void print() override {
        oldPrinter->printOld();  // Translate the new call into the old one
    }
};
```

```cpp
int main() {
    OldPrinter* oldPrinter = new OldPrinter();
    Printer* printer = new PrinterAdapter(oldPrinter);

    printer->print();  // Client only uses the new interface

    delete printer;
    delete oldPrinter;
    return 0;
}
```

```text
Printing with Old Printer
```

The call flows like this:

```text
Client --print()--> Printer interface --> PrinterAdapter --printOld()--> OldPrinter
```

1. The client calls `print()` through a `Printer*`.
2. Virtual dispatch runs `PrinterAdapter::print()`.
3. The adapter forwards the call to `OldPrinter::printOld()`.

The refactoring works because each relationship does one job. Inheritance gives the adapter the right type, and composition gives it access to the old behavior. Neither the client nor `OldPrinter` changes. The adapter here only borrows the `OldPrinter`, so whoever created it is responsible for deleting it.

### Comparing the Approaches

| Approach | Edits `OldPrinter`? | Usable as a `Printer*`? | Link to `OldPrinter` |
| --- | --- | --- | --- |
| Simple refactoring | Yes | Yes | None needed |
| Multiple inheritance | No | Yes | Inheritance, fixed at compile time |
| Plain encapsulation | No | No | Composition |
| Adapter pattern | No | Yes | Composition, object passed in at run time |

### Benefits of the Adapter

- **Compatibility and gradual migration.** Old and new systems work together without rewriting either one, so you can migrate in stages and keep everything running during the transition.
- **Consistency and compliance.** Every printer is reached through the same `Printer` interface. That avoids special cases in client code and helps meet standards for auditability and security.
- **Scalability.** A new kind of printer needs only a new adapter. Client code stays untouched, which follows the [open-closed principle](Lecture%206%20-%20SOLID%20Principles.md).
- **Lower risk and cost.** Fragile legacy code stays intact, and adapting it is cheaper than a rewrite. This matters in areas like finance and healthcare, where downtime is expensive.
- **Third-party integration.** Vendor code that you cannot modify can still fit your internal standards.
- **Separation of concerns.** The client handles print jobs, and compatibility is handled separately as an infrastructure concern.

### Limitations of the Adapter

- Each incompatible class needs its own adapter, so the number of classes grows.
- Every call goes through one more layer, which adds a little overhead and one more place to look when debugging.
- If the two interfaces differ a lot in behavior, the translation logic can become awkward or lossy.

## Adapter Example: Multi-Provider Payment Gateway

A global e-commerce platform accepts credit cards, digital wallets, and bank transfers. Each provider (Stripe, PayPal, local banks) has its own API, with different method signatures, authentication methods, and data formats. The design should give the platform one standard way to talk to all of them. It must integrate payments seamlessly, scale to new providers, preserve existing client code, and leave the core business logic alone.

### The Standard Interface

```cpp
#include <iostream>
#include <string>
using namespace std;

class PaymentProcessor {
public:
    virtual void initializePayment(const string& user) = 0;
    virtual void executePayment(double amount) = 0;
    virtual void refundPayment(double amount) = 0;
    virtual ~PaymentProcessor() {}
};
```

### The Provider APIs

Stripe has one method for each step. PayPal takes the user and the amount together in a single call.

```cpp
class StripeAPI {
public:
    void startTransaction(const string& user) {
        cout << "Stripe: Starting transaction for " << user << endl;
    }
    void charge(double amount) {
        cout << "Stripe: Charging $" << amount << endl;
    }
    void refund(double amount) {
        cout << "Stripe: Refunding $" << amount << endl;
    }
};

class PayPalAPI {
public:
    void makePayment(const string& user, double amount) {
        cout << "PayPal: Making payment of $" << amount << " for " << user << endl;
    }
    void reversePayment(double amount) {
        cout << "PayPal: Reversing payment of $" << amount << endl;
    }
};
```

A third provider, `BankTransferAPI`, has the same shape as PayPal, with `processBankTransfer(account, amount)` and `reverseTransfer(amount)`.

### The Adapters

`StripeAdapter` is a one-to-one mapping. Here the adaptee is stored by value, so the adapter owns it.

```cpp
class StripeAdapter : public PaymentProcessor {
private:
    StripeAPI stripe;

public:
    void initializePayment(const string& user) override {
        stripe.startTransaction(user);
    }
    void executePayment(double amount) override {
        stripe.charge(amount);
    }
    void refundPayment(double amount) override {
        stripe.refund(amount);
    }
};
```

`PayPalAdapter` has more work to do. The client supplies the user in one call and the amount in the next, while PayPal wants both at once. The adapter remembers the user until `executePayment()` runs.

```cpp
class PayPalAdapter : public PaymentProcessor {
private:
    PayPalAPI paypal;
    string currentUser;

public:
    void initializePayment(const string& user) override {
        currentUser = user;  // PayPal needs the user later, with the amount
        cout << "PayPal: Preparing payment for " << user << endl;
    }
    void executePayment(double amount) override {
        paypal.makePayment(currentUser, amount);
    }
    void refundPayment(double amount) override {
        paypal.reversePayment(amount);
    }
};
```

`BankTransferAdapter` follows the same pattern: it holds a `BankTransferAPI`, saves the account during initialization, and forwards to `processBankTransfer()` and `reverseTransfer()`.

> [!TIP]
> When you write an adapter by hand, first line up each target method with the adaptee method that does the same job. If the adaptee needs data that arrives in an earlier call, store it in a member of the adapter.

### The Client

```cpp
void processOrder(PaymentProcessor* processor, const string& user, double amount) {
    processor->initializePayment(user);
    processor->executePayment(amount);
    // A refund could be added here with processor->refundPayment(amount)
}

int main() {
    PaymentProcessor* stripePayment = new StripeAdapter();
    processOrder(stripePayment, "Alice", 100.00);

    PaymentProcessor* paypalPayment = new PayPalAdapter();
    processOrder(paypalPayment, "Bob", 200.00);

    delete stripePayment;
    delete paypalPayment;
    return 0;
}
```

```text
Stripe: Starting transaction for Alice
Stripe: Charging $100
PayPal: Preparing payment for Bob
PayPal: Making payment of $200 for Bob
```

`processOrder()` contains the business logic and knows nothing about any provider. Supporting another provider means writing one more adapter and passing it in.

### When to Use the Adapter

- You want to reuse an existing class whose interface does not match what your client expects.
- You cannot, or should not, change that class or the client.
- Several third-party services do the same job and you want one uniform interface for them.

### Adapter Compared with Other Wrappers

Adapter, Decorator, Proxy, and Facade all wrap other objects. The difference is why they wrap.

| Pattern | Interface it exposes | Purpose |
| --- | --- | --- |
| Adapter | A different interface from the wrapped object | Make an incompatible class usable |
| Decorator | The same interface | Add responsibilities |
| Proxy | The same interface | Control access to the real object |
| Facade | A new, simpler interface over many classes | Make a subsystem easier to use |

## The Bridge Pattern

The **Bridge** pattern decouples an abstraction from its implementation so that the two can vary independently. The **abstraction** is the high-level control layer the client uses. The **implementation** is the lower layer that does the actual work. Each gets its own class hierarchy, and the abstraction holds a pointer to the implementation. That pointer is the "bridge".

### The Problem and the Naive Approach

Suppose you are building remote controls for devices. There are two kinds of remote (simple and advanced) and two kinds of device (TV and radio). The naive design uses one inheritance hierarchy and writes a class for every combination:

```text
RemoteControl
├── TVRemoteControl
├── RadioRemoteControl
├── AdvancedTVRemoteControl
└── AdvancedRadioRemoteControl
```

- The number of classes grows multiplicatively. With $m$ remote types and $n$ device types you need up to $m \times n$ classes.
- Adding a device means writing a new class for every remote type, and adding a remote type means writing one for every device.
- Remote logic and device logic are mixed in the same classes, so changing one affects the other.
- The pairing is fixed at compile time.

With a bridge, you write $m + n$ classes and combine them freely.

### Participants

| Participant | Role | In this example |
| --- | --- | --- |
| Abstraction | High-level interface for operations; knows nothing about concrete implementations | `RemoteControl` |
| Refined Abstraction | Extends the abstraction and uses the implementor for its operations | `AdvancedRemoteControl` |
| Implementor | Interface or base class that defines the implementation layer | `Device` |
| Concrete Implementor | Implements the implementor with specific functionality | `TV`, `Radio` |

```text
   Abstraction side                         Implementation side

   RemoteControl  ---- device pointer ---->  Device
         ^                                     ^
         |                                     |
AdvancedRemoteControl                       TV, Radio
```

### The Implementation Side

```cpp
#include <iostream>

class Device {
public:
    virtual void powerOn() = 0;
    virtual void powerOff() = 0;
    virtual ~Device() {}
};

class TV : public Device {
public:
    void powerOn() override {
        std::cout << "TV is now ON." << std::endl;
    }
    void powerOff() override {
        std::cout << "TV is now OFF." << std::endl;
    }
};
```

`Radio` is written the same way and prints `Radio is now ON.` and `Radio is now OFF.`

### The Abstraction Side

```cpp
class RemoteControl {
protected:
    Device* device;  // The bridge to the implementor

public:
    RemoteControl(Device* dev) : device(dev) {}
    virtual ~RemoteControl() {}

    virtual void turnOn() {
        device->powerOn();
    }
    virtual void turnOff() {
        device->powerOff();
    }
};
```

Three details are worth copying when you write this yourself:

- `device` has the interface type `Device*`, so the remote works with any device.
- The device arrives through the constructor, which is [dependency injection](Lecture%207%20-%20Dependency%20Injection.md).
- `device` is `protected` so that refined abstractions can reach it, and the operations are `virtual` so they can override them.

```cpp
class AdvancedRemoteControl : public RemoteControl {
public:
    AdvancedRemoteControl(Device* dev) : RemoteControl(dev) {}

    void mute() {
        std::cout << "Muting the device." << std::endl;
    }
};
```

In this example `mute()` only prints a message. Normally a refined abstraction builds its extra features out of the implementor's operations, for example by calling a volume operation on `device`.

### The Client

```cpp
int main() {
    Device* tv = new TV();
    Device* radio = new Radio();

    RemoteControl* simpleRemote = new RemoteControl(tv);
    simpleRemote->turnOn();
    simpleRemote->turnOff();

    AdvancedRemoteControl* advancedRemote = new AdvancedRemoteControl(radio);
    advancedRemote->turnOn();
    advancedRemote->mute();
    advancedRemote->turnOff();

    delete simpleRemote;
    delete advancedRemote;
    delete tv;
    delete radio;
    return 0;
}
```

```text
TV is now ON.
TV is now OFF.
Radio is now ON.
Muting the device.
Radio is now OFF.
```

`advancedRemote` is declared as `AdvancedRemoteControl*` because `mute()` does not exist on `RemoteControl`.

The flow for `advancedRemote->turnOn()`:

1. The client picks the pairing when it constructs the remote.
2. `turnOn()`, inherited from `RemoteControl`, calls `device->powerOn()`.
3. Virtual dispatch runs `Radio::powerOn()`.

To control the TV with the advanced remote, pass `tv` instead. To add a projector, write one new `Device` subclass and every remote can use it.

### Pros and Cons

| Advantages | Disadvantages |
| --- | --- |
| Abstraction and implementation evolve independently | More classes and interfaces |
| Cleaner, more modular, more maintainable code | More upfront design effort and careful planning |
| New variations are easy to add | Overkill for simple systems |
| One consistent interface across platforms | More layers to trace when debugging |
| Follows the open-closed principle | Extra indirection can cost a little performance |

### When to Use the Bridge

- A class varies along two independent dimensions, such as remote type and device type, or shape and renderer.
- You want to extend either side without touching the other.
- The same high-level code has to run on several platforms.
- You want to choose or switch the implementation at run time.

### Bridge Compared with Similar Patterns

Adapter and Bridge can look identical in code, since both forward calls to another object. The intent and timing differ.

| Pattern | Intent | When it is applied |
| --- | --- | --- |
| Adapter | Make existing, incompatible classes work together | After the fact |
| Bridge | Let two hierarchies vary independently | Up front, during design |
| [Strategy](Lecture%2017%20-%20Observer%20and%20Strategy%20Patterns.md) | Swap one algorithm for another | When behavior must be interchangeable |
| [Abstract Factory](Lecture%208%20-%20Singleton%20and%20Factory%20Patterns.md) | Create families of related objects | Often alongside Bridge, to create the matching implementors |

Next up is the third pattern in this group: [Lecture 14 - Flyweight Pattern](Lecture%2014%20-%20Flyweight%20Pattern.md).
