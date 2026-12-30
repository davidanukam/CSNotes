# Lecture 3 - Requirements and UML

Before you design classes, you need to know what the software is supposed to do. **Requirements gathering** is the step in the software development lifecycle where you find that out, and it is the foundation the rest of the project sits on.

In object-oriented design and analysis (OOD&A), this step has two jobs:

- Translate user needs into functional and non-functional requirements.
- Identify the key objects in the system, their relationships, and their behaviors.

## Requirements Analysis

Requirements usually start out in **natural language**, as ordinary sentences like "User can create a new account." To make them more precise, you can **model** them with visualizations such as UML diagrams, with formulas, or with code.

Analysis also produces a few supporting **artifacts**:

- **Goals:** what the system is meant to achieve.
- **Stakeholders:** the people and groups who have an interest in the system.
- **Constraints:** limits the design has to respect, such as a required platform or a budget.

## Functional and Non-Functional Requirements

### Functional Requirements

**Functional requirements** describe what the system should do. For example:

- "User can create a new account."
- "System should send an email after registration."

These map directly onto objects and their behaviors (methods). Take an online bookstore with the requirement "User can add books to the shopping cart." It gives you the objects `Book` and `ShoppingCart` and the method `addToCart()`.

### Non-Functional Requirements

**Non-functional requirements** define the quality of the system: how well it does its job. Common concerns are performance, security, and reliability. For example:

- "System must support 500 transactions per minute."
- "Response time should not exceed 2 seconds."

A requirement like "System should handle 10,000 concurrent users" does not turn into a single class. It shapes the underlying infrastructure, how classes are distributed, and architecture choices such as multi-threading.

| | Functional | Non-functional |
| --- | --- | --- |
| Describes | What the system does | How well the system does it |
| Example | "User can add books to the shopping cart" | "Response time should not exceed 2 seconds" |
| Effect on design | Maps directly to objects and methods | Influences infrastructure and architecture |

## Techniques for Gathering Requirements

| Technique | How it works | Best for | Example | Resulting design |
| --- | --- | --- | --- | --- |
| **Interviews** | One-on-one or group sessions with stakeholders | Detailed insight | "The customer places an order." | `Customer`, `Order`, `placeOrder()` |
| **Structured questionnaires** | The same fixed questions go to many stakeholders | Input from a large group, and spotting common objects and methods | Many survey answers ask for a login feature | `User`, `authenticate()` |
| **Observation** | Watch how users interact with existing systems | Implicit requirements, meaning behavior users expect but never mention | Users put items in a physical shopping cart | `ShoppingCart`, `addItem()` |

When you read through what you gathered, pull out the **nouns** as potential objects and the **verbs** as potential methods. In "The customer places an order," *customer* and *order* are the nouns and *places* is the verb.

## UML and the Object-Oriented View

**UML** stands for **Unified Modeling Language**. It is a standard set of notations for modeling object-oriented systems. You will run into class diagrams, sequence and collaboration diagrams, state diagrams, activity diagrams, and use case diagrams, among others. The three covered here are use case, class, and sequence diagrams.

UML rests on the object-oriented view of a software system as a network of communicating objects:

- Each object is an instance of a class.
- All objects of a class share the same features: attributes and methods.
- Subclasses can specialize a class.
- Objects communicate by sending **messages**. In C++, sending a message is calling a method.

An object that receives a message may:

- Update its internal state.
- Return a value from its internal state.
- Perform a calculation based on its state and return the result.
- Create a new object or set of objects.
- Delegate part or all of the task to another object.

Good objects are **highly cohesive**, meaning each has a single purpose and makes use of all its features, and **loosely coupled**, meaning each depends on only a few other classes. [Lecture 1](Lecture%201%20-%20OOP%20Basics,%20Cohesion%20and%20Coupling.md) and [Lecture 2](Lecture%202%20-%20Encapsulation%20and%20Coupling.md) go deeper into both.

## Use Case Modeling

**Use case modeling** bridges the gap between what the system needs to do (requirements) and how it will do it (design). It gives a structured picture of the interactions between users and the system, built from four elements.

### Elements and Notation

| Element | Meaning | Drawn as |
| --- | --- | --- |
| **System** | What you are developing: a game, app, website, or other software. Every system has a goal. | A rectangle labeled with the system's name, called the system boundary |
| **Actor** | Someone or something outside the system that uses it to achieve a goal | A stick figure outside the boundary |
| **Use case** | An action that accomplishes a certain task within the system | An oval inside the boundary, named with a verb phrase |
| **Relationship** | A connection between actors and use cases, or between use cases | A line or arrow (see below) |

An actor is usually a person, but it can also be an organization or an external device. Actors are always external to the system, and they are **categorical**: name the role, such as "Person" or "Bank," and avoid specific individuals like "Michael" or "RBC."

- A **primary actor** initiates use of the system.
- A **secondary actor** is reactionary. The system calls on it while carrying out a use case.

### Relationships

| Relationship | Meaning | Notation and direction |
| --- | --- | --- |
| **Association** | An actor takes part in a use case | Solid line between the actor and the use case |
| **Include** | A use case **always** includes another | Dashed arrow labeled «include», from the base use case to the included one |
| **Extend** | A use case **optionally** adds behavior to another | Dashed arrow labeled «extend», from the optional use case to the base one |
| **Generalization** | A specialized use case inherits from a more general one | Solid line with a hollow triangle pointing at the general use case |

> [!IMPORTANT]
> Include and extend arrows point in opposite directions. An «include» arrow leaves the base use case and points to the step it always needs. An «extend» arrow starts at the optional behavior and points back to the base use case.

### Example: Banking App

![BankingAppUseCaseDiagram|500](assets/BankingAppUseCaseDiagram.png)

The rectangle is the Banking App, and the two actors stand outside it. Follow each dashed arrow to see which way include and extend point.

- **Actors:** Customer is the primary actor, since the customer starts each interaction. Bank is the secondary actor, which the app relies on to check balances, transfer funds, and make payments.
- **Association:** the solid lines show that Customer can log in, check balance, transfer funds, and make a payment. Bank is connected to the last three.
- **Include:** logging in always verifies the password. Transferring funds and making a payment both always verify sufficient funds, so they share one included use case.
- **Extend:** "Display login error" only happens when a login fails, so it extends "Log in."
- **Generalization:** "Pay from checking" and "Pay from savings" are specialized kinds of "Make payment." They inherit its associations and its include relationship.
- **Extension points:** "Set up Profile" lists the named places where optional behavior can attach. The note with the folded corner gives the condition for one of them: "If User clicks help link, go to Profile help."

### Identifying Use Cases

- Analyze the user interactions described in the requirements you gathered.
- Focus on user goals. Ask what the user wants to achieve, such as "Borrow Book" or "Return Book."
- Look for recurring activities that involve the system.

### Prioritizing Use Cases

Work on the most important, high-impact use cases first. In a library system, "Borrow Book" is more critical than "Renew Book." Risk matters too: a high-risk or complex use case may need attention early, so that problems surface while there is still time to fix them.

## Class Diagrams

A **class diagram** shows the static structure of a system: its classes and the relationships between them.

### Class Notation

Each class is a box with three sections, from top to bottom: the **name**, the **attributes**, and the **methods**.

```text
+------------------------+
|          User          |
+------------------------+
| -userId: string        |
| -password: string      |
+------------------------+
| +verifyLogin(): bool   |
+------------------------+
```

The type comes after a colon, which is the reverse of C++ order. `-userId: string` is a private `string` member, and `+verifyLogin(): bool` is a public method returning `bool`. The symbol in front gives the visibility:

| Symbol | Visibility |
| --- | --- |
| `+` | Public |
| `-` | Private |
| `#` | Protected |

### Relationships Between Classes

| Relationship | Meaning | Example | Notation |
| --- | --- | --- | --- |
| **Association** | A "has-a" relationship | A teacher has a student | Solid line |
| **Inheritance** | An "is-a" relationship | `Admin` is a type of `User` | Solid line with a hollow triangle pointing at the parent class |
| **Composition** | A "strong has-a" relationship, where the whole owns its parts | `Car` contains an `Engine` | Solid line with a filled diamond on the owner's side |

In composition, the part's lifetime is tied to the whole. Destroy the `Car` and its `Engine` goes with it. In C++ this is often a member stored by value, like the owned `Paypal` in [Lecture 2](Lecture%202%20-%20Encapsulation%20and%20Coupling.md).

You will also see **aggregation**, drawn with a hollow diamond. It is a weaker "has-a" where the part can exist on its own, like an object passed in by reference.

### Example: Online Shopping

![OnlineShoppingClassDiagram](assets/OnlineShoppingClassDiagram.png)

Hollow triangles point from Customer and Administrator up to User, and each filled diamond sits on the class that owns the other.

- **Inheritance:** Customer and Administrator are both kinds of User. Each inherits `userId`, `password`, `loginStatus`, `registerDate`, and `verifyLogin()`, and adds its own members.
- **Composition:** Customer owns Shopping Cart and Orders. Orders in turn owns Shipping Info and Order Details.
- **Multiplicity:** the numbers at the ends of the lines say how many objects take part. One Customer has zero or more (`0..*`) shopping carts and zero or more orders. Each order has exactly one Shipping Info and one Order Details.
- **Label:** "has a" names the relationship between Orders and Order Details.

This diagram is a little loose in places. `+calcPrice` is missing its parentheses, and the attributes of Order Details have no visibility symbol. When you draw your own, include both.

### Multiplicity

**Multiplicity** says how many instances of one class can be linked to one instance of the other. Read the number at the far end: the value next to B tells you how many Bs go with a single A.

| Notation | Meaning |
| --- | --- |
| `1` | Exactly one |
| `0..1` | Zero or one (optional) |
| `*` or `0..*` | Zero or more |
| `1..*` | One or more |
| `2..5` | Between two and five |

![UmlMultiplicityExamples](assets/UmlMultiplicityExamples.png)

Each row reads in both directions. In the third row, the `*` beside B means one A has zero or more Bs, and the `1` beside A means each B has exactly one A.

The open arrowheads show **navigability**, meaning which side knows about the other. Arrows on both ends mean each class can reach the other. A single arrow from A to B, as in the last row, means A knows about B and B knows nothing about A. In C++, A would hold something like a `vector<B*>` and B would have no reference back.

The first row treats an unlabeled line as one-to-one. Strictly, UML leaves a missing multiplicity unspecified, so writing the `1`s is safer.

### Refining a Class Diagram

Design iteratively and expect to revise the diagram several times. Keep it from getting overcomplicated, and make sure each class represents one clear, distinct concept.

## Sequence Diagrams

A **sequence diagram** shows the flow of messages (method calls) between objects during one particular scenario or use case. Time runs from top to bottom, so reading downward gives the order of events. Use case diagrams say what the system offers, and sequence diagrams complement them by modeling the dynamic behavior of the objects that carry it out.

### Notation

| Element | Meaning | Drawn as |
| --- | --- | --- |
| **Actor** | External entity interacting with the system | Stick figure |
| **Object / participant** | An entity or object involved in the interaction | Box at the top |
| **Lifeline** | The participant's existence over time | Vertical line hanging below the box |
| **Message** | Communication from one participant to another | Solid horizontal arrow with a label |
| **Reply** | The result sent back to the caller | Dashed horizontal arrow |
| **Combined fragment** | Control flow around a group of messages | Frame with a tag in its top-left corner |
| **Guard** | The condition under which a section runs | Text in square brackets, like `[If PIN is valid]` |

The common fragment tags are:

- `alt` for alternatives, like if/else. A dashed horizontal line separates the branches, and only one branch runs.
- `opt` for an optional section, like an if with no else.
- `loop` for repetition.

### Example: ATM Withdrawal

![AtmWithdrawalSequenceDiagram|450](assets/AtmWithdrawalSequenceDiagram.png)

Three `alt` frames are nested inside each other. The success path runs down the upper branch of every frame, and each failure branch ends with the card being ejected.

The four participants are the User actor and the `ATM`, `BankServer`, and `BankAccount` objects. The copies at the bottom just repeat the names. On the successful path:

1. User sends "Insert Card" to `ATM`, which sends "Verify Card" to `BankServer`.
2. In the `[If card is valid]` branch, `BankServer` replies "Card OK."
3. `ATM` requests a PIN, User enters it, and `ATM` asks `BankServer` to verify it.
4. In the `[If PIN is valid]` branch, `BankServer` replies "PIN OK."
5. `ATM` requests an amount, User enters it, and `ATM` sends "Start Transaction."
6. `BankServer` delegates the check by asking `BankAccount` "Sufficient Funds?"
7. In the `[If funds are sufficient]` branch, `BankAccount` replies "Funds OK," `BankServer` tells `ATM` "Withdraw Amount," `ATM` dispenses cash, and `BankServer` reports "Transaction Successful."

Each `alt` has a matching failure branch: `[Card Invalid]`, `[PIN Invalid]`, and `[Insufficient funds]`. In every one, a failure reply comes back and `ATM` ejects the card. Because the frames are nested, a bad card skips everything inside the PIN and funds checks.

### Modeling Guidelines

- Favor clarity over completeness. Show the messages that matter for the scenario.
- Design iteratively.
- Avoid putting too many classes in one diagram.
- Avoid more detail than your audience needs.
