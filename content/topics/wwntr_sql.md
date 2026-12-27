# * What we need to remember

1. **Why we need a database:** real programs need to **store data** and find it again later. Lists disappear when the program ends, and text files get slow and messy as the data grows. A database keeps the data organised, saved, and quick to search.

2. **SQL is everywhere:** in phone apps, in cars, behind websites and online services (shops, banks, social networks), and in desktop software like your web browser. The SQL you learn with SQLite works almost the same in the other databases (MySQL, PostgreSQL…).

3. A **database** stores data in **tables**. Every **row** is one record and every **column** is one kind of information with a fixed type. The **primary key** (usually `id`) is unique for every row, so we can always point to exactly one row.

4. **SQL** is the language we use to talk to a database. We tell it *what* we want, and it works out *how* to get it.

5. **SQLite** keeps the whole database in **a single file** and comes built into Python as the `sqlite3` module, so there is nothing to install.

6. The basic steps in Python: `sqlite3.connect()` → `cursor()` → `execute()` → `fetchall()` / `fetchone()` → `commit()` (after changing data) → `close()`. see **Connecting to a database** in the **SQL Basics** section.

7. The four basic operations are **CRUD**: Create = `INSERT`, Read = `SELECT`, Update = `UPDATE`, Delete = `DELETE`. see **SQL Basics**.

8. **Always** write a `WHERE` in `UPDATE` and `DELETE`. Without it, *every* row in the table is changed or deleted!

9. `SELECT` is the richest command. Remember the order of its parts: `SELECT ... FROM ... WHERE ... GROUP BY ... HAVING ... ORDER BY ... LIMIT ...`. `WHERE` filters rows **before** grouping, and `HAVING` filters the **groups**. see **Grouping with GROUP BY and HAVING** in the **SQL Basics** section.

10. **Aggregate functions** (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`) turn many rows into one value.

11. Each kind of thing gets its **own table**, and tables are connected with ids (**foreign keys**). A **JOIN** brings the matching rows of the tables together. You do not need to remember every kind of JOIN by heart; just know what a JOIN does and look up the details when needed. see **More than one table: JOIN** in the **SQL Basics** section.

12. **Keys:** a **primary key** (PK) is unique for every row and never changes. A **foreign key** (FK) is a column that holds the primary key of a row in **another** table, like `subscription_id INTEGER REFERENCES subscriptions(id)`. Keeping each thing in its own table and linking with keys means every detail is written **once**, so a change is made in one place. In SQLite, turn on the foreign key checks with `con.execute('PRAGMA foreign_keys = ON')` right after `connect`. see **SQL - Connected Tables**.

13. **One to many** (one subscription, many customers): the foreign key goes in the table on the **many** side (`customers.subscription_id`). The `JOIN` is always "foreign key = the primary key it points to": `JOIN subscriptions AS s ON c.subscription_id = s.id`.

14. **Many to many** (a movie has many actors, and an actor plays in many movies): neither table can hold the foreign key, because a column holds only one value. We need a **junction table** (e.g. `movie_actors`) with a foreign key to **each** side. Each of its rows is one connection, and it turns the many to many into two one to many relationships. To go from a movie to its actors, the query passes through the junction table with two `JOIN`s.

15. **SQL injection**: if we glue user input into a query with f-strings or `+`, a user can type text that changes our SQL command. They can see data they shouldn't, log in without a password or even delete whole tables, and an innocent name like `O'Brien` breaks the query. **Never** build SQL from outside values this way. Always use `?` placeholders and pass the values separately as a tuple: `cur.execute('... WHERE name = ?', (name,))`. see the **SQL Injection** section.

16. A tuple with one value needs a comma: `(name,)`. `(name)` is just `name`.

17. **SQL abstraction**: we don't scatter SQL queries all over the code. We create one class (e.g. `Database`) that connects to the database in `__init__` and has methods with clear names, like `get_average_grade()`. **All the SQL lives in this class, and only in it.** The rest of the project just calls its methods. see the **SQL Abstraction** section.
