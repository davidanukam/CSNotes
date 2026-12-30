# Reference Architecture

A **software architecture** is the high-level structure of a system: the major parts it is divided into, what each part is responsible for, and how those parts are allowed to depend on and communicate with each other.

Every CS 3307 project follows the same **reference architecture**, whatever its domain. It splits the program into four layers: presentation, application, domain, and infrastructure.

## Why Architecture Matters

Good object-oriented design goes beyond writing good classes. The classes also have to be arranged so the whole system is easy to understand, change, test, and extend. A clear architecture lets you:

- reason about one part of the system without holding the whole code base in your head
- change the user interface without rewriting the business logic, and the other way around
- test your core logic automatically, without clicking through a GUI
- divide work cleanly with a partner
- explain your design to the teaching team in the intermediate and final deliverables

### How Strictly to Follow It

The architecture is a reference. A finance tool, a game, and a hardware simulator will have very different classes. What has to stay is the structure:

- clearly separated layers
- one-directional dependencies
- abstractions at the boundaries
- a design you can justify

If you deviate from the reference, say so explicitly in your design document and explain why.

## Terminology

| Term | Meaning |
| --- | --- |
| **Layer** | A group of classes with a common level of abstraction and a common kind of responsibility, such as everything that draws the UI |
| **Component** | A cohesive unit inside a layer that provides a well-defined service, usually one or a few classes behind an interface, such as a `TransactionRepository` |
| **Interface** | In C++, an abstract base class with only pure virtual functions plus a virtual destructor. It states what a component does and leaves out how |
| **Dependency** | Class `A` depends on class `B` if `A` names `B` in its code: includes its header, holds a pointer to it, calls it, or inherits from it |
| **Domain** | The problem area your program is about (budgets, chess, sensors) and the rules that govern it |

Layers and dependencies are the ideas of [cohesion and coupling](../Lecture%201%20-%20OOP%20Basics,%20Cohesion%20and%20Coupling.md) applied to a whole program.

## Architectural Drivers

Architectural decisions come from the qualities you want the system to have. These **quality attributes** matter most for the course, in roughly this order:

| Quality attribute | What it means here | How the architecture supports it |
| --- | --- | --- |
| Separation of concerns | Each part of the system does one kind of job | Four layers with distinct responsibilities |
| Modifiability | A change in one place does not ripple through the whole code base | Dependencies point inward and boundaries are interfaces |
| Testability | Core logic can be tested automatically without a GUI, file system, or network | Domain and application layers are free of Qt widgets and I/O, and infrastructure is [injected](../Lecture%207%20-%20Dependency%20Injection.md) |
| Extensibility | New features (a report, an enemy type, a sensor) can be added with minimal edits to existing code | Strategy, Factory, Observer, and Command patterns, and the [open/closed principle](../Lecture%206%20-%20SOLID%20Principles.md) |
| Understandability | A reader can find where a behavior lives | The folder structure mirrors the layers, and naming is consistent |
| Robustness | Errors are detected and reported instead of crashing the program | Validation in the domain, exceptions translated at layer boundaries, RAII |

Performance, security, and scalability matter in industry but are secondary for most course projects. If your project has a real performance or real-time requirement, such as a game loop or a hardware simulation, document it and show how your design addresses it.

## The Four Layers

This is a **layered architecture** with four layers and a set of cross-cutting concerns.

![FourLayerReferenceArchitecture](../assets/FourLayerReferenceArchitecture.png)

Dependencies point toward the domain. Presentation depends on application, application depends on the domain, and infrastructure points back up at the domain because it implements the interfaces declared there.

That upward arrow is [dependency inversion](../Lecture%206%20-%20SOLID%20Principles.md). The domain needs storage, yet the storage code is the side that depends on the domain.

## Layer Responsibilities

### Presentation Layer

The **presentation layer** is everything the user sees and touches: windows, dialogs, widgets, menus, QML files, and Qt item models that adapt domain data for views. It displays state and forwards user intent, such as a button click or key press, to the application layer.

It must not contain business rules. A good test is to ask how much logic you would have to rewrite if you replaced Qt Widgets with a command-line interface. Ideally, none.

### Application Layer

The **application layer** coordinates the work needed to fulfil one user goal, called a **use case**. Examples are "add a transaction", "start a new game", and "calibrate sensor". A controller or service:

1. receives a request from the UI
2. validates the input at the application level
3. calls domain objects in the right order
4. asks repositories to load or save data
5. reports the outcome through a return value, a signal, or an observer notification

Keep this layer thin. It orchestrates the work and leaves computing business results to the domain.

### Domain Layer

The **domain layer**, or model, is the heart of the system. It holds:

- the classes that model the problem, such as `Account`, `Transaction`, `Board`, `Piece`, `Sensor`, and `Reading`
- the rules that govern them, such as "a withdrawal cannot exceed the available balance" or "a bishop moves diagonally"
- the interfaces it needs from the outside world, such as `ITransactionRepository` or `IClock`, without knowing how they are implemented

The domain should depend only on the C++ standard library. You may also allow non-GUI Qt Core types such as `QString` or `QDateTime`, as long as you state that choice and stick to it.

### Infrastructure Layer

The **infrastructure layer** holds the concrete technical details: reading and writing files, JSON or CSV serialization, SQLite access, HTTP calls, timers, random-number sources, serial ports, and simulated hardware.

Classes here implement the interfaces the domain declares, for example `JsonTransactionRepository : public ITransactionRepository`. Since the domain only knows the interface, you can swap a JSON file for a database, or a real sensor for a simulated one, without touching business logic.

### Cross-Cutting Concerns

**Cross-cutting concerns** are used by several layers: logging, configuration, error types, and small utilities. Keep them small, stateless where possible, and free of dependencies on the upper layers.

## Summary of the Layers

| Layer | Contains | May depend on | Must not contain |
| --- | --- | --- | --- |
| Presentation | Windows, dialogs, widgets, QML, Qt item models, view-specific formatting | Application layer, and domain types for display (read-only) | Business rules, file or database access, direct calls to infrastructure |
| Application | Controllers, use-case services, command objects, DTOs | Domain layer (classes and interfaces) | Widget code, SQL, file paths, rendering |
| Domain | Entities, value objects, domain services, rules, interfaces for repositories and external services | Standard library only (optionally Qt Core types) | Anything from Qt Widgets, I/O, networking, concrete storage |
| Infrastructure | Repository implementations, serializers, API clients, hardware adapters | Domain interfaces and types, third-party libraries | Business rules, UI code |

A **DTO** (data transfer object) is a plain bundle of data passed between layers. [Dependency Rules and Request Flow](Dependency%20Rules%20and%20Request%20Flow.md) shows how these layers work together in code.
