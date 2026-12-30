# Lecture 11 - Decorator and Composite Patterns

Creational patterns like [Builder](Lecture%209%20-%20Builder%20Pattern.md) and [Prototype](Lecture%2010%20-%20Prototype%20Pattern.md) deal with how objects get made. **Structural design patterns** deal with how classes and objects fit together into larger structures. Two of them, Decorator and Composite, rely on the same trick: an object holds other objects that share its interface.

## Structural Design Patterns

| Pattern | What it does |
| --- | --- |
| [Adapter](Lecture%2013%20-%20Adapter%20and%20Bridge%20Patterns.md) | Converts one interface into another, compatible one |
| [Facade](Lecture%2012%20-%20Proxy%20and%20Facade%20Patterns.md) | Simplifies a complex subsystem behind one unified interface |
| [Bridge](Lecture%2013%20-%20Adapter%20and%20Bridge%20Patterns.md) | Separates an abstraction from its implementation |
| Composite | Treats individual objects and groups of objects uniformly |
| Decorator | Adds behavior to objects dynamically |
| [Flyweight](Lecture%2014%20-%20Flyweight%20Pattern.md) | Shares data to reduce memory usage |
| [Proxy](Lecture%2012%20-%20Proxy%20and%20Facade%20Patterns.md) | Stands in for another object to control access or add functionality |

## The Coffee Order Problem

Suppose you are building a customizable coffee order system. Every order starts with a base coffee. The customer can add milk, sugar, and other extras dynamically, in any order, and each addition updates the description and the cost.

| Item | Cost |
| --- | --- |
| Simple coffee | \$5.00 |
| Milk | +\$1.50 |
| Sugar | +\$0.50 |

A coffee with milk and sugar should come out as "Simple Coffee, Milk, Sugar" for \$7.00. Before getting to Decorator, look at four more obvious designs and where each one breaks down.

### Inheritance

The first attempt gives every combination its own subclass of `SimpleCoffee`.

```cpp
class Coffee {
public:
    virtual ~Coffee() {}
    virtual std::string getDescription() const = 0;
    virtual double getCost() const = 0;
};

class SimpleCoffee : public Coffee {
public:
    std::string getDescription() const override { return "Simple Coffee"; }
    double getCost() const override { return 5.0; }
};

class MilkCoffee : public SimpleCoffee {
public:
    std::string getDescription() const override {
        return SimpleCoffee::getDescription() + ", Milk";
    }
    double getCost() const override {
        return SimpleCoffee::getCost() + 1.5;
    }
};

class MilkAndSugarCoffee : public SimpleCoffee {
public:
    std::string getDescription() const override {
        return SimpleCoffee::getDescription() + ", Milk, Sugar";
    }
    double getCost() const override {
        return SimpleCoffee::getCost() + 2.0;
    }
};
```

`SugarCoffee` looks the same, adding `", Sugar"` and `0.5`. The client picks a class and prints it:

```cpp
MilkAndSugarCoffee milkSugar;
std::cout << milkSugar.getDescription() << " : $" << milkSugar.getCost() << "\n";
```

This falls apart quickly:

- **Class explosion.** Every combination needs its own subclass. With $n$ optional extras, there are up to $2^n$ combinations, and that ignores order and double portions.
- **Inflexible.** A new variation means writing new subclasses.
- **Limited composition.** The behavior is fixed at compile time, so you cannot add milk to an existing `SimpleCoffee` object.

### Mutator Methods on One Class

The next attempt composes the order inside a single class with one method per ingredient.

```cpp
class Coffee {
    std::string description = "Simple Coffee";
    double cost = 5.0;

public:
    void addMilk() {
        description += ", Milk";
        cost += 1.5;
    }
    void addSugar() {
        description += ", Sugar";
        cost += 0.5;
    }
    std::string getDescription() const { return description; }
    double getCost() const { return cost; }
};
```

The client calls `coffee.addMilk(); coffee.addSugar();` and gets the same \$7 coffee. Combinations are now chosen at runtime, but every ingredient lives inside `Coffee`:

- **Limited reusability.** Changing or adding behavior means editing the base class directly, and the milk logic is stuck inside `Coffee`.
- **Less flexible.** Once ingredients are folded into `description` and `cost`, it is hard to change that composition later, for example to take the milk back out.
- **Not scalable.** The class grows a new method for every ingredient.

### Switch Case or If-Else

A third attempt encodes each combination as an integer.

```cpp
class Coffee {
public:
    std::string getDescription(int type) {
        switch (type) {
            case 1: return "Simple Coffee";
            case 2: return "Simple Coffee, Milk";
            case 3: return "Simple Coffee, Sugar";
            case 4: return "Simple Coffee, Milk, Sugar";
            default: return "Unknown Coffee";
        }
    }

    double getCost(int type) {
        switch (type) {
            case 1: return 5.0;
            case 2: return 6.5;
            case 3: return 5.5;
            case 4: return 7.0;
            default: return 0.0;
        }
    }
};
```

Calling both methods with `type = 4` gives the milk and sugar coffee. This has the same combinatorial problem as inheritance, moved into `switch` statements:

- **Hard to maintain.** Each new combination means editing every `switch`, and the two switches must stay in sync.
- **Limited flexibility.** Only combinations listed ahead of time exist, so the client cannot assemble new ones at runtime.

### Builder-Style Chaining

The last attempt borrows method chaining from the Builder pattern. Each `add` method returns `*this`.

```cpp
class CoffeeBuilder {
    std::string description = "Simple Coffee";
    double cost = 5.0;

public:
    CoffeeBuilder& addMilk() {
        description += ", Milk";
        cost += 1.5;
        return *this;
    }
    CoffeeBuilder& addSugar() {
        description += ", Sugar";
        cost += 0.5;
        return *this;
    }
    std::string getDescription() const { return description; }
    double getCost() const { return cost; }
};
```

Now the client can write `coffee.addMilk().addSugar();`. The call site is nicer, but the structure is the same as the mutator version:

- **Limited scalability.** It works for a few additions and gets unmanageable as options pile up.
- **Limited extensibility.** New ingredients still require modifying the class.
- **Code duplication.** If a tea builder also needs milk and sugar, the same methods get copied there.

## Decorator Pattern

The **Decorator pattern** adds behavior to an object dynamically by wrapping it in another object. The wrapper implements the same interface as the object inside it, forwards calls to that object, and adds its own contribution. The original class is never modified, which makes Decorator a flexible alternative to subclassing.

Because a wrapper is also a `Coffee`, you can wrap a wrapper. Stacking wrappers is how combinations are built.

### Participants

| Role | Responsibility | In the coffee example |
| --- | --- | --- |
| Component | Declares the interface shared by the base object and all wrappers | `Coffee` |
| Concrete Component | The base object that receives extra behavior | `SimpleCoffee` |
| Base Decorator | Holds a reference to a wrapped component and forwards calls to it | `CoffeeDecorator` |
| Concrete Decorator | Adds a specific behavior on top of the forwarded call | `MilkDecorator`, `SugarDecorator` |

### Component and Concrete Component

The interface and the base coffee are the same as in the inheritance version. The virtual destructor matters here because objects will be deleted through a `Coffee*`.

```cpp
// Component interface
class Coffee {
public:
    virtual ~Coffee() {}
    virtual std::string getDescription() const = 0;
    virtual double getCost() const = 0;
};

// Concrete component
class SimpleCoffee : public Coffee {
public:
    std::string getDescription() const override {
        return "Simple Coffee";
    }
    double getCost() const override {
        return 5.0;
    }
};
```

### Base Decorator

`CoffeeDecorator` both **is a** `Coffee` and **has a** `Coffee`. The inheritance lets clients treat it like any coffee. The pointer lets it wrap any coffee, including another decorator.

```cpp
class CoffeeDecorator : public Coffee {
protected:
    Coffee* coffee;  // The wrapped object

public:
    CoffeeDecorator(Coffee* coffee) : coffee(coffee) {}

    ~CoffeeDecorator() {
        delete coffee;  // The decorator owns what it wraps
    }

    std::string getDescription() const override {
        return coffee->getDescription();
    }
    double getCost() const override {
        return coffee->getCost();
    }
};
```

By default it just forwards each call. The pointer is `protected` so that concrete decorators can reach the wrapped object.

### Concrete Decorators

Each concrete decorator asks the wrapped object for its answer and then adds its own part.

```cpp
class MilkDecorator : public CoffeeDecorator {
public:
    MilkDecorator(Coffee* coffee) : CoffeeDecorator(coffee) {}

    std::string getDescription() const override {
        return coffee->getDescription() + ", Milk";
    }
    double getCost() const override {
        return coffee->getCost() + 1.5;
    }
};

class SugarDecorator : public CoffeeDecorator {
public:
    SugarDecorator(Coffee* coffee) : CoffeeDecorator(coffee) {}

    std::string getDescription() const override {
        return coffee->getDescription() + ", Sugar";
    }
    double getCost() const override {
        return coffee->getCost() + 0.5;
    }
};
```

Compare `MilkDecorator::getCost()` with `MilkCoffee::getCost()` from the inheritance version. `SimpleCoffee::getCost()` is hardwired to one class. `coffee->getCost()` is a virtual call on whatever object happens to be inside. That one change is why no `MilkAndSugarCoffee` class is needed.

> [!IMPORTANT]
> Store the wrapped object as the interface type (`Coffee*`). If it were a `SimpleCoffee*`, a decorator could only wrap a plain coffee and stacking would be impossible.

### Using the Decorators

```cpp
int main() {
    Coffee* coffee = new SimpleCoffee();
    std::cout << coffee->getDescription() << " : $" << coffee->getCost() << "\n";

    coffee = new MilkDecorator(coffee);
    std::cout << coffee->getDescription() << " : $" << coffee->getCost() << "\n";

    coffee = new SugarDecorator(coffee);
    std::cout << coffee->getDescription() << " : $" << coffee->getCost() << "\n";

    // Deleting the outermost object recursively deletes the ones inside
    delete coffee;
    return 0;
}
```

```text
Simple Coffee : $5
Simple Coffee, Milk : $6.5
Simple Coffee, Milk, Sugar : $7
```

Overwriting `coffee` does not leak, because each new decorator takes ownership of the old object.

### How a Call Flows

After the last assignment the objects form a chain:

```text
coffee --> [SugarDecorator] --> [MilkDecorator] --> [SimpleCoffee]
```

The final `coffee->getCost()` runs like this:

1. `SugarDecorator::getCost()` calls `getCost()` on the `MilkDecorator` inside it.
2. `MilkDecorator::getCost()` calls `getCost()` on the `SimpleCoffee`.
3. `SimpleCoffee` returns `5.0`.
4. `MilkDecorator` adds `1.5` and returns `6.5`.
5. `SugarDecorator` adds `0.5` and returns `7.0`.

The description is built the same way, from the inside out, so the innermost decorator appears first in the string. `delete coffee` follows the same path down the chain.

Adding caramel now takes one new `CaramelDecorator` class, and it immediately works with every existing combination. Double milk is `new MilkDecorator(new MilkDecorator(coffee))`.

### Pros and Cons

| Pros | Cons |
| --- | --- |
| Features can be added or removed at runtime | Many small wrapped objects are harder to understand and debug |
| Follows the [open/closed principle](Lecture%206%20-%20SOLID%20Principles.md): new decorators extend behavior without editing existing classes | Order-sensitive: swapping two decorators can change the result |
| Decorators stack in any combination and order | Each extra layer adds a call, which costs some performance |
| Reusable, modular pieces reduce duplication | Deeply nested construction is verbose |
| Each decorator has a single responsibility | Ownership is tricky with raw pointers |
| | Every decorator must conform to the same interface |

On ordering: swapping milk and sugar gives "Simple Coffee, Sugar, Milk" at the same price. If one decorator applied a fixed discount and another a percentage discount, the order would change the price too.

On memory: `~CoffeeDecorator()` deletes the wrapped object, so every wrapped object must come from `new`, and copying a decorator would cause a double delete. In production code you would hold a `std::unique_ptr<Coffee>` instead of a raw pointer.

### When to Use Decorator

- You need to attach extra responsibilities to individual objects at runtime.
- The extras combine freely, and subclassing for each combination would explode.
- You want to extend an object's behavior without modifying its class, or subclassing it is impractical.

## Composite Pattern

The **Composite pattern** lets client code treat individual objects and groups of objects the same way. It is built for **part-whole hierarchies**, which are tree structures where a group can contain both single items and smaller groups.

A file system is the classic example. A folder can hold files and other folders, to any depth. If you ask for the size of something in that tree, you would like to make the same call whether it is a file or a folder.

### The Naive Approach

Without a shared interface, a folder keeps separate lists for files and subfolders, and every operation has to handle the two kinds separately.

```cpp
class Folder {
    std::string name;
    std::vector<File*> files;
    std::vector<Folder*> subfolders;

public:
    void showDetails(int indent) const {
        std::cout << "Folder: " << name << "\n";
        for (const File* f : files) {
            f->printFile(indent + 1);
        }
        for (const Folder* d : subfolders) {
            d->showDetails(indent + 1);
        }
    }
};
```

This has several problems:

- The client has to know which kind of object it is holding before it can call anything.
- Files and subfolders cannot be mixed in one ordered list.
- A new kind of entry, such as a shortcut, needs another list and another loop in every operation.

### Participants

| Role | Responsibility | In the file system example |
| --- | --- | --- |
| Component | Declares the operations common to leaves and composites | `FileSystemComponent` |
| Leaf | An end object with no children; does the work itself | `File` |
| Composite | Holds child components and delegates operations to them | `Folder` |
| Client | Works with every object through the component interface | `main()` |

The goal is a file system hierarchy where files and folders are handled uniformly, folders can contain other folders recursively, and the output is indented to show the structure.

### Step 1: Define the Component Interface

```cpp
class FileSystemComponent {
public:
    virtual ~FileSystemComponent() {}
    virtual void showDetails(int indent = 0) const = 0;
};

// Two spaces per level of indentation
void printIndent(int indent) {
    for (int i = 0; i < indent; ++i) {
        std::cout << "  ";
    }
}
```

### Step 2: Create the Leaf Class

A `File` just prints itself. This is where the recursion stops.

```cpp
class File : public FileSystemComponent {
private:
    std::string name;

public:
    File(const std::string& name) : name(name) {}

    void showDetails(int indent = 0) const override {
        printIndent(indent);
        std::cout << "File: " << name << "\n";
    }
};
```

### Step 3: Create the Composite Class

A `Folder` stores its children as `FileSystemComponent*`, so one vector holds both files and folders.

```cpp
class Folder : public FileSystemComponent {
private:
    std::string name;
    std::vector<FileSystemComponent*> children;

public:
    Folder(const std::string& name) : name(name) {}

    ~Folder() {
        for (auto* child : children) {
            delete child;
        }
    }

    void add(FileSystemComponent* component) {
        children.push_back(component);
    }

    void showDetails(int indent = 0) const override {
        printIndent(indent);
        std::cout << "Folder: " << name << "\n";

        for (const auto* child : children) {
            child->showDetails(indent + 1);
        }
    }
};
```

The single loop in `showDetails()` replaces the separate loops from the naive version. Virtual dispatch decides whether a child prints one line or walks a whole subtree.

Here `add()` exists only on `Folder`. That is why `main()` below keeps `Folder*` pointers while building the tree. Some versions of the pattern declare `add()` and `remove()` on the component interface instead, which makes the client code fully uniform but forces leaves to reject those calls.

### Step 4: Use the Composite

```cpp
int main() {
    File* file1 = new File("File1.txt");
    File* file2 = new File("File2.txt");
    File* file3 = new File("File3.txt");

    Folder* folder1 = new Folder("Folder1");
    Folder* folder2 = new Folder("Folder2");
    Folder* rootFolder = new Folder("Root");

    folder1->add(file1);
    folder2->add(file2);
    folder1->add(folder2);
    rootFolder->add(folder1);
    rootFolder->add(file3);

    std::cout << "File System Structure:\n";
    rootFolder->showDetails();

    // Deleting the root recursively deletes everything below it
    delete rootFolder;
    return 0;
}
```

```text
File System Structure:
Folder: Root
  Folder: Folder1
    File: File1.txt
    Folder: Folder2
      File: File2.txt
  File: File3.txt
```

### How a Call Flows

1. `rootFolder->showDetails()` uses the default `indent = 0` and prints `Folder: Root`.
2. It calls `showDetails(1)` on `Folder1`, which prints its name and then calls `showDetails(2)` on its children.
3. `File1.txt` prints and returns. `Folder2` prints and calls `showDetails(3)` on `File2.txt`.
4. Control returns up to `Root`, which calls `showDetails(1)` on `File3.txt`.

The traversal is depth-first, and children appear in the order they were added. The same shape works for any operation over the tree. For a total size, a file would return its own size and a folder would return the sum of its children's sizes.

As with the decorators, each folder owns its children. Adding the same object to two folders would delete it twice.

### When to Use Composite

Use Composite when the data is naturally a tree and clients should be able to ignore whether they are dealing with one item or a group.

| Domain | Composite | Leaf |
| --- | --- | --- |
| GUI hierarchies | Windows and panels | Buttons and other widgets |
| File systems | Folders | Files |
| Menus | Menus and submenus | Menu items |
| Organizations | Departments and sub-departments | Employees |

### Pros and Cons

| Pros | Cons |
| --- | --- |
| Individual objects and groups are treated uniformly | Deep hierarchies can make the code more complex |
| New leaf and composite objects are easy to add or remove | Recursing over every node of a large structure can be slow |
| Client code is simpler because it uses one consistent interface | Overusing it on simple data adds unnecessary complexity |

## Composite vs Decorator

The two patterns have nearly identical class diagrams. In both, a class inherits from an interface and also holds objects of that interface. They differ in intent and in how many objects are held.

| | Decorator | Composite |
| --- | --- | --- |
| Purpose | Adds behavior dynamically | Manages tree hierarchies |
| Focus | An individual object | Groups and leaves handled uniformly |
| Structure | One chain of wrappers, seen by the client as a single object | A branching, nested tree |
| Objects held | Exactly one wrapped component | Any number of children |
| What the operation does | Extends the functionality of the wrapped object | Combines the results of its parts into a whole |

The two also work together. A decorator can wrap any node of a composite tree, since both share the same component interface.

[Proxy](Lecture%2012%20-%20Proxy%20and%20Facade%20Patterns.md) has the same structure as Decorator too. A proxy controls access to the object and often manages its lifetime, while a decorator adds behavior and is meant to be stacked by the client. [Adapter](Lecture%2013%20-%20Adapter%20and%20Bridge%20Patterns.md) also wraps an object, but it exposes a different interface from the one it wraps.
