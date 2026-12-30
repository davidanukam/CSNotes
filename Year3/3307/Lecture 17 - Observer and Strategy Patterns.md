# Lecture 17 - Observer and Strategy Patterns

Observer and Strategy are two behavioral design patterns. **Observer** lets one object tell many others that something changed. **Strategy** lets an object swap out the algorithm it uses while the program runs. Both rely on the same move: the central class talks to an interface, so the concrete classes behind that interface can change freely.

## Observer Pattern

The **Observer pattern** creates a one-to-many dependency between objects. When one object, the **subject**, changes state, all of its dependent objects, the **observers**, are notified automatically.

- The subject and observers interact through a shared interface, so neither side needs to know the other's details.
- Observers can subscribe and unsubscribe at runtime.
- It fits situations where several components need to stay in sync with one central source of truth.

### The Problem

A `WeatherStation` tracks the temperature in real time. Devices such as `PhoneDisplay` and `TabletDisplay` need an update whenever the temperature changes. The design has to answer four questions:

1. How can the station notify several devices immediately?
2. How can new devices be added without changing `WeatherStation`?
3. How can a device start or stop receiving updates at runtime?
4. How can the system scale while staying decoupled from specific devices?

### Traditional Approach

The direct solution gives `WeatherStation` a pointer to each display and calls each one by name. `TabletDisplay` is identical to `PhoneDisplay` except that it prints `"Tablet Display"`.

```cpp
class PhoneDisplay {
public:
    void showTemperature(float temperature) {
        std::cout << "Phone Display: Temperature is " << temperature << "°C.\n";
    }
};

class WeatherStation {
private:
    float temperature;
    PhoneDisplay* phoneDisplay;
    TabletDisplay* tabletDisplay;

public:
    WeatherStation() : temperature(0.0f), phoneDisplay(nullptr), tabletDisplay(nullptr) {}

    void setPhoneDisplay(PhoneDisplay* display) { phoneDisplay = display; }
    void setTabletDisplay(TabletDisplay* display) { tabletDisplay = display; }

    void setTemperature(float newTemperature) {
        temperature = newTemperature;
        if (phoneDisplay) {
            phoneDisplay->showTemperature(temperature);
        }
        if (tabletDisplay) {
            tabletDisplay->showTemperature(temperature);
        }
    }
};
```

The client creates one of each display, attaches them with `setPhoneDisplay(&phoneDisplay)` and `setTabletDisplay(&tabletDisplay)`, and then calls `setTemperature(25.0f)`. Both displays print the new temperature.

This answers the first question and fails the other three:

- `WeatherStation` is tightly coupled to the concrete display classes.
- Adding a `LaptopDisplay` means editing `WeatherStation`: a new field, a new setter, and another `if` block in `setTemperature`. That breaks the [Open/Closed Principle](Lecture%206%20-%20SOLID%20Principles.md).
- There is one fixed slot per display type, so a second phone has nowhere to go.
- The notification code is repeated for every display, and it gets easier to forget one as the list grows.

### Participants

| Participant | Role | In this example |
| --- | --- | --- |
| Observer | Interface declaring the `update` method the subject calls | `Observer` |
| Subject | Interface for registering, removing, and notifying observers | `Subject` |
| Concrete Subject | Holds the state and the list of observers, and notifies them when the state changes | `WeatherStation` |
| Concrete Observer | Implements `update` to react to the change | `DisplayDevice` |

### Refactoring with Observer

Start with the two interfaces. `Observer` is the only thing the subject will know about its dependents. The full program needs `<iostream>`, `<vector>`, `<algorithm>`, and `<string>`.

```cpp
class Observer {
public:
    virtual void update(float temperature) = 0;
    virtual ~Observer() = default;
};

class Subject {
public:
    virtual void registerObserver(Observer* observer) = 0;
    virtual void removeObserver(Observer* observer) = 0;
    virtual void notifyObservers() = 0;
    virtual ~Subject() = default;
};
```

`WeatherStation` replaces its per-device fields with a single list of `Observer` pointers.

```cpp
class WeatherStation : public Subject {
private:
    std::vector<Observer*> observers;
    float temperature;

public:
    WeatherStation() : temperature(0.0f) {}

    void setTemperature(float newTemperature) {
        temperature = newTemperature;
        notifyObservers();
    }

    void registerObserver(Observer* observer) override {
        observers.push_back(observer);
    }

    void removeObserver(Observer* observer) override {
        observers.erase(
            std::remove(observers.begin(), observers.end(), observer),
            observers.end()
        );
    }

    void notifyObservers() override {
        for (Observer* observer : observers) {
            observer->update(temperature);
        }
    }
};
```

`removeObserver` uses the **erase-remove idiom**. `std::remove` (from `<algorithm>`) shifts the elements to keep toward the front and returns an iterator to the new logical end. It cannot shrink the vector by itself, so `erase` deletes everything from that point to the real end.

Any class can now become an observer by implementing `update`. Here one class covers every kind of display.

```cpp
class DisplayDevice : public Observer {
private:
    std::string name;

public:
    DisplayDevice(const std::string& deviceName) : name(deviceName) {}

    void update(float temperature) override {
        std::cout << "Device " << name << ": Temperature updated to "
                  << temperature << "°C.\n";
    }
};
```

The client wires everything together:

```cpp
int main() {
    WeatherStation weatherStation;
    DisplayDevice phoneDisplay("Phone");
    DisplayDevice tabletDisplay("Tablet");

    weatherStation.registerObserver(&phoneDisplay);
    weatherStation.registerObserver(&tabletDisplay);

    weatherStation.setTemperature(25.0f);
    weatherStation.setTemperature(30.0f);

    weatherStation.removeObserver(&phoneDisplay);
    weatherStation.setTemperature(20.0f);

    return 0;
}
```

```text
Device Phone: Temperature updated to 25°C.
Device Tablet: Temperature updated to 25°C.
Device Phone: Temperature updated to 30°C.
Device Tablet: Temperature updated to 30°C.
Device Tablet: Temperature updated to 20°C.
```

### How It Flows

1. The client registers each observer with `registerObserver`.
2. A call to `setTemperature` changes the subject's state.
3. `setTemperature` calls `notifyObservers`, which loops over the list.
4. Each `observer->update(temperature)` is a virtual call, so the concrete observer's own version runs.
5. After `removeObserver(&phoneDisplay)`, the phone is no longer in the list and only the tablet hears about 20°C.

The refactoring works because `WeatherStation` never names `DisplayDevice`. To add a completely different kind of observer, such as a logger or a heat alarm, write a new subclass of `Observer` and register it. The station's code stays the same.

### Traditional Approach vs Observer

| Aspect | Traditional approach | Observer pattern |
| --- | --- | --- |
| Coupling | Subject knows each concrete display class | Subject knows only the `Observer` interface |
| Abstraction | No shared interface | All observers share `update` and are treated uniformly |
| Flexibility | New observer types require editing the subject | New observer types need no change to the subject |
| Dynamic management | Slots are fixed in advance | Observers register and deregister at runtime |
| Scalability | Subject grows with every observer | The same loop handles any number of observers |
| Notification | One hardcoded call per observer | One generic, polymorphic call |

### Pros and Cons

Observer keeps the subject and observers loosely coupled, supports the Open/Closed Principle, and lets relationships change at runtime. The costs are:

- The indirection and the dynamic list add a little overhead.
- The flow is harder to trace, because the subject doesn't show who will react.
- One change can trigger a cascade of updates if observers modify other subjects.
- A forgotten observer keeps receiving updates. With raw pointers, destroying an observer without removing it leaves a dangling pointer in the list.

### When to Use Each Approach

| Use the traditional approach when | Use Observer when |
| --- | --- |
| The system is small and simple | Observers come and go at runtime |
| The set of observers is fixed | There are many observers, or new ones may be added later |
| The overhead of abstraction and dynamic management matters | Following principles such as Open/Closed is a priority |

### Stock Market Example

A stock exchange tracks live prices for tickers such as AAPL and TSLA. Trading bots, portfolio managers, and dashboards all need to hear about price changes. The requirements match the weather station, so the same structure applies. Each `Stock` is a concrete subject and each `Investor` is a concrete observer.

The only change to the interfaces is the signature of `update`, which now carries the ticker as well as the price. `Subject` is unchanged.

```cpp
class Observer {
public:
    virtual void update(const std::string& stockName, float stockPrice) = 0;
    virtual ~Observer() = default;
};
```

`Stock` manages its observers exactly as `WeatherStation` does, and `Investor` plays the role of `DisplayDevice`.

```cpp
class Stock : public Subject {
private:
    std::string name;
    float price;
    std::vector<Observer*> observers;

public:
    Stock(const std::string& stockName, float initialPrice)
        : name(stockName), price(initialPrice) {}

    void setPrice(float newPrice) {
        price = newPrice;
        notifyObservers();
    }

    void registerObserver(Observer* observer) override {
        observers.push_back(observer);
    }

    void removeObserver(Observer* observer) override {
        observers.erase(std::remove(observers.begin(), observers.end(), observer),
                        observers.end());
    }

    void notifyObservers() override {
        for (Observer* observer : observers) {
            observer->update(name, price);
        }
    }
};

class Investor : public Observer {
private:
    std::string name;

public:
    Investor(const std::string& investorName) : name(investorName) {}

    void update(const std::string& stockName, float stockPrice) override {
        std::cout << "Investor " << name << " notified: " << stockName
                  << " price changed to $" << stockPrice << ".\n";
        // Could also buy or sell here
    }
};
```

```cpp
int main() {
    Stock appleStock("AAPL", 150.0f);
    Investor investor1("Alice");
    Investor investor2("Bob");

    appleStock.registerObserver(&investor1);
    appleStock.registerObserver(&investor2);

    appleStock.setPrice(155.0f);
    appleStock.setPrice(140.0f);

    appleStock.removeObserver(&investor2);  // Bob stops tracking AAPL
    appleStock.setPrice(135.0f);

    return 0;
}
```

```text
Investor Alice notified: AAPL price changed to $155.
Investor Bob notified: AAPL price changed to $155.
Investor Alice notified: AAPL price changed to $140.
Investor Bob notified: AAPL price changed to $140.
Investor Alice notified: AAPL price changed to $135.
```

Passing `stockName` lets one investor follow several stocks and tell them apart. More tickers just means more `Stock` objects, and a trading bot or dashboard is one more subclass of `Observer`.

## Strategy Pattern

The **Strategy pattern** puts each algorithm in a family into its own class behind a common interface. The object that uses the algorithm, called the **context**, holds a reference to one of them, and the client can choose or swap that algorithm at runtime.

### Participants

![StrategyPatternStructure](assets/StrategyPatternStructure.png)

`Context` holds a reference to the abstract `Strategy`, and each concrete strategy supplies its own `AlgorithmInterface()`.

| Participant | Role |
| --- | --- |
| Context | Holds a reference to a strategy and delegates work to it |
| Strategy | Interface declaring the methods every algorithm must implement |
| Concrete Strategy | One implementation of the algorithm |

The client picks the concrete strategy and hands it to the context.

### The Problem: Duck Behaviors

We want a `Duck` class with different quacking and eating styles, such as a loud or soft quack and fast or slow eating. A duck should be able to change behavior at runtime, and new behaviors should be easy to add.

### Monolithic Design

The monolithic version stores the duck's type as a string and branches on it inside every method.

```cpp
class Duck {
public:
    Duck(const std::string& duckType) : type(duckType) {}

    void quack() const {
        if (type == "Mallard") {
            std::cout << "Quacking loudly!" << std::endl;
        } else if (type == "Rubber") {
            std::cout << "Silence. This duck doesn't quack." << std::endl;
        } else {
            std::cout << "Unknown quack behavior." << std::endl;
        }
    }

    void eat() const {
        if (type == "Mallard") {
            std::cout << "Eating quickly!" << std::endl;
        } else if (type == "Rubber") {
            std::cout << "Eating slowly..." << std::endl;
        } else {
            std::cout << "Unknown eat behavior." << std::endl;
        }
    }

private:
    std::string type;
};
```

`Duck mallardDuck("Mallard")` quacks loudly and eats quickly, and `Duck rubberDuck("Rubber")` stays silent and eats slowly. The trouble is that both behaviors are locked to `type`:

- Every new duck type adds another branch to every method in `Duck`.
- Quacking and eating can't vary independently. A loud duck that eats slowly needs a whole new type and duplicated code.
- A duck's behavior is fixed once it is built.

### Refactoring with Strategy

Each family of behaviors gets its own interface, and each branch of the `if` chain becomes a class.

```cpp
class QuackBehavior {
public:
    virtual void quack() const = 0;
    virtual ~QuackBehavior() = default;
};

class LoudQuack : public QuackBehavior {
public:
    void quack() const override {
        std::cout << "Quacking loudly!" << std::endl;
    }
};

class SoftQuack : public QuackBehavior {
public:
    void quack() const override {
        std::cout << "Quacking softly..." << std::endl;
    }
};

class MuteQuack : public QuackBehavior {
public:
    void quack() const override {
        std::cout << "Silence. This duck doesn't quack." << std::endl;
    }
};
```

```cpp
class EatBehavior {
public:
    virtual void eat() const = 0;
    virtual ~EatBehavior() = default;
};

class FastEat : public EatBehavior {
public:
    void eat() const override {
        std::cout << "Eating quickly!" << std::endl;
    }
};

class SlowEat : public EatBehavior {
public:
    void eat() const override {
        std::cout << "Eating slowly..." << std::endl;
    }
};
```

`Duck` is the context. It holds one pointer per behavior family and delegates to them. In this version `Duck` owns its behaviors, so it deletes them in the destructor and whenever one is replaced.

```cpp
class Duck {
private:
    QuackBehavior* quackBehavior;
    EatBehavior* eatBehavior;

public:
    Duck(QuackBehavior* qb, EatBehavior* eb) : quackBehavior(qb), eatBehavior(eb) {}

    ~Duck() {
        delete quackBehavior;
        delete eatBehavior;
    }

    void performQuack() const { quackBehavior->quack(); }
    void performEat() const { eatBehavior->eat(); }

    void setQuackBehavior(QuackBehavior* qb) {
        delete quackBehavior;
        quackBehavior = qb;
    }

    void setEatBehavior(EatBehavior* eb) {
        delete eatBehavior;
        eatBehavior = eb;
    }
};
```

> [!WARNING]
> Because `Duck` deletes its behaviors through base-class pointers, the virtual destructors in `QuackBehavior` and `EatBehavior` are required. Also avoid copying a `Duck` built this way: both copies would delete the same behaviors. Holding the behaviors in `std::unique_ptr` prevents that.

```cpp
int main() {
    Duck mallardDuck(new LoudQuack(), new FastEat());
    std::cout << "Mallard Duck:" << std::endl;
    mallardDuck.performQuack();
    mallardDuck.performEat();

    mallardDuck.setQuackBehavior(new SoftQuack());
    mallardDuck.setEatBehavior(new SlowEat());
    std::cout << "\nMallard Duck changed behavior:" << std::endl;
    mallardDuck.performQuack();
    mallardDuck.performEat();

    Duck rubberDuck(new MuteQuack(), new SlowEat());
    std::cout << "\nRubber Duck:" << std::endl;
    rubberDuck.performQuack();
    rubberDuck.performEat();

    return 0;
}
```

```text
Mallard Duck:
Quacking loudly!
Eating quickly!

Mallard Duck changed behavior:
Quacking softly...
Eating slowly...

Rubber Duck:
Silence. This duck doesn't quack.
Eating slowly...
```

### How It Flows

1. The client builds a `Duck` and passes in concrete behaviors.
2. `performQuack()` forwards to `quackBehavior->quack()`, and the virtual call runs `LoudQuack::quack`.
3. `setQuackBehavior(new SoftQuack())` replaces the stored object.
4. The same `performQuack()` call now runs `SoftQuack::quack`.

The `if` chain is gone because the choice of behavior is stored as an object. Any quack can be paired with any eating style, and a new style is a new class that leaves `Duck` untouched.

### Payment Processing Example

An e-commerce app accepts credit cards and PayPal. It should switch payment methods at runtime without changing the core checkout logic, accept new methods such as Apple Pay or Google Wallet without disturbing existing code, and stay modular and reusable.

The monolithic `ShoppingCart` contains every payment method and picks one by string:

```cpp
class ShoppingCart {
public:
    void checkout(int amount, const std::string& paymentMethod) {
        if (paymentMethod == "CreditCard") {
            payWithCreditCard(amount);
        } else if (paymentMethod == "PayPal") {
            payWithPayPal(amount);
        } else {
            std::cout << "Invalid payment method!" << std::endl;
        }
    }

private:
    void payWithCreditCard(int amount) {
        std::cout << "Paying " << amount << " using Credit Card." << std::endl;
    }

    void payWithPayPal(int amount) {
        std::cout << "Paying " << amount << " using PayPal." << std::endl;
    }
};
```

Calling `cart.checkout(100, "CreditCard")` works, and `cart.checkout(300, "Bitcoin")` prints `Invalid payment method!`. The drawbacks:

- **Tight coupling.** Supporting Bitcoin means editing `ShoppingCart`, which violates the Open/Closed Principle.
- **Poor scalability.** Every added or changed method touches the same class, and the risk of errors grows with the number of options.
- **No reuse.** Payment logic trapped inside `ShoppingCart` is hard to use elsewhere.
- **Limited runtime flexibility.** The client can only choose among the options hardcoded in `checkout`.
- **Poor testability.** A single payment method can't be tested on its own.

The refactored version moves each payment method into its own strategy:

```cpp
class PaymentStrategy {
public:
    virtual void pay(int amount) = 0;
    virtual ~PaymentStrategy() = default;
};

class CreditCardPayment : public PaymentStrategy {
public:
    void pay(int amount) override {
        std::cout << "Paying " << amount << " using Credit Card." << std::endl;
    }
};

class PayPalPayment : public PaymentStrategy {
public:
    void pay(int amount) override {
        std::cout << "Paying " << amount << " using PayPal." << std::endl;
    }
};
```

`ShoppingCart` keeps a pointer to the current strategy. Here the client owns the strategies, so the cart never deletes them. The pointer starts out null, and `checkout` checks it before paying.

```cpp
class ShoppingCart {
private:
    PaymentStrategy* paymentStrategy;

public:
    ShoppingCart() : paymentStrategy(nullptr) {}

    void setPaymentStrategy(PaymentStrategy* strategy) {
        paymentStrategy = strategy;
    }

    void checkout(int amount) {
        if (paymentStrategy) {
            paymentStrategy->pay(amount);
        } else {
            std::cout << "Payment strategy not set!" << std::endl;
        }
    }
};

int main() {
    ShoppingCart cart;

    CreditCardPayment creditCardPayment;
    cart.setPaymentStrategy(&creditCardPayment);
    cart.checkout(100);

    PayPalPayment payPalPayment;
    cart.setPaymentStrategy(&payPalPayment);
    cart.checkout(200);

    return 0;
}
```

```text
Paying 100 using Credit Card.
Paying 200 using PayPal.
```

Adding Apple Pay now takes one new `PaymentStrategy` subclass. Each payment class can be reused and tested independently, and a test for `ShoppingCart` can pass in a fake strategy. Handing the strategy in from outside is [dependency injection](Lecture%207%20-%20Dependency%20Injection.md).

### Pros and Cons

Benefits:

- **Flexibility and reuse.** New strategies don't require changes to the context, and a strategy can be used by other contexts.
- **Separation of concerns.** Each algorithm lives in its own modular class.
- **Less duplication.** Shared logic stays in the context and only the varying part goes into strategies.
- Long `if`/`else` or `switch` chains that select an algorithm disappear.

Drawbacks:

- More classes, which is overkill when there are only one or two fixed algorithms.
- The client has to know the available strategies and how they differ in order to choose one.
- Every strategy must fit the same interface, even if some ignore part of the data.

### When to Use Strategy

Use Strategy when a task has several interchangeable algorithms, when the choice has to be made or changed at runtime, or when a class has grown a long conditional that picks between variants. If there is a single algorithm that is unlikely to change, a plain method is simpler.

## Comparing with Similar Patterns

| Pattern | How it relates |
| --- | --- |
| Observer vs Strategy | Both call through an interface. Observer broadcasts one change to many listeners. Strategy delegates one task to a single chosen algorithm. |
| Strategy vs [State](Lecture%2018%20-%20State%20Pattern.md) | Nearly identical structure. In Strategy the client picks the algorithm. In State the object changes its own behavior as it moves between states. |
| Strategy vs [Template Method](Lecture%2019%20-%20Chain%20of%20Responsibility,%20Template%20Method%20and%20Combined%20Patterns.md) | Strategy swaps a whole algorithm through composition at runtime. Template Method varies steps of a fixed algorithm through inheritance. |
| Strategy vs [Command](Lecture%2016%20-%20Command%20Pattern.md) | Both wrap behavior in an object. A command represents a request that can be queued or undone. A strategy represents one way of doing a task. |
| Strategy vs [Bridge](Lecture%2013%20-%20Adapter%20and%20Bridge%20Patterns.md) | Similar structure. Bridge separates an abstraction from its implementation so both hierarchies can grow. Strategy swaps algorithms inside one context. |
| Observer vs Command | An observer reacts to an event from a subject that doesn't know what listeners will do. A command is a specific action aimed at a receiver. |
