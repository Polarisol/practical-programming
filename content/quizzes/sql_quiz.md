# SQL quiz

Check what you know about SQL and SQLite in Python. Unless a question says otherwise, it uses this `students` table:

| id | name   | grade | city      |
|----|--------|-------|-----------|
| 1  | Roni   | 91    | Haifa     |
| 2  | Yuval  | 56    | Tel Aviv  |
| 3  | Hila   | 92    | Haifa     |
| 4  | Alex   | 90    | Jerusalem |
| 5  | Guy    | 43    | Tel Aviv  |
| 6  | Daniel | 90    | NULL      |
| 7  | Dana   | 77    | Haifa     |

## Why do real programs keep their data in a database instead of in lists or text files?
- [ ] Lists and text files can't hold numbers, only text
  > Both can hold numbers. The problem appears when there is a lot of data.
- [x] A database keeps the data organised in tables, saves it, and lets us find what we need quickly even when there is a lot of it
  > Right! Lists disappear when the program ends, and searching big text files gets slow and messy. A database solves both.
- [ ] Databases make the program run without any bugs
  > A database helps us store and find data. It doesn't fix the bugs in our code.
- [ ] Python doesn't allow saving data in files
  > Python can save files easily. Files just get hard to manage as the data grows.
> Most real programs need to **store data** and find it again later. For a few values a list or a file is fine. As the data grows, a **database** keeps it organised in tables and answers our questions about it quickly.

## Where can you find SQL databases?
- [x] In apps on your phone
  > Yes. Phone apps keep their contacts, messages and settings in SQLite databases.
- [x] In a car's navigation and entertainment system
  > Yes. Cars have computers inside, and they store maps, contacts and settings in databases too.
- [x] Behind online services like shops, banks and social networks
  > Yes. Every order, payment and post is a row in a table on the service's servers.
- [x] In programs on your PC, like your web browser
  > Yes. Your browser keeps its history and bookmarks in SQLite files.
- [ ] Only in the server rooms of big companies, never on your own devices
  > Big companies use databases, but so does almost every device you own. SQLite is inside every phone and every web browser.
> SQL databases are **everywhere**: phone apps, cars, websites and online services, and desktop software. That's why SQL is one of the most useful things a programmer can know.

## What could happen if we put a user's input into a query with an f-string?
```python
name = input('Name: ')
cur.execute(f"SELECT * FROM students WHERE name = '{name}'")
```
- [x] The user can type text that changes our SQL command, for example to see every student
  > Right. Typing `x' OR '1'='1` turns the condition into one that is always true. This is **SQL injection**.
- [x] A malicious user could even delete a whole table or log in without a password
  > Right. Once users can change our command, they can make it do things we never meant it to do.
- [x] A name like `O'Brien` breaks the query with an error
  > Right. The `'` in the name closes the SQL text too early, so the command no longer makes sense.
- [ ] Nothing bad, f-strings are just a little slower than `?`
  > The problem isn't speed. With an f-string, the database can't tell our command apart from the user's text.
> When user input is glued into the SQL string, the user's text becomes part of our command. Always use `?` placeholders and pass the values separately: `cur.execute('... WHERE name = ?', (name,))`.

## When we write `SELECT name FROM students WHERE grade > 90`, who decides *how* to find the rows?
- [ ] We do, by writing a loop over the rows
  > With SQL we don't write the loop. We only describe the result we want.
- [x] The database does. We only say *what* we want
  > Correct! SQL describes **what** we want, and the database works out **how** to get it quickly.
- [ ] The cursor, which checks the rows one by one in Python
  > The cursor only sends our SQL to the database and brings back the results.
> SQL is a language for asking questions about data. We say **what** we want, and the database works out **how** to get it.

## Which of these are true about SQLite?
- [x] The whole database is a single file, like `school.db`
  > Right. There is no separate server, just one file on the disk.
- [ ] You must install and run a database server before you can use it
  > That's true for MySQL or PostgreSQL, not for SQLite. SQLite has no server at all.
- [x] It comes built into Python as the `sqlite3` module
  > Right. There is nothing to `pip install`.
- [ ] The SQL you learn with it works only in SQLite
  > The SQL you learn here works almost the same in MySQL, PostgreSQL and other databases.
> **SQLite** keeps the whole database in one file and comes with Python, which makes it great for learning. It is also used for real, in every phone and every web browser.

## Why does a table usually have an `id` column as its **primary key**?
- [ ] To count how many rows the table has
  > `COUNT(*)` counts rows. Ids can have gaps after rows are deleted, so the biggest id isn't the count.
- [ ] Because SQL can't sort rows without it
  > `ORDER BY` can sort by any column.
- [x] Its value is unique for every row, so we can always point to exactly one row
  > Correct! Two students can share a name, but never an id. That's why `UPDATE` and `DELETE` usually use `WHERE id = ?`.
- [ ] To make the table take less space
  > The `id` is an extra column, so it doesn't save space. Its job is to identify each row.
> The **primary key** identifies each row. Other tables can point to a row by its id (a **foreign key**) instead of copying its data.

## Which SQL command do we use to *read* rows from a table?
- [ ] `READ`
  > There is no `READ` command in SQL. The "R" in CRUD stands for Read, but the command has a different name.
- [ ] `FETCH`
  > `fetchall` and `fetchone` are Python methods that collect the results. The SQL command that asks for the rows comes first.
- [x] `SELECT`
  > Right! `SELECT` asks the database for rows, and it is the richest command in SQL.
- [ ] `GET`
  > There is no `GET` command in SQL. You may be thinking of a method name like `get_all_students()`.
> The four basic operations are **CRUD**: Create = `INSERT`, Read = `SELECT`, Update = `UPDATE`, Delete = `DELETE`.

## Which names does this query return?
```sql
SELECT name FROM students WHERE city = 'Haifa' AND grade > 80;
```
- [ ] Roni, Hila and Dana
  > All three live in Haifa, but Dana's grade is 77, so `grade > 80` is false for her.
- [ ] Roni, Hila, Alex and Daniel
  > Those are the students with a grade above 80, but `AND` also requires the city to be Haifa.
- [ ] Hila only
  > Roni lives in Haifa too, and 91 is more than 80.
- [x] Roni and Hila
  > Correct! With `AND`, a row is kept only if **both** conditions are true.
> `WHERE` keeps only the rows that match the condition. `AND` needs both conditions to be true, and `OR` needs at least one.

## Daniel's city has no value (`NULL`). Which query finds him?
- [ ] `SELECT name FROM students WHERE city = NULL`
  > This looks right, but in SQL nothing is ever "equal" to `NULL`, not even `NULL` itself. This query returns no rows at all.
- [ ] `SELECT name FROM students WHERE city = ''`
  > `''` is an empty text, which is a value. `NULL` means there is no value at all.
- [x] `SELECT name FROM students WHERE city IS NULL`
  > Right! To check for a missing value we must use `IS NULL` (or `IS NOT NULL`).
- [ ] `SELECT name FROM students WHERE city == None`
  > `None` is Python. Inside SQL we write `NULL`, and SQL compares with one `=`.
> `NULL` means "no value". To look for it, write `IS NULL`, not `= NULL`. In Python, `None` becomes `NULL` when we insert it.

## What does this query return?
```sql
SELECT name, grade FROM students ORDER BY grade DESC LIMIT 2;
```
- [ ] `[('Guy', 43), ('Yuval', 56)]`
  > Those are the two lowest grades. `DESC` sorts from big to small.
- [x] `[('Hila', 92), ('Roni', 91)]`
  > Correct! The rows are sorted from the highest grade down, and `LIMIT 2` keeps the first two.
- [ ] `[('Roni', 91), ('Yuval', 56)]`
  > Those are the first two rows of the table. `ORDER BY` sorts them before `LIMIT` takes the first two.
- [ ] `[('Hila', 92)]`
  > `LIMIT 2` keeps two rows, not one.
> `ORDER BY ... DESC` sorts from big to small (`ASC`, small to big, is the default). `LIMIT n` keeps only the first `n` rows, so together they give "the top n".

## What does this code print?
```python
cur.execute('SELECT COUNT(*) FROM students WHERE grade >= ?', (90,))
print(cur.fetchone()[0])
```
- [ ] 2
  > Roni (91) and Hila (92) are above 90, but `>=` also includes the students who got exactly 90.
- [ ] 7
  > That's the number of rows in the whole table. `WHERE` filters the rows **before** they are counted.
- [ ] 363
  > That's the sum of the matching grades, which is what `SUM(grade)` gives. `COUNT(*)` counts rows.
- [x] 4
  > Right! Roni (91), Hila (92), Alex (90) and Daniel (90) have a grade of at least 90.
> `COUNT(*)` counts rows. `fetchone()` returns one row as a tuple, here `(4,)`, so `[0]` takes the number out of it.

## Which query lists only the cities that have at least 2 students?
- [ ] `SELECT city, COUNT(*) FROM students WHERE COUNT(*) >= 2 GROUP BY city`
  > `WHERE` runs on single rows **before** the grouping, so it can't use `COUNT(*)` of a group. This query gives an error.
- [x] `SELECT city, COUNT(*) FROM students GROUP BY city HAVING COUNT(*) >= 2`
  > Correct! `GROUP BY` makes one group per city, and `HAVING` keeps only the groups with 2 or more rows: Haifa and Tel Aviv.
- [ ] `SELECT city, COUNT(*) FROM students GROUP BY city`
  > This lists every city with its number of students, including the ones with only 1.
- [ ] `SELECT DISTINCT city FROM students HAVING COUNT(*) >= 2`
  > `DISTINCT` only removes repeated rows. Without `GROUP BY` there are no city groups to count.
> `WHERE` filters **rows** before grouping, and `HAVING` filters the **groups** after it. The order of the parts is `SELECT ... FROM ... WHERE ... GROUP BY ... HAVING ... ORDER BY ... LIMIT ...`.

## What happens when this code runs?
```python
cur.execute('UPDATE students SET grade = ?', (100,))
con.commit()
```
- [ ] Nothing changes, because the command has no `WHERE`
  > SQL doesn't need a `WHERE`. Without one, the command simply applies to every row.
- [ ] Only the first row gets a grade of 100
  > `UPDATE` doesn't stop after the first row. It changes every row that matches, and with no `WHERE`, they all match.
- [x] Every student now has a grade of 100
  > Right, and it is saved to the file by `commit()`. That's why we **always** write a `WHERE` in `UPDATE` and `DELETE`.
- [ ] An error, because `UPDATE` must have a `WHERE`
  > SQL allows it with no error at all, which is exactly what makes this mistake dangerous.
> `UPDATE` and `DELETE` without a `WHERE` change or delete **all** the rows. Always check the `WHERE` before you run them.

## What happens when this line runs?
```python
cur.execute('DELETE FROM students WHERE id = ?', (5))
```
- [ ] Guy (id 5) is deleted
  > That's what we wanted, but `(5)` is not a tuple. It's just the number 5 in brackets.
- [x] An error, because the values must be a tuple and `(5)` is just the number 5
  > Correct! With one value we must write `(5,)`. The comma is what makes it a tuple.
- [ ] Every row is deleted
  > The command does have a `WHERE`. The problem is in the values passed for the `?`.
- [ ] The row with id 5 is deleted, but only after `con.commit()`
  > The line doesn't get that far. `sqlite3` refuses the values before running anything.
> The values for the `?` placeholders are always passed as a tuple, even when there is only one: `(5,)`. Without the comma, `(5)` is just `5`.

## A program inserts a new student with `cur.execute('INSERT ...', (...))` and then calls `con.close()`. Next time the program runs, the student isn't there. Why?
- [ ] `INSERT` doesn't add rows to a file database, only to `:memory:`
  > `INSERT` works the same on a file. The problem is that the change was never saved.
- [ ] The cursor must be closed before the connection
  > Closing the cursor isn't needed. The change is lost for a different reason.
- [x] The program never called `con.commit()`, so the change was not saved
  > Right! Changes are saved to the file only when we commit. Closing without a commit throws them away.
- [ ] `executemany` must be used instead of `execute`
  > `execute` adds one row and `executemany` adds many. Both need a commit.
> After changing data (`INSERT`, `UPDATE`, `DELETE`) we must call `con.commit()`. A `with con:` block commits by itself when it ends without an error.

## A user typed their name into the variable `name`. Which of these lines are safe from SQL injection?
- [ ] `cur.execute(f"SELECT * FROM students WHERE name = '{name}'")`
  > Unsafe. If the user types `x' OR '1'='1`, the query becomes `... WHERE name = 'x' OR '1'='1'` and returns every student.
- [x] `cur.execute('SELECT * FROM students WHERE name = ?', (name,))`
  > Safe. The command and the data reach the database separately, so whatever the user typed is treated as plain data.
- [ ] `cur.execute("SELECT * FROM students WHERE name = '" + name + "'")`
  > Unsafe. Gluing with `+` is exactly the same as an f-string: the user's text becomes part of the SQL command.
- [x] `cur.execute('INSERT INTO students (name) VALUES (?)', (name,))`
  > Safe. Any command can use `?` placeholders, not only `SELECT`.
> **SQL injection** happens when user input is glued into the SQL string, so the user can change our command. Never build SQL with f-strings, `+` or `.format()`. Use `?` and pass the values separately as a tuple.

## The table `enrollments` holds which student takes which course, and Yuval takes no courses. What happens to Yuval in this query?
```sql
SELECT s.name, COUNT(e.course_id) AS courses
FROM students AS s
JOIN enrollments AS e ON e.student_id = s.id
GROUP BY s.id;
```
- [ ] Yuval appears with 0 courses
  > That's what `LEFT JOIN` would give. A plain `JOIN` behaves differently.
- [x] Yuval doesn't appear in the result at all
  > Correct! A plain (inner) `JOIN` keeps only rows that have a match in **both** tables, and Yuval has no row in `enrollments`.
- [ ] Yuval appears with `NULL` as his number of courses
  > With a plain `JOIN` he has no rows to count in the first place. `COUNT` never returns `NULL` anyway.
- [ ] An error, because Yuval has no match
  > Rows with no match are not an error. They are simply left out.
> `JOIN` (`INNER JOIN`) keeps only rows that match in both tables. `LEFT JOIN` keeps every row of the first table, and fills the missing columns with `NULL`.

## A streaming service keeps the details of each subscription plan in every customer's row. Which problems does this cause?
- [x] The same plan details are written again and again, once for every customer
  > Right. With a million Standard customers, the Standard details are stored a million times.
- [x] To change a plan's price, every row of that plan must be changed, and missing one leaves two different prices
  > Right. When the details live in one row of a `subscriptions` table, a change is made in exactly one place.
- [x] When the last customer of a plan is deleted, the plan itself disappears
  > Right. The plan only existed inside its customers' rows.
- [ ] SQL can't store text and numbers in the same table
  > A table can have text and number columns side by side. The problems come from repeating the data.
> Each kind of thing gets **its own table**, and the tables are connected with ids. Then every detail is written **once**.

## What is a **foreign key**?
- [ ] A key that comes from a different database file
  > A foreign key points to another **table**, usually in the same database.
- [x] A column that holds the primary key of a row in another table
  > Correct! `customers.subscription_id` holds an `id` from `subscriptions`, and that is the link between the two tables.
- [ ] A column whose value is unique for every row
  > That's a **primary key**. Many customers can share the same `subscription_id`, so a foreign key is not unique.
- [ ] A password needed to open the database
  > Keys in SQL have nothing to do with passwords. They identify rows and connect tables.
> A **primary key** identifies each row in its own table. A **foreign key** stores that primary key in another table, to say "this row is connected to that row".

## Each customer has one subscription, and one subscription can have many customers. Where does the foreign key go?
- [ ] A `customer_id` column in `subscriptions`
  > A subscription has many customers, and one column can hold only one `customer_id`.
- [ ] A text column in `subscriptions` with a list of customer ids, like `'1,3,5'`
  > SQL can't `JOIN` on a list inside a text, and the database can't check it.
- [x] A `subscription_id` column in `customers`
  > Correct! This is **one to many**, and the foreign key goes on the **many** side. Each customer has room for exactly one `subscription_id`.
- [ ] A new table with `customer_id` and `subscription_id`
  > A junction table is needed for many to many. Here each customer has only one subscription, so a foreign key in `customers` is enough.
> In a **one to many** relationship, the foreign key goes in the table on the **many** side.

## A student takes many courses, and a course has many students. How do we connect `students` and `courses`?
- [ ] Add a `course_id` column to `students`
  > Then each student could take only one course.
- [ ] Add columns `course1_id`, `course2_id` and `course3_id` to `students`
  > How many columns are enough? And to find all the students of one course, we would have to search all of them.
- [x] Create a junction table, like `enrollments`, with a `student_id` and a `course_id`
  > Correct! Each row of `enrollments` connects one student to one course.
- [ ] Add a `student_id` column to `courses`
  > Then each course could have only one student.
> This is **many to many**. Neither table can hold the foreign key, so we add a **junction table** with a foreign key to each side.

## Which of these are **many to many** relationships?
- [x] Movies and actors
  > Yes. A movie has many actors, and an actor plays in many movies.
- [ ] A mother and her children
  > A mother can have many children, but each child has one (biological) mother. That's one to many.
- [x] Students and courses
  > Yes. A student takes many courses, and a course has many students.
- [ ] Customers and subscriptions, where each customer has one subscription
  > One subscription has many customers, but each customer has only one subscription. That's one to many.
> Ask two questions: "One A has how many B?" and "One B has how many A?". If **both** answers are "many", it's many to many and it needs a junction table.

## In the `movie_actors` junction table, how many rows does a movie with 3 actors have?
- [ ] 1
  > One row has room for only one `actor_id`. Each row is one connection between a movie and an actor.
- [x] 3
  > Correct! One row for each actor in the movie, all with the same `movie_id`.
- [ ] 4
  > There is no extra row for the movie itself. The movie's own details live in the `movies` table.
- [ ] It depends on how many movies each actor played in
  > Those other movies have their own rows, with a different `movie_id`. This movie has one row per actor.
> Each row of a junction table is **one connection**. The junction table turns many to many into two one to many relationships: one movie has many `movie_actors` rows, and one actor has many `movie_actors` rows.

## What happens when this code runs, if there is no subscription with id 7?
```python
con.execute('PRAGMA foreign_keys = ON')
con.execute('INSERT INTO customers (first_name, last_name, age, subscription_id) VALUES (?, ?, ?, ?)',
            ('Dan', 'Avraham', 30, 7))
```
- [ ] SQLite creates subscription 7 automatically
  > The database never invents rows. It only checks the ones we insert.
- [ ] The customer is added with `subscription_id` set to `NULL`
  > The database doesn't change our values. It either accepts the row or refuses it.
- [ ] The customer is added, pointing to a subscription that doesn't exist
  > That's what happens when the checks are **off**, which is the default in SQLite. Here they are turned on.
- [x] An `IntegrityError`: the foreign key check fails and the customer is not added
  > Correct! With `PRAGMA foreign_keys = ON`, SQLite refuses a foreign key that points to a row that doesn't exist.
> In SQLite the foreign key checks are **off by default**. Turn them on with `PRAGMA foreign_keys = ON` right after `connect`, and the database protects the connections between the tables.

## Our project uses a `Database` class. Which of these follow the rule of SQL abstraction?
- [x] The main window calls `db.get_students_in_city('Haifa')` to fill a list
  > Good. The window asks for what it needs by a clear name, and doesn't know any SQL.
- [ ] A button handler runs `db.con.execute('UPDATE students SET grade = ? WHERE id = ?', ...)` "just this once"
  > This puts SQL outside the class. Add a method such as `update_grade` to `Database` instead.
- [x] `get_average_grade()` runs `SELECT AVG(grade) FROM students` and returns a number
  > Good. The SQL lives inside the class, and the method returns an ordinary Python value.
- [ ] `get_all_students()` returns the cursor, so the caller can run `fetchall()` on it
  > The caller now has to know about `sqlite3` cursors. Return a list of rows instead.
> **SQL abstraction**: all the SQL lives in one class, and only in it. Its methods have clear names and return ordinary Python values, so the rest of the project never sees SQL or `sqlite3`.
