# Lecture 9 - Builder Pattern

The **Builder pattern** is a creational design pattern for constructing complex objects step by step. It helps when an object has many possible configurations or many optional parameters, where a single constructor call gets awkward.

The core idea is to **separate the construction of an object from its representation**. One class holds the finished object, and a separate builder class holds the steps that put it together. That gives you more control over the construction process and makes complex or customizable objects easier to create. Because the steps live behind an interface, the same construction process can also produce different representations.

## Structure of the Builder Pattern

![BuilderPatternClassDiagram](assets/BuilderPatternClassDiagram.png)

The director only talks to the abstract `Builder`, and only `ConcreteBuilder` knows about the `Product` it is assembling. The hollow diamond marks aggregation: the director uses a builder without owning it. (Diagram from [oodesign.com](https://www.oodesign.com/builder-pattern).)

To implement the pattern:

1. Define the **product**, the class you want to create.
2. Create the **builder** interface or abstract class, which outlines the steps needed to create the product.
3. Implement one or more **concrete builders**. Each one implements the steps for a specific variation of the product.
4. Optionally add a **director**, which manages the construction process and makes sure every part is built in the correct order.
5. Use the builder to create the object.

| Participant | Role | In the diagram |
| --- | --- | --- |
| Product | The complex object being built | `Product` |
| Builder | Declares the construction steps | `buildPart()` |
| Concrete builder | Carries out the steps, keeps the product in progress, and hands back the result | `buildPart()`, `getResult()` |
| Director (optional) | Decides which steps run and in what order | `construct(builder)` |
| Client | Picks a concrete builder, starts construction, and collects the result | Outside the diagram |

The flow in the diagram is:

1. The client creates a `ConcreteBuilder`.
2. The client calls `construct(builder)` on the `Director`.
3. The director calls `buildPart()` for every part of the structure, as the yellow note says.
4. The client calls `getResult()` on the concrete builder to get the finished `Product`.

`getResult()` sits on the concrete builder in this classic version, because different concrete builders may produce unrelated product types. The C++ example below moves that method onto the interface as `build()`, since every builder there returns a `Car`.

## Building Cars Without a Builder

Suppose you need a flexible system for constructing cars with varying engine types, seat counts, and colors, including preset types such as sports cars and family cars.

The straightforward approach gives `Car` a constructor with default values and a setter for each property:

```cpp
class Car {
private:
    string engine;
    int seats;
    string color;

public:
    Car(const string& engineType = "", int seatCount = 0, const string& carColor = "")
        : engine(engineType), seats(seatCount), color(carColor) {}

    void setEngine(const string& engineType) { engine = engineType; }
    void setSeats(int seatCount) { seats = seatCount; }
    void setColor(const string& carColor) { color = carColor; }

    void show() const {
        cout << "Car with " << engine << " engine, " << seats << " seats, color " << color << endl;
    }
};
```

Each preset type then gets its own helper function that sets the properties by hand:

```cpp
Car createSportsCar() {
    Car car;
    car.setEngine("V8");
    car.setSeats(2);
    car.setColor("Red");
    return car;
}

Car createFamilyCar() {
    Car car;
    car.setEngine("V6");
    car.setSeats(5);
    car.setColor("Blue");
    return car;
}
```

`main()` calls these helpers directly:

```cpp
Car sportsCar = createSportsCar();
sportsCar.show();   // Car with V8 engine, 2 seats, color Red

Car familyCar = createFamilyCar();
familyCar.show();   // Car with V6 engine, 5 seats, color Blue
```

This works for two cars with three properties, but it scales badly:

- **Limited flexibility.** Every new configuration needs another helper function or direct changes to existing code.
- **Maintenance complexity.** The helpers pile up and bloat the code as configurations increase.
- **No incremental setup.** There is no dedicated step-by-step construction process, so complex setups are harder to manage. The public setters also leave a `Car` open to changes, and possibly half-configured, after it has been handed out.

## Telescoping Constructors

**Telescoping constructors** are a set of overloaded constructors where each one adds another parameter. They offer flexible initialization for complex objects. In the classic form, each constructor calls a more detailed one and fills in defaults for the missing parameters. The version below sets the fields directly in each constructor, which has the same effect:

```cpp
class Car {
private:
    string engine;
    int seats;
    string color;

public:
    Car() : engine(""), seats(0), color("") {}

    Car(const string& engineType) : engine(engineType), seats(0), color("") {}

    Car(const string& engineType, int seatCount)
        : engine(engineType), seats(seatCount), color("") {}

    Car(const string& engineType, int seatCount, const string& carColor)
        : engine(engineType), seats(seatCount), color(carColor) {}

    void show() const {
        cout << "Car with " << engine << " engine, " << seats << " seats, color " << color << endl;
    }
};
```

To chain them in C++, use a delegating constructor, for example `Car() : Car("") {}` and `Car(const string& e) : Car(e, 0) {}`.

The caller picks a constructor by the number of arguments it passes:

```cpp
Car basicCar;
basicCar.show();

Car engineOnlyCar("V6");
engineOnlyCar.show();

Car engineSeatsCar("V8", 2);
engineSeatsCar.show();

Car fullyConfiguredCar("V8", 2, "Red");
fullyConfiguredCar.show();
```

```text
Car with  engine, 0 seats, color 
Car with V6 engine, 0 seats, color 
Car with V8 engine, 2 seats, color 
Car with V8 engine, 2 seats, color Red
```

Advantages:

- It is simple and works well when there are only a few parameters.
- Initialization is direct, with no setters or helper functions.

Disadvantages:

- It is hard to maintain, because more parameters lead to many constructors.
- It is error-prone. `Car("Red", 2, "V8")` compiles and quietly swaps the engine and the color.
- It is not self-documenting, since the call doesn't show which value sets which property.

The order of the parameters is also fixed. To set only the color, you still have to pass an engine and a seat count.

## Builder Pattern with Pointers

Now the same car system is rebuilt with the full Builder structure.

### Product

`Car` holds the attributes and a `show()` method. Its fields are public here to keep the example short.

```cpp
#include <iostream>
#include <string>
using namespace std;

class Car {
public:
    string engine;
    int seats;
    string color;

    void show() {
        cout << "Car with " << engine << " engine, " << seats << " seats, color " << color << endl;
    }
};
```

### Builder Interface

`CarBuilder` declares one virtual method for setting each part of the car, plus `build()` to retrieve the finished object. Each setter returns a `CarBuilder*` so that calls can be chained. The virtual destructor makes `delete` through a `CarBuilder*` safe.

```cpp
class CarBuilder {
public:
    virtual CarBuilder* setEngine(const string& engineType) = 0;
    virtual CarBuilder* setSeats(int numberOfSeats) = 0;
    virtual CarBuilder* setColor(const string& carColor) = 0;
    virtual Car* build() = 0;
    virtual ~CarBuilder() = default;
};
```

### Concrete Builder

`ConcreteCarBuilder` keeps the `Car` it is working on. Each setter updates that car and returns `this`, the builder itself.

```cpp
class ConcreteCarBuilder : public CarBuilder {
private:
    Car* car;

public:
    ConcreteCarBuilder() {
        car = new Car();
    }

    ~ConcreteCarBuilder() override {
        delete car;   // free the unused car that was never built
    }

    CarBuilder* setEngine(const string& engineType) override {
        car->engine = engineType;
        return this;
    }

    CarBuilder* setSeats(int numberOfSeats) override {
        car->seats = numberOfSeats;
        return this;
    }

    CarBuilder* setColor(const string& carColor) override {
        car->color = carColor;
        return this;
    }

    Car* build() override {
        Car* result = car;
        car = new Car();   // start fresh for the next car
        return result;
    }
};
```

> [!WARNING]
> A reusable builder must hand out a different object on each `build()`. If `build()` is just `return car;`, every caller gets a pointer to the same `Car`. Later builds overwrite earlier cars, and deleting all three pointers is a double free. The reset in `build()` and the destructor above prevent that.

`ConcreteCarBuilder` has a **dependency** on `Car`: it needs `Car` to produce its result. Once `build()` returns, the caller owns that car and is responsible for deleting it.

### Director

`CarDirector` defines a method for each preset car type and uses the builder to apply that configuration.

```cpp
class CarDirector {
private:
    CarBuilder* builder;

public:
    CarDirector(CarBuilder* builder) : builder(builder) {}

    Car* constructSportsCar() {
        return builder->setEngine("V8")->setSeats(2)->setColor("Red")->build();
    }

    Car* constructFamilyCar() {
        return builder->setEngine("V6")->setSeats(5)->setColor("Blue")->build();
    }
};
```

The relationship between the director and the builder is **aggregation**. The builder is created and managed outside the director, which only borrows it for construction. That is why `CarDirector` never deletes `builder`. Passing the builder in through the constructor is also [dependency injection](Lecture%207%20-%20Dependency%20Injection.md).

### Client

The client first drives the builder directly to make a custom car, then uses the director for the preset types.

```cpp
int main() {
    // Using the builder directly
    CarBuilder* builder = new ConcreteCarBuilder();
    Car* customCar = builder->setEngine("Electric")->setSeats(4)->setColor("Green")->build();
    customCar->show();

    // Using the director to create predefined types
    CarDirector director(builder);
    Car* sportsCar = director.constructSportsCar();
    sportsCar->show();

    Car* familyCar = director.constructFamilyCar();
    familyCar->show();

    delete builder;
    delete customCar;
    delete sportsCar;
    delete familyCar;

    return 0;
}
```

```text
Car with Electric engine, 4 seats, color Green
Car with V8 engine, 2 seats, color Red
Car with V6 engine, 5 seats, color Blue
```

### Why the Refactoring Works

- Each value is attached to a named method, so `setEngine("V8")->setSeats(2)` says exactly what each value means, and the calls can come in any order.
- A one-off custom car needs no new helper function. The client calls the steps it wants.
- Construction logic is out of `Car`, which follows the [single responsibility principle](Lecture%206%20-%20SOLID%20Principles.md).
- The director depends only on the `CarBuilder` interface. You can add another concrete builder, say one that applies different defaults or restrictions, and pass it to the same director without editing it.

## Builder Pattern without Pointers

When there is only one way to build the product, a single concrete builder class that stores the product by value is often enough.

### Method Chaining

**Method chaining** means calling several methods on the same instance in one statement. Without pointers it still works if each method returns a reference to the current object. `this` is a pointer, so `*this` is the object itself, and a return type of `CarBuilder&` passes it back without copying. The next method in the chain is then called on that same builder.

Keep the `&` in the return type. With a plain `CarBuilder` return type, each call would return a copy, and later calls in the chain would modify that temporary copy.

### Code

The product is the same `Car` as before, with `show()` marked `const`. The builder holds a `Car` directly and returns a copy of it from `build()`.

```cpp
class CarBuilder {
private:
    Car car;   // directly holds an instance of Car

public:
    CarBuilder& setEngine(const string& engineType) {
        car.engine = engineType;
        return *this;
    }

    CarBuilder& setSeats(int seatCount) {
        car.seats = seatCount;
        return *this;
    }

    CarBuilder& setColor(const string& carColor) {
        car.color = carColor;
        return *this;
    }

    Car build() const {
        return car;   // returns a copy of the constructed Car
    }
};
```

Because `build()` returns a copy, each car is independent. The builder does keep its old values, though, so any field you skip on the next build carries over from the previous car.

The director still never touches the `Car` directly. It calls the builder's methods, and those configure the car.

```cpp
class CarDirector {
private:
    CarBuilder builder;   // holds its own copy of the builder

public:
    CarDirector(const CarBuilder& builder) : builder(builder) {}

    Car constructSportsCar() {
        return builder.setEngine("V8").setSeats(2).setColor("Red").build();
    }

    Car constructFamilyCar() {
        return builder.setEngine("V6").setSeats(5).setColor("Blue").build();
    }
};
```

The constructor accepts a reference, but the member `CarBuilder builder` is stored by value, so the director works on its own copy. To share the caller's builder, as the pointer version does, declare the member as `CarBuilder& builder` and take a non-const `CarBuilder&` in the constructor.

```cpp
int main() {
    CarBuilder builder;

    Car customCar = builder.setEngine("Electric").setSeats(4).setColor("Green").build();
    customCar.show();

    CarDirector director(builder);
    Car sportsCar = director.constructSportsCar();
    sportsCar.show();

    Car familyCar = director.constructFamilyCar();
    familyCar.show();

    return 0;
}
```

```text
Car with Electric engine, 4 seats, color Green
Car with V8 engine, 2 seats, color Red
Car with V6 engine, 5 seats, color Blue
```

### Comparing the Two Versions

| | With pointers | Without pointers |
| --- | --- | --- |
| Builder classes | Abstract `CarBuilder` and `ConcreteCarBuilder` | One concrete `CarBuilder` |
| Stored product | `Car* car` | `Car car` |
| Chaining | Returns `this` as `CarBuilder*`, chained with `->` | Returns `*this` as `CarBuilder&`, chained with `.` |
| `build()` returns | `Car*` | `Car` by value |
| Director's builder | Pointer to the caller's builder | Its own copy |
| Swappable builders | Yes, through the interface | No |
| Cleanup | Caller must `delete` | Automatic |

## Pros and Cons

Pros:

- **Flexibility.** It suits complex, step-by-step construction.
- **Readability.** Chained methods name each setting.
- **Encapsulation.** Complex creation logic is hidden from the client.
- **Immutability.** Objects come out fully configured, so they don't need setters afterward.

Cons:

- **Complexity.** The pattern adds classes.
- **Memory overhead.** The builder stores its own instance of the product.
- **Overkill for simple objects.** The extra structure buys nothing there.

The immutability benefit is something the pattern enables. The `Car` in these examples still has public fields. In a stricter design you would make them private, give the builder access (for example with `friend class CarBuilder`), and expose only getters, so the product can't change after `build()`.

## When to Use the Builder Pattern

Use it when:

- An object has many parameters, especially optional ones, and constructors are starting to telescope.
- Construction takes several steps, or the steps must happen in a certain order.
- You want the same construction process to produce different representations.
- The finished object should be immutable, but assembling it takes several steps.

For an object with two or three required fields, a plain constructor is simpler.

## Comparison with Other Creational Patterns

| Pattern | What it focuses on | How you get the object |
| --- | --- | --- |
| [Factory Method](Lecture%208%20-%20Singleton%20and%20Factory%20Patterns.md) | Choosing which subclass to instantiate | One call returns a finished object |
| [Abstract Factory](Lecture%208%20-%20Singleton%20and%20Factory%20Patterns.md) | Creating families of related objects | One call per product, each returned immediately |
| Builder | Assembling one complex object | Several step calls, then a final `build()` |
| [Prototype](Lecture%2010%20-%20Prototype%20Pattern.md) | Copying an existing, configured object | One `clone()` call, then optional tweaks |

Builder and factories are often combined. A factory can choose the type of object and a builder can then customize it, which is covered in [Lecture 10](Lecture%2010%20-%20Prototype%20Pattern.md).
