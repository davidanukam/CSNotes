# Lecture 21 - Software Testing and GoogleTest

**Testing** is the systematic evaluation of software to make sure it behaves as intended, meets its requirements, and performs reliably under different conditions. It covers finding defects, verifying functionality, and validating that the software is fit for its purpose.

## Kinds of Testing

| Kind | What it checks | Example or tools |
| --- | --- | --- |
| **Unit testing** | One component or function in isolation, checking that specific inputs give the correct outputs | GoogleTest (C++), JUnit (Java), pytest (Python) |
| **Integration testing** | How several components or systems interact, including data flow and communication | An API reading from and writing to a database |
| **System testing** | The complete system, through end-to-end workflows and overall behavior | A shopping cart from product selection to checkout |
| **Performance testing** | Behavior under load or stress, to check scalability and resource efficiency | JMeter, LoadRunner |

**Quality assurance (QA)** is the umbrella over all of these. It covers every process used to make sure software meets its quality standards, including manual and automated testing, defect tracking, and [usability evaluations](Lecture%2020%20-%20Usability%20Testing%20and%20Heuristic%20Evaluation.md).

### Validation and Verification

Testing serves two goals that are easy to mix up:

| | Validation | Verification |
| --- | --- | --- |
| Question | "Are we building the right product?" | "Are we building the product right?" |
| Checks that | The software meets user needs and requirements | The software matches its design specifications |
| Example | Testing a mobile app with users to see whether it meets their needs and is pleasant to use | Reviewing the app's code to confirm it follows the design specifications and best practices |

## Test Declarations and Assertions

**GoogleTest** is Google's unit testing framework for C++. Include `<gtest/gtest.h>` to use it.

### Declaring a Test

The `TEST` macro defines one test case. The names say what you are testing, and the body checks the conditions that must hold.

```cpp
TEST(TestSuiteName, TestCaseName) {
    // Test logic goes here
}
```

A **test suite** groups related tests. Both names are plain identifiers without quotes, and each test name must be unique within its suite.

### EXPECT and ASSERT

**Assertions** are the checks inside a test. If any assertion fails, the test fails. There are two families:

- `EXPECT_*` records the failure and keeps running the test. Use it when you want to check several independent conditions in one test.
- `ASSERT_*` stops the current test immediately. Use it for a condition that must hold before the rest of the test makes sense, such as checking that a pointer is not null before dereferencing it.

```cpp
EXPECT_EQ(2 + 2, 4);  // Passes
EXPECT_EQ(2 * 2, 5);  // Fails, but the test continues

ASSERT_EQ(2 + 2, 4);  // Passes, continues
ASSERT_EQ(2 * 2, 5);  // Fails, this test stops here
```

A failed `ASSERT_*` only ends the test it is in. The other tests in the program still run.

### Common Assertions

Each of these also has an `ASSERT_*` version.

| Assertion | Passes when | Example |
| --- | --- | --- |
| `EXPECT_EQ(a, b)` | `a == b` | `EXPECT_EQ(2 + 2, 4);` |
| `EXPECT_NE(a, b)` | `a != b` | `EXPECT_NE(2 + 2, 5);` |
| `EXPECT_LT(a, b)` | `a < b` | `EXPECT_LT(2, 5);` |
| `EXPECT_GT(a, b)` | `a > b` | `EXPECT_GT(5, 2);` |
| `EXPECT_TRUE(condition)` | `condition` is true | `EXPECT_TRUE(2 < 5);` |
| `EXPECT_FALSE(condition)` | `condition` is false | `EXPECT_FALSE(2 > 5);` |

GoogleTest accepts the actual and expected values in either order. These examples put the actual value first.

Putting it together:

```cpp
TEST(MathTests, BasicOperations) {
    EXPECT_EQ(2 + 2, 4);   // Passes
    EXPECT_NE(3 * 3, 10);  // Passes
    ASSERT_GT(5, 2);       // Passes, test continues
    ASSERT_TRUE(2 < 1);    // Fails, test stops here
}
```

The first three checks pass. The last one fails, so `MathTests.BasicOperations` is reported as failed.

## Fixtures

A **fixture** holds reusable setup and teardown code for a group of related tests. Every test in the group starts from the same consistent environment, and you write that preparation once.

A fixture has three parts:

- A **fixture class** that inherits publicly from `::testing::Test`.
- `SetUp()`, which runs before each test to initialize things, and `TearDown()`, which runs after each test to clean up.
- **Member variables**, declared `protected`, that the tests can access directly.

Tests share the setup code, while each one gets its own state. GoogleTest creates a fresh fixture object for every test, so a change made in one test never leaks into the next.

### The Class Under Test

Here is a simple `BankAccount`. Each test needs a fresh account with a known starting balance.

```cpp
#include <stdexcept>

class BankAccount {
    int balance;

public:
    explicit BankAccount(int initialBalance) : balance(initialBalance) {}

    void deposit(int amount) {
        if (amount < 0) throw std::invalid_argument("Cannot deposit a negative amount");
        balance += amount;
    }

    void withdraw(int amount) {
        if (amount > balance) throw std::runtime_error("Insufficient funds");
        balance -= amount;
    }

    int getBalance() const {
        return balance;
    }
};
```

### The Fixture Class

```cpp
#include <gtest/gtest.h>

class BankAccountTest : public ::testing::Test {
protected:
    BankAccount* account;

    // Runs before each test
    void SetUp() override {
        account = new BankAccount(100);
    }

    // Runs after each test
    void TearDown() override {
        delete account;
    }
};
```

The members are `protected` because each test becomes a subclass of the fixture. `private` members would be out of reach.

### Tests That Use the Fixture

Declare these tests with `TEST_F`. Its first argument must be the name of the fixture class.

```cpp
TEST_F(BankAccountTest, DepositIncreasesBalance) {
    account->deposit(50);
    EXPECT_EQ(account->getBalance(), 150);
}

TEST_F(BankAccountTest, WithdrawDecreasesBalance) {
    account->withdraw(30);
    EXPECT_EQ(account->getBalance(), 70);
}

TEST_F(BankAccountTest, WithdrawThrowsForInsufficientFunds) {
    EXPECT_THROW(account->withdraw(200), std::runtime_error);
}

TEST_F(BankAccountTest, DepositThrowsForNegativeAmount) {
    EXPECT_THROW(account->deposit(-50), std::invalid_argument);
}
```

For each of these four tests, GoogleTest creates a `BankAccountTest`, calls `SetUp()`, runs the test body, and calls `TearDown()`. That is why the withdrawal test starts at 100 even though the deposit test ran first and left its own account at 150.

`EXPECT_THROW(statement, exception_type)` passes only if the statement throws an exception of that type.

> [!WARNING]
> Use `TEST_F` for every test in a fixture's suite. Writing `TEST(BankAccountTest, ...)` mixes a plain test with fixture tests in the same suite, which GoogleTest reports as an error.

Fixtures remove duplicated setup code, give every test the same starting point, and let one change to `SetUp()` or `TearDown()` apply to the whole suite.

## Mocking

**Mocking** replaces a dependency with a simulated version during a test. You can then test one unit without worrying about how its dependencies behave, and you can check how your code interacts with them. GoogleTest's mocking library is **Google Mock** (gmock), included with `<gmock/gmock.h>`.

A mocked test has four pieces:

- **Mock class**: a fake version of the real dependency, with methods defined by `MOCK_METHOD`.
- **Expectations**: `EXPECT_CALL` statements that say which calls should happen.
- **Behavior injection**: what the mock returns or does when it is called.
- **Verification**: a check that the code under test used the mock as expected.

### Scenario

`OrderProcessor` calculates discounted prices. It asks an external `DiscountService` for the discount percentage. The real service might query a slow database or return unpredictable values, so the test swaps in a mock.

### Step 1: Define the Interface

`OrderProcessor` depends only on an abstract interface. The pure virtual method is what lets a mock stand in for the real service.

```cpp
class DiscountService {
public:
    virtual ~DiscountService() = default;
    virtual int getDiscountPercentage(int customerId) = 0;
};
```

### Step 2: Write the Class Under Test

```cpp
class OrderProcessor {
    DiscountService& discountService;

public:
    explicit OrderProcessor(DiscountService& service) : discountService(service) {}

    int calculateFinalPrice(int customerId, int price) {
        int discount = discountService.getDiscountPercentage(customerId);
        return price - (price * discount / 100);
    }
};
```

The constructor takes the service from outside. This is [dependency injection](Lecture%207%20-%20Dependency%20Injection.md), and it is what makes mocking possible. If `OrderProcessor` created its own service internally, the test would have no way to substitute a mock.

### Step 3: Create the Mock Class

```cpp
#include <gmock/gmock.h>

class MockDiscountService : public DiscountService {
public:
    MOCK_METHOD(int, getDiscountPercentage, (int customerId), (override));
};
```

`MOCK_METHOD` takes the return type, the method name, the parameter list in parentheses, and optional specifiers in parentheses. For a `const` method you would write `(const, override)`.

### Step 4: Write the Test

```cpp
using ::testing::Return;

TEST(OrderProcessorTest, CalculatesFinalPriceCorrectly) {
    // 1. Create the mock
    MockDiscountService mockService;

    // 2. Set expectations
    EXPECT_CALL(mockService, getDiscountPercentage(123))  // Called with 123
        .Times(1)                                         // Exactly once
        .WillOnce(Return(10));                            // Simulate a 10% discount

    // 3. Run the code under test
    OrderProcessor processor(mockService);
    int finalPrice = processor.calculateFinalPrice(123, 100);

    // 4. Check the result
    EXPECT_EQ(finalPrice, 90);
}
```

Here is what happens:

1. `EXPECT_CALL` registers an expectation before the code under test runs.
2. `calculateFinalPrice(123, 100)` calls `getDiscountPercentage(123)` through the interface, which reaches the mock.
3. The mock returns 10, as `WillOnce(Return(10))` specified.
4. The price comes out as `100 - (100 * 10 / 100) = 90`, and `EXPECT_EQ` confirms it.
5. When `mockService` is destroyed at the end of the test, gmock verifies that the method was called exactly once with 123. If it was never called, the test fails there. A call with a different argument, or a second call, fails immediately.

### Expectations with EXPECT_CALL

`EXPECT_CALL` defines what the mock should do and how often it should be called. The `.Times()` clause sets the count, called the **cardinality**:

| Clause | Expected number of calls |
| --- | --- |
| `.Times(1)` | Exactly once |
| `.Times(::testing::AtLeast(1))` | At least once |
| `.Times(::testing::AnyNumber())` | Any number, including zero |

If you leave out `.Times()` and give no actions, gmock expects exactly one call.

### Behavior with WillOnce and WillRepeatedly

- `.WillOnce(Return(value))` supplies the return value for one call. Several `WillOnce` clauses are used up in order.
- `.WillRepeatedly(Return(value))` supplies the return value for every remaining call.

When the call count has no upper limit, use `WillRepeatedly` so that every call has an action:

```cpp
EXPECT_CALL(mockService, getDiscountPercentage(123))
    .Times(::testing::AtLeast(1))
    .WillRepeatedly(Return(20));
```

With a single `WillOnce` here, a second call would run out of actions and gmock would warn and return the default value 0.

You can chain both kinds. The `_` matcher accepts any `customerId`:

```cpp
EXPECT_CALL(mockService, getDiscountPercentage(::testing::_))
    .WillOnce(Return(10))
    .WillOnce(Return(15))
    .WillRepeatedly(Return(5));
```

The first call returns 10, the second returns 15, and every later call returns 5. Since there is no `.Times()`, gmock infers the count from the actions. Two `WillOnce` clauses followed by `WillRepeatedly` means at least two calls, so the test fails if the method is called fewer than twice.

## Parameterized Tests

A **parameterized test** runs the same test logic many times with different inputs. You write the logic once and supply a list of values. That makes it cheap to cover many scenarios and edge cases, and adding a new case only means adding an entry to the list.

There are three steps:

1. Derive a test class from `::testing::TestWithParam<Type>`, where `Type` is the type of the parameter.
2. Write the test with `TEST_P` and read the current value with `GetParam()`.
3. Supply the values with `INSTANTIATE_TEST_SUITE_P`.

### The Class Under Test

```cpp
class Calculator {
public:
    int add(int a, int b) const {
        return a + b;
    }

    int subtract(int a, int b) const {
        return a - b;
    }
};
```

### Define the Test Class

Each case needs four values: the operands `a` and `b`, the expected result, and the operation (`"add"` or `"subtract"`). A `std::tuple` packs them into one parameter.

```cpp
#include <gtest/gtest.h>
#include <string>
#include <tuple>

class CalculatorTest
    : public ::testing::TestWithParam<std::tuple<int, int, int, std::string>> {};
```

### Write the Test Logic

`std::get<N>` pulls out element `N` of the tuple, counting from 0.

```cpp
TEST_P(CalculatorTest, Operations) {
    Calculator calculator;

    int a = std::get<0>(GetParam());                  // First operand
    int b = std::get<1>(GetParam());                  // Second operand
    int expected = std::get<2>(GetParam());           // Expected result
    std::string operation = std::get<3>(GetParam());  // Operation type

    if (operation == "add") {
        EXPECT_EQ(calculator.add(a, b), expected);
    } else if (operation == "subtract") {
        EXPECT_EQ(calculator.subtract(a, b), expected);
    } else {
        FAIL() << "Unknown operation: " << operation;
    }
}
```

The final `else` matters. Without it, a typo such as `"ad"` would skip both branches and the test would pass without checking anything.

### Provide the Test Data

```cpp
INSTANTIATE_TEST_SUITE_P(
    CalculatorTests,  // Prefix for this set of values
    CalculatorTest,   // Test class name
    ::testing::Values(
        // Addition
        std::make_tuple(1, 1, 2, "add"),
        std::make_tuple(10, 5, 15, "add"),
        std::make_tuple(-1, -1, -2, "add"),
        // Subtraction
        std::make_tuple(5, 3, 2, "subtract"),
        std::make_tuple(10, 5, 5, "subtract"),
        std::make_tuple(-5, -5, 0, "subtract")
    )
);
```

GoogleTest generates six separate tests, named `CalculatorTests/CalculatorTest.Operations/0` through `.../5`. If one case fails, the report points to that case and the others still run.

### Choosing a Test Macro

| Macro | First argument | Use when |
| --- | --- | --- |
| `TEST` | Any suite name | The test is self-contained |
| `TEST_F` | A class derived from `::testing::Test` | Several tests need the same setup |
| `TEST_P` | A class derived from `::testing::TestWithParam<T>` | The same logic should run on many inputs |

## Matchers

A **matcher** describes a condition that a value must satisfy. Matchers give you more flexible checks than plain comparisons like `EXPECT_EQ`. They live in the `::testing` namespace and come with `<gmock/gmock.h>`. The examples below assume `using namespace ::testing;`.

Matchers are used in two places:

```cpp
// In an expectation: EXPECT_CALL(mockObject, methodName(matcher));
EXPECT_CALL(mockObject, method(Gt(10)));  // The argument passed to method must be > 10

// In an assertion: EXPECT_THAT(value, matcher);
EXPECT_THAT(15, Gt(10));                  // 15 must be > 10
```

`EXPECT_THAT` continues after a failure, and `ASSERT_THAT` stops the test.

### Example

```cpp
using ::testing::Gt;
using ::testing::Lt;

class MockCalculator {
public:
    MOCK_METHOD(void, calculate, (int x, int y));
};

TEST(MockCalculatorTest, ArgumentCheck) {
    MockCalculator mock;

    EXPECT_CALL(mock, calculate(Gt(10), Lt(20)));  // x > 10 and y < 20

    mock.calculate(15, 5);  // Passes
}
```

Any call where `x > 10` and `y < 20` satisfies the expectation. A call like `mock.calculate(5, 5)` would fail the test. This example calls the mock directly to keep things short. In a real test, the code under test makes the call.

### Comparison Matchers

| Matcher | Matches when the value is |
| --- | --- |
| `Eq(42)` | Equal to 42 |
| `Ne(42)` | Not equal to 42 |
| `Gt(10)` | Greater than 10 |
| `Lt(10)` | Less than 10 |
| `Ge(10)` | Greater than or equal to 10 |
| `Le(10)` | Less than or equal to 10 |

Inside `EXPECT_CALL`, a bare value such as `123` means the same as `Eq(123)`.

### Logical and Wildcard Matchers

| Matcher | Meaning | Example |
| --- | --- | --- |
| `AllOf(...)` | Every matcher matches (AND) | `AllOf(Gt(10), Lt(20))` matches 11 to 19 |
| `AnyOf(...)` | At least one matches (OR) | `AnyOf(Eq(0), Eq(100))` matches 0 or 100 |
| `Not(...)` | The matcher does not match | `Not(Eq(42))` matches anything but 42 |
| `_` | Any value | `EXPECT_CALL(mockObject, method(_));` |

### String Matchers

| Matcher | Matches a string that |
| --- | --- |
| `StrEq("exact")` | Is exactly `"exact"` |
| `StartsWith("prefix")` | Starts with `"prefix"` |
| `EndsWith("suffix")` | Ends with `"suffix"` |
| `HasSubstr("substring")` | Contains `"substring"` |
| `MatchesRegex("a.*z")` | Fully matches the regular expression, such as `"abcxyz"` |

### Custom Matchers

When no built-in matcher fits, define your own with `MATCHER`. The value being checked is available as `arg`, and the body returns `true` or `false`. The string describes the matcher in failure messages.

```cpp
MATCHER(IsPositive, "is positive") {
    return arg > 0;
}
```

Define it outside any test, then call it like a function:

```cpp
EXPECT_CALL(mockObject, method(IsPositive()));  // Matches if the argument is positive
EXPECT_THAT(5, IsPositive());
```

## Challenges in Testing Design Patterns

Design patterns add indirection, and that indirection can make testing harder.

| Challenge | Patterns involved | Why it is hard |
| --- | --- | --- |
| Ensuring testability | [Singleton, Factory](Lecture%208%20-%20Singleton%20and%20Factory%20Patterns.md) | Tight coupling to a global instance or a concrete creator makes units hard to isolate, so you need mocking or dependency injection |
| Managing dependencies | [Composite, Decorator](Lecture%2011%20-%20Decorator%20and%20Composite%20Patterns.md) | Complex object hierarchies are hard to test fully |
| Testing abstract interfaces | [Strategy](Lecture%2017%20-%20Observer%20and%20Strategy%20Patterns.md), [Command](Lecture%2016%20-%20Command%20Pattern.md) | Every implementation must follow the same contract |
| Mocking complex interactions | Observer, Mediator | Event-driven designs need a lot of mocking |
| Achieving adequate coverage | [State](Lecture%2018%20-%20State%20Pattern.md), Visitor | Polymorphism creates many execution paths |
| Testing performance | [Proxy](Lecture%2012%20-%20Proxy%20and%20Facade%20Patterns.md), [Flyweight](Lecture%2014%20-%20Flyweight%20Pattern.md) | These patterns can affect performance under load |

Two more challenges apply across patterns:

- **Legacy code**: refactoring existing code to introduce or change patterns risks breaking functionality that already works.
- **Tooling limitations**: frameworks such as GoogleTest may struggle with pattern-specific complexities. For example, `MOCK_METHOD` relies on virtual methods, so a dependency that is hard-coded or reached through a static call cannot be mocked directly.
