# Lecture 10 - Prototype Pattern

The **Prototype pattern** is a creational design pattern that creates new objects by **cloning** existing ones. It is useful when you need several instances of a complex object that differ only slightly, and building each one from scratch would take a lot of work.

Think of a template document. To write the next letter, you copy the template and change the name and date. The template is the prototype, and each letter is a modified clone.

## The Problem

Suppose you already have a fully configured object and want another one like it. The naive options both have problems:

- **Rebuild it from scratch.** You repeat all the setup work, which costs time and duplicates code.
- **Copy its fields from the outside.** The client has to know the object's concrete class and reach its private data. If all you hold is a base-class pointer such as `Shape*`, you don't even know which constructor to call.

Prototype moves the copying into the object itself. The object knows its own class and can reach its own private fields, so the client only has to ask for a copy.

## Structure of the Prototype Pattern

You start with a base class that declares a `clone()` method. `clone()` is responsible for copying the object, and each subclass implements it in its own way to handle any specific cloning needs.

| Participant | Role | In the example below |
| --- | --- | --- |
| Prototype | Declares the `clone()` method | `Shape` |
| Concrete prototype | Implements `clone()` to return a copy of itself | `Circle`, `Rectangle` |
| Client | Creates new objects by asking a prototype to clone itself | `main()` |

```text
                  +-------------------------+
         Client ->|          Shape          |
                  +-------------------------+
                  | + clone() const: Shape* |
                  | + draw() const: void    |
                  +-------------------------+
                               ^
                               |
               +---------------+---------------+
               |                               |
   +-------------------------+     +-------------------------+
   |         Circle          |     |        Rectangle        |
   +-------------------------+     +-------------------------+
   | - radius: float         |     | - width, height: float  |
   | + clone():              |     | + clone():              |
   |   new Circle(*this)     |     |   new Rectangle(*this)  |
   +-------------------------+     +-------------------------+
```

## Cloning Shapes

The goal is to create two shapes that can be cloned and drawn.

### Prototype Interface

`clone()` returns a raw `Shape*`, so the caller gets a copy without knowing its concrete type. It is `const` because cloning leaves the original unchanged. The virtual destructor lets the client `delete` through a `Shape*`.

```cpp
#include <iostream>

class Shape {
public:
    virtual ~Shape() {}
    virtual Shape* clone() const = 0;
    virtual void draw() const = 0;
};
```

### Concrete Prototypes

Each subclass implements `clone()` with `new ConcreteType(*this)`. That expression calls the class's copy constructor, which the compiler generates here, and returns the new object on the heap.

```cpp
class Circle : public Shape {
public:
    Circle(float radius) : radius(radius) {}

    Shape* clone() const override {
        return new Circle(*this);
    }

    void draw() const override {
        std::cout << "Drawing Circle with radius " << radius << "\n";
    }

private:
    float radius;
};

class Rectangle : public Shape {
public:
    Rectangle(float width, float height) : width(width), height(height) {}

    Shape* clone() const override {
        return new Rectangle(*this);
    }

    void draw() const override {
        std::cout << "Drawing Rectangle with width " << width << " and height " << height << "\n";
    }

private:
    float width, height;
};
```

### Client

```cpp
int main() {
    Shape* originalCircle = new Circle(5.0);
    Shape* originalRectangle = new Rectangle(3.0, 4.0);

    Shape* clonedCircle = originalCircle->clone();
    Shape* clonedRectangle = originalRectangle->clone();

    originalCircle->draw();
    clonedCircle->draw();
    originalRectangle->draw();
    clonedRectangle->draw();

    delete originalCircle;
    delete originalRectangle;
    delete clonedCircle;
    delete clonedRectangle;

    return 0;
}
```

```text
Drawing Circle with radius 5
Drawing Circle with radius 5
Drawing Rectangle with width 3 and height 4
Drawing Rectangle with width 3 and height 4
```

Here is what happens on `originalCircle->clone()`:

1. The client calls `clone()` through a `Shape*`.
2. Virtual dispatch runs `Circle::clone()`.
3. `new Circle(*this)` copies the circle, including its private `radius`.
4. The client receives a `Shape*` to a separate object with the same state, and now owns it.

This works because the decision about which class to create is made inside the object. For that reason `clone()` is sometimes called a virtual constructor.

## Modifying Cloned Objects

An identical copy is rarely the end goal. Usually you change a few properties of the clone. **Setters** do that: they update private properties in a controlled way, which preserves encapsulation and data integrity.

The setter has to be declared on the interface, because the client only holds a `Shape*`. A `setRadius()` that exists only on `Circle` would not be callable through that pointer. This version adds a shared `setDimension()` and switches to `int` dimensions.

```cpp
class Shape {
public:
    virtual ~Shape() {}
    virtual Shape* clone() const = 0;
    virtual void draw() const = 0;
    virtual void setDimension(int newDimension) = 0;
};
```

Each shape decides what "dimension" means for it:

```cpp
class Circle : public Shape {
private:
    int radius;

public:
    Circle(int r) : radius(r) {}

    Shape* clone() const override { return new Circle(*this); }

    void draw() const override {
        std::cout << "Drawing a Circle with radius " << radius << std::endl;
    }

    void setDimension(int newRadius) override { radius = newRadius; }
};

class Square : public Shape {
private:
    int side;

public:
    Square(int s) : side(s) {}

    Shape* clone() const override { return new Square(*this); }

    void draw() const override {
        std::cout << "Drawing a Square with side " << side << std::endl;
    }

    void setDimension(int newSide) override { side = newSide; }
};
```

The client clones first and then modifies only the clones:

```cpp
int main() {
    Shape* originalCircle = new Circle(5);
    Shape* originalSquare = new Square(4);

    originalCircle->draw();
    originalSquare->draw();

    Shape* clonedCircle = originalCircle->clone();
    Shape* clonedSquare = originalSquare->clone();

    clonedCircle->setDimension(10);   // changes the clone's radius
    clonedSquare->setDimension(8);    // changes the clone's side

    clonedCircle->draw();
    clonedSquare->draw();

    delete originalCircle;
    delete originalSquare;
    delete clonedCircle;
    delete clonedSquare;

    return 0;
}
```

```text
Drawing a Circle with radius 5
Drawing a Square with side 4
Drawing a Circle with radius 10
Drawing a Square with side 8
```

The originals still have radius 5 and side 4, since each clone is its own object.

## Duplicating with Copy Constructors

A **copy constructor** can duplicate an object without the Prototype pattern. It takes a `const` reference to another object of the same class and copies its state.

```cpp
class Shape {
public:
    virtual ~Shape() {}
    virtual void draw() const = 0;
};

class Circle : public Shape {
private:
    int radius;

public:
    Circle(int r) : radius(r) {}
    Circle(const Circle& other) : radius(other.radius) {}   // copy constructor

    void setRadius(int r) { radius = r; }

    void draw() const override {
        std::cout << "Drawing Circle with radius " << radius << std::endl;
    }
};

int main() {
    Circle original(5);
    Circle copy = original;   // calls the copy constructor
    copy.setRadius(10);

    original.draw();
    copy.draw();

    return 0;
}
```

```text
Drawing Circle with radius 5
Drawing Circle with radius 10
```

This is simpler, but the caller has to name `Circle`. Constructors can't be virtual, so given only a `Shape* s` you can't write `new Shape(*s)`, because `Shape` is abstract. If `Shape` were concrete, that line would compile and copy only the `Shape` part, which is called **object slicing**. The Prototype pattern keeps the copy constructor and wraps it in a virtual `clone()` so the right one gets called.

## Object Pooling

An **object pool** manages a set of pre-initialized, reusable objects. A client **borrows** an object when it needs one and **returns** it when done, which makes the same object available for reuse.

Pooling pays off when creating and destroying objects is expensive in time or resources, as with database connections or large data objects. A database connection pool keeps a limited number of active connections, so the program avoids opening and closing one for every request.

In this example the pooled object is a `Circle` that announces when it is constructed:

```cpp
#include <iostream>
#include <vector>

class Circle {
public:
    Circle(float radius = 1.0) : radius(radius) {
        std::cout << "Creating Circle with radius: " << radius << "\n";
    }

    void setRadius(float newRadius) { radius = newRadius; }

    void draw() const {
        std::cout << "Drawing Circle with radius " << radius << "\n";
    }

private:
    float radius;
};
```

The pool stores idle circles in a `vector`:

```cpp
class CirclePool {
public:
    ~CirclePool() {
        for (Circle* circle : pool) {
            delete circle;
        }
    }

    Circle* borrowCircle(float radius) {
        if (!pool.empty()) {
            Circle* circle = pool.back();
            pool.pop_back();            // take it out of the pool
            circle->setRadius(radius);  // reset it for the new user
            return circle;
        } else {
            return new Circle(radius);  // none available, so create one
        }
    }

    void returnCircle(Circle* circle) {
        pool.push_back(circle);
    }

private:
    std::vector<Circle*> pool;
};
```

1. The client calls `borrowCircle(radius)`.
2. If an idle circle is stored, the pool removes it, sets the requested radius, and hands it over.
3. If the pool is empty, it creates a new circle.
4. When finished, the client calls `returnCircle(circle)` to put it back in storage.

```cpp
int main() {
    CirclePool circlePool;

    Circle* circle1 = circlePool.borrowCircle(5.0);
    circle1->draw();

    Circle* circle2 = circlePool.borrowCircle(10.0);
    circle2->draw();

    circlePool.returnCircle(circle1);
    circlePool.returnCircle(circle2);

    Circle* circle3 = circlePool.borrowCircle(15.0);   // reuses a pooled circle
    circle3->draw();

    circlePool.returnCircle(circle3);

    return 0;   // the CirclePool destructor cleans up
}
```

```text
Creating Circle with radius: 5
Drawing Circle with radius 5
Creating Circle with radius: 10
Drawing Circle with radius 10
Drawing Circle with radius 15
```

Three circles were borrowed but only two were created. Since `borrowCircle` takes from the back of the vector, `circle3` is the same object as `circle2`, the last one returned.

This pool starts empty and grows on demand. Many real pools pre-create their objects and cap how many can exist.

## Comparing the Three Approaches

| Approach | What you get | Pros | Cons |
| --- | --- | --- | --- |
| Copy constructor | A new copy of a known concrete type | Efficient copying that preserves existing state | Limited flexibility; can be costly for objects with complex dependencies |
| Object pooling | An existing object, reused | Saves resources and reduces creation overhead | More complex code; memory leaks if poorly managed |
| Prototype | A new copy through a common interface | Flexible cloning of complex objects; avoids repeating expensive setup | Cloning gets complicated with deep copies and object dependencies |

In `CirclePool`, for instance, a circle that is never returned leaks, and returning the same circle twice leads to a double delete.

### Shallow and Deep Copies

A **shallow copy** copies each member as is, so a pointer member ends up pointing at the same data in both objects. A **deep copy** also duplicates the data behind the pointer. The compiler-generated copy constructor does a shallow copy.

> [!IMPORTANT]
> If a prototype owns heap memory through a raw pointer, `new Circle(*this)` with the default copy constructor leaves both objects sharing that memory. Write a copy constructor that allocates a separate copy, and provide a matching destructor and copy assignment operator.

### When to Use the Prototype Pattern

- Creating an object from scratch is expensive, and a configured instance already exists.
- You need many objects that differ only slightly from a base configuration.
- You need to copy objects when you only know their interface type.
- You want to add new variants at runtime by storing configured prototypes, which avoids a subclass for every variant.

### Comparison with Other Creational Patterns

| Pattern | How it creates objects |
| --- | --- |
| Prototype | Copies an existing instance, keeping its state |
| [Factory Method](Lecture%208%20-%20Singleton%20and%20Factory%20Patterns.md) | Calls a constructor for a fresh object, with subclasses deciding the type |
| [Abstract Factory](Lecture%208%20-%20Singleton%20and%20Factory%20Patterns.md) | Creates families of related fresh objects |
| [Builder](Lecture%209%20-%20Builder%20Pattern.md) | Assembles a fresh complex object step by step |

Prototype can stand in for a hierarchy of factory subclasses. You keep one configured prototype per product and clone whichever one you need.

## Combining Creational Design Patterns

Complex systems often need more than one strategy for creating objects, so creational patterns are frequently combined.

| Combination | How the work is split |
| --- | --- |
| Builder + Factory | The factory creates the parts and the builder assembles them |
| Abstract Factory + Prototype | The factory defines object families and cloning produces variations. Good for related products with subtle differences |
| Singleton + Factory Method or Abstract Factory | Singleton guarantees one instance while the factory keeps the instance type flexible |
| Factory Method + Builder | The factory selects a builder based on runtime context, giving varied configurations |
| Builder + Prototype | The prototype provides a base object and the builder customizes it in steps |

## Abstract Factory and Prototype

This combination fits when you need families of related objects and also slight variations or copies of each one.

Picture a UI library with a Dark theme and a Light theme. Each theme supplies its own family of components, such as buttons, textboxes, and dropdowns. Colors, sizes, and styles differ between themes, while the functionality stays the same.

- **Abstract Factory** defines the family of components for each theme.
- **Prototype** clones a base instance of each component so you can make variations without building from scratch.

### Component Interfaces

Each interface is both an abstract product for the factory and a prototype, since it declares `clone()`. The setters are on the interfaces so clones can be customized.

```cpp
#include <iostream>
#include <stdexcept>
#include <string>

class Button {
public:
    virtual Button* clone() const = 0;
    virtual void render() const = 0;
    virtual void setLabel(const std::string& newLabel) = 0;
    virtual ~Button() = default;
};

class Textbox {
public:
    virtual Textbox* clone() const = 0;
    virtual void render() const = 0;
    virtual void setPlaceholder(const std::string& newPlaceholder) = 0;
    virtual ~Textbox() = default;
};
```

### Concrete Components

```cpp
class DarkButton : public Button {
public:
    DarkButton() : label("Default Dark Button") {}

    Button* clone() const override {
        return new DarkButton(*this);
    }

    void render() const override {
        std::cout << "Rendering Dark Button with label: " << label << "\n";
    }

    void setLabel(const std::string& newLabel) override {
        label = newLabel;
    }

private:
    std::string label;
};
```

The other three components follow the same shape. Each `clone()` copies its own class, as in `return new LightButton(*this);`. The textboxes store a `placeholder` field and update it in `setPlaceholder()`.

| Class | Implements | Default text | `render()` prefix |
| --- | --- | --- | --- |
| `DarkButton` | `Button` | `Default Dark Button` | `Rendering Dark Button with label:` |
| `DarkTextbox` | `Textbox` | `Dark Theme Placeholder` | `Rendering Dark Textbox with placeholder:` |
| `LightButton` | `Button` | `Default Light Button` | `Rendering Light Button with label:` |
| `LightTextbox` | `Textbox` | `Light Theme Placeholder` | `Rendering Light Textbox with placeholder:` |

### Factories

```cpp
class ThemeFactory {
public:
    virtual Button* createButton() const = 0;
    virtual Textbox* createTextbox() const = 0;
    virtual ~ThemeFactory() = default;
};

class DarkThemeFactory : public ThemeFactory {
public:
    Button* createButton() const override { return new DarkButton(); }
    Textbox* createTextbox() const override { return new DarkTextbox(); }
};

class LightThemeFactory : public ThemeFactory {
public:
    Button* createButton() const override { return new LightButton(); }
    Textbox* createTextbox() const override { return new LightTextbox(); }
};

ThemeFactory* getThemeFactory(const std::string& themeType) {
    if (themeType == "dark") {
        return new DarkThemeFactory();
    } else if (themeType == "light") {
        return new LightThemeFactory();
    } else {
        throw std::invalid_argument("Unknown theme type");
    }
}
```

`getThemeFactory` is the only place that checks the theme name. Everything after it works through interfaces.

### Client

```cpp
int main() {
    std::string themeType = "dark";   // could come from user input or config
    ThemeFactory* themeFactory = getThemeFactory(themeType);

    // Abstract Factory: create the base components
    Button* baseButton = themeFactory->createButton();
    Textbox* baseTextbox = themeFactory->createTextbox();

    // Prototype: clone and customize
    Button* saveButton = baseButton->clone();
    saveButton->setLabel("Save");

    Button* cancelButton = baseButton->clone();
    cancelButton->setLabel("Cancel");

    Textbox* usernameTextbox = baseTextbox->clone();
    usernameTextbox->setPlaceholder("Enter Username");

    Textbox* passwordTextbox = baseTextbox->clone();
    passwordTextbox->setPlaceholder("Enter Password");

    saveButton->render();
    cancelButton->render();
    usernameTextbox->render();
    passwordTextbox->render();

    delete saveButton;
    delete cancelButton;
    delete usernameTextbox;
    delete passwordTextbox;
    delete baseButton;
    delete baseTextbox;
    delete themeFactory;

    return 0;
}
```

```text
Rendering Dark Button with label: Save
Rendering Dark Button with label: Cancel
Rendering Dark Textbox with placeholder: Enter Username
Rendering Dark Textbox with placeholder: Enter Password
```

The factory initializes one themed base object per component type. Cloning then produces variations, such as different text or a different icon, without repeating that initialization. Every clone automatically matches the theme, and switching the whole UI to the light theme takes one change to `themeType`.

## Factory and Builder

Combine Factory and Builder when:

- Complex objects need to be assembled step by step.
- The initial setup requires choosing among variants.
- Customization or optional features are needed after the base type is chosen.

In this scenario a car factory produces sedans, SUVs, and electric cars, and each car can take optional features. The system should choose the right car type, allow customization, and keep those concerns separate. The **factory** selects and creates the car type, and the **builder** then adds the features.

### Products

Every car owns an `Engine`, and each subclass picks its default engine.

```cpp
#include <iostream>
#include <string>

class Engine {
public:
    Engine(const std::string& type) : type(type) {}
    std::string getType() const { return type; }

private:
    std::string type;
};

class Car {
public:
    virtual void specifications() const = 0;
    virtual ~Car() { delete engine; }

protected:
    Engine* engine = nullptr;
};

class SUV : public Car {
public:
    SUV() { engine = new Engine("V6"); }

    void specifications() const override {
        std::cout << "SUV with engine type: " << engine->getType() << "\n";
    }
};
```

`Sedan` is the same with an `"I4"` engine and the prefix `Sedan with engine type:`. `ElectricCar` uses an `"Electric"` engine and the prefix `Electric car with engine type:`.

### Factory

```cpp
class CarFactory {
public:
    static Car* createCar(const std::string& type) {
        if (type == "Sedan") return new Sedan();
        else if (type == "SUV") return new SUV();
        else if (type == "Electric") return new ElectricCar();
        return nullptr;
    }
};
```

### Builder

The builder receives an already-created car and handles only the optional features. It uses the same `return *this` chaining as the [Builder pattern](Lecture%209%20-%20Builder%20Pattern.md) and takes ownership of the car.

```cpp
class CarBuilder {
public:
    CarBuilder(Car* car) : car(car) {}

    CarBuilder& addGPS() {
        gpsInstalled = true;
        return *this;
    }

    CarBuilder& addSunroof() {
        sunroofInstalled = true;
        return *this;
    }

    void showSpecifications() const {
        car->specifications();
        if (gpsInstalled) std::cout << "Feature: GPS\n";
        if (sunroofInstalled) std::cout << "Feature: Sunroof\n";
    }

    ~CarBuilder() { delete car; }

private:
    Car* car;
    bool gpsInstalled = false;
    bool sunroofInstalled = false;
};
```

### Client

```cpp
int main() {
    // Step 1: the factory selects and creates the car
    Car* chosenCar = CarFactory::createCar("SUV");

    // Step 2: the builder customizes it
    CarBuilder builder(chosenCar);
    builder.addGPS().addSunroof();

    builder.showSpecifications();

    return 0;   // ~CarBuilder deletes chosenCar
}
```

```text
SUV with engine type: V6
Feature: GPS
Feature: Sunroof
```

`CarFactory` produces the basic model and `CarBuilder` adds GPS or a sunroof to the customer's specification. A new car type touches only the factory side, and a new optional feature touches only the builder side.

This is a simplified builder. It keeps the features in its own fields and has no `build()` method, so the customized result stays inside the builder. A few things to watch for if you extend it:

- A fuller builder would store the features on `Car` and return the finished car from `build()`.
- `createCar` returns `nullptr` for an unknown type, so check the result when the type comes from user input.
- `Car` and `CarBuilder` own raw pointers. Copying either one would cause a double delete.
