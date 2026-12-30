# Lecture 8 - Singleton and Factory Patterns

A **design pattern** is a reusable solution to a problem that keeps coming up in software design. It is a conceptual template that you adapt to your own program, so there is no single fixed piece of code to copy. Patterns give you tested, proven ways to structure a design, which makes code easier to reuse, scale, and maintain.

## Categories of Design Patterns

| Category | Concern | Goal | Examples |
| --- | --- | --- | --- |
| **Creational** | How objects are created | Decouple object instantiation from implementation | Singleton, Factory Method, Abstract Factory, [Builder](Lecture%209%20-%20Builder%20Pattern.md), [Prototype](Lecture%2010%20-%20Prototype%20Pattern.md) |
| **Structural** | How objects are organized and related | Efficient object composition and flexibility | Adapter, Bridge, Composite, Decorator, Facade, Flyweight, Proxy |
| **Behavioral** | How objects communicate | Object interaction and delegation of responsibility | Observer, Strategy, Command, Chain of Responsibility, State, Template Method |
| **Architectural** | High-level organization of a whole system | System structure and scalability | Layered, Microservices, Event-Driven, MVC, Client-Server, SOA |

The first three categories are the classic object-level patterns. Architectural patterns work at the scale of an entire system. The rest of this note covers the first three creational patterns.

## Singleton Pattern

The **Singleton** pattern ensures that a class has only one instance and provides a global point of access to that instance. The class itself controls its own creation, so outside code cannot make a second copy.

### The Problem

Some resources should exist exactly once in a program, such as a configuration manager, a logger, or a connection pool. The naive approach is to write an ordinary class and trust everyone to create it once and pass it around, or to store it in a global variable. Nothing enforces that. Any caller can write `new Logger()` and end up with a duplicate, and a plain global variable can be overwritten.

Singleton has only two participants:

- The **Singleton** class holds its one instance and hands it out through a static `getInstance()` method.
- The **client** gets the instance only by calling `getInstance()`.

### Building a Singleton

1. Define the class, `MySingleton`.
2. Make the constructor `private`, so outside code cannot create instances.
3. Add a private `static` pointer to hold the single instance. A static member belongs to the class, so there is one copy of it and it exists before any object does.
4. Add a public `static` method `getInstance()` that creates the instance if it is missing and then returns it.
5. Define the static pointer outside the class and initialize it to `nullptr`.
6. Use the Singleton through `getInstance()`.

```cpp
#include <iostream>

class MySingleton {
private:
    static MySingleton* instance;  // Holds the single instance

    // Private constructor prevents direct instantiation
    MySingleton() {
        std::cout << "Instance created!" << std::endl;
    }

public:
    // Static method to get the single instance
    static MySingleton* getInstance() {
        if (instance == nullptr) {
            instance = new MySingleton();  // Create it on first use
        }
        return instance;
    }
};

MySingleton* MySingleton::instance = nullptr;
```

Each piece has a specific job:

| Piece | Why it is there |
| --- | --- |
| Private constructor | Blocks external instantiation. With a public constructor, anyone could create more instances. |
| Static pointer `instance` | Stores and shares the one instance for the whole class. |
| Static `getInstance()` | The only way to create or reach the instance. It must be static because the caller has no object to call it on. |
| Out-of-class definition | Gives the static member storage and starts it at `nullptr`, so `getInstance()` can tell whether the instance exists yet. |

With the constructor private, this line in `main()` fails to compile:

```text
MySingleton obj = MySingleton();  // Error: constructor is private
```

### Using the Singleton

```cpp
int main() {
    MySingleton* s1 = MySingleton::getInstance();  // Creates the instance
    MySingleton* s2 = MySingleton::getInstance();  // Returns the same instance

    if (s1 == s2) {
        std::cout << "Both are the same instance!" << std::endl;
    }

    return 0;
}
```

```text
Instance created!
Both are the same instance!
```

On the first call `instance` is `nullptr`, so `getInstance()` constructs the object and stores its address. On the second call the check fails and the stored address comes straight back. The constructor runs once, and `s1 == s2` is true because both pointers hold the same address. Creating the object only when it is first requested is called **lazy initialization**.

> [!WARNING]
> The basic version above still has two gaps. C++ generates a public copy constructor, so `MySingleton copy = *s1;` makes a second object. Also, two threads can both see `nullptr` and each create an instance. Delete the copy operations and guard creation with a lock, or use the function-local static version below.

```cpp
class SafeSingleton {
private:
    SafeSingleton() {}

public:
    SafeSingleton(const SafeSingleton&) = delete;
    SafeSingleton& operator=(const SafeSingleton&) = delete;

    static SafeSingleton& getInstance() {
        static SafeSingleton instance;  // Built once, thread-safe since C++11
        return instance;
    }
};
```

### Pros and Cons

| Pros | Cons |
| --- | --- |
| Guarantees a single instance | Global state makes changes hard to track |
| One central, global access point | Tight coupling makes code harder to modify |
| Lazy initialization creates the object only when needed | Hard to replace with a mock in tests |
| Prevents duplicated resources | Dependencies are hidden inside function bodies |
| Gives consistent access to a shared resource | Concurrent access risks thread-safety problems |

Use Singleton when exactly one shared instance is a real requirement and many parts of the program need it. If you mainly want to share one object, creating it once and passing it in with [dependency injection](Lecture%207%20-%20Dependency%20Injection.md) keeps the dependency visible and easy to test.

## Why Object Creation Matters

How and when objects are created affects how easily a system can evolve. Writing `new` with a concrete class inside your business logic ties that code to one implementation:

```cpp
CreditCardPayment* payment = new CreditCardPayment();
payment->process();
```

Switching to PayPal means editing every place that constructs the object:

```cpp
PayPalPayment* payment = new PayPalPayment();
payment->process();
```

These rigid dependencies make it risky to add or swap implementations. Hiding creation inside a **factory** isolates that responsibility, so the code that uses an object does not need to know how it was built.

### The Naive Approach

Suppose a document management system creates and prints Word and PDF documents. The direct approach is to construct them in the client:

```cpp
class WordDocument {
public:
    void print() {
        std::cout << "Printing Word document..." << std::endl;
    }
};

class PDFDocument {
public:
    void print() {
        std::cout << "Printing PDF document..." << std::endl;
    }
};
```

```cpp
int main() {
    std::string docType;
    std::cout << "Enter document type (Word/PDF): ";
    std::cin >> docType;

    if (docType == "Word") {
        WordDocument* doc = new WordDocument();
        doc->print();
        delete doc;
    } else if (docType == "PDF") {
        PDFDocument* doc = new PDFDocument();
        doc->print();
        delete doc;
    } else {
        std::cout << "Unknown document type!" << std::endl;
    }

    return 0;
}
```

This works, but it has two flaws:

- **Tight coupling.** `main()` names `WordDocument` and `PDFDocument` directly, and the usage code (`doc->print()`) is repeated in every branch.
- **Lack of flexibility.** Adding a `SpreadsheetDocument` means editing this function and every other place that creates documents. That gets hard to manage as the system grows.

### Exercise: Where Creation Is an Issue

Think of real situations where the type of object to create is decided at runtime. A few examples:

- An e-commerce system creates a `PhysicalProduct`, `DigitalProduct`, or `Subscription` from the item a customer picks.
- A checkout creates a `CreditCardPayment` or `PayPalPayment` from the chosen payment method.
- A file viewer creates a different parser depending on the file extension.
- A game spawns different enemy types based on the current level.

In each case the caller wants to use the object the same way, whichever concrete type it gets.

## Factory Method Pattern

The **Factory Method** pattern defines an interface for creating an object and lets subclasses decide which class to instantiate. The client works only with abstract types, so it does not depend on the details of construction.

### Participants

| Role | In the example | Responsibility |
| --- | --- | --- |
| **Product** | `Document` | Abstract interface for the objects the factory creates |
| **Concrete Product** | `WordDocument`, `PDFDocument` | Implements the product interface |
| **Creator** | `DocumentFactory` | Declares the factory method `createDocument()`, which returns a `Document*` |
| **Concrete Creator** | `WordDocumentFactory`, `PDFDocumentFactory` | Overrides the factory method to return one concrete product |
| **Client** | The code that uses the document | Calls `createDocument()` and works through `Document*` |

```text
DocumentFactory                        Document
  createDocument() = 0  -- returns ->    print() = 0
       ^                                    ^
       |                                    |
WordDocumentFactory  --- creates --->  WordDocument
PDFDocumentFactory   --- creates --->  PDFDocument
```

### Implementation

Start with an abstract product. `print()` is pure virtual, and the virtual destructor makes `delete` through a `Document*` run the derived destructor.

```cpp
class Document {
public:
    virtual void print() = 0;  // Pure virtual function for printing
    virtual ~Document() {}     // Virtual destructor for cleanup
};
```

Each concrete document overrides `print()`:

```cpp
class WordDocument : public Document {
public:
    void print() override {
        std::cout << "Printing Word document..." << std::endl;
    }
};

class PDFDocument : public Document {
public:
    void print() override {
        std::cout << "Printing PDF document..." << std::endl;
    }
};
```

`DocumentFactory` declares the creation method and leaves the choice of class to its subclasses:

```cpp
class DocumentFactory {
public:
    virtual Document* createDocument() = 0;  // The factory method
    virtual ~DocumentFactory() {}
};
```

Each concrete factory creates one kind of document:

```cpp
class WordDocumentFactory : public DocumentFactory {
public:
    Document* createDocument() override {
        return new WordDocument();
    }
};

class PDFDocumentFactory : public DocumentFactory {
public:
    Document* createDocument() override {
        return new PDFDocument();
    }
};
```

Finally, `main()` picks a factory from the user's input and then uses only the abstract types:

```cpp
int main() {
    std::string docType;
    std::cout << "Enter document type (Word/PDF): ";
    std::cin >> docType;

    DocumentFactory* factory = nullptr;

    // Decide which factory to use based on user input
    if (docType == "Word") {
        factory = new WordDocumentFactory();
    } else if (docType == "PDF") {
        factory = new PDFDocumentFactory();
    } else {
        std::cout << "Unknown document type!" << std::endl;
        return 1;
    }

    Document* document = factory->createDocument();
    document->print();

    delete document;
    delete factory;

    return 0;
}
```

```text
Enter document type (Word/PDF): PDF
Printing PDF document...
```

### How It Flows

1. The user enters a document type.
2. `main()` creates the matching concrete factory and stores it in a `DocumentFactory*`.
3. `factory->createDocument()` dispatches to that factory's override, which constructs the concrete document.
4. `document->print()` dispatches to the concrete document's `print()`.
5. Both objects are deleted to avoid memory leaks.

### Why This Works

- **Separation of concerns.** Object creation is kept apart from the core logic.
- **Single Responsibility Principle.** The factory creates objects, the document knows how to print itself, and the client only uses the object. See [SOLID Principles](Lecture%206%20-%20SOLID%20Principles.md).
- **Polymorphism.** The client holds a `Document*` and calls methods like `print()` or `save()` without knowing the concrete type, so the same code works with any future document.

The `if`/`else` chain is still in `main()`, because something has to choose a concrete factory once. The gain is that the choice happens in one setup spot. Everything after it, `createDocument()` and `print()`, is written once and never mentions a concrete class.

### Constructor Overloading vs. Factory

You might be tempted to give one `Document` class a constructor that takes a type such as `"Word"` or `"PDF"` and behaves differently depending on it. That breaks the Single Responsibility Principle, because the class now handles both the creation logic and its core behavior. A C++ constructor also always builds its own class, so it cannot hand back a `WordDocument` one time and a `PDFDocument` the next. Every method would need its own checks on the stored type.

| | Constructor with a type parameter | Factory |
| --- | --- | --- |
| Who decides the behavior | The document class itself | The factory picks the class |
| Result type | Always the same class | Any subclass of `Document` |
| Adding a type | Edit the document class | Add a new document and factory |

### Exercise: Shape Factory

Create an abstract `Shape` with a `draw()` method, concrete `Circle` and `Square` classes, and a `ShapeFactory` whose `createShape()` returns a `Shape`. Then ask the user for a shape and draw it.

```cpp
class Shape {
public:
    virtual void draw() = 0;
    virtual ~Shape() {}
};

class Circle : public Shape {
public:
    void draw() override { std::cout << "Drawing a circle" << std::endl; }
};

class Square : public Shape {
public:
    void draw() override { std::cout << "Drawing a square" << std::endl; }
};

class ShapeFactory {
public:
    virtual Shape* createShape() = 0;
    virtual ~ShapeFactory() {}
};

class CircleFactory : public ShapeFactory {
public:
    Shape* createShape() override { return new Circle(); }
};

class SquareFactory : public ShapeFactory {
public:
    Shape* createShape() override { return new Square(); }
};
```

```cpp
int main() {
    std::string type;
    std::cout << "Enter shape type (Circle/Square): ";
    std::cin >> type;

    ShapeFactory* factory = nullptr;
    if (type == "Circle") {
        factory = new CircleFactory();
    } else if (type == "Square") {
        factory = new SquareFactory();
    } else {
        std::cout << "Unknown shape type!" << std::endl;
        return 1;
    }

    Shape* shape = factory->createShape();
    shape->draw();

    delete shape;
    delete factory;
    return 0;
}
```

```text
Enter shape type (Circle/Square): Circle
Drawing a circle
```

You will also see a simpler variant, often called a **simple factory**, where one concrete class takes the type as a parameter:

```cpp
class SimpleShapeFactory {
public:
    static Shape* createShape(const std::string& type) {
        if (type == "Circle") return new Circle();
        if (type == "Square") return new Square();
        return nullptr;
    }
};
```

This keeps creation in one place with fewer classes, but adding a shape means editing that method. The Factory Method proper delegates the decision to subclasses.

### Extending the Design

Now the company also needs spreadsheets. Add one new product and one new factory:

```cpp
class SpreadsheetDocument : public Document {
public:
    void print() override {
        std::cout << "Printing Spreadsheet document..." << std::endl;
    }
};

class SpreadsheetDocumentFactory : public DocumentFactory {
public:
    Document* createDocument() override {
        return new SpreadsheetDocument();
    }
};
```

In `main()`, update the prompt and add one branch to the setup code:

```cpp
} else if (docType == "Spreadsheet") {
    factory = new SpreadsheetDocumentFactory();
```

`Document`, `DocumentFactory`, the existing concrete classes, and the lines that call `createDocument()` and `print()` stay exactly as they were.

### Pros and Cons

Pros:

- New types are added by writing a new product and a new factory.
- It follows the **Open/Closed Principle**: the system is open to extension, and the client code that uses the factory is closed to modification.
- The client is decoupled from concrete classes, and creation logic lives in one place.

Cons:

- Every new product brings a parallel factory class, so the class count grows quickly.
- For a few object types that rarely change, plain `new` is simpler and more efficient.
- When creation is simple and needs no delegation or abstraction, a factory adds an unnecessary layer.

Use Factory Method when the exact type is unknown until runtime, when you expect new types, or when a framework wants subclasses to choose what gets created.

### Exercise: Vehicle Factory

Build a factory for `Car`, `Bike`, and `Truck`, each overriding `drive()` from an abstract `Vehicle`. The factory used depends on user input, and new vehicle types should not require changes to the client code.

```cpp
class Vehicle {
public:
    virtual void drive() = 0;
    virtual ~Vehicle() {}
};

class Car : public Vehicle {
public:
    void drive() override { std::cout << "Driving a car" << std::endl; }
};

class Bike : public Vehicle {
public:
    void drive() override { std::cout << "Riding a bike" << std::endl; }
};

class Truck : public Vehicle {
public:
    void drive() override { std::cout << "Driving a truck" << std::endl; }
};

class VehicleFactory {
public:
    virtual Vehicle* createVehicle() = 0;
    virtual ~VehicleFactory() {}
};

class CarFactory : public VehicleFactory {
public:
    Vehicle* createVehicle() override { return new Car(); }
};

class BikeFactory : public VehicleFactory {
public:
    Vehicle* createVehicle() override { return new Bike(); }
};

class TruckFactory : public VehicleFactory {
public:
    Vehicle* createVehicle() override { return new Truck(); }
};
```

Moving the client logic into its own function makes the extensibility visible. `testDrive()` knows only `VehicleFactory` and `Vehicle`.

```cpp
void testDrive(VehicleFactory* factory) {
    Vehicle* vehicle = factory->createVehicle();
    vehicle->drive();
    delete vehicle;
}

int main() {
    std::string type;
    std::cout << "Enter vehicle type (Car/Bike/Truck): ";
    std::cin >> type;

    VehicleFactory* factory = nullptr;
    if (type == "Car") {
        factory = new CarFactory();
    } else if (type == "Bike") {
        factory = new BikeFactory();
    } else if (type == "Truck") {
        factory = new TruckFactory();
    } else {
        std::cout << "Unknown vehicle type!" << std::endl;
        return 1;
    }

    testDrive(factory);
    delete factory;
    return 0;
}
```

```text
Enter vehicle type (Car/Bike/Truck): Truck
Driving a truck
```

To add a bus, write `Bus` and `BusFactory` and add a branch in `main()`. `testDrive()` needs no changes.

## Abstract Factory Pattern

The **Abstract Factory** pattern (sometimes called "Abstract Factory Method") provides an interface for creating **families** of related objects without specifying their concrete classes.

### The Problem

Suppose the document system now also supplies an editor for each document. A `WordDocument` needs a `WordEditor`, and a `PDFDocument` needs a `PDFEditor`. The system should also accept new pairs later, such as `SpreadsheetDocument` with `SpreadsheetEditor`.

If the client builds the two objects separately, or uses two independent factories, nothing stops it from pairing a `WordDocument` with a `PDFEditor`. Abstract Factory puts both creation methods on one factory per family, so the products always match.

### Participants

| Role | In the example | Responsibility |
| --- | --- | --- |
| **Abstract Factory** | `DocumentEditorFactory` | Declares one creation method per kind of product |
| **Concrete Factory** | `WordDocumentEditorFactory`, `PDFDocumentEditorFactory` | Creates the products of one family |
| **Abstract Product** | `Document`, `Editor` | Interface for one kind of product |
| **Concrete Product** | `WordDocument`, `WordEditor`, `PDFDocument`, `PDFEditor` | One family's version of a product |
| **Client** | The code that uses the pair | Works only through the abstract types |

| Family | `Document` | `Editor` |
| --- | --- | --- |
| Word | `WordDocument` | `WordEditor` |
| PDF | `PDFDocument` | `PDFEditor` |

### Implementation

Define one abstract class for each kind of product:

```cpp
class Document {
public:
    virtual void print() = 0;
    virtual ~Document() {}
};

class Editor {
public:
    virtual void open() = 0;
    virtual ~Editor() {}
};
```

Then the concrete products for the Word family:

```cpp
class WordDocument : public Document {
public:
    void print() override {
        std::cout << "Printing Word document..." << std::endl;
    }
};

class WordEditor : public Editor {
public:
    void open() override {
        std::cout << "Opening Word editor..." << std::endl;
    }
};
```

`PDFDocument` and `PDFEditor` have the same shape and print `"Printing PDF document..."` and `"Opening PDF editor..."`.

The abstract factory declares a creation method for each product:

```cpp
class DocumentEditorFactory {
public:
    virtual Document* createDocument() = 0;
    virtual Editor* createEditor() = 0;
    virtual ~DocumentEditorFactory() {}
};
```

Each concrete factory returns products from its own family only:

```cpp
class WordDocumentEditorFactory : public DocumentEditorFactory {
public:
    Document* createDocument() override {
        return new WordDocument();
    }

    Editor* createEditor() override {
        return new WordEditor();
    }
};
```

`PDFDocumentEditorFactory` is the same, returning `new PDFDocument()` and `new PDFEditor()`.

The client chooses a family once and gets both products from that factory:

```cpp
int main() {
    std::string docType;
    std::cout << "Enter document type (Word/PDF): ";
    std::cin >> docType;

    DocumentEditorFactory* factory = nullptr;

    if (docType == "Word") {
        factory = new WordDocumentEditorFactory();
    } else if (docType == "PDF") {
        factory = new PDFDocumentEditorFactory();
    } else {
        std::cout << "Unknown document type!" << std::endl;
        return 1;
    }

    Document* document = factory->createDocument();
    Editor* editor = factory->createEditor();

    editor->open();
    document->print();

    delete document;
    delete editor;
    delete factory;

    return 0;
}
```

```text
Enter document type (Word/PDF): Word
Opening Word editor...
Printing Word document...
```

### How It Flows

1. The input selects one concrete factory, which fixes the family.
2. `createDocument()` and `createEditor()` both run on that same factory, so the document and editor match.
3. The client uses `Document*` and `Editor*` without knowing their concrete types.
4. All three objects are deleted.

Swapping the whole family takes one change: pick a different factory.

### Extensibility

To add a spreadsheet family, write `SpreadsheetDocument`, `SpreadsheetEditor`, and a `SpreadsheetDocumentEditorFactory`. Existing factories and the client code that asks for a document and an editor stay unchanged, which follows the Open/Closed Principle. As before, only the setup code that selects the factory gains a branch.

Adding a new *kind* of product is harder. If every family also needed a `Viewer`, you would add `createViewer()` to `DocumentEditorFactory` and implement it in every concrete factory.

### Pros and Cons

Pros:

- Products from the same family are guaranteed to be compatible.
- The client is isolated from concrete classes.
- Whole families can be swapped or added easily.

Cons:

- It introduces many classes and interfaces.
- It is overkill for unrelated objects, or when you have few families and no plans to add more.
- Adding a new kind of product changes the factory interface and every concrete factory.

Use Abstract Factory when several related objects must be created and used together and you expect more families over time.

### Exercise: Phones and Chargers

Define abstract `Phone` and `Charger` classes with `makeCall()` and `charge()`, concrete Android and iPhone versions, and an `AbstractPhoneChargerFactory` that creates a matching pair. Then add a new family.

```cpp
class Phone {
public:
    virtual void makeCall() = 0;
    virtual ~Phone() {}
};

class Charger {
public:
    virtual void charge() = 0;
    virtual ~Charger() {}
};

class AbstractPhoneChargerFactory {
public:
    virtual Phone* createPhone() = 0;
    virtual Charger* createCharger() = 0;
    virtual ~AbstractPhoneChargerFactory() {}
};
```

The Android family:

```cpp
class AndroidPhone : public Phone {
public:
    void makeCall() override { std::cout << "Calling on Android" << std::endl; }
};

class AndroidCharger : public Charger {
public:
    void charge() override { std::cout << "Charging Android" << std::endl; }
};

class AndroidFactory : public AbstractPhoneChargerFactory {
public:
    Phone* createPhone() override { return new AndroidPhone(); }
    Charger* createCharger() override { return new AndroidCharger(); }
};
```

`iPhone`, `iPhoneCharger`, and `iPhoneFactory` follow the same pattern. The client depends only on the abstract types:

```cpp
void usePhone(AbstractPhoneChargerFactory* factory) {
    Phone* phone = factory->createPhone();
    Charger* charger = factory->createCharger();
    charger->charge();
    phone->makeCall();
    delete phone;
    delete charger;
}
```

To extend the system, add a third family. Nothing above changes.

```cpp
class FlipPhone : public Phone {
public:
    void makeCall() override { std::cout << "Calling on flip phone" << std::endl; }
};

class FlipCharger : public Charger {
public:
    void charge() override { std::cout << "Charging flip phone" << std::endl; }
};

class FlipFactory : public AbstractPhoneChargerFactory {
public:
    Phone* createPhone() override { return new FlipPhone(); }
    Charger* createCharger() override { return new FlipCharger(); }
};

int main() {
    AndroidFactory android;
    FlipFactory flip;
    usePhone(&android);
    usePhone(&flip);
    return 0;
}
```

```text
Charging Android
Calling on Android
Charging flip phone
Calling on flip phone
```

## Comparing the Three Patterns

| | Singleton | Factory Method | Abstract Factory |
| --- | --- | --- | --- |
| Purpose | Keep exactly one instance of a class | Let subclasses choose which class to create | Create families of related objects |
| What you get | The same shared instance | One product | Several matching products |
| Example | `MySingleton::getInstance()` | A `WordDocument` or a `PDFDocument` | `WordDocument` with `WordEditor` |
| Mechanism | Private constructor and static accessor | Inheritance and an overridden creation method | A factory object with one creation method per product |
| Main drawback | Global state and hard testing | Extra classes for simple creation | Extra classes, and costly new product kinds |

Each creation method in an Abstract Factory is often implemented as a factory method. A concrete factory is also sometimes made a Singleton, since one factory per family is usually enough. [Builder](Lecture%209%20-%20Builder%20Pattern.md) focuses on assembling one complex object step by step, and [Prototype](Lecture%2010%20-%20Prototype%20Pattern.md) creates objects by cloning existing ones.
