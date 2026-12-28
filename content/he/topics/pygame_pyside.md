# PyGame עם PySide

אפליקציית PySide6 יכולה לפתוח משחק PyGame בחלון משלו, למשל מכפתור **Play**. השלד שלנו מוכן לזה: המחלקה `Game` היא פשוט מחלקה, ולכן משתמשים בה כמו בכל מחלקה של חלון אחר.

זה עובד כמעט בדיוק כמו פתיחה של חלון PySide שני:

| חלון PySide שני | משחק PyGame |
|---|---|
| `from about_window import AboutWindow` | `from my_game import Game` |
| `self.about_window = AboutWindow()` ב-`__init__` | `self.game = Game(self)` ב-`__init__` |
| `self.about_window.show()` כדי לפתוח אותו | `self.game.run()` כדי לפתוח אותו |

![חלון PySide קטן בשם My App עם כפתור Play. חץ אדום עם הכיתוב self.game.run() יוצא מהכפתור אל חלון PyGame גדול יותר בשם pygame window, ובתוכו כדור כחול](content/images/pygame_pyside.png)

לחיצה על **Play** פותחת את המשחק בחלון משלו. כאן המשחק הוא הכדור שזז מ**קוד השלד של PyGame**.

## שני הקבצים

שימו את שני הקבצים באותה תיקייה:

* `my_game.py` - המשחק שלכם, כתוב בשלד.
* `main.py` - אפליקציית ה-PySide. זה הקובץ שמריצים.

`main.py`:

```python
import sys
from PySide6.QtWidgets import QApplication, QWidget, QPushButton
from my_game import Game


class MainWindow(QWidget):

    def __init__(self):
        super().__init__()
        self.game = Game(self)          # created, but not running yet
        self.initUI()

    def initUI(self):
        self.setWindowTitle("My App")
        self.setGeometry(100, 100, 300, 150)

        self.play_button = QPushButton("Play", self)
        self.play_button.setGeometry(100, 50, 100, 40)
        self.play_button.clicked.connect(self.play_clicked)

    def play_clicked(self):
        self.game.run()                 # opens the PyGame window


if __name__ == "__main__":
    app = QApplication(sys.argv)
    window = MainWindow()
    window.show()
    sys.exit(app.exec())
```

* `from my_game import Game` - שם הקובץ בלי `.py`.
* `Game(self)` - `self` הוא חלון ה-PySide. השלד שומר אותו ב-`self.main_window`, כך שהמשחק יכול להגיע לווידג'טים של האפליקציה אם הוא צריך.
* `self.game.run()` - פותחת את חלון המשחק ומתחילה את לולאת המשחק. זה מה ש-`show()` עושה לחלון PySide.

## מה קורה כשהמשחק נגמר

כשהשחקן סוגר את חלון המשחק, `run` מסתיימת ואפליקציית ה-PySide ממשיכה. השלד דואג לזה: מכיוון ש-`my_game.py` **מיובא** ולא מורץ ישירות, `handle_events` מחזירה `False` במקום לקרוא ל-`sys.exit()`, ולכן רק המשחק נגמר, ולא כל האפליקציה.

זה גם הרגע שבו רץ החלק "final things to do before quitting the game" בסוף `run`. זה מקום טוב לשלוח תוצאה בחזרה לאפליקציה:

```python
        # final things to do before quitting the game ------------------
        self.main_window.score_label.setText(f"Score: {self.score}")
```

## טוב לדעת

* **חלון ה-PySide מחכה.** בזמן שהמשחק רץ, חלון ה-PySide לא מגיב. הוא חוזר לעבוד ברגע שחלון המשחק נסגר.
* **משחק נוסף** עם אותו `self.game` ממשיך מהמקום שבו המשחק נעצר, כי האובייקט שומר את המשתנים שלו. בשביל משחק חדש בכל פעם, צרו את האובייקט במתודה של הכפתור: `self.game = Game(self)` ואז `self.game.run()`.
