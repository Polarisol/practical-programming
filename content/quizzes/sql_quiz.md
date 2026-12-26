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
