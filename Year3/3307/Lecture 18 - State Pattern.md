# Lecture 18 - State Pattern

The **State pattern** is a behavioral pattern that lets an object change its behavior depending on its current state. Each state gets its own class, and the object delegates its work to whichever state object is current. From the outside, the same call can do different things at different times, almost as if the object had changed class.

## The Problem: A Vending Machine

A vending machine responds to three actions: inserting a coin, dispensing an item, and returning a coin. What each action does depends on the machine's state.

- `IdleState`: waiting for a coin.
- `HasCoinState`: a coin is in and the machine is ready to dispense.
- `DispensingState`: an item is being dispensed.

```text
                   insertCoin
  [ Idle ] ------------------------> [ HasCoin ]
     ^     <------------------------      |
     |             returnCoin             | dispenseItem
     |                                    v
     +------------------------------ [ Dispensing ]
                   dispenseItem
```

Any action without an arrow is rejected and the machine stays where it is.

### The Naive Approach

The obvious implementation stores the state in an enum and checks it inside every method:

```cpp
enum class State { Idle, HasCoin, Dispensing };

class VendingMachine {
    State state = State::Idle;

public:
    void insertCoin() {
        switch (state) {
            case State::Idle:
                std::cout << "Coin inserted. Ready to dispense!\n";
                state = State::HasCoin;
                break;
            case State::HasCoin:
                std::cout << "Coin already inserted!\n";
                break;
            case State::Dispensing:
                std::cout << "Please wait, dispensing in progress!\n";
                break;
        }
    }
    // dispenseItem() and returnCoin() each repeat the same switch
};
```

This works for a tiny machine, but it ages badly:

- The behavior of one state is scattered across every method.
- Adding a state means editing every `switch`, and missing one is easy.
- The class grows with every new state and action.

## Participants

| Participant | Role | In this example |
| --- | --- | --- |
| Context | Holds the current state and delegates requests to it | `VendingMachine` |
| State | Interface declaring one method per state-dependent action | `VendingMachineState` |
| Concrete State | Implements the behavior for one state and triggers transitions | `IdleState`, `HasCoinState`, `DispensingState` |

## Implementation

### State Interface

Every method receives a pointer to the machine so that a state can ask for a transition. `VendingMachine` is forward-declared because the interface mentions it before it is defined.

```cpp
class VendingMachine;

class VendingMachineState {
public:
    virtual ~VendingMachineState() {}

    virtual void insertCoin(VendingMachine* machine) = 0;
    virtual void dispenseItem(VendingMachine* machine) = 0;
    virtual void returnCoin(VendingMachine* machine) = 0;
};
```

### Context

`VendingMachine` creates one object per state up front and keeps `currentState` pointing at the active one. Its action methods contain no conditions at all.

```cpp
class VendingMachine {
private:
    VendingMachineState* idleState;
    VendingMachineState* hasCoinState;
    VendingMachineState* dispensingState;
    VendingMachineState* currentState;

public:
    VendingMachine();  // defined after the concrete states

    ~VendingMachine() {
        delete idleState;
        delete hasCoinState;
        delete dispensingState;
    }

    void setState(VendingMachineState* state) { currentState = state; }

    VendingMachineState* getIdleState() { return idleState; }
    VendingMachineState* getHasCoinState() { return hasCoinState; }
    VendingMachineState* getDispensingState() { return dispensingState; }

    void insertCoin() { currentState->insertCoin(this); }
    void dispenseItem() { currentState->dispenseItem(this); }
    void returnCoin() { currentState->returnCoin(this); }
};
```

Passing `this` gives the state access to the machine. The destructor deletes the three owned state objects. `currentState` only points at one of them, so deleting it as well would free the same object twice.

> [!IMPORTANT]
> A forward declaration is enough to use `VendingMachine*`, but calling `machine->setState(...)` requires the full definition of `VendingMachine`. The states and the context depend on each other, so in a single file one side has to be defined out of line. Here the constructor body waits until the concrete states exist. Defining the states' methods after the context works too.

### Concrete States

Each state handles all three actions. Only the methods that cause a transition use `machine`.

```cpp
class IdleState : public VendingMachineState {
public:
    void insertCoin(VendingMachine* machine) override {
        std::cout << "Coin inserted. Ready to dispense!\n";
        machine->setState(machine->getHasCoinState());
    }

    void dispenseItem(VendingMachine* machine) override {
        std::cout << "Insert a coin first!\n";
    }

    void returnCoin(VendingMachine* machine) override {
        std::cout << "No coin to return!\n";
    }
};
```

In `HasCoinState`, `dispenseItem` switches to `DispensingState` and then immediately calls `dispenseItem` on the machine again. That second call goes to the new state.

```cpp
class HasCoinState : public VendingMachineState {
public:
    void insertCoin(VendingMachine* machine) override {
        std::cout << "Coin already inserted!\n";
    }

    void dispenseItem(VendingMachine* machine) override {
        std::cout << "Dispensing item...\n";
        machine->setState(machine->getDispensingState());
        machine->dispenseItem();  // runs DispensingState::dispenseItem
    }

    void returnCoin(VendingMachine* machine) override {
        std::cout << "Returning coin...\n";
        machine->setState(machine->getIdleState());
    }
};
```

```cpp
class DispensingState : public VendingMachineState {
public:
    void insertCoin(VendingMachine* machine) override {
        std::cout << "Please wait, dispensing in progress!\n";
    }

    void dispenseItem(VendingMachine* machine) override {
        std::cout << "Item dispensed. Returning to idle state.\n";
        machine->setState(machine->getIdleState());
    }

    void returnCoin(VendingMachine* machine) override {
        std::cout << "Cannot return coin while dispensing!\n";
    }
};
```

With all three states defined, the constructor can create them. The machine starts idle.

```cpp
VendingMachine::VendingMachine() {
    idleState = new IdleState();
    hasCoinState = new HasCoinState();
    dispensingState = new DispensingState();
    currentState = idleState;
}
```

### Client Code

Because dispensing finishes within a single call, the client never sees the machine sitting in `DispensingState`. To exercise that state's other two methods, the demo forces the machine into it.

```cpp
int main() {
    VendingMachine* vendingMachine = new VendingMachine();

    std::cout << "Trying to dispense without inserting a coin:\n";
    vendingMachine->dispenseItem();

    std::cout << "\nTrying to return a coin without inserting one:\n";
    vendingMachine->returnCoin();

    std::cout << "\nInserting a coin:\n";
    vendingMachine->insertCoin();

    std::cout << "\nDispensing an item:\n";
    vendingMachine->dispenseItem();  // ends back in IdleState

    // Hold the machine in DispensingState for this demo
    vendingMachine->setState(vendingMachine->getDispensingState());

    std::cout << "\nTrying to insert a coin while dispensing:\n";
    vendingMachine->insertCoin();

    std::cout << "\nTrying to return a coin while dispensing:\n";
    vendingMachine->returnCoin();

    delete vendingMachine;
    return 0;
}
```

```text
Trying to dispense without inserting a coin:
Insert a coin first!

Trying to return a coin without inserting one:
No coin to return!

Inserting a coin:
Coin inserted. Ready to dispense!

Dispensing an item:
Dispensing item...
Item dispensed. Returning to idle state.

Trying to insert a coin while dispensing:
Please wait, dispensing in progress!

Trying to return a coin while dispensing:
Cannot return coin while dispensing!
```

### How It Flows

Follow the successful purchase:

1. `insertCoin()` on the machine calls `currentState->insertCoin(this)`, which runs `IdleState::insertCoin`.
2. `IdleState` sets `currentState` to `hasCoinState`.
3. `dispenseItem()` on the machine now runs `HasCoinState::dispenseItem`, which prints `Dispensing item...` and switches to `dispensingState`.
4. The inner `machine->dispenseItem()` runs `DispensingState::dispenseItem`, which finishes the job and switches back to `idleState`.

The client made the same `dispenseItem()` call twice and got two different results. The virtual call on `currentState` does the job that the `switch` used to do.

The full behavior of the machine:

| Current state | `insertCoin` | `dispenseItem` | `returnCoin` |
| --- | --- | --- | --- |
| Idle | Accept coin, go to HasCoin | Rejected | Rejected |
| HasCoin | Rejected | Go to Dispensing | Return coin, go to Idle |
| Dispensing | Rejected | Deliver item, go to Idle | Rejected |

## When to Use It

Reach for State when an object's behavior depends heavily on its state and the same state checks keep showing up across its methods. Common uses:

- **Finite state machines** for workflows or devices, such as vending machines and elevators.
- **Games**, for character states like idle, running, and jumping.
- **UI components**, such as a button that is hovered, clicked, or disabled.
- **TCP connections**, which move through states like listening, establishing, and closing.

## Advantages and Disadvantages

| Advantages | Disadvantages |
| --- | --- |
| **Encapsulation:** all behavior for one state is in one class | **Complexity:** one more class per state |
| **Flexibility:** changing a state's behavior is mostly local to its class | **Overhead:** extra objects and indirect calls at runtime |
| **Readability:** delegation replaces large conditionals and `switch` blocks | **Coupling:** context and states can become tightly bound if designed carelessly |
| **Open/Closed:** new states can be added with little change to existing code | **Scattered transitions:** the overall flow is spread across several classes |

The [Open/Closed](Lecture%206%20-%20SOLID%20Principles.md) benefit has a limit in this implementation. Adding an `OutOfStockState` would mean adding a field and getter to `VendingMachine` and editing whichever state transitions into it. The delegation methods and the unrelated states stay untouched.

## State vs Strategy

State and [Strategy](Lecture%2017%20-%20Observer%20and%20Strategy%20Patterns.md) have almost the same class diagram: a context delegates to an object through an interface. They differ in intent.

| Aspect | State | Strategy |
| --- | --- | --- |
| Purpose | Change behavior as the object's internal state changes | Swap between interchangeable algorithms |
| Who switches | The states or the context, from inside | The client, from outside |
| Awareness of each other | States know which state comes next | Strategies are independent |
| Interface | Usually several actions | Usually one operation |
| Client's view | Calls the same methods and doesn't manage states | Picks a specific algorithm |
