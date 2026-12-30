# Lecture 7 - Dependency Injection

**Dependency injection (DI)** is a technique where a class receives its dependencies from the outside and never creates them itself.

- A **dependency** is any object a class relies on to do its work.
- **Injection** means supplying that object from outside the class.

DI is the usual way to put the Dependency Inversion Principle from [SOLID Principles](Lecture%206%20-%20SOLID%20Principles.md) into practice. That principle says high-level code should depend on abstractions. DI is how a concrete object gets into the high-level class.

## Why Inject Dependencies

Take a `PaymentService` that charges customers through a payment gateway. The naive version builds its own gateway:

```cpp
class PaymentService {
    StripeGateway gateway_;  // created and chosen inside the class

public:
    bool pay(double amount) {
        return gateway_.charge(amount);
    }
};
```

This tightly couples `PaymentService` to Stripe:

- Switching to PayPal means editing `PaymentService`.
- A unit test cannot run `pay()` without touching the real gateway.
- Two services in the same program cannot use different gateways.

With DI, the service holds an interface and someone else hands it an implementation. The same four roles appear in every variant:

| Participant | Role | In the examples |
| --- | --- | --- |
| Client (service) | The class that needs help to do its work | `PaymentService` |
| Abstraction | The interface the client depends on | `IPaymentGateway`, `ILogger` |
| Implementation | A concrete class that fulfills the interface | `StripeGateway`, `PayPalGateway`, `ConsoleLogger` |
| Injector | Creates the implementation and passes it to the client | `main`, `ConfigInjector` |

## Kinds of Injection

Four variants decide **where** the dependency enters the class: constructor, setter, interface, and method. Two more decide **how** injection is arranged: lazy and hybrid.

| Kind | How it works | Best for | Pros | Cons |
| --- | --- | --- | --- | --- |
| Constructor | Passed to the constructor | Required dependencies | Explicit, safe, object is always fully initialized | Constructor bloat with many dependencies |
| Setter | Set through a mutator after construction | Optional or changeable dependencies | Flexible, easy to reconfigure | Risk of null or forgotten dependencies |
| Interface | Client implements an interface with an injection method, which the injector calls | Enforcing a formal injection contract | Strong protocol, clear injection point | Verbose, uncommon in C++ |
| Method | Passed directly to the method that uses it | One-off or short-lived dependencies | Simple, nothing stored | Repetitive if always needed |
| Lazy | A provider or factory is injected and creates the object on first use | Expensive or rarely used dependencies, such as a DB connection | Saves resources, avoids early creation | More complex factory and lifetime handling |
| Hybrid | Constructor for required, setters for optional | Balanced real-world cases | Safety and flexibility together | Slightly more complex API |

## Constructor Injection

In **constructor injection**, dependencies are constructor parameters. You cannot build the object without supplying them.

### Abstractions

The high-level code depends only on these interfaces. Each has a virtual destructor so that deleting through a base pointer is safe.

```cpp
#include <iostream>
#include <stdexcept>
#include <string>

struct IPaymentGateway {
    virtual bool charge(double amount) = 0;
    virtual ~IPaymentGateway() = default;
};

struct ILogger {
    virtual void log(const std::string& message) = 0;
    virtual ~ILogger() = default;
};
```

### Concrete Implementations

```cpp
class StripeGateway : public IPaymentGateway {
public:
    bool charge(double amount) override {
        std::cout << "[Stripe] Charging $" << amount << '\n';
        return true;  // pretend the charge succeeded
    }
};

class PayPalGateway : public IPaymentGateway {
public:
    bool charge(double amount) override {
        std::cout << "[PayPal] Charging $" << amount << '\n';
        return true;
    }
};

class ConsoleLogger : public ILogger {
public:
    void log(const std::string& message) override {
        std::cout << "[LOG] " << message << '\n';
    }
};
```

### The Service

```cpp
class PaymentService {
    IPaymentGateway* gateway_;  // required, not owned
    ILogger* logger_;           // required, not owned

public:
    PaymentService(IPaymentGateway* gateway, ILogger* logger)
        : gateway_(gateway), logger_(logger) {
        if (!gateway_ || !logger_) {
            throw std::invalid_argument("Dependencies cannot be null!");
        }
    }

    bool pay(double amount) {
        logger_->log("Initiating payment of $" + std::to_string(amount));
        bool ok = gateway_->charge(amount);
        logger_->log(ok ? "Payment succeeded" : "Payment failed");
        return ok;
    }
};
```

The only constructor takes both dependencies, so `PaymentService service;` is a compile error. The null check covers the remaining hole, a caller who passes `nullptr`. After construction, `pay()` can use both pointers without checking them.

### Wiring It Together

```cpp
int main() {
    StripeGateway stripe;
    PayPalGateway paypal;
    ConsoleLogger logger;

    PaymentService service1(&stripe, &logger);
    service1.pay(50.0);

    PaymentService service2(&paypal, &logger);
    service2.pay(75.0);
    return 0;
}
```

```text
[LOG] Initiating payment of $50.000000
[Stripe] Charging $50
[LOG] Payment succeeded
[LOG] Initiating payment of $75.000000
[PayPal] Charging $75
[LOG] Payment succeeded
```

`std::to_string` on a `double` always prints six decimal places, which is why the log line shows `50.000000`.

The flow is:

1. `main` creates the concrete gateways and logger.
2. `main` passes their addresses to the `PaymentService` constructor.
3. The constructor validates and stores them as interface pointers.
4. `pay()` calls through those pointers, and virtual dispatch runs the chosen implementation.

### Why It Works

`PaymentService` never names `StripeGateway` or `PayPalGateway`. Swapping gateways, or injecting a mock in a [unit test](Lecture%2021%20-%20Software%20Testing%20and%20GoogleTest.md), only changes the code that builds the service.

Ownership stays with the caller. The objects live in `main`, and the service only borrows the pointers, so the dependencies must outlive the service. Declaring them before the service guarantees that, because locals are destroyed in reverse order.

Use constructor injection by default for anything the object cannot work without. If the constructor grows to many parameters, that often signals the class is doing too much.

The remaining examples reuse the same interfaces and implementations and show only their own version of `PaymentService`.

## Setter Injection

In **setter injection**, the object is created first and dependencies arrive later through setter methods. This suits optional dependencies and ones that may change during the object's life.

```cpp
class PaymentService {
    ILogger* logger_;  // optional, not owned

public:
    PaymentService() : logger_(nullptr) {}

    void setLogger(ILogger* logger) {
        logger_ = logger;
    }

    void pay(double amount) {
        if (logger_) {  // without a logger, work silently
            logger_->log("Processing payment of $" + std::to_string(amount));
        }
        std::cout << "Charged $" << amount << '\n';
    }
};

int main() {
    PaymentService service;
    service.pay(20.0);  // works, no logging

    ConsoleLogger logger;
    service.setLogger(&logger);
    service.pay(30.0);  // now logs too
    return 0;
}
```

```text
Charged $20
[LOG] Processing payment of $30.000000
Charged $30
```

The pointer starts as `nullptr`, and every use is guarded by `if (logger_)`.

> [!WARNING]
> Nothing forces the caller to invoke the setter. If a method uses the dependency without a null check, calling it too early dereferences a null pointer. Keep required dependencies in the constructor, where leaving one out is a compile error.

## Interface Injection

In **interface injection**, the client implements an interface that declares how it receives a dependency. The injector talks only to that interface.

Here the interface belongs to the *receiving* side. In constructor injection, `StripeGateway` implements `IPaymentGateway`. In this example, `PaymentService` itself implements `IConfigurable`.

### Dependency and Injection Interface

```cpp
#include <iostream>

struct Config {
    int retries = 0;  // how many times to retry a payment
};

// Any class that needs configuration implements this
struct IConfigurable {
    virtual void setConfig(const Config& c) = 0;
    virtual ~IConfigurable() = default;
};
```

### The Client

```cpp
class PaymentService : public IConfigurable {
    Config cfg_;

public:
    void setConfig(const Config& c) override {
        cfg_ = c;
    }

    void pay(double amount) {
        std::cout << "Processing $" << amount
                  << " with retries=" << cfg_.retries << '\n';
    }
};
```

By inheriting from `IConfigurable`, `PaymentService` announces that it accepts configuration through that interface. The default of `0` keeps `retries` defined if `pay()` runs before injection.

### The Injector

```cpp
class ConfigInjector {
public:
    static void inject(IConfigurable& obj) {
        Config c;
        c.retries = 5;  // hardcoded here for simplicity
        obj.setConfig(c);
    }
};

int main() {
    PaymentService service;
    ConfigInjector::inject(service);
    service.pay(100.0);
    return 0;
}
```

```text
Processing $100 with retries=5
```

`ConfigInjector` knows nothing about `PaymentService`, so it can configure any class that implements `IConfigurable`.

Mechanically this is setter injection with the setter required by an interface. That gives a formal contract and one clear injection point. The price is an extra interface per kind of dependency, and the same risk as setter injection that the object is used before it is configured. It shows up more in Java frameworks than in C++.

## Method Injection

In **method injection**, the dependency is a parameter of the one method that uses it. The class stores nothing.

```cpp
class PaymentService {
public:
    void pay(double amount, ILogger* logger) {
        if (logger) {
            logger->log("Processing payment of $" + std::to_string(amount));
        }
        std::cout << "Charged $" << amount << '\n';
    }
};

int main() {
    ConsoleLogger logger;
    PaymentService service;

    service.pay(25.0, &logger);  // injected for this call only
    service.pay(40.0, nullptr);  // no logger for this call
    return 0;
}
```

```text
[LOG] Processing payment of $25.000000
Charged $25
Charged $40
```

With no stored pointer, the class state is simpler, each call can use a different dependency, and the dependency only has to live for the duration of the call.

Use it for one-off or short-lived dependencies, or when only one method needs the dependency. If every call needs the same one, repeating the argument clutters the code, and constructor or setter injection fits better.

## Lazy Injection

In **lazy injection**, you inject a **provider** (a factory function) that knows how to create the dependency. The dependency itself is created the first time it is needed.

Creating a heavy object up front wastes time and memory if the program never uses it. Writing `new StripeGateway()` inside `pay()` would delay creation but bring back the tight coupling. Injecting the provider keeps both the delay and the decoupling.

### The Service

This needs `<functional>` for `std::function`.

```cpp
class PaymentService {
    std::function<IPaymentGateway*()> provider_;  // factory function
    IPaymentGateway* gateway_;                    // cached instance

public:
    explicit PaymentService(std::function<IPaymentGateway*()> provider)
        : provider_(provider), gateway_(nullptr) {}

    ~PaymentService() { delete gateway_; }  // the service owns what it creates

    PaymentService(const PaymentService&) = delete;
    PaymentService& operator=(const PaymentService&) = delete;

    bool pay(double amount) {
        if (!gateway_) {
            gateway_ = provider_();  // create on first use
        }
        return gateway_->charge(amount);
    }
};
```

`std::function<IPaymentGateway*()>` holds any callable that takes no arguments and returns an `IPaymentGateway*`. `explicit` stops the compiler from silently converting a provider into a `PaymentService`.

### The Provider

```cpp
int main() {
    auto stripeProvider = []() {
        std::cout << "(Factory creates StripeGateway)\n";
        return new StripeGateway();
    };

    PaymentService service(stripeProvider);  // no gateway yet

    service.pay(100.0);  // provider runs and creates the gateway
    service.pay(200.0);  // reuses the cached gateway
    return 0;
}
```

```text
(Factory creates StripeGateway)
[Stripe] Charging $100
[Stripe] Charging $200
```

The factory message appears once, on the first `pay()`. If `pay()` is never called, no gateway is ever built.

### Lifetime

The earlier examples borrowed objects owned by `main`. Here the provider allocates with `new` and nobody outside holds the pointer, so the service has to free it. The destructor does that (`delete nullptr` is harmless), and copying is disabled so two services cannot delete the same gateway. This is also a case where the virtual destructor in `IPaymentGateway` is actually needed.

> [!TIP]
> In real code, store a `std::unique_ptr<IPaymentGateway>` and have the provider return one. Ownership and cleanup then come for free.

Use lazy injection for heavy resources such as database or API connections, and for dependencies that are conditional or rarely used. The cost is extra complexity around the factory and the object's lifetime. The provider plays the role of a [factory](Lecture%208%20-%20Singleton%20and%20Factory%20Patterns.md), and delaying creation resembles a virtual [proxy](Lecture%2012%20-%20Proxy%20and%20Facade%20Patterns.md).

## Hybrid Injection

**Hybrid injection** combines the two most common forms in one class: required dependencies go through the constructor and optional ones through setters.

```cpp
class PaymentService {
    IPaymentGateway* gateway_;  // required
    ILogger* logger_;           // optional

public:
    explicit PaymentService(IPaymentGateway* gateway)
        : gateway_(gateway), logger_(nullptr) {
        if (!gateway_) {
            throw std::invalid_argument("Gateway cannot be null!");
        }
    }

    void setLogger(ILogger* logger) {
        logger_ = logger;
    }

    bool pay(double amount) {
        if (logger_) {
            logger_->log("Starting payment of $" + std::to_string(amount));
        }

        bool ok = gateway_->charge(amount);

        if (logger_) {
            logger_->log(ok ? "Payment succeeded" : "Payment failed");
        }
        return ok;
    }
};
```

`gateway_` is used without a check because the constructor guaranteed it. `logger_` is checked every time.

```cpp
int main() {
    StripeGateway stripe;
    ConsoleLogger logger;

    PaymentService service(&stripe);  // required dependency
    service.pay(25.0);                // works without a logger

    service.setLogger(&logger);       // optional dependency added later
    service.pay(50.0);
    return 0;
}
```

```text
[Stripe] Charging $25
[LOG] Starting payment of $50.000000
[Stripe] Charging $50
[LOG] Payment succeeded
```

You get the safety of constructor injection, since required dependencies cannot be forgotten, and the flexibility to add optional features later. The API is a little larger. This mix is common in enterprise frameworks such as Java Spring and .NET DI.

## Choosing a Kind of Injection

When refactoring a class that creates its own dependencies, ask about each one:

- Must the object have it to work? Use **constructor injection**.
- Is it optional, or does it change over time? Use **setter injection**.
- Does the class have both kinds? Use **hybrid injection**.
- Is it needed by one method, or different on each call? Use **method injection**.
- Is it expensive and possibly never used? Use **lazy injection**.
- Should an outside injector configure many unrelated classes through one contract? Use **interface injection**.

In every case the refactoring has the same core: move the creation of the dependency out of the class, refer to it through an abstraction, and add an entry point that accepts it.

### Related Ideas

| Idea | Relationship to DI |
| --- | --- |
| Dependency Inversion Principle | A design principle: depend on abstractions. DI is a technique for supplying the objects. |
| [Strategy](Lecture%2017%20-%20Observer%20and%20Strategy%20Patterns.md) | Same mechanics. Strategy focuses on swapping an algorithm, while DI focuses on who creates and supplies collaborators. |
| [Factory](Lecture%208%20-%20Singleton%20and%20Factory%20Patterns.md) | Encapsulates how an object is created. Often used by the injector, or injected itself in lazy injection. |
| [Singleton](Lecture%208%20-%20Singleton%20and%20Factory%20Patterns.md) | The client fetches a global instance itself, which hides the dependency. DI makes it visible in the API. |
| [Policy-based design](Lecture%204%20-%20Templates%20and%20CRTP.md) | Supplies behavior as a template parameter, fixed at compile time. |
