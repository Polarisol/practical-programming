# שליף SQL

## התחברות

**פתיחת מסד נתונים** (יוצר את הקובץ אם הוא לא קיים)
```python
import sqlite3

con = sqlite3.connect('school.db')
cur = con.cursor()
```

**שמירת שינויים** (אחרי INSERT, UPDATE, DELETE, CREATE)
```python
con.commit()
```

**סגירה בסוף**
```python
con.close()
```

## טבלאות

**יצירת טבלה**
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

**מחיקת טבלה שלמה**
```sql
DROP TABLE students
```

## שינוי נתונים

**הוספת שורה** (תמיד עם `?`, אף פעם לא עם f-string)
```python
cur.execute('INSERT INTO students (name, grade, city) VALUES (?, ?, ?)', ('Noa', 88, 'Haifa'))
```

**הוספת הרבה שורות**
```python
cur.executemany('INSERT INTO students (name, grade, city) VALUES (?, ?, ?)', students)
```

**שינוי שורות**
```python
cur.execute('UPDATE students SET grade = ? WHERE id = ?', (95, 3))
```

**מחיקת שורות**
```python
cur.execute('DELETE FROM students WHERE id = ?', (5,))
```

## קריאת נתונים

**כל השורות** (רשימה של tuples)
```python
cur.execute('SELECT name, grade FROM students')
rows = cur.fetchall()
```

**שורה אחת** (tuple, או `None`)
```python
cur.execute('SELECT name, grade FROM students WHERE id = ?', (3,))
row = cur.fetchone()
```

**רק חלק מהשורות**
```sql
SELECT * FROM students WHERE grade >= 90 AND city = 'Haifa'
```

**ממוין, 3 הראשונים**
```sql
SELECT name, grade FROM students ORDER BY grade DESC LIMIT 3
```

**ספירה, ממוצע, מקסימום**
```python
cur.execute('SELECT COUNT(*), AVG(grade), MAX(grade) FROM students')
count, avg, best = cur.fetchone()
```

**לכל קבוצה**
```sql
SELECT city, AVG(grade) FROM students GROUP BY city
```

**סדר החלקים**
```sql
SELECT ... FROM ... WHERE ... GROUP BY ... HAVING ... ORDER BY ... LIMIT ...
```

## טבלאות מקושרות

**הפעלת בדיקת מפתחות זרים** (מיד אחרי `connect`)
```python
con.execute('PRAGMA foreign_keys = ON')
```

**עמודה של מפתח זר**
```sql
subscription_id INTEGER REFERENCES subscriptions(id)
```

**רבים לרבים:** טבלת קישור עם שני מפתחות זרים
```sql
CREATE TABLE movie_actors (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    movie_id INTEGER NOT NULL REFERENCES movies(id),
    actor_id INTEGER NOT NULL REFERENCES actors(id)
)
```

**חיבור השורות המקושרות**
```sql
SELECT c.first_name, s.name
FROM customers AS c
JOIN subscriptions AS s ON c.subscription_id = s.id
```

**לשמור גם שורות בלי התאמה**
```sql
SELECT s.name, COUNT(e.course_id)
FROM students AS s
LEFT JOIN enrollments AS e ON e.student_id = s.id
GROUP BY s.id
```

## כל ה-SQL במחלקה אחת

**`database.py`**
```python
class Database:
    def __init__(self, filename='school.db'):
        self.con = sqlite3.connect(filename)

    def get_students_in_city(self, city):
        cur = self.con.execute('SELECT name, grade FROM students WHERE city = ?', (city,))
        return cur.fetchall()
```

**בכל שאר המקומות: בלי SQL**
```python
db = Database()
students = db.get_students_in_city('Haifa')
```
