# SQL - טבלאות מקושרות

## למה יותר מטבלה אחת?

נניח ששירות סטרימינג שומר את הלקוחות שלו בטבלה אחת גדולה, וכותב את המנוי של כל לקוח ממש לידו:

| id | first_name | last_name | sub_name | sub_description      | sub_price |
|----|------------|-----------|----------|----------------------|-----------|
| 1  | Noa        | Levi      | Standard | Two screens, Full HD | 49.9      |
| 2  | Omer       | Cohen     | Basic    | One screen, HD       | 29.9      |
| 3  | Maya       | Peretz    | Standard | Two screens, Full HD | 49.9      |
| 4  | Itai       | Mizrahi   | Premium  | Four screens, 4K     | 79.9      |
| 5  | Shira      | Biton     | Standard | Two screens, Full HD | 49.9      |

זה עובד, אבל יש בעיות:

- **נתונים חוזרים:** הפרטים של מסלול Standard נכתבים שוב לכל לקוח של Standard. עם מיליון לקוחות, אלה מיליון עותקים.
- **שינויים קשים ומסוכנים:** אם המחיר של Standard עולה, צריך לשנות אותו בכל שורה של Standard. מפספסים שורה אחת, ועכשיו לשני לקוחות יש "אותו" מסלול בשני מחירים שונים.
- **נתונים הולכים לאיבוד:** אם הלקוח האחרון של Premium עוזב ומוחקים את השורה שלו, גם מסלול Premium עצמו נעלם ממסד הנתונים.

הפתרון: **כל סוג של דבר מקבל טבלה משלו**. הלקוחות נכנסים לטבלה אחת והמנויים לטבלה אחרת, והטבלאות **מקושרות** ביניהן בעזרת מזהים (ids). כדי לקשר טבלאות צריך שני סוגים של מפתחות.

## מפתחות ראשיים (Primary Keys)

**מפתח ראשי** (primary key, PK) הוא עמודה שהערך שלה **ייחודי לכל שורה** בטבלה. בעזרתו אנחנו מצביעים על שורה אחת בדיוק.

```sql
id INTEGER PRIMARY KEY AUTOINCREMENT
```

- לשני לקוחות יכול להיות אותו שם, אבל אף פעם לא אותו `id`.
- עם `AUTOINCREMENT`, SQLite נותן לכל שורה חדשה את ה-`id` הבא בעצמו, כך שאנחנו לא צריכים.
- ה-`id` של שורה אף פעם לא משתנה. טבלאות אחרות נשענות עליו, ושינוי שלו היה שובר את הקישורים.

בתרשימים למטה, סמל המפתח 🔑 מסמן את המפתח הראשי של כל טבלה.

## מפתחות זרים (Foreign Keys)

**מפתח זר** (foreign key, FK) הוא עמודה שמחזיקה **את המפתח הראשי של שורה בטבלה אחרת**. הוא ה"קישור" בין הטבלאות.

```sql
subscription_id INTEGER REFERENCES subscriptions(id)
```

- `subscription_id` נמצא בטבלה `customers`, אבל הערכים שלו הם ids מהטבלה `subscriptions`.
- `REFERENCES subscriptions(id)` אומר למסד הנתונים לאיזו טבלה ולאיזו עמודה המפתח הזר מצביע.
- בדרך כלל קוראים למפתח זר על שם הטבלה שהוא מצביע עליה, ועוד `_id`: `subscription_id`, `movie_id`, `actor_id`.

מסד הנתונים יכול לבדוק את המפתחות הזרים בשבילנו. הוא מסרב להוסיף לקוח עם `subscription_id` שלא קיים, ומסרב למחוק מנוי שלקוחות עדיין משתמשים בו. ב-SQLite הבדיקה הזו **כבויה כברירת מחדל**, ולכן מדליקים אותה מיד אחרי ההתחברות:

```python
con = sqlite3.connect('shop.db')
con.execute('PRAGMA foreign_keys = ON')    # check foreign keys on this connection
```

יש שלושה סוגים של קשרים בין טבלאות: אחד לאחד (one to one), **אחד לרבים** (one to many) ו**רבים לרבים** (many to many). אחד לאחד הוא נדיר (הרבה פעמים שתי הטבלאות יכולות פשוט להיות טבלה אחת), ולכן נתמקד בשני האחרים.

## אחד לרבים (One to Many)

**לכל לקוח יש מנוי אחד, אבל מנוי אחד יכול להיות שייך להרבה לקוחות.** זה קשר של **אחד לרבים**: מנוי אחד, הרבה לקוחות.

![Customers ו-Subscriptions. העמודה subscription_id ב-Customers מצביעה על ה-id של Subscriptions.](content/images/sql_one_to_many.png)

איך קוראים את התרשים:

- הקו מחבר את `Customers.subscription_id` (המפתח הזר) ל-`Subscriptions.id` (המפתח הראשי).
- הקצה עם קו בודד `|` הוא הצד של **האחד** (Subscriptions).
- הקצה שנפתח לשלושה קווים, כמו רגל של עורב, הוא הצד של **הרבים** (Customers).

> **הכלל לאחד לרבים:** המפתח הזר נכנס לטבלה שבצד של **הרבים**. לכל לקוח יש מקום ל-`subscription_id` אחד בדיוק, וזה בדיוק מה שצריך. מנוי לא היה יכול להחזיק רשימה של כל הלקוחות שלו בעמודה אחת.

### בונים את זה

קודם יוצרים את הטבלה שמצביעים עליה, כדי שלמפתח הזר יהיה על מה להצביע:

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

הפרטים של כל מסלול כתובים עכשיו **פעם אחת**. לקוח שומר רק את המספר `2` כדי לומר "Standard". אם המחיר של Standard משתנה, משנים שורה אחת ב-`subscriptions`, וכל הלקוחות של Standard רואים את המחיר החדש.

### קוראים את זה בחזרה עם JOIN

`JOIN` מחבר שוב את השורות המתאימות:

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

החלק של `ON` הוא תמיד "המפתח הזר שווה למפתח הראשי שהוא מצביע עליו": `c.subscription_id = s.id`.

ומהצד השני, "כמה לקוחות יש לכל מסלול?":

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

עם `PRAGMA foreign_keys = ON`, מסד הנתונים שומר על הקישור:

```python
cur.execute('INSERT INTO customers (first_name, last_name, age, subscription_id) VALUES (?, ?, ?, ?)',
            ('Dan', 'Avraham', 30, 7))     # there is no subscription 7
# sqlite3.IntegrityError: FOREIGN KEY constraint failed

cur.execute('DELETE FROM subscriptions WHERE id = ?', (2,))   # Standard still has customers
# sqlite3.IntegrityError: FOREIGN KEY constraint failed
```

## רבים לרבים (Many to Many)

**לסרט יש הרבה שחקנים, ושחקן משחק בהרבה סרטים.** זה קשר של **רבים לרבים**: רבים בשני הצדדים.

איפה ישב המפתח הזר?

- לטבלה `movies` לא יכולה להיות עמודה `actor_id`, כי לסרט יש הרבה שחקנים, ועמודה מחזיקה רק ערך אחד.
- גם לטבלה `actors` לא יכולה להיות עמודה `movie_id`, מאותה סיבה.
- להוסיף עמודות כמו `actor1_id`, `actor2_id`, `actor3_id` לא עובד: כמה מספיק? וכדי למצוא את כל הסרטים של שחקן אחד היינו צריכים לחפש בכל אחת מהעמודות האלה.
- לכתוב רשימה בתוך עמודה אחת, כמו `'1,3,4'`, זה עוד יותר גרוע: SQL לא יכול לעשות עליה `JOIN`, ומסד הנתונים לא יכול לבדוק אותה.

### הפתרון: טבלת קישור (Junction Table)

מוסיפים **טבלה שלישית** בין השתיים, שנקראת **טבלת קישור** (junction table, נקראת גם link table או join table). כל שורה בה היא **קישור אחד**: "בסרט הזה משחק השחקן הזה".

![Movie, MovieActor ו-Actor. ב-MovieActor יש movie_id שמצביע על Movie ו-actor_id שמצביע על Actor.](content/images/sql_many_to_many.png)

- ב-`MovieActor` יש שני מפתחות זרים: `movie_id` מצביע על `Movie`, ו-`actor_id` מצביע על `Actor`.
- לסרט עם 3 שחקנים יש 3 שורות ב-`MovieActor`. שחקן ששיחק ב-5 סרטים מופיע ב-5 שורות.
- הסתכלו על הקווים: רגל העורב נמצאת ליד `MovieActor` בשני הצדדים. טבלת הקישור הופכת קשר אחד של רבים לרבים ל**שני קשרים של אחד לרבים**: לסרט אחד יש הרבה שורות ב-`MovieActor`, ולשחקן אחד יש הרבה שורות ב-`MovieActor`.
- בדרך כלל קוראים לטבלת הקישור על שם שתי הטבלאות שהיא מקשרת: `MovieActor`, `movie_actors`, `enrollments`…

> **הכלל לרבים לרבים:** יוצרים טבלת קישור עם מפתח זר לכל אחת משתי הטבלאות. כל שורה בטבלת הקישור מקשרת שורה אחת מכל צד.

### בונים את זה

בקוד אנחנו קוראים לטבלאות `movies`, `actors` ו-`movie_actors`:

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

הטבלאות `movies` ו-`actors` נוצרות קודם, וטבלת הקישור אחרונה, כי היא מצביעה על שתיהן.

### קוראים את זה בחזרה

כדי להגיע מסרט לשחקנים שלו עוברים **דרך** טבלת הקישור, ולכן בשאילתה יש שני `JOIN`:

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

אותה דרך עובדת גם בכיוון ההפוך, משחקן לסרטים שלו:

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

> טבלת קישור יכולה להחזיק יותר משני המפתחות הזרים. ב**יסודות SQL** (SQL Basics), `enrollments` היא טבלת הקישור בין `students` ל-`courses` (סטודנט לומד הרבה קורסים, ובקורס יש הרבה סטודנטים), והיא שומרת גם את ה-`score` של כל סטודנט בכל קורס. טבלה `movie_actors` יכולה לשמור את שם הדמות שכל שחקן משחק.

## איך מתכננים טבלאות מקושרות

1. **מוצאים את הדברים.** כל סוג של דבר (לקוח, מנוי, סרט, שחקן, סטודנט, קורס) מקבל טבלה משלו.
2. **נותנים לכל טבלה מפתח ראשי:** `id INTEGER PRIMARY KEY AUTOINCREMENT`.
3. **לכל שתי טבלאות שקשורות זו לזו, שואלים שתי שאלות:** "לא' אחד יש כמה ב'?" ו"לב' אחד יש כמה א'?"
   - אחד ורבים ← **אחד לרבים**. שמים מפתח זר בטבלה שבצד של **הרבים**.
   - רבים ורבים ← **רבים לרבים**. יוצרים **טבלת קישור** עם מפתח זר לכל צד.
4. **יוצרים את הטבלאות לפי הסדר:** טבלה שמצביעים עליה נוצרת לפני הטבלאות שמצביעות עליה. טבלאות קישור אחרונות.
5. **מדליקים את הבדיקות:** `PRAGMA foreign_keys = ON` מיד אחרי `connect`.

## סיכום

| מונח | משמעות |
|------|---------|
| מפתח ראשי (PK) | עמודה שייחודית לכל שורה, בדרך כלל `id` |
| מפתח זר (FK) | עמודה שמחזיקה את המפתח הראשי של שורה בטבלה אחרת |
| אחד לרבים | מנוי אחד, הרבה לקוחות. ה-FK נכנס לצד של **הרבים** |
| רבים לרבים | הרבה סרטים, הרבה שחקנים. צריך **טבלת קישור** |
| טבלת קישור | טבלה שכל שורה בה מקשרת שורה אחת מכל צד, עם שני FK |
| `JOIN ... ON fk = pk` | מחבר בחזרה את השורות המקושרות |
