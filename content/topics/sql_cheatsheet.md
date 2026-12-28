# SQL Cheat Sheet

## Connect

**Open a database** (creates the file if it doesn't exist)
```python
import sqlite3

con = sqlite3.connect('school.db')
cur = con.cursor()
```

**Save changes** (after INSERT, UPDATE, DELETE, CREATE)
```python
con.commit()
```

**Close at the end**
```python
con.close()
```

## Tables

**Create a table**
```python
cur.execute('''
    CREATE TABLE IF NOT EXISTS students (
        id    INTEGER PRIMARY KEY AUTOINCREMENT,
        name  TEXT NOT NULL,
        grade INTEGER,
        city  TEXT
    )
''')
```

**Delete a whole table**
```sql
DROP TABLE students
```

## Change Data

**Add a row** (always with `?`, never with f-strings)
```python
cur.execute('INSERT INTO students (name, grade, city) VALUES (?, ?, ?)', ('Noa', 88, 'Haifa'))
```

**Add many rows**
```python
cur.executemany('INSERT INTO students (name, grade, city) VALUES (?, ?, ?)', students)
```

**Change rows**
```python
cur.execute('UPDATE students SET grade = ? WHERE id = ?', (95, 3))
```

**Delete rows**
```python
cur.execute('DELETE FROM students WHERE id = ?', (5,))
```

## Read Data

**All the rows** (a list of tuples)
```python
cur.execute('SELECT name, grade FROM students')
rows = cur.fetchall()
```

**One row** (a tuple, or `None`)
```python
cur.execute('SELECT name, grade FROM students WHERE id = ?', (3,))
row = cur.fetchone()
```

**Only some rows**
```sql
SELECT * FROM students WHERE grade >= 90 AND city = 'Haifa'
```

**Sorted, top 3**
```sql
SELECT name, grade FROM students ORDER BY grade DESC LIMIT 3
```

**Count, average, max**
```python
cur.execute('SELECT COUNT(*), AVG(grade), MAX(grade) FROM students')
count, avg, best = cur.fetchone()
```

**Per group**
```sql
SELECT city, AVG(grade) FROM students GROUP BY city
```

**The order of the parts**
```sql
SELECT ... FROM ... WHERE ... GROUP BY ... HAVING ... ORDER BY ... LIMIT ...
```

## Connected Tables

**Turn on foreign key checks** (right after `connect`)
```python
con.execute('PRAGMA foreign_keys = ON')
```

**A foreign key column**
```sql
subscription_id INTEGER REFERENCES subscriptions(id)
```

**Many to many:** a junction table with two foreign keys
```sql
CREATE TABLE movie_actors (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    movie_id INTEGER NOT NULL REFERENCES movies(id),
    actor_id INTEGER NOT NULL REFERENCES actors(id)
)
```

**Bring connected rows together**
```sql
SELECT c.first_name, s.name
FROM customers AS c
JOIN subscriptions AS s ON c.subscription_id = s.id
```

**Keep rows with no match too**
```sql
SELECT s.name, COUNT(e.course_id)
FROM students AS s
LEFT JOIN enrollments AS e ON e.student_id = s.id
GROUP BY s.id
```

## All the SQL in One Class

**`database.py`**
```python
class Database:
    def __init__(self, filename='school.db'):
        self.con = sqlite3.connect(filename)

    def get_students_in_city(self, city):
        cur = self.con.execute('SELECT name, grade FROM students WHERE city = ?', (city,))
        return cur.fetchall()
```

**Everywhere else: no SQL**
```python
db = Database()
students = db.get_students_in_city('Haifa')
```
