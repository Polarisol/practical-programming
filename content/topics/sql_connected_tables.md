# SQL - Connected Tables

## Why more than one table?

Say a streaming service keeps its customers in one big table, and writes each customer's subscription right next to them:

| id | first_name | last_name | sub_name | sub_description      | sub_price |
|----|------------|-----------|----------|----------------------|-----------|
| 1  | Noa        | Levi      | Standard | Two screens, Full HD | 49.9      |
| 2  | Omer       | Cohen     | Basic    | One screen, HD       | 29.9      |
| 3  | Maya       | Peretz    | Standard | Two screens, Full HD | 49.9      |
| 4  | Itai       | Mizrahi   | Premium  | Four screens, 4K     | 79.9      |
| 5  | Shira      | Biton     | Standard | Two screens, Full HD | 49.9      |

It works, but there are problems:

- **Repeated data:** the details of the Standard plan are written again for every Standard customer. With a million customers, that's a million copies.
- **Changes are hard and risky:** if the price of Standard goes up, we must change it in every Standard row. Miss one row, and two customers now have "the same" plan at two different prices.
- **Data gets lost:** if the last Premium customer leaves and we delete their row, the Premium plan itself disappears from the database.

The solution: **each kind of thing gets its own table**. Customers go in one table and subscriptions in another, and the tables are **connected** with ids. To connect tables we need two kinds of keys.

## Primary keys

A **primary key** (PK) is a column whose value is **unique for every row** in the table. It is how we point to exactly one row.

```sql
id INTEGER PRIMARY KEY AUTOINCREMENT
```

- Two customers can have the same name, but never the same `id`.
- With `AUTOINCREMENT`, SQLite gives each new row the next `id` by itself, so we don't have to.
- The `id` of a row never changes. Other tables rely on it, so changing it would break the connections.

In the diagrams below, the 🔑 key icon marks the primary key of each table.

## Foreign keys

A **foreign key** (FK) is a column that holds **the primary key of a row in another table**. It is the "link" between the tables.

```sql
subscription_id INTEGER REFERENCES subscriptions(id)
```

- `subscription_id` lives in the `customers` table, but its values are ids from the `subscriptions` table.
- `REFERENCES subscriptions(id)` tells the database which table and column the foreign key points to.
- We usually name a foreign key after the table it points to, plus `_id`: `subscription_id`, `movie_id`, `actor_id`.

The database can check foreign keys for us. It refuses to add a customer with a `subscription_id` that doesn't exist, and refuses to delete a subscription that customers still use. In SQLite this check is **off by default**, so we turn it on right after connecting:

```python
con = sqlite3.connect('shop.db')
con.execute('PRAGMA foreign_keys = ON')    # check foreign keys on this connection
```

There are three kinds of connections between tables: one to one, **one to many** and **many to many**. One to one is rare (often the two tables could simply be one table), so we focus on the other two.

## One to many

**Each customer has one subscription, but one subscription can belong to many customers.** This is a **one to many** relationship: one subscription, many customers.

![Customers and Subscriptions. The subscription_id column in Customers points to the id of Subscriptions.](content/images/sql_one_to_many.png)

How to read the diagram:

- The line connects `Customers.subscription_id` (the foreign key) to `Subscriptions.id` (the primary key).
- The end with a single line `|` is the **one** side (Subscriptions).
- The end that opens into three lines, like a crow's foot, is the **many** side (Customers).

> **The rule for one to many:** the foreign key goes in the table on the **many** side. Each customer has room for exactly one `subscription_id`, which is exactly what we need. A subscription couldn't hold a list of all its customers in one column.

### Building it

The table that is pointed to is created first, so the foreign key has something to point to:

```python
import sqlite3

con = sqlite3.connect('streaming.db')
con.execute('PRAGMA foreign_keys = ON')
cur = con.cursor()

cur.executescript('''
    CREATE TABLE IF NOT EXISTS subscriptions (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        name        TEXT NOT NULL,
        description TEXT,
        price       REAL
    );

    CREATE TABLE IF NOT EXISTS customers (
        id              INTEGER PRIMARY KEY AUTOINCREMENT,
        first_name      TEXT NOT NULL,
        last_name       TEXT NOT NULL,
        age             INTEGER,
        subscription_id INTEGER REFERENCES subscriptions(id)
    );
''')

cur.executemany('INSERT INTO subscriptions (name, description, price) VALUES (?, ?, ?)', [
    ('Basic',    'One screen, HD',       29.9),    # gets id 1
    ('Standard', 'Two screens, Full HD', 49.9),    # gets id 2
    ('Premium',  'Four screens, 4K',     79.9),    # gets id 3
])

cur.executemany('INSERT INTO customers (first_name, last_name, age, subscription_id) VALUES (?, ?, ?, ?)', [
    ('Noa',   'Levi',    34, 2),
    ('Omer',  'Cohen',   27, 1),
    ('Maya',  'Peretz',  41, 2),
    ('Itai',  'Mizrahi', 19, 3),
    ('Shira', 'Biton',   52, 2),
])
con.commit()
```

The details of each plan are now written **once**. A customer only stores the number `2` to say "Standard". If the price of Standard changes, we change one row in `subscriptions`, and every Standard customer sees the new price.

### Reading it back with JOIN

A `JOIN` brings the matching rows together again:

```python
cur.execute('''
    SELECT c.first_name, c.last_name, s.name, s.price
    FROM customers AS c
    JOIN subscriptions AS s ON c.subscription_id = s.id
''')
for row in cur.fetchall():
    print(row)
```

```text
('Noa', 'Levi', 'Standard', 49.9)
('Omer', 'Cohen', 'Basic', 29.9)
('Maya', 'Peretz', 'Standard', 49.9)
('Itai', 'Mizrahi', 'Premium', 79.9)
('Shira', 'Biton', 'Standard', 49.9)
```

The `ON` part is always "the foreign key equals the primary key it points to": `c.subscription_id = s.id`.

From the other side, "how many customers does each plan have?":

```sql
SELECT s.name, COUNT(c.id) AS customers
FROM subscriptions AS s
LEFT JOIN customers AS c ON c.subscription_id = s.id
GROUP BY s.id;
```

```text
('Basic', 1)
('Standard', 3)
('Premium', 1)
```

With `PRAGMA foreign_keys = ON`, the database protects the connection:

```python
cur.execute('INSERT INTO customers (first_name, last_name, age, subscription_id) VALUES (?, ?, ?, ?)',
            ('Dan', 'Avraham', 30, 7))     # there is no subscription 7
# sqlite3.IntegrityError: FOREIGN KEY constraint failed

cur.execute('DELETE FROM subscriptions WHERE id = ?', (2,))   # Standard still has customers
# sqlite3.IntegrityError: FOREIGN KEY constraint failed
```

## Many to many

**A movie has many actors, and an actor plays in many movies.** This is a **many to many** relationship: many on both sides.

Where would the foreign key go?

- A `movies` table can't hold an `actor_id` column, because a movie has many actors, and a column holds only one value.
- An `actors` table can't hold a `movie_id` column either, for the same reason.
- Adding columns like `actor1_id`, `actor2_id`, `actor3_id` doesn't work: how many are enough? And to find all the movies of one actor we would have to search every one of these columns.
- Writing a list into one column, like `'1,3,4'`, is even worse: SQL can't `JOIN` on it, and the database can't check it.

### The solution: a junction table

We add a **third table** between the two, called a **junction table** (also known as a link table or join table). Each row in it is **one connection**: "this movie has this actor".

![Movie, MovieActor and Actor. MovieActor holds a movie_id that points to Movie and an actor_id that points to Actor.](content/images/sql_many_to_many.png)

- `MovieActor` has two foreign keys: `movie_id` points to `Movie`, and `actor_id` points to `Actor`.
- A movie with 3 actors has 3 rows in `MovieActor`. An actor who played in 5 movies appears in 5 rows.
- Look at the lines: the crow's foot is at `MovieActor` on both sides. The junction table turns one many to many relationship into **two one to many relationships**: one movie has many `MovieActor` rows, and one actor has many `MovieActor` rows.
- The junction table is usually named after the two tables it connects: `MovieActor`, `movie_actors`, `enrollments`…

> **The rule for many to many:** create a junction table with a foreign key to each of the two tables. Each row of the junction table connects one row from each side.

### Building it

In the code we name the tables `movies`, `actors` and `movie_actors`:

```python
cur.executescript('''
    CREATE TABLE IF NOT EXISTS movies (
        id       INTEGER PRIMARY KEY AUTOINCREMENT,
        name     TEXT NOT NULL,
        duration INTEGER
    );

    CREATE TABLE IF NOT EXISTS actors (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        name       TEXT NOT NULL,
        birth_year INTEGER
    );

    CREATE TABLE IF NOT EXISTS movie_actors (
        id       INTEGER PRIMARY KEY AUTOINCREMENT,
        movie_id INTEGER NOT NULL REFERENCES movies(id),
        actor_id INTEGER NOT NULL REFERENCES actors(id)
    );
''')

cur.executemany('INSERT INTO movies (name, duration) VALUES (?, ?)', [
    ('Inception', 148),                 # id 1
    ('The Dark Knight', 152),           # id 2
    ('Titanic', 195),                   # id 3
])

cur.executemany('INSERT INTO actors (name, birth_year) VALUES (?, ?)', [
    ('Leonardo DiCaprio', 1974),        # id 1
    ('Christian Bale', 1974),           # id 2
    ('Michael Caine', 1933),            # id 3
    ('Kate Winslet', 1975),             # id 4
])

cur.executemany('INSERT INTO movie_actors (movie_id, actor_id) VALUES (?, ?)', [
    (1, 1), (1, 3),     # Inception: DiCaprio, Caine
    (2, 2), (2, 3),     # The Dark Knight: Bale, Caine
    (3, 1), (3, 4),     # Titanic: DiCaprio, Winslet
])
con.commit()
```

The `movies` and `actors` tables are created first, and the junction table last, because it points to both of them.

### Reading it back

To go from a movie to its actors we pass **through** the junction table, so the query has two `JOIN`s:

```python
cur.execute('''
    SELECT a.name
    FROM actors AS a
    JOIN movie_actors AS ma ON ma.actor_id = a.id
    JOIN movies AS m        ON ma.movie_id = m.id
    WHERE m.name = ?
''', ('Inception',))
print(cur.fetchall())
```

```text
[('Leonardo DiCaprio',), ('Michael Caine',)]
```

The same path works the other way, from an actor to their movies:

```python
cur.execute('''
    SELECT m.name
    FROM movies AS m
    JOIN movie_actors AS ma ON ma.movie_id = m.id
    JOIN actors AS a        ON ma.actor_id = a.id
    WHERE a.name = ?
''', ('Michael Caine',))
print(cur.fetchall())
```

```text
[('Inception',), ('The Dark Knight',)]
```

> A junction table can hold more than the two foreign keys. In **SQL Basics**, `enrollments` is the junction table between `students` and `courses` (a student takes many courses, and a course has many students), and it also stores the `score` of each student in each course. A `movie_actors` table could store the name of the character each actor plays.

## How to design connected tables

1. **Find the things.** Each kind of thing (customer, subscription, movie, actor, student, course) gets its own table.
2. **Give every table a primary key:** `id INTEGER PRIMARY KEY AUTOINCREMENT`.
3. **For every two tables that are related, ask two questions:** "One A has how many B?" and "One B has how many A?"
   - One and many → **one to many**. Put a foreign key in the table on the **many** side.
   - Many and many → **many to many**. Create a **junction table** with a foreign key to each side.
4. **Create the tables in order:** a table that is pointed to is created before the tables that point to it. Junction tables come last.
5. **Turn on the checks:** `PRAGMA foreign_keys = ON` right after `connect`.

## Summary

| Term | Meaning |
|------|---------|
| Primary key (PK) | A column that is unique for every row, usually `id` |
| Foreign key (FK) | A column that holds the primary key of a row in another table |
| One to many | One subscription, many customers. The FK goes on the **many** side |
| Many to many | Many movies, many actors. Needs a **junction table** |
| Junction table | A table whose rows each connect one row from each side, with two FKs |
| `JOIN ... ON fk = pk` | Brings the connected rows back together |
