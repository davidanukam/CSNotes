# Mapping to C++ and Qt

The [reference architecture](Reference%20Architecture.md) has to show up in the actual code base: in the folders, in how Qt features are used, and in how errors move between layers.

## Recommended Project Structure

Your GitHub repository should make the architecture visible. Someone who knows what a class is responsible for should be able to guess where it lives.

```text
project-root/
|-- CMakeLists.txt   (or project.pro for qmake)
|-- README.md        build/run instructions, team, video link
|-- docs/            design document, UML diagrams, screenshots
|-- resources/       icons, .qrc files, sample data
|-- src/
|   |-- main.cpp     composition root
|   |-- ui/          MainWindow, dialogs, .ui files, Qt item models
|   |-- app/         controllers, use-case services, commands
|   |-- domain/      entities, rules, interfaces (no Qt Widgets!)
|   |-- infra/       repositories, serializers, API/hardware adapters
|   |-- common/      logging, config, error types
|-- tests/
    |-- domain/      unit tests for entities and rules
    |-- app/         controller tests using in-memory fakes
```

Each layer gets its own folder under `src/`, and `common/` holds the cross-cutting concerns. `main.cpp` sits outside the layers because the [composition root](Dependency%20Rules%20and%20Request%20Flow.md) has to know about all of them. The `tests/` folder mirrors `src/`.

### Build the Core as a Library

If you use CMake, consider building `domain` and `app` as a static library that both the GUI executable and the test executable link against. That library does not link Qt Widgets, so an accidental dependency on a widget becomes a build error and you catch it before code review.

## Qt-Specific Guidance

### Signals and Slots

Qt's signals and slots implement the [Observer pattern](../Lecture%2017%20-%20Observer%20and%20Strategy%20Patterns.md). Use them between the application layer and the UI. For example, the controller emits `transactionAdded` and the window refreshes.

To keep the domain free of Qt, implement Observer there with a plain C++ listener interface or `std::function` callbacks. The controller listens to those and re-emits them as Qt signals.

### Model/View

For tables and lists, subclass `QAbstractTableModel` or `QAbstractListModel` and put that class in `ui/`. Despite the name, a Qt model belongs to the presentation layer. Its job is to adapt domain data for a view, and it is separate from your domain model.

### Designer Files

Keep generated UI code from `.ui` files in the presentation layer. Slots in `MainWindow` should be one to five lines long and delegate the work to a controller. That is a stricter standard than the [Qt Calculator Tutorial](../Tutorial%20Notes/Qt%20Calculator%20Tutorial.md), where the arithmetic sits inside the slots.

### Object Ownership

| Kind of object | Who owns it |
| --- | --- |
| A `QObject` with a parent | The parent, which deletes it |
| A non-`QObject` with one owner | `std::unique_ptr` |
| A non-`QObject` whose ownership is genuinely shared | `std::shared_ptr` |

Use RAII and smart pointers for non-`QObject` classes, and avoid raw `new` and `delete` outside Qt parent-child trees.

### Threads

Slow work on the GUI thread freezes the window. Run tasks such as network calls, large file reads, or simulation steps off the GUI thread with `QThread`, `QtConcurrent`, or a worker object. Send results back with **queued signals**, which deliver the call on the receiving object's thread.

> [!WARNING]
> Never touch widgets from a worker thread, and never let an exception propagate out of a Qt slot.

## Error Handling Across Layers

Each layer handles errors at its own level of abstraction and passes up something the next layer understands.

| Layer | What it does with errors |
| --- | --- |
| Domain | Throws a specific exception type, such as `InsufficientFunds` or `IllegalMove`, or returns a result type when a rule is violated |
| Infrastructure | Catches low-level failures (file not found, malformed JSON, disconnected device) and rethrows them as a small set of meaningful exceptions, such as `StorageError` |
| Application | Catches domain and infrastructure exceptions at the use-case boundary and converts them into outcomes the UI understands |
| Presentation | Shows a clear message in a `QMessageBox` or the status bar and keeps the program in a consistent state |

Follow one failure through. A data file contains malformed JSON. The repository catches the parser's error and throws `StorageError`. The controller catches that and reports a readable outcome. The window shows a message, and the program keeps running. The controller never had to know which JSON parser was used.
