# Deliverables and Common Mistakes

Each project deliverable has to show part of your [architecture](Reference%20Architecture.md), starting with a rough sketch in the proposal and ending with a complete, tested implementation.

## What to Show in Each Deliverable

| Deliverable | Architectural content expected |
| --- | --- |
| D1: Proposal | A one-paragraph architectural sketch covering the main layers, the key domain concepts, and the external resources (files, APIs, devices) you will need, plus a first layer diagram. Hand-drawn is fine |
| D2: Intermediate design and partial implementation | A design document with a layer diagram, a UML class diagram of the domain and application layers, at least one sequence diagram of a core use case, and the design patterns you apply and why. The repository's folder structure follows the layers, and the partial implementation already respects the dependency rule |
| D3: Final submission | An updated design document explaining what changed since D2 and why, a complete and consistent implementation, automated tests for the domain and application layers, and a video walkthrough that briefly explains the architecture before demonstrating features |

## Design Document Checklist

Go through this list before submitting D2 and D3.

- [ ] A layer diagram showing your actual components, as opposed to a generic template
- [ ] A short description of each layer's responsibilities in your system
- [ ] [UML class diagrams](../Lecture%203%20-%20Requirements%20and%20UML.md) for the domain and application layers, with multiplicities, inheritance, and key operations
- [ ] At least one sequence diagram tracing a core use case end to end
- [ ] A list of the [design patterns](Design%20Patterns%20and%20Examples.md) used, each with the problem, the participating classes, and the benefit
- [ ] An explanation of how data is persisted and how storage is kept behind an interface
- [ ] A description of the [composition root](Dependency%20Rules%20and%20Request%20Flow.md), where objects are created and wired together
- [ ] An [error-handling strategy](Mapping%20to%20C++%20and%20Qt.md) across layers
- [ ] A [testing strategy](../Lecture%2021%20-%20Software%20Testing%20and%20GoogleTest.md): which layers are unit tested and which fakes you use
- [ ] Any deviations from the reference architecture, with justification
- [ ] For pairs, which partner owns which components and how you integrated them

## Common Architectural Mistakes

These are the problems markers see most often. Each one costs design marks and makes the project harder to finish.

| Mistake | What it looks like | Fix |
| --- | --- | --- |
| The "God" `MainWindow` | All logic lives in `MainWindow.cpp`, which grows to thousands of lines | Move rules into domain classes and orchestration into controllers. Slots should delegate |
| Business rules in the UI | A check such as "amount must be positive" exists only in a dialog | Enforce it in the domain. The UI may duplicate it only for user-friendly feedback |
| Storage leaks into the domain | `Account` opens a file or builds SQL strings | Introduce a repository interface and move I/O to infrastructure |
| Anemic domain model | Domain classes are only getters and setters, and controllers contain all the logic | Put behavior with the data it operates on |
| Circular dependencies | Two headers include each other, or a domain class includes a controller | Apply the dependency rule. Use forward declarations and interfaces |
| Singleton everywhere | Every service is a global [singleton](../Lecture%208%20-%20Singleton%20and%20Factory%20Patterns.md), so tests cannot be isolated | Create services in the composition root and [pass them in](../Lecture%207%20-%20Dependency%20Injection.md) |
| Pattern for pattern's sake | Patterns are added to tick a box without solving a problem | For each pattern, be able to name the change it makes easier |
| Folder structure hides the design | All files are in one directory | Mirror the layers in folders and, ideally, in build targets |

Several of these are the same mistake in different places. The God `MainWindow` and the anemic domain model both leave the domain empty of behavior, and leaked storage and circular dependencies both break the dependency rule. The first four also come back to [encapsulation and coupling](../Lecture%202%20-%20Encapsulation%20and%20Coupling.md) and the [single responsibility principle](../Lecture%206%20-%20SOLID%20Principles.md).

## Summary

Every project is organized into presentation, application, domain, and infrastructure layers, with dependencies pointing toward the domain and interfaces at the boundaries.

- Business rules live in the domain.
- Orchestration lives in controllers.
- Qt widgets only display state and forward input.
- Infrastructure implements the domain's interfaces and is wired together in a single composition root.

Choose design patterns to solve concrete problems within that structure, and make the structure visible in your design document through layer, class, and sequence diagrams. If you follow the architecture from the first commit, each deliverable extends the previous one and you avoid rewrites.
