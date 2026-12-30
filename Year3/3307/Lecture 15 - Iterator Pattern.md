# Lecture 15 - Iterator Pattern

An **iterator** is an object that walks through a collection one element at a time. The code using it asks for "the next element" and never needs to know whether the elements live in an array, a linked list, or a tree. It is the first of the behavioral design patterns covered in this course.

## Behavioral Design Patterns

[Creational patterns](Lecture%208%20-%20Singleton%20and%20Factory%20Patterns.md) deal with how objects are created, and [structural patterns](Lecture%2011%20-%20Decorator%20and%20Composite%20Patterns.md) deal with how objects are put together. **Behavioral design patterns** deal with how objects communicate and interact.

Their goal is flexible, efficient communication. Each object keeps a clear responsibility and depends less on the others, so the objects can still work together smoothly.

| Pattern | What it does |
| --- | --- |
| Iterator | Gives sequential access to the elements of a collection |
| [Chain of Responsibility](Lecture%2019%20-%20Chain%20of%20Responsibility,%20Template%20Method%20and%20Combined%20Patterns.md) | Passes a request along a chain of handlers |
| [Command](Lecture%2016%20-%20Command%20Pattern.md) | Encapsulates an action as an object |
| [Observer](Lecture%2017%20-%20Observer%20and%20Strategy%20Patterns.md) | Notifies other objects when state changes |
| [State](Lecture%2018%20-%20State%20Pattern.md) | Changes an object's behavior based on its state |
| [Strategy](Lecture%2017%20-%20Observer%20and%20Strategy%20Patterns.md) | Lets you switch between algorithms at runtime |
| [Template Method](Lecture%2019%20-%20Chain%20of%20Responsibility,%20Template%20Method%20and%20Combined%20Patterns.md) | Fixes the skeleton of an algorithm and lets subclasses fill in some steps |

## The Iterator Idea

Think of an iterator as a pointer that moves through a collection. The problem it solves is that every data structure is traversed differently. An array uses an index, a linked list follows node pointers, and a tree needs a traversal order. If client code does that work itself, it becomes tied to one structure.

With an iterator, every collection offers the same small interface, usually `hasNext()` and `next()`. That gives you:

- **Consistency and ease of use:** the same calls work for arrays, lists, and trees.
- **Abstraction:** the details of how data is stored and handled stay hidden.
- **Flexibility:** you can swap one collection for another with minimal changes to the client.

### The Librarian Analogy

Imagine you want to go through every book in a library. The iterator is a librarian who hands you one book at a time. You don't need to know how the shelves are laid out. You just keep taking the next book.

```cpp
Iterator* iterator = library.getIterator();

while (iterator->hasNext()) {
    Book book = iterator->next();
    book.display();
}
```

- `getIterator()` gets an iterator for the collection.
- `hasNext()` checks whether more elements are left.
- `next()` returns the next element and advances the iterator.

### Iterators in the C++ Standard Library

The STL uses iterators heavily. Containers such as `std::vector`, `std::list`, and `std::map` all provide them, so you access their elements in a consistent way.

```cpp
std::vector<int> numbers = {1, 2, 3, 4, 5};

for (std::vector<int>::iterator it = numbers.begin(); it != numbers.end(); ++it) {
    std::cout << *it << " ";
}
```

This prints `1 2 3 4 5`.

- `it` is the conventional short name for an iterator.
- `begin()` gives an iterator to the first element, and `end()` gives one just past the last element.
- `++it` moves to the next element.
- `*it` dereferences the iterator to reach the current element.

Because `begin()` and `end()` exist on every standard container, the same style of loop works across container types. STL iterators look like pointers, while the classic pattern uses `hasNext()` and `next()`. The idea is the same.

| Job | Classic pattern | STL |
| --- | --- | --- |
| Start | `getIterator()` | `begin()` |
| Check for more | `hasNext()` | `it != end()` |
| Read the element | `next()` | `*it` |
| Advance | `next()` | `++it` |

### What Iterators Give You

Iterators move the traversal logic out of the data structure and out of the client. Keeping that logic in one place simplifies code and cuts down on iteration mistakes such as off-by-one errors. An iterator can also use **lazy evaluation**, fetching each element only when it is asked for, which saves memory compared with building a full copy of the results up front.

## Direct Access Iteration

**Direct access iteration** is the naive approach. The client reaches elements directly by their index or position.

The running example is a console song playlist. The user can create a playlist, add songs to it, and play each song in order.

```cpp
class Song {
    std::string title;
    std::string artist;

public:
    Song(const std::string& songTitle, const std::string& songArtist)
        : title(songTitle), artist(songArtist) {}

    std::string getTitle() const { return title; }
    std::string getArtist() const { return artist; }

    void play() const {
        std::cout << "Playing: " << title << " by " << artist << std::endl;
    }
};
```

```cpp
class Playlist {
private:
    std::vector<Song> songs;

public:
    void addSong(const std::string& title, const std::string& artist) {
        songs.emplace_back(title, artist);
    }

    // Hands the internal collection to the client
    const std::vector<Song>& getSongs() const {
        return songs;
    }
};
```

`songs` is private, but `getSongs()` exposes it anyway. The client then loops over it by hand:

```cpp
int main() {
    Playlist playlist;
    playlist.addSong("Let it Be", "The Beatles");
    playlist.addSong("Imagine", "John Lennon");
    playlist.addSong("Bohemian Rhapsody", "Queen");

    const std::vector<Song>& songs = playlist.getSongs();

    for (size_t i = 0; i < songs.size(); ++i) {
        songs[i].play();
    }
    return 0;
}
```

```text
Playing: Let it Be by The Beatles
Playing: Imagine by John Lennon
Playing: Bohemian Rhapsody by Queen
```

### Problems with Direct Access

- The client writes the traversal itself, usually as a `for` or `while` loop over an array or vector.
- The client interacts directly with the collection's internal structure.
- The client is tied to the collection type. If `Playlist` switched to a `std::list`, both the variable declaration and `songs[i]` would stop compiling, in every place that plays songs.

## Refactoring with the Iterator Pattern

The **Iterator pattern** provides sequential access to a collection's elements without exposing its internal structure. We keep the same playlist requirements and move the traversal into its own object.

### Participants

| Role | Responsibility | In this example |
| --- | --- | --- |
| Iterator | Declares the operations for traversing a collection | `Iterator` |
| Concrete Iterator | Implements traversal for one kind of collection and tracks the current position | `PlaylistIterator` |
| Iterable (also called Aggregate) | Declares a method that creates an iterator | `Iterable` |
| Concrete Iterable | Stores the elements and returns the matching concrete iterator | `Playlist` |
| Client | Uses the iterator through its interface | `main()` |

```text
   Client
     |  \
     |   \-- getIterator() --> Iterable
     |                            ^
     v                            | implements
  Iterator                     Playlist
     ^                            |
     | implements                 | creates
  PlaylistIterator <--------------+
```

### Iterator Interface

`hasNext()` checks whether more elements remain. `next()` returns the current element and advances the iterator. `Song` is the same class as before.

```cpp
class Iterator {
public:
    virtual bool hasNext() const = 0;
    virtual const Song& next() = 0;
    virtual ~Iterator() = default;
};
```

> [!NOTE]
> Define `Song` as a top-level class before `Iterator`. If `Song` were nested inside `Playlist`, declaring `next()` as returning `const class Playlist::Song&` would not compile, because C++ cannot forward-declare a nested class before its outer class is defined. A top-level `Song` also keeps `Iterator` independent of `Playlist`.

The virtual destructor matters because the client later deletes a concrete iterator through an `Iterator*`.

### Iterable Interface

Any collection that implements `Iterable` must provide a way to get an iterator.

```cpp
class Iterable {
public:
    virtual Iterator* getIterator() const = 0;
    virtual ~Iterable() = default;
};
```

### Concrete Iterable

`Playlist` implements `Iterable`. It keeps the same vector and `addSong()`, and `getSongs()` is gone. The class continues in the next block.

```cpp
class Playlist : public Iterable {
private:
    std::vector<Song> songs;

public:
    void addSong(const std::string& title, const std::string& artist) {
        songs.emplace_back(title, artist);
    }
```

### Concrete Iterator

`PlaylistIterator` implements `Iterator` for a `Playlist`. It holds a reference to the playlist and an `index` for the current position. It is nested inside `Playlist`, and a nested class can read the private members of its enclosing class, so `playlist.songs` is allowed here even though the client cannot touch it.

```cpp
    // Still inside class Playlist
    class PlaylistIterator : public Iterator {
        const Playlist& playlist;
        size_t index;

    public:
        PlaylistIterator(const Playlist& pl) : playlist(pl), index(0) {}

        bool hasNext() const override {
            return index < playlist.songs.size();
        }

        const Song& next() override {
            return playlist.songs[index++];
        }
    };

    Iterator* getIterator() const override {
        return new PlaylistIterator(*this);
    }
};
```

`playlist.songs[index++]` uses the current value of `index` to pick the song and then increments `index`. `getIterator()` creates a `PlaylistIterator` but returns it as an `Iterator*`, so the client only sees the interface.

### Client

```cpp
int main() {
    Playlist playlist;
    playlist.addSong("Imagine", "John Lennon");
    playlist.addSong("Hey Jude", "The Beatles");
    playlist.addSong("Bohemian Rhapsody", "Queen");

    Iterator* iterator = playlist.getIterator();

    while (iterator->hasNext()) {
        const Song& song = iterator->next();
        song.play();
    }

    delete iterator;
    return 0;
}
```

```text
Playing: Imagine by John Lennon
Playing: Hey Jude by The Beatles
Playing: Bohemian Rhapsody by Queen
```

`getIterator()` allocates with `new`, so the client owns the iterator and must `delete` it. Returning a `std::unique_ptr<Iterator>` would handle that automatically.

### How It Flows

1. The client calls `getIterator()`, which creates a `PlaylistIterator` with `index = 0`.
2. The client calls `hasNext()`. It returns `true` while `index < playlist.songs.size()`.
3. The client calls `next()`, which returns the song at `index` and increments `index`.
4. Steps 2 and 3 repeat until `index` equals the number of songs and `hasNext()` returns `false`.

| Pass | `index` before | `hasNext()` | `next()` returns | `index` after |
| --- | --- | --- | --- | --- |
| 1 | 0 | `true` | Imagine | 1 |
| 2 | 1 | `true` | Hey Jude | 2 |
| 3 | 2 | `true` | Bohemian Rhapsody | 3 |
| 4 | 3 | `false` | (loop stops) | 3 |

### Why the Refactoring Works

The loop in the client now depends only on `hasNext()` and `next()`. Everything that knows about the vector, namely the index, the bounds check, and `songs[index]`, lives inside `Playlist` and its iterator. If `Playlist` switched to a `std::list`, you would rewrite `PlaylistIterator` to hold a list position, and the loop in `main()` would stay exactly the same.

The position also lives in the iterator object. Calling `getIterator()` twice gives two iterators with separate `index` values, so two traversals can run over the same playlist independently.

## Direct Access vs Iterator

| | Direct access | Iterator pattern |
| --- | --- | --- |
| Who does the traversal | The client | The concrete iterator |
| What the collection exposes | Its internal `std::vector` | An `Iterator*` |
| Changing the storage type | Breaks client code | Only the collection and its iterator change |
| Different traversal orders | Each client writes its own loop | Add another iterator class |
| Amount of code | Less | More classes and method calls |

## Pros and Cons

**Pros**

- Hides the collection's internal details.
- Gives a consistent interface with `hasNext()` and `next()`.
- Simplifies client code by removing traversal logic from it.
- Supports different traversal orders, such as reverse or shuffled, by adding new iterator classes.
- Allows several independent traversals of the same collection at once.

**Cons**

- Adds complexity through extra classes and logic.
- Adds some performance overhead from the extra method calls.

## When to Use It

Use the Iterator pattern when:

- A collection has a complicated internal structure, such as a tree or graph, and clients should not deal with it.
- The storage type might change, or the same client code should work with several kinds of collections.
- You need more than one traversal order, or several traversals in progress at the same time.

For a small, fixed collection that is only ever a vector, a plain loop is often enough. In everyday C++, prefer STL iterators or a range-based `for` loop.

## Comparison with Similar Patterns

| Pattern | How it relates to Iterator |
| --- | --- |
| [Factory Method](Lecture%208%20-%20Singleton%20and%20Factory%20Patterns.md) | `getIterator()` is a factory method. Each concrete collection decides which iterator class to create. |
| [Composite](Lecture%2011%20-%20Decorator%20and%20Composite%20Patterns.md) | Composite builds a tree of objects. An iterator is often paired with it to walk that tree one element at a time. |
| [Strategy](Lecture%2017%20-%20Observer%20and%20Strategy%20Patterns.md) | Both put interchangeable behavior behind an interface. A strategy swaps an algorithm, while an iterator swaps a way of traversing and keeps its own position. |
| [Facade](Lecture%2012%20-%20Proxy%20and%20Facade%20Patterns.md) | Both hide complexity behind a simpler interface. A facade fronts a whole subsystem, while an iterator is specifically for stepping through elements. |
