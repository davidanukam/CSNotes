# Dependency Rules and Request Flow

The four layers of the [reference architecture](Reference%20Architecture.md) only stay separate if the dependencies between them are controlled. This note covers which layer may depend on which, how the objects get wired together, and how one user request travels through all four.

## The Dependency Rule

> [!IMPORTANT]
> **Source-code dependencies point toward the domain.** Upper layers may use lower layers. The domain never names the UI, the application layer, or a concrete infrastructure class.

In C++, with the folders `src/ui/`, `src/app/`, `src/domain/`, and `src/infra/`, that means:

1. No header in `src/domain/` may `#include` a header from `src/ui/`, `src/app/`, or `src/infra/`.
2. No header in `src/app/` may `#include` a header from `src/ui/`.
3. UI classes talk to controllers. They do not talk to repositories or file classes.
4. Infrastructure classes include domain interface headers so they can implement them.

The same limits apply to the `.cpp` files in those folders. A quick way to check your project:

```bash
grep -r "#include" src/domain
```

The output should list only standard library headers and other domain headers.

## Dependency Inversion at the Boundaries

The program needs to save and load data, but the domain must not depend on a file format. The [Dependency Inversion Principle](../Lecture%206%20-%20SOLID%20Principles.md) solves this: the domain owns an abstract interface and infrastructure provides the implementation.

![RepositoryDependencyInversion](../assets/RepositoryDependencyInversion.png)

`BudgetController` depends only on `ITransactionRepository`, which lives in the domain. The two implementations below it are interchangeable: one stores JSON for the real application and one keeps data in memory for automated tests.

### The Interface in the Domain

```cpp
// src/domain/ITransactionRepository.h
#pragma once
#include <vector>
#include "Transaction.h"

class ITransactionRepository {
public:
    virtual ~ITransactionRepository() = default;
    virtual std::vector<Transaction> loadAll() = 0;
    virtual void save(const Transaction& t) = 0;
    virtual void remove(int id) = 0;
};
```

Every operation is pure virtual, and the only includes are a standard library header and another domain header. Nothing here mentions files or JSON. The virtual destructor makes it safe to delete an implementation through a pointer to the interface.

### The Implementation in Infrastructure

```cpp
// src/infra/JsonTransactionRepository.h
#pragma once
#include "domain/ITransactionRepository.h"
#include <string>

class JsonTransactionRepository : public ITransactionRepository {
public:
    explicit JsonTransactionRepository(std::string path);
    std::vector<Transaction> loadAll() override;
    void save(const Transaction& t) override;
    void remove(int id) override;
private:
    std::string path_;
};
```

The file path appears only on this side of the boundary. The `#include` of a domain header from `src/infra/` is the upward arrow in the diagram.

### Injecting It into the Controller

```cpp
// src/app/BudgetController.h
#pragma once
#include <memory>
#include <utility>
#include "domain/ITransactionRepository.h"

class BudgetController {
public:
    explicit BudgetController(std::shared_ptr<ITransactionRepository> repo)
        : repo_(std::move(repo)) {}
    void addTransaction(const Transaction& t);
private:
    std::shared_ptr<ITransactionRepository> repo_;
};
```

The controller receives its repository through the constructor and stores it as the interface type. This is constructor [dependency injection](../Lecture%207%20-%20Dependency%20Injection.md). The real app passes in a `JsonTransactionRepository`, a [unit test](../Lecture%2021%20-%20Software%20Testing%20and%20GoogleTest.md) passes in an `InMemoryTransactionRepository`, and `BudgetController` is identical in both.

## The Composition Root

Someone still has to choose the implementation. That decision goes in exactly one place, the **composition root**, which is usually `main.cpp` or a small `AppBuilder` class. It creates the infrastructure objects, passes them to the controllers, and passes the controllers to the main window. No other class creates a `JsonTransactionRepository`.

```cpp
int main(int argc, char* argv[]) {
    QApplication app(argc, argv);

    auto repo = std::make_shared<JsonTransactionRepository>("data/tx.json");
    auto controller = std::make_shared<BudgetController>(repo);
    MainWindow window(controller);

    window.show();
    return app.exec();
}
```

The objects are built from the inside out: repository, then controller, then window. `main.cpp` is the one file allowed to know about every layer, and it is the only place that names the file path `data/tx.json`.

## How a Request Flows

The static structure tells you where code lives. The **runtime view** shows how the layers collaborate while the program runs. Here is the use case "the user adds a transaction" as a [sequence diagram](../Lecture%203%20-%20Requirements%20and%20UML.md).

![AddTransactionSequenceDiagram](../assets/AddTransactionSequenceDiagram.png)

`MainWindow` never touches the repository, and `Account` never knows that anything is being saved.

Step by step:

1. The user clicks "Add" in `MainWindow`.
2. `MainWindow` calls `addTransaction(dto)` on `BudgetController`.
3. The controller runs `validate(dto)`.
4. The controller calls `apply(transaction)` on `Account`.
5. `Account` checks the business rules and returns either ok or a `DomainError`.
6. The controller calls `save(transaction)` on the repository, which reports done.
7. The controller emits `transactionAdded()`.
8. `MainWindow` refreshes its table view, and the user sees the updated screen.

The diagram passes a DTO to `addTransaction`, while the code above takes a `Transaction`. With a DTO, the controller is the one that builds the `Transaction` after validating.

### What to Notice

- The UI converts widget contents into a simple **data transfer object (DTO)** and hands it to the controller. Building domain objects with business meaning is left to the layers below.
- Business rules are enforced inside the domain, in `Account::apply`. The controller only orchestrates.
- Errors travel back up as return values or exceptions. The controller translates domain errors into something the UI can show, such as a message string or an error signal.
- The UI learns about the change through a notification, either a Qt signal or an [Observer](../Lecture%2017%20-%20Observer%20and%20Strategy%20Patterns.md). It does not poll.
