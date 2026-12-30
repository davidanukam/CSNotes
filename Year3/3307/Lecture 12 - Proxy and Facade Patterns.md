# Lecture 12 - Proxy and Facade Patterns

Proxy and Facade are two more [structural design patterns](Lecture%2011%20-%20Decorator%20and%20Composite%20Patterns.md). Both put an object between the client and the code that does the real work. A proxy stands in for one object and controls access to it. A facade sits in front of a whole subsystem and makes it easier to use.

## Comparing Decorator, Composite, and Proxy

Decorator, Composite, and Proxy look very similar in UML. In all three, a class implements an interface and also holds a reference to an object behind that interface.

![DecoratorCompositeProxyUMLComparison](assets/DecoratorCompositeProxyUMLComparison.png)

From left to right: Decorator wraps one component and adds to it, Composite holds many children and delegates to all of them, and Proxy holds one service and decides whether a call reaches it.

| | Decorator | Composite | Proxy |
| --- | --- | --- | --- |
| Intent | Add behavior | Treat groups and items uniformly | Control access |
| What it holds | One component, through the interface | Many components, through the interface | One real service, often by its concrete type |
| Who creates the held object | The client | The client | Often the proxy itself |
| Typical shape | A chain of stacked wrappers | A tree | A single stand-in |

## Proxy Pattern

The **Proxy pattern** provides a placeholder or surrogate for another object in order to control access to it. The proxy has the same interface as the real object, so the client uses it as if it were the real thing. Before or after forwarding a call, the proxy can do extra work, or refuse the call entirely.

### Types of Proxy

| Type | What it does |
| --- | --- |
| Virtual proxy | Manages lazy initialization, creating an expensive object only when it is needed |
| Protection proxy | Controls access based on permissions |
| Remote proxy | Represents an object that lives on a different network or machine |
| Caching proxy | Stores results to improve performance |
| Logging proxy | Records interactions for debugging or monitoring |

The right-hand diagram above is a protection proxy. `Proxy` receives a `Service` in its constructor, and its `operation()` forwards the call only if `checkAccess()` succeeds.

### Participants

| Role | Responsibility | In the diagram | In the image example |
| --- | --- | --- | --- |
| Subject | Declares the shared interface | `ServiceInterface` | `Image` |
| Real Subject | Does the actual work or holds the data | `Service` | `RealImage` |
| Proxy | Controls access to the real subject and adds features like caching, logging, or access control | `Proxy` | `ProxyImage` |
| Client | Interacts with the proxy through the interface as if it were the real object | `Client` | `main()` |

### The Image Loading Problem

An image viewer loads high-resolution images from disk, and loading them is expensive. If the viewer creates every image object up front and each one loads in its constructor, startup is slow and memory is spent on images the user may never open.

There are two naive fixes:

- **Have the client delay creation.** Every piece of client code must remember to check whether the image exists and create it. That logic gets duplicated, and the client has no object to hold until the image is loaded.
- **Put the check inside the real image class.** This mixes loading policy into the class that renders images, and it is impossible if that class comes from a library you cannot edit.

A virtual proxy solves this. The client gets a cheap stand-in right away, and the real image is loaded only when it is first displayed.

### Subject and Real Subject

```cpp
// Subject interface
class Image {
public:
    virtual void display() const = 0;
    virtual ~Image() = default;
};

// Real subject
class RealImage : public Image {
private:
    std::string filename;

    void loadFromDisk() const {
        std::cout << "Loading image from disk: " << filename << std::endl;
    }

public:
    RealImage(const std::string& file) : filename(file) {
        loadFromDisk();  // Expensive work happens at construction
    }

    void display() const override {
        std::cout << "Displaying image: " << filename << std::endl;
    }
};
```

### Proxy

`ProxyImage` remembers the file name and starts with no real image.

```cpp
class ProxyImage : public Image {
private:
    std::string filename;
    mutable RealImage* realImage = nullptr;

public:
    ProxyImage(const std::string& file) : filename(file) {}

    ~ProxyImage() {
        delete realImage;
    }

    void display() const override {
        if (realImage == nullptr) {
            realImage = new RealImage(filename);  // Load on first use
        }
        realImage->display();
    }
};
```

> [!WARNING]
> A `const` member function cannot assign to an ordinary data member. Because `display()` is `const` and has to set `realImage`, that pointer must be declared `mutable` or the code will not compile. The other fix is to drop `const` from `display()` in all three classes.

`mutable` fits here because loading the image is an internal detail. From the client's point of view, displaying an image does not change it.

Notice that the proxy holds a `RealImage*` and creates the object itself. A decorator would hold the interface type and receive the object from the client.

### Client Code

```cpp
int main() {
    Image* image = new ProxyImage("high_resolution_photo.jpg");
    std::cout << "Image created, but not loaded from disk yet.\n";

    std::cout << "Now displaying the image:\n";
    image->display();  // Loads from disk here

    std::cout << "Displaying the image again:\n";
    image->display();  // Already loaded

    delete image;
    return 0;
}
```

```text
Image created, but not loaded from disk yet.
Now displaying the image:
Loading image from disk: high_resolution_photo.jpg
Displaying image: high_resolution_photo.jpg
Displaying the image again:
Displaying image: high_resolution_photo.jpg
```

### Lazy Initialization

**Lazy initialization** means postponing the creation of an object until it is actually needed.

1. Constructing `ProxyImage` only stores the file name. `realImage` is `nullptr`.
2. On the first `display()`, the proxy sees `nullptr` and creates the `RealImage`, whose constructor loads from disk. Then it forwards the call.
3. On later calls, `realImage` is set, so the proxy forwards immediately.
4. `delete image` runs `~ProxyImage()`, which deletes the real image. If the image was never displayed, `realImage` is still `nullptr`, and deleting a null pointer is safe.

The client only ever calls `display()` on an `Image*`, and `RealImage` did not change at all.

### Pros and Cons

| Pros | Cons |
| --- | --- |
| Controls the real object without the client knowing | Adds extra classes and a layer of indirection |
| Can manage the real object's lifetime | The first call to a virtual proxy is slower because loading happens then |
| Works even when the real object is not ready or available | A remote or caching proxy can hide costs and failures behind an ordinary-looking call |
| New proxies can be added without changing the real subject or the client | |

### When to Use Proxy

Use a proxy whenever you need a smarter stand-in for an object: to delay expensive creation, check permissions, reach an object on another machine, cache results, or log calls. C++ smart pointers such as `std::shared_ptr` are a familiar relative, since they act like a pointer while managing the object's lifetime.

## Facade Pattern

The **Facade pattern** provides a simplified interface to a complex subsystem, meaning a set of related classes and their interfaces. The facade wraps that subsystem and exposes a smaller, friendlier set of methods to the client.

Think of a universal remote for a home theater. You press "Play Movie" and the remote handles the TV, the speakers, and everything else. You deal only with the remote.

A facade simplifies interaction by:

- giving the client a single entry point,
- hiding the complexity and internal details of the subsystem, and
- decoupling the client from how the subsystem is implemented.

### Participants

| Role | Responsibility | In the home theater example |
| --- | --- | --- |
| Subsystem classes | Handle specific functions, often needing several steps or configuration | `DVDPlayer`, `Projector`, `SoundSystem`, `PopcornMachine` |
| Facade | Wraps the subsystem classes and offers easy methods that manage the complexity internally | `HomeTheaterFacade` |
| Client | Calls the facade's methods | `main()` |

### The Home Theater Problem

A home theater has a DVD player, a projector, a sound system, and a popcorn machine. Without a facade, the client has to operate each device itself to start a movie:

```cpp
popcornMachine.on();
popcornMachine.pop();
soundSystem.on();
soundSystem.setVolume(10);
projector.on();
projector.setInput("DVD");
dvdPlayer.on();
dvdPlayer.play("Inception");
```

Every client that wants to start a movie must know all four classes, the right order of calls, and the right settings. That sequence gets copied around, and any change to a device ripples into every client.

### Subsystem Classes

Each device is an independent class with its own small set of operations. None of them knows about the facade.

```cpp
class DVDPlayer {
public:
    void on() {
        std::cout << "DVD Player: On" << std::endl;
    }
    void play(const std::string& movie) {
        std::cout << "DVD Player: Playing movie " << movie << std::endl;
    }
};

class Projector {
public:
    void on() {
        std::cout << "Projector: On" << std::endl;
    }
    void setInput(const std::string& input) {
        std::cout << "Projector: Set input to " << input << std::endl;
    }
};

class SoundSystem {
public:
    void on() {
        std::cout << "Sound System: On" << std::endl;
    }
    void setVolume(int level) {
        std::cout << "Sound System: Set volume to " << level << std::endl;
    }
};

class PopcornMachine {
public:
    void on() {
        std::cout << "Popcorn Machine: On" << std::endl;
    }
    void pop() {
        std::cout << "Popcorn Machine: Popping popcorn!" << std::endl;
    }
};
```

### Facade Class

The facade keeps a pointer to each device and moves the whole startup sequence into one method.

```cpp
class HomeTheaterFacade {
private:
    DVDPlayer* dvdPlayer;
    Projector* projector;
    SoundSystem* soundSystem;
    PopcornMachine* popcornMachine;

public:
    HomeTheaterFacade(DVDPlayer* dvd, Projector* proj, SoundSystem* sound,
                      PopcornMachine* popcorn)
        : dvdPlayer(dvd), projector(proj), soundSystem(sound),
          popcornMachine(popcorn) {}

    void watchMovie(const std::string& movie) {
        std::cout << "Get ready to watch a movie..." << std::endl;
        popcornMachine->on();
        popcornMachine->pop();
        soundSystem->on();
        soundSystem->setVolume(10);
        projector->on();
        projector->setInput("DVD");
        dvdPlayer->on();
        dvdPlayer->play(movie);
    }

    void endMovie() {
        std::cout << "Shutting down the home theater..." << std::endl;
        // A real version would turn off every subsystem here
    }
};
```

There is no inheritance anywhere. A facade is pure composition: it holds the subsystem objects and offers its own new interface.

The devices are passed in through the constructor, which is [dependency injection](Lecture%207%20-%20Dependency%20Injection.md). The facade uses them without owning them, so it has no destructor and deletes nothing. A facade can also create and own its subsystem objects internally, which hides them from the client completely.

### Client Code

```cpp
int main() {
    DVDPlayer dvdPlayer;
    Projector projector;
    SoundSystem soundSystem;
    PopcornMachine popcornMachine;

    HomeTheaterFacade homeTheater(&dvdPlayer, &projector, &soundSystem,
                                  &popcornMachine);

    homeTheater.watchMovie("Inception");
    return 0;
}
```

```text
Get ready to watch a movie...
Popcorn Machine: On
Popcorn Machine: Popping popcorn!
Sound System: On
Sound System: Set volume to 10
Projector: On
Projector: Set input to DVD
DVD Player: On
DVD Player: Playing movie Inception
```

### How a Call Flows

The client makes one call, `watchMovie("Inception")`. The facade forwards it as eight calls across the four devices, in the right order and with sensible defaults. To use the theater, the client only talks to the facade and stays unaware of the complexity behind it. If the projector later needs a different input name, only `HomeTheaterFacade` changes.

A facade does not lock the subsystem away. A client that needs fine-grained control, such as a different volume, can still call the subsystem classes directly.

### Pros and Cons

| Pros | Cons |
| --- | --- |
| **Simplification:** one point of access to the whole system | Can grow into a "god object" coupled to every class in the subsystem |
| **Encapsulation:** hides the complexity of coordinating several subsystems | The simplified interface may not expose everything an advanced client needs |
| **Convenience:** common tasks take a single method call | Adds another layer to maintain |
| **Decoupling:** subsystem changes stay behind the facade | |

### When to Use Facade

- **To simplify a complex system.** Clients need only a limited, straightforward interface to a complicated subsystem or library.
- **To decouple.** Separating clients from the subsystem lets the subsystem change without affecting them.
- **To reduce dependencies.** Each client depends on one facade class, which makes the code easier to maintain and extend.

## Comparing Wrapper Patterns

All of these patterns wrap something and delegate to it. Tell them apart by their intent and by the interface they expose.

| Pattern | Intent | Interface exposed | Usually wraps |
| --- | --- | --- | --- |
| Facade | Simplify use of a subsystem | A new, simpler interface | Many subsystem objects |
| Proxy | Control access to an object | The same interface | One object |
| [Adapter](Lecture%2013%20-%20Adapter%20and%20Bridge%20Patterns.md) | Convert an incompatible interface into the one the client expects | A different, expected interface | One object |
| [Decorator](Lecture%2011%20-%20Decorator%20and%20Composite%20Patterns.md) | Add behavior dynamically | The same interface | One object, often stacked |

A facade is often a [Singleton](Lecture%208%20-%20Singleton%20and%20Factory%20Patterns.md), since one entry point to a subsystem is usually enough.
