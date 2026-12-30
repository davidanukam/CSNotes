# Lecture 14 - Flyweight Pattern

The **Flyweight** pattern is a structural pattern that saves memory by sharing data among many similar objects. It suits programs that hold a huge number of objects that are mostly alike and differ only slightly.

## The Problem and the Naive Approach

Take a document editor that represents every character on the page as an object. The naive design stores everything about each character inside that object:

```cpp
class NaiveCharacter {
    char symbol;
    std::string font;
    int size;
    int x, y;  // Position on the page
};
```

A 100,000-character document then creates 100,000 of these objects, and each one carries its own copy of the font name and size. If most of the text is 12-point Arial, the same data is duplicated thousands of times.

- Memory use grows with the full size of every object.
- Allocating and destroying all those heavy objects costs time.
- Most of the stored data is redundant.

## Intrinsic and Extrinsic State

Flyweight splits an object's state into two parts.

| Kind of state | Meaning | Where it lives | In the editor |
| --- | --- | --- | --- |
| **Intrinsic state** | Shared, context-independent data | Inside the flyweight | Symbol, font, size |
| **Extrinsic state** | Data unique to each use | Held by the client and passed in as arguments | Position $(x, y)$ |

A **flyweight** is the shared object that holds the intrinsic state. One flyweight serves many uses, and each call supplies the extrinsic state it needs.

## Participants

| Participant | Role | In the editor example |
| --- | --- | --- |
| Flyweight | Interface for the common operations that take extrinsic state | `Character` |
| Concrete Flyweight | Implements the interface and stores the shared intrinsic state | `Character` (both roles in one class) |
| Flyweight Factory | Creates, manages, and shares flyweight instances | `CharacterFactory` |
| Client | Holds the extrinsic state and gets flyweights from the factory | `main()` |

![FlyweightPatternStructure](assets/FlyweightPatternStructure.png)

In this diagram `repeatingState` is the intrinsic state and `uniqueState` is the extrinsic state. The factory caches flyweights, and each context pairs its unique state with a reference to one of them.

The optional **Context** class stores the extrinsic state together with a pointer to a flyweight. One context plus its flyweight represents the full state of an original object. Its constructor asks the factory for the flyweight, and its `operation()` forwards the unique state to `flyweight.operation(uniqueState)`.

Usually the behavior stays in the flyweight and the caller passes extrinsic state in. The alternative is to move the behavior into the context and use the flyweight only as a data holder.

## Example: Characters in a Document Editor

### The Flyweight

`Character` stores only the intrinsic state. The position arrives through the parameters of `display()`.

```cpp
#include <iostream>
#include <string>
#include <unordered_map>

class Character {
public:
    Character(char symbol, const std::string& font, int size)
        : symbol_(symbol), font_(font), size_(size) {}

    // x and y are extrinsic state, supplied by the caller
    void display(int x, int y) const {
        std::cout << "Displaying character '" << symbol_ << "' at position ("
                  << x << ", " << y << ") with font " << font_
                  << " and size " << size_ << "." << std::endl;
    }

private:
    char symbol_;       // Intrinsic state
    std::string font_;  // Intrinsic state
    int size_;          // Intrinsic state
};
```

The fields are private, there are no setters, and `display()` is `const`. That keeps the shared object effectively immutable.

> [!IMPORTANT]
> Never put extrinsic state inside a flyweight, and do not modify its intrinsic state after creation. Every user of that flyweight would see the change.

### The Flyweight Factory

```cpp
class CharacterFactory {
public:
    Character* getCharacter(char symbol, const std::string& font, int size) {
        // One unique key per combination of intrinsic state
        std::string key = std::string(1, symbol) + "_" + font + "_" + std::to_string(size);

        if (characters_.find(key) == characters_.end()) {
            characters_[key] = new Character(symbol, font, size);
            std::cout << "Creating new character '" << symbol << "' with font "
                      << font << " and size " << size << "." << std::endl;
        }

        return characters_[key];  // Existing or newly created object
    }

    ~CharacterFactory() {
        for (auto& pair : characters_) {
            delete pair.second;
        }
    }

private:
    std::unordered_map<std::string, Character*> characters_;
};
```

- The key, such as `A_Arial_12`, includes every intrinsic field. Leaving one out would hand back the wrong object. For example, a key built from the symbol alone would return a 12-point `'A'` when the client asked for a 20-point one.
- The map stores pointers, so all callers share one object. Returning a `Character` by value would copy it.
- The factory owns the flyweights and deletes them in its destructor. Clients must not delete them. In production code you would also disable copying of the factory, since a copy would delete the same pointers twice.

### The Client

```cpp
int main() {
    CharacterFactory factory;

    Character* charA = factory.getCharacter('A', "Arial", 12);
    Character* charB = factory.getCharacter('B', "Arial", 12);
    Character* charA2 = factory.getCharacter('A', "Arial", 12);  // Reuses 'A'

    charA->display(10, 20);
    charB->display(15, 25);
    charA2->display(30, 40);

    return 0;
}
```

```text
Creating new character 'A' with font Arial and size 12.
Creating new character 'B' with font Arial and size 12.
Displaying character 'A' at position (10, 20) with font Arial and size 12.
Displaying character 'B' at position (15, 25) with font Arial and size 12.
Displaying character 'A' at position (30, 40) with font Arial and size 12.
```

### How It Flows

1. The client asks the factory for a flyweight, describing the intrinsic state it wants.
2. The factory builds a key and looks it up in its cache.
3. On a miss it creates and stores a new flyweight. On a hit it reuses the stored one.
4. The client calls the flyweight's operation and passes in the extrinsic state.

Three requests produced two objects. `charA` and `charA2` hold the same address, so `charA == charA2` is true. Here `main()` supplies the positions inline. A real editor would keep a list of small context objects, each holding an $(x, y)$ pair and a `Character*`.

The saving grows with repetition. If a 100,000-character document uses one font and size and 60 distinct symbols, the factory creates 60 `Character` objects.

## Pros and Cons

| Advantages | Disadvantages |
| --- | --- |
| Uses less memory by sharing objects | Adds layers for managing the two kinds of state |
| Fewer objects can improve speed | Intrusive, because existing classes must be split into intrinsic and extrinsic state |
| Shared state stays consistent everywhere | Only pays off for large numbers of similar objects |
| Scales to large volumes with little overhead | Harder to keep track of what is shared and what is unique |
| Extrinsic state can vary freely without duplication | Extra indirection makes debugging harder |

## When to Use Flyweight

Flyweight is an optimization, so apply it when all of these hold:

- The program has a real memory problem caused by a very large number of similar objects alive at the same time.
- Most of each object's state can be shared, and the rest can be passed in from outside.
- Once the extrinsic state is removed, a small set of shared objects covers all the cases.

Typical uses are characters in a text editor, trees or particles in a game, and interned strings.

## Flyweight Compared with Similar Patterns

| Pattern | How it relates to Flyweight |
| --- | --- |
| [Singleton](Lecture%208%20-%20Singleton%20and%20Factory%20Patterns.md) | Allows exactly one instance of a class, often mutable. Flyweight keeps one immutable instance per distinct intrinsic state. |
| [Prototype](Lecture%2010%20-%20Prototype%20Pattern.md) | Copies an existing object to get a new, independent one. Flyweight hands out the same object. |
| [Composite](Lecture%2011%20-%20Decorator%20and%20Composite%20Patterns.md) | Shared leaf nodes of a composite tree are often flyweights. |
| [Proxy](Lecture%2012%20-%20Proxy%20and%20Facade%20Patterns.md) | A virtual proxy saves memory by delaying creation. Flyweight saves memory by sharing. |

## Recap: Adapter and Bridge

The full code for both patterns is in [Lecture 13 - Adapter and Bridge Patterns](Lecture%2013%20-%20Adapter%20and%20Bridge%20Patterns.md).

### Adapter

- Converts the interface of an existing class into the one the client expects.
- In the payment gateway, `PaymentProcessor` defines `initializePayment()`, `executePayment()`, and `refundPayment()`. Each provider gets an adapter such as `StripeAdapter` or `PayPalAdapter`.
- An adapter inherits from the target interface, holds the provider's API object, and translates each call.
- The client function `processOrder()` depends only on `PaymentProcessor`, so new providers need no changes to client code.

### Bridge

- Decouples an abstraction from its implementation so both can vary independently.
- `RemoteControl` (abstraction) holds a `Device*` (implementor). `AdvancedRemoteControl` refines the abstraction, and `TV` and `Radio` are concrete implementors.
- Two hierarchies joined by composition avoid writing a class for every combination.
- It gives flexibility and platform independence at the cost of more classes and upfront design.

### Comparing the Three Patterns

| | Adapter | Bridge | Flyweight |
| --- | --- | --- | --- |
| Goal | Make incompatible interfaces work together | Let abstraction and implementation vary independently | Reduce memory use |
| Core idea | Wrap and translate | Split into two hierarchies joined by a pointer | Share intrinsic state and pass in extrinsic state |
| Key participants | Target, Adaptee, Adapter, Client | Abstraction, Refined Abstraction, Implementor, Concrete Implementor | Flyweight, Concrete Flyweight, Flyweight Factory, Client |
| When applied | After the fact, to existing code | Up front, during design | As an optimization for memory problems |
| Example | Payment providers behind `PaymentProcessor` | Remotes controlling devices | Characters in a document editor |
| Main cost | One extra class per adaptee | More classes and design effort | Splitting and managing state |
