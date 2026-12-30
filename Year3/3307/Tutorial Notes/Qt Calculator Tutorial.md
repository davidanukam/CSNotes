# Qt Calculator Tutorial

**Qt** is a cross-platform C++ framework for building graphical applications. It gives you ready-made windows, buttons, text boxes, and menus, along with modules that have nothing to do with the GUI, such as database access and XML parsing.

Here we use it to build a small calculator: two text boxes for input, four buttons for `+`, `-`, `/`, and `*`, and a third text box that shows the result.

## What Qt Is

Three names come up constantly, and they are easy to mix up:

- **Qt Framework**: the C++ libraries your app is built on.
- **Qt Creator**: the IDE where you write, design, build, and run the app.
- **Qt Designer**: the drag-and-drop editor for laying out a window. It is built into Qt Creator.

### Qt Tools

| Tool | What it does | Role in the calculator |
| --- | --- | --- |
| Qt Creator | Cross-platform IDE for writing, building, and running code | Write the logic and run the calculator |
| Qt Designer | GUI layout and forms builder | Place the text boxes and buttons in `mainwindow.ui` |
| Qt SDK | Library of ready-made C++ classes | Provides `QPushButton`, `QLineEdit`, and `QLabel` |
| Qt Linguist | Translates the app's text into other languages | Not needed for this course |
| qmake | Turns project settings into build files | Not used directly, since Qt Creator handles building |
| IDE plugins | Integration with Visual Studio and Eclipse | Only if you prefer those editors |

For this course you only need Qt Creator, Qt Designer, and the Qt library.

### Why Use Qt

- **One codebase, many platforms.** The same code builds for Windows, macOS, and Linux, plus mobile and embedded targets.
- **Native performance.** Qt apps are compiled C++, so they start fast and run efficiently.
- **Complete toolkit.** Qt has decades of development behind it, extensive documentation, and a large community.
- **Industry use.** Many commercial products build their interfaces with Qt.

## Qt Design Studio and QML

**Qt Design Studio** is a separate tool aimed at UI designers. It generates **QML** (Qt Modeling Language), a declarative language that describes what the screen contains: each shape's color, size, and position. The calculator below uses Qt Widgets and C++ instead, so treat this section as background.

Drawing a yellow 200 by 200 square named `myRectangle` produces:

```qml
Rectangle {
    id: myRectangle
    x: 800
    y: 600
    width: 200
    height: 200
    color: "#f5c518"
}
```

Nobody types that code by hand, and you can run it right away to see the UI. A typical workflow goes like this:

1. Designers create the look in a tool such as Figma or Adobe XD.
2. Qt Design Studio imports the design, makes it interactive, and previews it.
3. QML code is generated automatically.
4. Developers add behavior and test the app.

Feedback goes back to design, and the team prototypes, tests, and refines several times before launch.

## Installing Qt

On every platform, download the **Qt Online Installer** from [qt.io/download-qt-installer](https://www.qt.io/download-qt-installer), sign in with a free Qt account, and select the latest Qt 6 for desktop development along with Qt Creator. The installer also brings in the CMake and Ninja build tools. Plan for a few gigabytes of free space (about 3.5 GB on macOS).

| OS | Before installing | What to select |
| --- | --- | --- |
| macOS | Install Xcode from the App Store, open it once to accept the license, then run `sudo xcode-select --switch /Applications/Xcode.app` | The macOS component |
| Windows | Nothing extra | A 64-bit compiler. MinGW is the simplest choice |
| Linux (Ubuntu/Debian) | `sudo apt install build-essential libgl1-mesa-dev`, then `chmod +x qt-online-installer-linux-*.run` and run it with `./qt-online-installer-linux-*.run` | GCC 64-bit |

When the download finishes, launch Qt Creator.

## Opening and Creating Projects

To open an existing project:

1. Go to **File > Open File or Project**.
2. Select the project file: `CMakeLists.txt`, a `.pro` file, or a `.qmlproject` file.
3. On the Configure Project screen, tick the **kit** that matches your Qt version and compiler, then click Configure Project. A kit is the combination of Qt version, compiler, and debugger used to build.
4. Run it with the green play button or Ctrl+R (Cmd+R on macOS).

To create a new project, start the New Project wizard and work through these steps:

1. Choose a template under **Application (Qt)**. Pick **Qt Widgets Application** for this calculator.
2. Give the project a name and choose where to save it.
3. Keep `QMainWindow` as the base class and leave form generation on, so that Qt Creator makes a `.ui` file.
4. Tick your Qt kit with the Debug build configuration, then finish the wizard.

## How a Qt Project Fits Together

Building a Qt app follows four steps: draw the window in Qt Designer, let Qt convert that design into C++ at build time, write what each button does, and run the app from Qt Creator.

The Projects panel groups the generated files into three folders:

| Folder | File | Purpose |
| --- | --- | --- |
| Forms | `mainwindow.ui` | The design. Buttons, text boxes, and labels placed in Qt Designer |
| Header Files | `mainwindow.h` | The declarations of the `MainWindow` class, its functions, and its variables |
| Source Files | `main.cpp` | The entry point that starts the app |
| Source Files | `mainwindow.cpp` | The logic that runs when buttons are clicked |

`CMakeLists.txt` sits at the top and holds the build settings. Qt Creator writes it, and you rarely need to change it.

This is the generated `main.cpp`:

```cpp
#include "mainwindow.h"

#include <QApplication>

int main(int argc, char *argv[])
{
    QApplication a(argc, argv);
    MainWindow w;
    w.show();
    return QApplication::exec();
}
```

`QApplication` sets up the Qt application. `w` is the window, `show()` puts it on screen, and `exec()` starts the **event loop**, which waits for clicks and other events until the window closes. Older Qt Creator versions write the last line as `return a.exec();`, which does the same thing.

## Designing the Window

Double-click `mainwindow.ui` to open it in Qt Designer.

![QtDesignerPanelLayout](../assets/QtDesignerPanelLayout.png)

The numbers mark the five areas of the designer. The Object Inspector in this screenshot uses different widget names from the ones we use below.

1. **Widget Box** (left): every control you can add, grouped into categories such as Layouts, Buttons, and Item Views. The Filter box finds one by name.
2. **Form canvas** (center): the window you are designing. A `QMainWindow` has a menu bar, a status bar, and a central widget named `centralwidget` that holds your controls.
3. **Object Inspector** (top right): a tree of every object with its `objectName` and class. Click a row to select that widget.
4. **Property Editor** (bottom right): properties of the selected object, such as `objectName`, `geometry`, and `text`. Changing them here saves you from setting them in code.
5. **Bottom tabs**: the Action Editor lists menu and toolbar actions, and the Signals and Slots Editor connects events to functions.

Drag a widget from the Widget Box onto the form to add it. Click it on the form or in the Object Inspector to select it, drag it to move it, and drag its blue handles to resize it. The arrow keys nudge a widget, Delete removes it, and Ctrl+Z (Cmd+Z) undoes.

### The Calculator's Widgets

![QtCalculatorFormDesign](../assets/QtCalculatorFormDesign.png)

Each label sits beside a text box, with the four operator buttons in a row between the inputs and the result.

| Widget | Qt class | What it does | `objectName` |
| --- | --- | --- | --- |
| 3 labels | `QLabel` | Show fixed text: "First Number", "Second Number", and "Result is". The user cannot type in them | `lblFirst`, `lblSecond`, `lblResult` (optional, since the text rarely changes) |
| 3 line edits | `QLineEdit` | Text boxes. Two take the numbers and the third shows the result | `txtFirst`, `txtSecond`, `txtResult` |
| 4 push buttons | `QPushButton` | Run code when clicked, one per operation | `btnAdd`, `btnSubtract`, `btnDivide`, `btnMultiply` |

Tick the `readOnly` property on `txtResult` so the user cannot edit the answer.

The naming rule is a short prefix for the type (`lbl`, `txt`, `btn`) followed by the purpose. Set `objectName` in the Property Editor, or right-click the widget and choose **Change objectName...**. Whatever you choose is the name you use in code.

## Signals and Slots

Qt connects events to code with signals and slots:

- A **signal** is an announcement a widget emits, such as "I was clicked."
- A **slot** is a function that runs when the signal arrives.
- `connect()` links the two.

```text
Push Button  -- clicked() -->  connect()  -->  on_btnAdd_clicked()
 (signal)                                          (slot)
```

You write the slot. Qt handles the event and calls your function for you. This is the [Observer pattern](../Lecture%2017%20-%20Observer%20and%20Strategy%20Patterns.md) in action.

### Creating a Button's Slot

1. Right-click the `+` button (`btnAdd`) on the form and choose **Go to slot...**.
2. Select `clicked()` under `QAbstractButton` and click OK.
3. Qt Creator adds `on_btnAdd_clicked()` to `mainwindow.cpp` and declares it in `mainwindow.h`.
4. Write the addition code inside that function.

```cpp
void MainWindow::on_btnAdd_clicked()
{
    // your addition code here
}
```

The declaration it adds to `mainwindow.h` looks like this:

```cpp
private slots:
    void on_btnAdd_clicked();
```

You never call `connect()` yourself here. Qt automatically connects any slot named `on_<objectName>_<signal>()`, so the function name must match the button's `objectName` exactly. Name your widgets before creating their slots.

### Available Signals

| Signal | Emitted when | Use in the calculator |
| --- | --- | --- |
| `clicked()` | A button is pressed and released | Yes, runs the operation |
| `pressed()` / `released()` | The mouse button goes down / comes up | Not needed, `clicked()` covers it |
| `toggled(bool)` | A checkable button switches on or off | Not used, our buttons are not checkable |
| `customContextMenuRequested(QPoint)` | The user right-clicks a widget set up for a custom menu | Optional extra feature |
| `windowTitleChanged(QString)`, `windowIconChanged(QIcon)` | The window title or icon changes (from `QWidget`) | Not used |
| `destroyed()`, `objectNameChanged(QString)` | The object is deleted or renamed (from `QObject`) | Rarely needed |

## Writing the Calculation Logic

Add this to `mainwindow.cpp`:

```cpp
int firstNum, secondNum, result;

void MainWindow::on_btnAdd_clicked()
{
    firstNum  = ui->txtFirst->text().toInt();
    secondNum = ui->txtSecond->text().toInt();
    result    = firstNum + secondNum;
    ui->txtResult->setText(QString::number(result));
}
```

`ui` is a pointer to the object Qt generates from `mainwindow.ui`, and each widget is reachable through it by its `objectName`.

1. **Declare the variables.** The three `int`s sit outside the functions so every button's slot can use them.
2. **Read the text boxes.** `text()` returns what the user typed as a `QString`, and `toInt()` converts that text to a whole number.
3. **Calculate.** The `+` operator adds the numbers and stores the answer in `result`.
4. **Show the result.** `QString::number()` turns the `int` back into text, and `setText()` displays it in `txtResult`.

If the user types 7 and 5 and clicks `+`, `txtResult` shows 12.

> [!WARNING]
> `toInt()` only accepts whole numbers. Any text it cannot convert becomes `0`, and that includes decimals, so both `"2.5"` and `"abc"` give `0`. Use `toDouble()` and `double` variables if you want decimals.

### The Other Operations

Repeat **Go to slot...** for the other three buttons. Subtraction and multiplication are the same code with `-` or `*` in place of `+`, inside `on_btnSubtract_clicked()` and `on_btnMultiply_clicked()`.

Division needs one extra check, because dividing an `int` by zero is undefined behavior and can crash the program:

```cpp
void MainWindow::on_btnDivide_clicked()
{
    firstNum  = ui->txtFirst->text().toInt();
    secondNum = ui->txtSecond->text().toInt();

    if (secondNum == 0) {
        ui->txtResult->setText("Cannot divide by 0");
        return;
    }

    result = firstNum / secondNum;
    ui->txtResult->setText(QString::number(result));
}
```

Since both operands are `int`s, this is integer division: 7 / 2 gives 3.

Putting the arithmetic directly in the slots is fine for a toy app. In a larger project you would move it out of `MainWindow`, as described in [Mapping to C++ and Qt](../Architectural%20Overview%20Notes/Mapping%20to%20C++%20and%20Qt.md).

## Running and Packaging

While developing, click the green play button in Qt Creator. To give the app to someone who does not have Qt installed, you have to ship the Qt libraries with it:

| OS | How to package |
| --- | --- |
| macOS | Build a Release version, then run `macdeployqt` on the `.app` to bundle the Qt frameworks |
| Windows | Run `windeployqt` on the `.exe` to copy the Qt DLLs next to it |
| Linux | Ship the required Qt libraries with the app, or package it as an AppImage |

## Recap

1. **Install** Qt Creator and a compiler with the Qt Online Installer.
2. **Create** a Qt Widgets project based on `QMainWindow`.
3. **Design** the text boxes and buttons in `mainwindow.ui`.
4. **Connect** each button's `clicked()` signal to a slot.
5. **Code** the logic for each operation.
6. **Run** the app in Qt Creator, then package it for your platform.

## Further Resources

Documentation and guides for both UI development and data handling in Qt:

- [Official Qt documentation](https://doc.qt.io)
- [Qt Creator manual](https://doc.qt.io/qtcreator/)
- [Basic details (Qt for Beginners)](https://wiki.qt.io/Qt_for_Beginners)
- [Installation guide](https://doc.qt.io/qtcreator/creator-how-to-install.html)
- [Installation on Ubuntu](https://doc.qt.io/qt-6/linux.html)
- [Build and run applications](https://doc.qt.io/qtcreator/creator-build-example-application.html)
- [Create your first application](https://doc.qt.io/qtcreator/creator-writing-program.html)
- [Qt overview](https://doc.qt.io/qt-6/overviews.html)
- [Sample applications and code tutorials](https://doc.qt.io/qt-6/qtexamplesandtutorials.html)

YouTube tutorials:

- [Crash course](https://www.youtube.com/watch?v=cXojtB8vS2E)
- [Qt C++ GUI tutorials](https://youtube.com/playlist?list=PLS1QulWo1RIZiBcTr5urECberTITj7gjA)
- [Introduction to Qt/QML](https://www.youtube.com/watch?v=JxyTkXLbcV4&list=PL6CJYn40gN6hdNC1IGQZfVI707dh9DPRc)
