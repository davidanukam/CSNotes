# Design Patterns and Examples

Most design patterns have a natural home in one layer of the [reference architecture](Reference%20Architecture.md). You are expected to use several of them where they solve a real problem, and to explain the problem each one solves. Nobody expects you to use all of them.

## Design Patterns by Layer

Each linked pattern has its own lecture with the full structure and code.

| Pattern | Typical layer | Typical use in a course project |
| --- | --- | --- |
| Model-View-Controller / Presenter | UI + Application | Separate what is shown from how requests are handled. This is the backbone of the architecture |
| [Observer](../Lecture%2017%20-%20Observer%20and%20Strategy%20Patterns.md) | Domain → Application → UI | Notify views when data changes. Qt signals and slots |
| [Repository](Dependency%20Rules%20and%20Request%20Flow.md) | Domain (interface) + Infrastructure | Hide storage details behind load, save, and find operations |
| [Strategy](../Lecture%2017%20-%20Observer%20and%20Strategy%20Patterns.md) | Domain | Interchangeable algorithms: interest calculation, AI difficulty levels, scoring rules, filtering |
| [Factory / Factory Method](../Lecture%208%20-%20Singleton%20and%20Factory%20Patterns.md) | Domain or Application | Create the right subclass from data, such as an enemy type, sensor type, or transaction type |
| [Command](../Lecture%2016%20-%20Command%20Pattern.md) | Application | Encapsulate user actions for undo/redo, macros, or replay |
| [State](../Lecture%2018%20-%20State%20Pattern.md) | Domain | Objects whose behavior depends on their mode: game states, device states, order status |
| [Composite](../Lecture%2011%20-%20Decorator%20and%20Composite%20Patterns.md) | Domain | Tree structures: budget categories, scene graphs, grouped devices |
| [Adapter](../Lecture%2013%20-%20Adapter%20and%20Bridge%20Patterns.md) | Infrastructure | Wrap a third-party API or hardware library behind your own interface |
| [Facade](../Lecture%2012%20-%20Proxy%20and%20Facade%20Patterns.md) | Application | Offer the UI a simple entry point to a complex subsystem |
| [Singleton](../Lecture%208%20-%20Singleton%20and%20Factory%20Patterns.md) | Cross-cutting (sparingly) | Logger or configuration only |

The placement follows from what each layer does. Patterns about business behavior (Strategy, State, Composite) go in the domain. Patterns about handling user requests (Command, Facade) go in the application layer. Adapter goes in infrastructure because that is where outside libraries live.

### MVC and Repository

**Model-View-Controller** and its relative **Model-View-Presenter** are architectural patterns. They organize the whole program, while most of the others organize a handful of classes. In this architecture the domain is the model, the presentation layer is the view, and the application layer holds the controllers.

A **repository** gives the rest of the program a collection-like way to load, save, and find domain objects. The interface belongs to the domain and the implementation belongs to infrastructure, so callers cannot tell whether the data is in a JSON file or a database.

### Be Careful with Singleton

Prefer passing dependencies in explicitly with [dependency injection](../Lecture%207%20-%20Dependency%20Injection.md). Singletons hide dependencies and make code harder to test, which is why they are limited to a logger or configuration.

## Examples Across Domains

The same four layers fit very different projects.

| Layer | Personal finance tracker | Turn-based strategy game | Smart-home sensor simulator |
| --- | --- | --- | --- |
| Presentation | `MainWindow`, `TransactionDialog`, `TransactionTableModel`, charts | `GameWindow`, `BoardWidget` (custom paint), `HudPanel` | `DashboardWindow`, live plots, `DeviceListModel` |
| Application | `BudgetController`, `ReportService`, `AddTransactionCommand` | `GameController`, `TurnManager`, `MoveCommand` (undo) | `SimulationController`, `AlertService` |
| Domain | `Account`, `Transaction`, `Category` (Composite), `InterestStrategy` | `Board`, `Unit` hierarchy, `Rules`, `AIStrategy`, `GameState` (State) | `Sensor` hierarchy, `Reading`, `Room`, `ThresholdRule`, `ISensorSource` |
| Infrastructure | `JsonTransactionRepository`, `CsvImporter`, `ExchangeRateApiClient` | `SaveGameSerializer`, `AssetLoader`, `RandomSource` | `SimulatedSensorSource`, `SerialPortSensorSource` (Adapter), `SqliteReadingStore` |

A few things stand out when you compare the columns:

- Each project picks the patterns its problem calls for. Budget categories nest, so the finance tracker uses Composite. A game has phases and undoable moves, so it uses State and Command. The sensor simulator talks to hardware, so it uses Adapter.
- The Qt item models `TransactionTableModel` and `DeviceListModel` are in the presentation layer.
- `RandomSource` is infrastructure, even though it does no file or network I/O.
- In the simulator, the domain declares `ISensorSource`, and both a simulated and a real serial-port source implement it in infrastructure.

## Example Class Structure

Here is a simplified [UML class diagram](../Lecture%203%20-%20Requirements%20and%20UML.md) for the finance tracker. Your design document should have diagrams at about this level of detail for the core of your system.

![FinanceTrackerClassDiagram](../assets/FinanceTrackerClassDiagram.png)

`Account` aggregates transactions and uses an interest strategy, while the repository interface manages transactions and has one JSON implementation.

### Reading the Diagram

- **Aggregation.** The hollow diamond on the `Account` side and the `0..*` multiplicity mean one account holds zero or more transactions.
- **Strategy.** `Account` uses the abstract `InterestStrategy`. `SimpleInterest` and `CompoundInterest` inherit from it, shown by solid lines with hollow triangles, and each implements `compute`. `CompoundInterest` also tracks `periods`. Adding another way to calculate interest means adding a subclass.
- **Repository.** `ITransactionRepository` manages `Transaction` objects through `loadAll`, `save`, and `remove`. The dashed line with a hollow triangle is **realization**: `JsonTransactionRepository` implements the interface and keeps the file `path` private.
- **Behavior with data.** `Account` has `apply(t)` to update its own balance, and `Transaction` can answer `isExpense()`. Their attributes are private.

Everything except `JsonTransactionRepository` belongs to the domain layer. That one class is infrastructure.

In C++, `Account` cannot have both a field and a method named `balance`, so give the field a different name such as `balance_` when you implement this.
