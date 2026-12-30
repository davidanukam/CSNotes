# Lecture 19 - Chain of Responsibility, Template Method and Combined Patterns

Chain of Responsibility and Template Method are two more behavioral patterns, following [State](Lecture%2018%20-%20State%20Pattern.md). The first decides *which* object handles a request, and the second fixes the *order* of steps in an algorithm. After those, we look at how the structural patterns fit together when one design has two problems at once.

## Chain of Responsibility

The **Chain of Responsibility** pattern passes a request along a chain of handlers until one of them processes it or the chain runs out. The sender gives the request to the first handler and never needs to know which handler ends up doing the work. That decouples sender from receiver, and the set of possible receivers can be arranged at runtime.

### The Problem and the Naive Approach

Picture a technical support system with three levels: basic support, advanced support, and manager support. Each level solves only the issues it knows how to solve.

The direct way to write this is to let the caller pick the level:

```cpp
void handleRequest(const std::string& issue) {
    if (issue == "Password Reset") {
        std::cout << "Basic Support: resolved\n";
    } else if (issue == "Software Installation") {
        std::cout << "Advanced Support: resolved\n";
    } else if (issue == "Refund Request") {
        std::cout << "Manager Support: resolved\n";
    } else {
        std::cout << "No one available\n";
    }
}
```

This has a few problems:

- The caller is coupled to every support level and has to know what each one can do.
- Adding a level or changing the priority order means editing this function, which breaks the [Open/Closed Principle](Lecture%206%20-%20SOLID%20Principles.md).
- All the handling logic piles up in one place, and the order is frozen at compile time.

### Participants

| Participant | Role | In this example |
| --- | --- | --- |
| Handler | Declares the interface for handling a request and holds a link to the next handler | `SupportHandler` |
| Concrete Handler | Handles the requests it is responsible for and forwards the rest | `BasicSupport`, `AdvancedSupport`, `ManagerSupport` |
| Client | Builds the chain and sends requests to its first handler | `main` |

### The Handler Base Class

`SupportHandler` stores the link to the next handler. Its default `handleRequest` does the forwarding, so no concrete handler has to repeat that logic.

```cpp
#include <iostream>
#include <string>

class SupportHandler {
protected:
    SupportHandler* nextHandler;

public:
    SupportHandler() : nextHandler(nullptr) {}
    virtual ~SupportHandler() {}

    void setNextHandler(SupportHandler* handler) {
        nextHandler = handler;
    }

    virtual void handleRequest(const std::string& issue) {
        if (nextHandler) {
            nextHandler->handleRequest(issue);
        } else {
            std::cout << "No one available to handle the issue: " << issue << std::endl;
        }
    }
};
```

`nextHandler` starts as `nullptr`, which marks the end of the chain. The `else` branch gives unhandled requests a defined outcome.

### Concrete Handlers

Each concrete handler overrides `handleRequest`. It either resolves the issue or hands it back to the base class to be forwarded.

```cpp
class BasicSupport : public SupportHandler {
public:
    void handleRequest(const std::string& issue) override {
        if (issue == "Password Reset") {
            std::cout << "Basic Support: Issue '" << issue << "' resolved.\n";
        } else {
            std::cout << "Basic Support: Cannot handle issue '" << issue << "'. Escalating...\n";
            SupportHandler::handleRequest(issue);
        }
    }
};
```

The other two handlers have the same shape:

| Handler | Issue it resolves | Message when it can't |
| --- | --- | --- |
| `AdvancedSupport` | `"Software Installation"` | `Advanced Support: Cannot handle issue '...'. Escalating...` |
| `ManagerSupport` | `"Refund Request"` | `Manager Support: Cannot handle issue '...'.` |

`ManagerSupport` still calls `SupportHandler::handleRequest(issue)`. It doesn't assume it is last, so you could attach another handler after it later.

> [!WARNING]
> Keep the `SupportHandler::` prefix when forwarding. A plain `handleRequest(issue)` inside `BasicSupport` calls `BasicSupport::handleRequest` again, which recurses until the stack overflows.

### Building and Using the Chain

The client creates the handlers, links them as Basic, then Advanced, then Manager, and sends every request to `basic`.

```cpp
int main() {
    BasicSupport basic;
    AdvancedSupport advanced;
    ManagerSupport manager;

    basic.setNextHandler(&advanced);
    advanced.setNextHandler(&manager);

    std::cout << "Request: 'Password Reset'\n";
    basic.handleRequest("Password Reset");

    std::cout << "\nRequest: 'Software Installation'\n";
    basic.handleRequest("Software Installation");

    std::cout << "\nRequest: 'Refund Request'\n";
    basic.handleRequest("Refund Request");

    std::cout << "\nRequest: 'Hardware Failure'\n";
    basic.handleRequest("Hardware Failure");

    return 0;
}
```

```text
Request: 'Password Reset'
Basic Support: Issue 'Password Reset' resolved.

Request: 'Software Installation'
Basic Support: Cannot handle issue 'Software Installation'. Escalating...
Advanced Support: Issue 'Software Installation' resolved.

Request: 'Refund Request'
Basic Support: Cannot handle issue 'Refund Request'. Escalating...
Advanced Support: Cannot handle issue 'Refund Request'. Escalating...
Manager Support: Issue 'Refund Request' resolved.

Request: 'Hardware Failure'
Basic Support: Cannot handle issue 'Hardware Failure'. Escalating...
Advanced Support: Cannot handle issue 'Hardware Failure'. Escalating...
Manager Support: Cannot handle issue 'Hardware Failure'.
No one available to handle the issue: Hardware Failure
```

Follow `"Refund Request"` through the chain:

1. `BasicSupport::handleRequest` doesn't match, so it calls the base version.
2. The base version calls `nextHandler->handleRequest(issue)`. Because `handleRequest` is virtual, this runs `AdvancedSupport::handleRequest`.
3. `AdvancedSupport` forwards the same way, and `ManagerSupport` resolves the issue. The chain stops there.

For `"Hardware Failure"`, `manager.nextHandler` is `nullptr`, so the base class prints the fallback message.

This refactoring works because each handler knows only its own rule and the `SupportHandler` interface. The long `if`/`else` ladder is split into one class per branch, and the order of the branches becomes a set of links you can rewire.

### Pros and Cons

| Advantages | Disadvantages |
| --- | --- |
| **Flexibility:** responsibilities can be composed at runtime | **Complexity:** indirect communication makes debugging harder |
| **Decoupling:** the sender doesn't depend on a specific receiver | **Uncertainty:** a request may reach the end unhandled |
| **Scalability:** new handlers can be added without changing existing ones | **Performance:** a request may pass through many handlers that can't help |
| **Dynamic priority:** reordering handlers only changes the links | |

### When to Use It

Use Chain of Responsibility when more than one object could handle a request and the right one isn't known in advance, or when the set and order of handlers should be configurable. Common cases are support escalation, approval workflows based on an amount, event handling in GUIs, and request filters in web servers.

### Comparison with Similar Patterns

| Pattern | How it differs |
| --- | --- |
| [Command](Lecture%2016%20-%20Command%20Pattern.md) | Also decouples sender and receiver, but a command object usually knows its receiver. A command can be the request that travels down a chain. |
| [Observer](Lecture%2017%20-%20Observer%20and%20Strategy%20Patterns.md) | Notifies every subscriber. In a chain, handlers are tried one at a time and normally only one acts. |
| [Decorator](Lecture%2011%20-%20Decorator%20and%20Composite%20Patterns.md) | Has a similar linked structure, but every decorator adds behavior and passes the call on. A handler can stop the request. |
| [State](Lecture%2018%20-%20State%20Pattern.md) | One current state object handles the request and may switch the context to another state. In a chain, the request itself moves between objects. |

## Template Method

The **Template Method** pattern (sometimes shortened to Template pattern) defines the skeleton of an algorithm in a base class and lets subclasses override specific steps without changing the overall structure. Shared behavior is written once, and the details that vary are deferred to subclasses.

Here "template" means a fixed outline for an algorithm. The pattern is unrelated to generic C++ `template<typename T>` code.

### The Problem and the Naive Approach

Suppose we're building a small framework for game characters. Every action follows the same sequence: start the action, do something specific to the character, and end the action.

Written naively, each character repeats the whole sequence:

```cpp
class Warrior {
public:
    void performAction() {
        std::cout << "Starting action..." << std::endl;
        std::cout << "Swinging a sword!" << std::endl;
        std::cout << "Ending action..." << std::endl;
    }
};

class Mage {
public:
    void performAction() {
        std::cout << "Starting action..." << std::endl;
        std::cout << "Casting a fireball!" << std::endl;
        std::cout << "Ending action..." << std::endl;
    }
};
```

The start and end steps are duplicated, so a change to either one has to be made in every class. Nothing stops a new character from skipping a step or running the steps out of order, and there is no shared interface for calling any character's action.

### Participants

| Participant | Role | In this example |
| --- | --- | --- |
| Abstract Class | Defines the template method, the shared steps, and the abstract steps | `GameCharacter` |
| Template method | Calls the steps in a fixed order | `performAction()` |
| Primitive operation | A step that subclasses must implement | `specificAction()` |
| Concrete Class | Implements the variable steps | `Warrior`, `Mage` |

### The Abstract Base Class

```cpp
#include <iostream>

class GameCharacter {
public:
    // Template method: the skeleton of the action sequence
    void performAction() {
        startAction();      // Fixed step
        specificAction();   // Variable step, defined by subclasses
        endAction();        // Fixed step
    }

    virtual ~GameCharacter() {}

protected:
    void startAction() {
        std::cout << "Starting action..." << std::endl;
    }

    virtual void specificAction() = 0;

    void endAction() {
        std::cout << "Ending action..." << std::endl;
    }
};
```

Each design choice here has a purpose:

- `performAction` is **not virtual**, so subclasses can't override the order of the steps.
- `specificAction` is **pure virtual**, so every concrete character has to supply it, and `GameCharacter` itself can't be instantiated.
- `startAction` and `endAction` are ordinary methods shared by all characters.
- The steps are `protected`. Subclasses can reach them, but outside code has to go through `performAction`.
- The virtual destructor makes `delete` through a `GameCharacter*` safe.

### Concrete Subclasses

Subclasses only fill in the one step that varies.

```cpp
class Warrior : public GameCharacter {
protected:
    void specificAction() override {
        std::cout << "Swinging a sword!" << std::endl;
    }
};

class Mage : public GameCharacter {
protected:
    void specificAction() override {
        std::cout << "Casting a fireball!" << std::endl;
    }
};
```

### Running the Example

```cpp
int main() {
    GameCharacter* warrior = new Warrior();
    GameCharacter* mage = new Mage();

    std::cout << "Warrior's Turn:" << std::endl;
    warrior->performAction();

    std::cout << "\nMage's Turn:" << std::endl;
    mage->performAction();

    delete warrior;
    delete mage;
    return 0;
}
```

```text
Warrior's Turn:
Starting action...
Swinging a sword!
Ending action...

Mage's Turn:
Starting action...
Casting a fireball!
Ending action...
```

`warrior->performAction()` runs the base class method. When that method reaches `specificAction()`, virtual dispatch picks `Warrior::specificAction`, and control then returns to the base class for `endAction()`.

This is called **inversion of control**: the base class calls the subclass. It is often summed up as the Hollywood Principle, "don't call us, we'll call you." Adding an `Archer` takes one new subclass with one method, and `GameCharacter` stays untouched.

> [!TIP]
> For an optional step, write a **hook**: a virtual method with an empty or default body. Subclasses override it only when they need to. Use pure virtual for steps that every subclass must provide.

### Pros and Cons

| Advantages | Disadvantages |
| --- | --- |
| **Code reuse:** shared behavior lives once in the base class | **Inheritance dependency:** subclassing can lead to a rigid hierarchy |
| **Consistency:** every implementation follows the same structure | **Limited customization:** subclasses can't change the predefined structure |
| **Extensibility:** new behavior is a new subclass, and the base class is unchanged | **Overhead:** a subclass for every minor variation can produce too many classes |
| **Readability:** the high-level algorithm is separate from the details | |

### When to Use It

Use Template Method when several algorithms share the same sequence of steps and differ in only a few of them.

- **UI rendering:** a generic framework renders components, and specific elements customize parts of it.
- **File parsing:** common parsing logic is shared, and subclasses handle formats such as CSV, JSON, and XML.
- **Game development:** every game follows the same flow (initialize, start, end) with game-specific steps.
- **Report generation:** the report process is fixed, and the data or layout varies.

### Comparison with Similar Patterns

[Strategy](Lecture%2017%20-%20Observer%20and%20Strategy%20Patterns.md) is the closest relative. Both let part of an algorithm vary.

| | Template Method | Strategy |
| --- | --- | --- |
| Mechanism | Inheritance | Composition |
| What varies | Individual steps of an algorithm | Usually the whole algorithm |
| When chosen | Fixed by the subclass you create | Can be swapped at runtime |
| Who is in control | The base class calls subclass steps | The context delegates to a strategy object |

Two other patterns are related:

- A [Factory Method](Lecture%208%20-%20Singleton%20and%20Factory%20Patterns.md) is often one step inside a template method, where that step creates an object.
- [CRTP](Lecture%204%20-%20Templates%20and%20CRTP.md) can implement the same skeleton-and-steps idea with compile-time dispatch in place of virtual calls.

## Combining Patterns

Real designs often have more than one problem. Structural patterns combine well when they share an interface: one pattern produces objects that the other pattern can already use. The code below leaves out the standard includes (`<iostream>`, `<string>`, `<vector>`, and `<unordered_map>`).

| Combination | First pattern contributes | Second pattern contributes |
| --- | --- | --- |
| Adapter + Composite | Makes incompatible classes fit the shared interface | Arranges them in a tree that is treated uniformly |
| Decorator + Composite | Adds behavior to individual nodes | Organizes nodes into a tree |
| Facade + Adapter | Gives clients one simple entry point | Makes incompatible subsystems usable by the facade |
| Proxy + Flyweight | Controls when an expensive object is created | Shares one object among many users |

## Adapter and Composite

A drawing application has shapes such as `Circle` and `Rectangle` that implement a `Shape` interface. It also has older classes, `LegacySquare` and `LegacyTriangle`, that don't. Users want to select, move, or resize a group of shapes as a single entity.

- [Adapter](Lecture%2013%20-%20Adapter%20and%20Bridge%20Patterns.md) converts each legacy class to the `Shape` interface.
- [Composite](Lecture%2011%20-%20Decorator%20and%20Composite%20Patterns.md) arranges shapes into a tree and lets a group be treated like one shape.

`Shape` is both the **target** of the adapter and the **component** of the composite. An adapter therefore acts as just another leaf in the tree.

### The Shared Interface

`Rectangle` is identical to `Circle` apart from printing `Drawing a Rectangle`.

```cpp
class Shape {
public:
    virtual void draw() const = 0;
    virtual ~Shape() = default;
};

class Circle : public Shape {
public:
    void draw() const override { std::cout << "Drawing a Circle\n"; }
};
```

### Adapting the Legacy Shapes

`SquareAdapter` is a `Shape` and translates `draw()` into the legacy `display()` call.

```cpp
class LegacySquare {
public:
    void display() const { std::cout << "Displaying a Legacy Square\n"; }
};

class SquareAdapter : public Shape {
    LegacySquare* legacy_square;
public:
    SquareAdapter(LegacySquare* square) : legacy_square(square) {}
    void draw() const override { legacy_square->display(); }
};
```

`TriangleAdapter` does the same for `LegacyTriangle`, whose `show()` method prints `Showing a Legacy Triangle`.

### Grouping Shapes

`ShapeGroup` holds `Shape*` children and forwards `draw()` to each of them. It owns its children and deletes them in its destructor.

```cpp
class ShapeGroup : public Shape {
    std::vector<Shape*> shapes;
public:
    void add(Shape* shape) { shapes.push_back(shape); }

    void draw() const override {
        std::cout << "Drawing a group of shapes:\n";
        for (const auto& shape : shapes) shape->draw();
    }

    ~ShapeGroup() {
        for (auto shape : shapes) delete shape;
    }
};
```

### Using Them Together

```cpp
int main() {
    LegacySquare legacy_square;
    LegacyTriangle legacy_triangle;

    ShapeGroup group;
    group.add(new Circle());
    group.add(new Rectangle());
    group.add(new SquareAdapter(&legacy_square));
    group.add(new TriangleAdapter(&legacy_triangle));

    group.draw();
    return 0;
}
```

```text
Drawing a group of shapes:
Drawing a Circle
Drawing a Rectangle
Displaying a Legacy Square
Showing a Legacy Triangle
```

`ShapeGroup` contains no special cases for legacy shapes, and the legacy classes were never edited. The adapters only borrow the legacy objects, so the caller keeps them alive for as long as the group exists.

## Decorator and Composite

Now we want to add features such as color or a border to shapes in a tree, without modifying the shape classes and without affecting the other shapes.

- [Decorator](Lecture%2011%20-%20Decorator%20and%20Composite%20Patterns.md) adds behavior dynamically to one node, which gives fine-grained control over each node.
- Composite treats single shapes and groups uniformly and allows groups inside groups.

Both patterns implement `Shape` and hold `Shape` objects. A decorator wraps one child and adds to it, while a composite holds many children and combines them. Because the interface is shared, a decorated shape can go inside a group, and a decorator can also wrap a whole group.

### Decorators

`Shape`, `Circle`, `Rectangle`, and `ShapeGroup` are the same as in the previous example. The base decorator forwards `draw()` and owns the shape it wraps.

```cpp
class ShapeDecorator : public Shape {
protected:
    Shape* decorated_shape;
public:
    ShapeDecorator(Shape* shape) : decorated_shape(shape) {}
    void draw() const override { decorated_shape->draw(); }
    virtual ~ShapeDecorator() { delete decorated_shape; }
};
```

Each concrete decorator draws the wrapped shape first and then adds its own feature.

```cpp
class ColorDecorator : public ShapeDecorator {
    std::string color;
public:
    ColorDecorator(Shape* shape, const std::string& color)
        : ShapeDecorator(shape), color(color) {}

    void draw() const override {
        ShapeDecorator::draw();
        std::cout << "Adding color: " << color << "\n";
    }
};

class BorderDecorator : public ShapeDecorator {
    int border_width;
public:
    BorderDecorator(Shape* shape, int width)
        : ShapeDecorator(shape), border_width(width) {}

    void draw() const override {
        ShapeDecorator::draw();
        std::cout << "Adding border of width: " << border_width << "\n";
    }
};
```

### Decorated Shapes in a Tree

```cpp
int main() {
    ShapeGroup* group = new ShapeGroup();
    group->add(new ColorDecorator(new Circle(), "Red"));
    group->add(new BorderDecorator(new Rectangle(), 3));

    ShapeGroup* complex_group = new ShapeGroup();
    complex_group->add(group);
    complex_group->add(new BorderDecorator(new Circle(), 5));

    complex_group->draw();
    delete complex_group;
    return 0;
}
```

```text
Drawing a group of shapes:
Drawing a group of shapes:
Drawing a Circle
Adding color: Red
Drawing a Rectangle
Adding border of width: 3
Drawing a Circle
Adding border of width: 5
```

The single `draw()` call recurses through the tree. Each group visits its children, and each decorator draws its inner shape before printing its own line. The same path handles cleanup: deleting `complex_group` deletes everything below it.

To decorate an entire subtree, wrap the group itself, for example `new ColorDecorator(group, "Blue")`. The color is then applied once to the group as a whole.

## Facade and Adapter

A multimedia system plays audio, video, and images using three third-party libraries, each with its own incompatible interface. This pairing is common in APIs that integrate legacy code or third-party libraries.

- [Facade](Lecture%2012%20-%20Proxy%20and%20Facade%20Patterns.md) gives clients one simple, unified interface to all the subsystems.
- Adapter makes each incompatible library fit the interface the facade expects.

The facade depends only on that interface, so a library can be replaced by writing a new adapter.

### The Interface and the Libraries

```cpp
class MediaPlayer {
public:
    virtual void playAudio(const std::string& filename) = 0;
    virtual void playVideo(const std::string& filename) = 0;
    virtual void showImage(const std::string& filename) = 0;
    virtual ~MediaPlayer() = default;
};

class LegacyAudioPlayer {
public:
    void playSoundFile(const std::string& filename) {
        std::cout << "Playing audio file: " << filename << "\n";
    }
};
```

### Adapters

`AudioAdapter` forwards `playAudio` to the library. Since it implements the full `MediaPlayer` interface, it also has to supply the two methods it doesn't support.

```cpp
class AudioAdapter : public MediaPlayer {
    LegacyAudioPlayer* audioPlayer;
public:
    AudioAdapter(LegacyAudioPlayer* player) : audioPlayer(player) {}

    void playAudio(const std::string& filename) override {
        audioPlayer->playSoundFile(filename);
    }
    void playVideo(const std::string&) override {
        std::cout << "AudioAdapter cannot play video.\n";
    }
    void showImage(const std::string&) override {
        std::cout << "AudioAdapter cannot display image.\n";
    }
};
```

The other two adapters follow the same pattern:

| Adapter | Forwards | To library method | Output |
| --- | --- | --- | --- |
| `AudioAdapter` | `playAudio` | `LegacyAudioPlayer::playSoundFile` | `Playing audio file: ...` |
| `VideoAdapter` | `playVideo` | `LegacyVideoPlayer::playVideoFile` | `Playing video file: ...` |
| `ImageAdapter` | `showImage` | `LegacyImageViewer::displayImageFile` | `Displaying image file: ...` |

### The Facade

`MediaPlayerFacade` routes each call to the right adapter and owns the adapters it is given.

```cpp
class MediaPlayerFacade : public MediaPlayer {
    MediaPlayer* audioAdapter;
    MediaPlayer* videoAdapter;
    MediaPlayer* imageAdapter;
public:
    MediaPlayerFacade(MediaPlayer* audio, MediaPlayer* video, MediaPlayer* image)
        : audioAdapter(audio), videoAdapter(video), imageAdapter(image) {}

    void playAudio(const std::string& f) override { audioAdapter->playAudio(f); }
    void playVideo(const std::string& f) override { videoAdapter->playVideo(f); }
    void showImage(const std::string& f) override { imageAdapter->showImage(f); }

    ~MediaPlayerFacade() {
        delete audioAdapter;
        delete videoAdapter;
        delete imageAdapter;
    }
};
```

### Using the Facade

```cpp
int main() {
    LegacyAudioPlayer legacyAudio;
    LegacyVideoPlayer legacyVideo;
    LegacyImageViewer legacyImage;

    MediaPlayerFacade mediaPlayer(new AudioAdapter(&legacyAudio),
                                  new VideoAdapter(&legacyVideo),
                                  new ImageAdapter(&legacyImage));

    mediaPlayer.playAudio("song.mp3");
    mediaPlayer.playVideo("movie.mp4");
    mediaPlayer.showImage("photo.jpg");
    return 0;
}
```

```text
Playing audio file: song.mp3
Playing video file: movie.mp4
Displaying image file: photo.jpg
```

A call travels from the client to the facade, then to one adapter, then to the library.

One weakness of this version is that every adapter must implement all three methods, two of which only report errors. That strains the Interface Segregation and Liskov Substitution principles. A cleaner design gives each adapter a narrow target interface, such as an `AudioPlayer` with only `playAudio`, and keeps the combined interface on the facade.

## Proxy and Flyweight

An image viewer needs to load, display, and cache many large images efficiently.

- [Proxy](Lecture%2012%20-%20Proxy%20and%20Facade%20Patterns.md) acts as a placeholder and delays loading a large image until `display()` is first called. This is a **virtual proxy**.
- [Flyweight](Lecture%2014%20-%20Flyweight%20Pattern.md) shares one object for identical images, which saves memory.

The factory caches proxies. An image that is never displayed is never loaded, and an image requested many times is loaded only once.

### The Real Image

Creating a `RealImage` is the expensive part, because its constructor loads from disk.

```cpp
class Image {
public:
    virtual void display() const = 0;
    virtual ~Image() = default;
};

class RealImage : public Image {
    std::string filename;
    void loadFromDisk() const { std::cout << "Loading image from disk: " << filename << "\n"; }
public:
    RealImage(const std::string& file) : filename(file) { loadFromDisk(); }
    void display() const override { std::cout << "Displaying " << filename << "\n"; }
};
```

### The Proxy

```cpp
class ImageProxy : public Image {
    std::string filename;
    mutable RealImage* realImage;
public:
    ImageProxy(const std::string& file) : filename(file), realImage(nullptr) {}

    void display() const override {
        if (realImage == nullptr) realImage = new RealImage(filename);
        realImage->display();
    }

    ~ImageProxy() { delete realImage; }
};
```

`realImage` is `mutable` so that the `const` method `display()` can assign to it. The client sees no logical change to the image, only a delayed load.

### The Flyweight Factory

```cpp
class ImageFactory {
    std::unordered_map<std::string, Image*> imageCache;
public:
    Image* getImage(const std::string& filename) {
        if (imageCache.find(filename) == imageCache.end()) {
            imageCache[filename] = new ImageProxy(filename);
        }
        return imageCache[filename];
    }

    ~ImageFactory() {
        for (auto& pair : imageCache) delete pair.second;
    }
};
```

The factory owns every cached image. Clients must not delete the pointers they receive, since other clients may be using the same object.

### Using Them Together

```cpp
int main() {
    ImageFactory imageFactory;

    Image* image1 = imageFactory.getImage("image1.jpg");
    Image* image2 = imageFactory.getImage("image2.jpg");
    Image* image3 = imageFactory.getImage("image1.jpg");  // Same object as image1

    std::cout << "Displaying images:\n";
    image1->display();
    image2->display();
    image3->display();
    return 0;
}
```

```text
Displaying images:
Loading image from disk: image1.jpg
Displaying image1.jpg
Loading image from disk: image2.jpg
Displaying image2.jpg
Displaying image1.jpg
```

You can see each pattern in the output:

- **Proxy:** all three images were requested before `Displaying images:`, yet nothing loads until the first `display()`.
- **Flyweight:** `image3` is the same pointer as `image1`, so the third call reaches the proxy that already holds the loaded image. Three requests cost two loads.

This example keeps only the shared, intrinsic state (the image data). In a fuller flyweight design, per-use extrinsic state such as a screen position would be passed into `display()`.
