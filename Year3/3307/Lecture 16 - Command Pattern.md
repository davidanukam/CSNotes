# Lecture 16 - Command Pattern

The **Command pattern** turns a request or operation into its own object. That object holds everything needed to carry out the action, so the code that triggers it doesn't need to know what the action does. It is one of the [behavioral design patterns](Lecture%2015%20-%20Iterator%20Pattern.md).

## The Problem: A Universal Remote

Suppose you are designing a universal home automation remote. It should:

- Control several devices, both current and future ones, such as lights, fans, a TV, and a thermostat.
- Perform several actions on each device, from basic on/off to adjustments like fan speed or dimming.
- Accept new devices and actions with minimal changes to existing code.

## Direct Invocation Approach

In the **direct invocation** approach, each button on the remote calls a specific method on a device. Buttons are hardwired to device-specific actions like "Turn on Light" or "Adjust Fan Speed."

```cpp
class Light {
public:
    void turnOn() { std::cout << "The light is on." << std::endl; }
    void turnOff() { std::cout << "The light is off." << std::endl; }
};

class Fan {
public:
    void turnOn() { std::cout << "The fan is on." << std::endl; }
    void turnOff() { std::cout << "The fan is off." << std::endl; }
};
```

The remote holds both devices and has one method per action:

```cpp
class RemoteControl {
private:
    Light* light;
    Fan* fan;

public:
    RemoteControl(Light* l, Fan* f) : light(l), fan(f) {}

    void turnOnLight() { light->turnOn(); }
    void turnOffLight() { light->turnOff(); }
    void turnOnFan() { fan->turnOn(); }
    void turnOffFan() { fan->turnOff(); }
};
```

```cpp
int main() {
    Light light;
    Fan fan;
    RemoteControl remote(&light, &fan);

    remote.turnOnLight();
    remote.turnOffLight();
    remote.turnOnFan();
    remote.turnOffFan();
    return 0;
}
```

```text
The light is on.
The light is off.
The fan is on.
The fan is off.
```

### Problems with Direct Invocation

- **Tight coupling:** `RemoteControl` depends directly on `Light` and `Fan` and has to know their methods. A change in either device can force a change in the remote.
- **Poor scalability:** adding a TV means editing `RemoteControl` to add `turnOnTV()` and `turnOffTV()`. The class grows and gets harder to maintain with every device.
- **No reusability:** the actions are hardcoded into the remote. A different remote for another room ends up duplicating similar code.
- **Single Responsibility violation:** `RemoteControl` handles both triggering actions and knowing device-specific details, so a change in device behavior can disrupt it. See [SOLID Principles](Lecture%206%20-%20SOLID%20Principles.md).

## Refactoring with the Command Pattern

The fix is to put an object between the remote and the device. Each action becomes a **command** object that stores which device to act on and which method to call. The remote only knows how to run a command.

Once actions are objects, you can store and pass them around like any other data. That makes it easier to add new commands and opens the door to undo/redo, queuing actions, and logging a history of commands.

### Participants

| Role | Responsibility | In this example |
| --- | --- | --- |
| Command | Declares the interface for running an action, usually `execute()` | `Command` |
| Concrete Command | Binds a receiver to one of its actions and implements `execute()` | `LightOnCommand`, `LightOffCommand`, `FanOnCommand`, `FanOffCommand` |
| Receiver | Knows how to perform the actual work | `Light`, `Fan` |
| Invoker | Holds a command and triggers it | `RemoteControl` |
| Client | Creates receivers and commands, connects them, and gives commands to the invoker | `main()` |

```text
Client
  | creates receivers and commands, then calls setCommand()
  v
RemoteControl --execute()--> Command
  (invoker)                     ^
                                | implements
                         LightOnCommand --turnOn()--> Light
                       (concrete command)           (receiver)
```

### Command Interface

```cpp
class Command {
public:
    virtual void execute() = 0;
    virtual ~Command() = default;
};
```

### Receivers

`Light` and `Fan` stay exactly as they were in the direct invocation version. They know nothing about commands or remotes.

### Concrete Commands

Each concrete command stores a pointer to its receiver and calls one specific method inside `execute()`.

```cpp
class LightOnCommand : public Command {
private:
    Light* light;

public:
    LightOnCommand(Light* l) : light(l) {}
    void execute() override { light->turnOn(); }
};

class LightOffCommand : public Command {
private:
    Light* light;

public:
    LightOffCommand(Light* l) : light(l) {}
    void execute() override { light->turnOff(); }
};
```

`FanOnCommand` and `FanOffCommand` have the same shape. They store a `Fan*` and call `fan->turnOn()` and `fan->turnOff()`.

### Invoker

`RemoteControl` now holds a single `Command*`. Its only job is to store a command and run it when the button is pressed.

```cpp
class RemoteControl {
private:
    Command* command = nullptr;

public:
    void setCommand(Command* cmd) { command = cmd; }

    void pressButton() {
        if (command) {
            command->execute();
        } else {
            std::cout << "No command set." << std::endl;
        }
    }
};
```

> [!WARNING]
> Initialize `command` to `nullptr`. If you declare it as a bare `Command* command;` and call `pressButton()` before `setCommand()`, the `if (command)` check reads an uninitialized pointer, which is undefined behavior.

### Client

```cpp
int main() {
    // Receivers
    Light light;
    Fan fan;

    // Commands
    LightOnCommand lightOn(&light);
    LightOffCommand lightOff(&light);
    FanOnCommand fanOn(&fan);
    FanOffCommand fanOff(&fan);

    // Invoker
    RemoteControl remote;

    remote.setCommand(&lightOn);
    remote.pressButton();

    remote.setCommand(&lightOff);
    remote.pressButton();

    remote.setCommand(&fanOn);
    remote.pressButton();

    remote.setCommand(&fanOff);
    remote.pressButton();

    return 0;
}
```

```text
The light is on.
The light is off.
The fan is on.
The fan is off.
```

The output matches the direct version. What changed is that every action now goes through the same `pressButton()` call.

### How It Flows

1. **The client creates the receiver.** `Light light;` is the object that will ultimately carry out the action.
2. **The client creates the command.** `LightOnCommand lightOn(&light);` passes the receiver in through the constructor. This is [dependency injection](Lecture%207%20-%20Dependency%20Injection.md), and it tells `lightOn` which `Light` to control.
3. **The client creates the invoker.** `RemoteControl remote;` starts with no command assigned.
4. **The client sets the command.** `remote.setCommand(&lightOn);` stores it. The remote now has a command but still doesn't know what it does.
5. **The invoker executes the command.** `remote.pressButton()` calls `command->execute()`. Virtual dispatch picks `LightOnCommand::execute()`.
6. **The command forwards to the receiver.** `LightOnCommand::execute()` calls `light->turnOn()`.
7. **The receiver performs the action.** `Light::turnOn()` prints `The light is on.`

### Why the Refactoring Works

`RemoteControl` depends only on the abstract `Command` interface. The device-specific knowledge that used to sit in `turnOnLight()` and its siblings moved into separate command classes. To support a TV, you write a `TV` receiver and a `TVOnCommand`, then pass that command to `setCommand()`. `RemoteControl` is untouched, which is the Open/Closed Principle at work.

The same command can also be handed to any other invoker, such as a second remote, a timer, or a voice assistant.

### Adding Undo, Queuing, and Logging

Because a command is an object, these features build naturally on top of it:

- **Undo/redo:** add an `undo()` method to `Command`. For `LightOnCommand`, `undo()` could call `light->turnOff()`. The invoker pushes each executed command onto a history stack and calls `undo()` on the most recent one. Redo runs `execute()` on it again.
- **Queuing:** put commands in a queue and execute them later.
- **Logging:** record each command as it runs, either inside the commands or in a wrapper around them.

Wrapping commands in a higher-level structure lets you add logging or history while leaving the existing command classes alone.

## Direct Invocation vs Command

| | Direct invocation | Command pattern |
| --- | --- | --- |
| What the remote holds | A pointer to each device | A `Command*` |
| How actions are triggered | One method per action | One generic `pressButton()` |
| Adding a device | Edit `RemoteControl` | Add a receiver and command classes |
| Changing a button's action | Edit the code | Call `setCommand()` at runtime |
| Reusing an action | Copy code into another remote | Give the same command to another invoker |
| Undo, queuing, logging | Hard, since an action is just a call | Natural, since an action is an object |

## Pros and Cons

**Pros**

- **Loose coupling:** the invoker knows only about commands, so it is independent of specific devices.
- **Scalability:** new commands for new devices or actions can be added without modifying the invoker.
- **Reusability:** each command is independent and works with different invokers.
- **Flexibility:** undo/redo, queuing, and logging fit on top of the same structure.

**Cons**

- The number of classes grows quickly. Even this small example needs four command classes for four one-line actions.
- There is an extra layer of indirection between the button press and the device, which makes simple calls harder to trace.
- The client has more setup work, since it has to create and wire up the commands.

## When to Use It

Use the Command pattern when:

- You want to parameterize an object with an action, like assigning actions to buttons, menu items, or keyboard shortcuts.
- The same action can be triggered from several places.
- You need undo/redo, macros, or replay.
- Actions should be queued, scheduled, or logged.

For a handful of fixed actions that will never change and need none of these features, a direct method call is simpler.

## Comparison with Similar Patterns

| Pattern | How it differs from Command |
| --- | --- |
| [Strategy](Lecture%2017%20-%20Observer%20and%20Strategy%20Patterns.md) | The class structure looks almost identical. A strategy is one of several interchangeable ways to do the *same* task, such as different sorting algorithms. A command represents a distinct action, such as turning on a light or raising the fan speed. |
| [Chain of Responsibility](Lecture%2019%20-%20Chain%20of%20Responsibility,%20Template%20Method%20and%20Combined%20Patterns.md) | Both decouple the sender of a request from its receiver. In Command, the client fixes the receiver when it builds the command. In a chain, the request travels along handlers until one deals with it. |
| [Observer](Lecture%2017%20-%20Observer%20and%20Strategy%20Patterns.md) | A command sends one specific request to a known receiver. An observer setup broadcasts a state change to any number of subscribers. |
| [Adapter](Lecture%2013%20-%20Adapter%20and%20Bridge%20Patterns.md) | Both wrap another object behind a different interface. An adapter makes an incompatible interface fit. A command packages a request so it can be stored, queued, or undone. |
| [Composite](Lecture%2011%20-%20Decorator%20and%20Composite%20Patterns.md) | The two combine well. A macro command holds a list of commands and runs them all in its own `execute()`. |
