# Pygame - תגובה לאירועים ולמצב

משחק חייב להגיב לשחקן: למקלדת ולעכבר. Pygame נותנת לנו **שתי דרכים שונות** לעשות את זה, ולשלד שלנו יש מקום לכל אחת מהן. הבחירה הנכונה היא ההבדל בין קפיצה שקורה פעם אחת לבין קפיצה שחוזרת על עצמה 60 פעמים בשנייה.

## החלק הרלוונטי בשלד

הכול קורה ב-`handle_events`:

```python
    def handle_events(self):
        '''
        This method handles all events such as key presses, mouse clicks, etc.
        '''
        events = pygame.event.get()
        for event in events:
            if event.type == pygame.QUIT:
                pygame.quit()
                if __name__ == "__main__":
                    sys.exit()
                else: 
                    return False
            # Add more event handling code here ----------------------



            # ---------------------------------------------------------
        # Add current state related code here ----------------------------
 


        # -------------------------------------------------------------
        return True
```

יש שני מקומות מסומנים:

1. **בתוך לולאת ה-`for`** - ל**אירועים** (events): דברים ש**קרו** מאז הפריים הקודם. "מקש **נלחץ**."
2. **אחרי לולאת ה-`for`** - ל**מצב הנוכחי** (state): איך הדברים **עכשיו**. "מקש **לחוץ**."

`handle_events` רצה פעם אחת בכל פריים, בערך 60 פעמים בשנייה.

## תגובה לאירועים

`pygame.event.get()` מחזירה רשימה של כל מה שקרה מאז הפריים הקודם, ולולאת ה-`for` עוברת עליה. לכל אירוע יש **סוג**, `event.type`, ועוד פרטים שתלויים בסוג.

אירוע קורה **פעם אחת**. כשלוחצים על מקש ומחזיקים אותו 3 שניות, יש אירוע `KEYDOWN` אחד כשהוא יורד, ואירוע `KEYUP` אחד כשמשחררים אותו. שום דבר באמצע.

| סוג האירוע | מתי הוא קורה | הפרטים שלו |
|---|---|---|
| `pygame.QUIT` | לחצו על ה-X של החלון | |
| `pygame.KEYDOWN` | מקש נלחץ | `event.key` - איזה מקש |
| `pygame.KEYUP` | מקש שוחרר | `event.key` - איזה מקש |
| `pygame.MOUSEBUTTONDOWN` | כפתור עכבר נלחץ | `event.button` (1 = שמאלי, 2 = אמצעי, 3 = ימני), `event.pos` - איפה |
| `pygame.MOUSEBUTTONUP` | כפתור עכבר שוחרר | `event.button`, `event.pos` |
| `pygame.MOUSEMOTION` | העכבר זז | `event.pos` - איפה הוא עכשיו |
| `pygame.MOUSEWHEEL` | גלגלת העכבר הסתובבה | `event.y` - חיובי למעלה, שלילי למטה |

### מקש נלחץ

קודם בודקים את סוג האירוע, ואז איזה מקש זה היה:

```python
            if event.type == pygame.KEYDOWN:
                if event.key == pygame.K_SPACE:
                    self.jump()
                if event.key == pygame.K_p:
                    self.paused = not self.paused
```

### כפתור עכבר נלחץ

```python
            if event.type == pygame.MOUSEBUTTONDOWN:
                if event.button == 1:                    # the left button
                    mouse_x, mouse_y = event.pos         # where it was clicked
                    self.shoot_at(mouse_x, mouse_y)
```

משתמשים באירועים לפעולות שצריכות לקרות **פעם אחת בכל לחיצה**: קפיצה, ירייה אחת, השהיה, בחירת תא, פתיחת תפריט.

## שמות המקשים

לכל מקש יש שם שמתחיל ב-`pygame.K_`:

| מקש | קבוע |
|---|---|
| חץ למעלה | `pygame.K_UP` |
| חץ למטה | `pygame.K_DOWN` |
| חץ שמאלה | `pygame.K_LEFT` |
| חץ ימינה | `pygame.K_RIGHT` |
| רווח | `pygame.K_SPACE` |
| Enter | `pygame.K_RETURN` |
| Escape | `pygame.K_ESCAPE` |
| F1 | `pygame.K_F1` |
| A | `pygame.K_a` |
| B | `pygame.K_b` |
| C | `pygame.K_c` |
| 1 | `pygame.K_1` |
| 2 | `pygame.K_2` |
| 3 | `pygame.K_3` |
| 0 במקלדת הנומרית | `pygame.K_KP0` |
| 1 במקלדת הנומרית | `pygame.K_KP1` |
| חיבור (+) במקלדת הנומרית | `pygame.K_KP_PLUS` |
| חיסור (-) במקלדת הנומרית | `pygame.K_KP_MINUS` |

אותיות נכתבות ב**אותיות קטנות**: `pygame.K_a`, ולא `pygame.K_A`. אותו `K_a` משמש גם כש-Shift לחוץ וגם כשלא.

## תגובה למצב הנוכחי

המקום הזה נמצא **אחרי** לולאת ה-`for`, ולכן הוא רץ פעם אחת בכל פריים, בין אם משהו קרה ובין אם לא. כאן לא שואלים "מה קרה?" אלא "מה המצב **ממש עכשיו**?".

### אילו מקשים לחוצים

```python
        keys = pygame.key.get_pressed()
        if keys[pygame.K_LEFT]:
            self.x -= self.speed * self.delta_t
        if keys[pygame.K_RIGHT]:
            self.x += self.speed * self.delta_t
```

`pygame.key.get_pressed()` אומרת, ל**כל** מקש, אם הוא לחוץ ברגע הזה. `keys[pygame.K_LEFT]` הוא `True` כל עוד החץ השמאלי לחוץ. מכיוון שזה רץ בכל פריים, השחקן ממשיך לזוז כל עוד המקש לחוץ, ועוצר ברגע שמשחררים אותו.

### העכבר ממש עכשיו

```python
        mouse_x, mouse_y = pygame.mouse.get_pos()        # where the mouse is now
        buttons = pygame.mouse.get_pressed()             # which buttons are held now
        if buttons[0]:                                   # 0 = left, 1 = middle, 2 = right
            self.x, self.y = mouse_x, mouse_y            # follow the mouse while the button is held
```

* `pygame.mouse.get_pos()` - איפה העכבר עכשיו, למשל `(250, 130)`.
* `pygame.mouse.get_pressed()` - אילו כפתורי עכבר לחוצים עכשיו, למשל `(True, False, False)` כשרק השמאלי לחוץ.

> שימו לב למספור השונה: באירועים `event.button` הוא 1, 2, 3, אבל `get_pressed()` מחזירה tuple, ולכן האינדקסים שלה הם 0, 1, 2.

משתמשים במצב לפעולות **מתמשכות**: הליכה, נסיעה, כיוון, גרירה, חללית שממשיכה להסתובב, נשק שממשיך לירות.

## אירוע או מצב?

שאלו את עצמכם: "האם זה צריך לקרות **פעם אחת** כשלוחצים על המקש, או **כל הזמן** כל עוד הוא לחוץ?"

| | אירוע (בתוך לולאת ה-`for`) | מצב נוכחי (אחרי הלולאה) |
|---|---|---|
| השאלה | "מה **קרה**?" | "איך הדברים **עכשיו**?" |
| מקלדת | `event.type == pygame.KEYDOWN` ו-`event.key` | `pygame.key.get_pressed()` |
| עכבר | `event.type == pygame.MOUSEBUTTONDOWN`, `event.button`, `event.pos` | `pygame.mouse.get_pressed()`, `pygame.mouse.get_pos()` |
| כמה פעמים | פעם אחת, ברגע הלחיצה | בכל פריים, כל עוד לוחצים |
| מתאים ל | קפיצה, ירייה אחת, השהיה, לחיצה על תא | הליכה, נסיעה, כיוון, גרירה, ירי רצוף |

טעות נפוצה היא לשים פעולה חד-פעמית בחלק של המצב. אז החזקה של מקש הרווח שנייה אחת גורמת לשחקן לקפוץ 60 פעמים. וגם להפך: תזוזה עם `KEYDOWN` מזיזה את השחקן רק צעד אחד בכל לחיצה, גם אם המקש לחוץ.

## הדוגמה המלאה

ריבוע שאפשר לשלוט בו. החצים מזיזים אותו (מצב), מקש הרווח נותן לו צבע חדש ו-`R` מחזיר אותו לאמצע (אירועים), גלגלת העכבר משנה את הגודל שלו (אירוע), והחזקה של הכפתור השמאלי של העכבר גורמת לו ללכת אחרי העכבר (מצב).

```python
import pygame
import sys
import random

class Game:
    def __init__(self, main_window=None):
        self.main_window = main_window # for combining with PySide6 application
        self.window_size = (600, 400)
        self.FPS = 60
        self.delta_t = 1.0 / self.FPS
        # Initialize all game related variables here ------------------
        self.load_and_initialize_resources()
        self.x = 300                  # the square's center
        self.y = 200
        self.size = 60
        self.speed = 250              # pixels per second
        self.color = (50, 120, 220)
        # -------------------------------------------------------------


    def load_and_initialize_resources(self):
        '''
        This method loads and initializes all resources such as images, sounds, etc.
        '''
        # Add resource loading code here ------------------------------



        # -------------------------------------------------------------


    def handle_events(self):
        '''
        This method handles all events such as key presses, mouse clicks, etc.
        '''
        events = pygame.event.get()
        for event in events:
            if event.type == pygame.QUIT:
                pygame.quit()
                if __name__ == "__main__":
                    sys.exit()
                else: 
                    return False
            # Add more event handling code here ----------------------
            if event.type == pygame.KEYDOWN:
                if event.key == pygame.K_SPACE:            # once per press: a new color
                    self.color = (random.randint(0, 255), random.randint(0, 255), random.randint(0, 255))
                if event.key == pygame.K_r:                # once per press: back to the middle
                    self.x = 300
                    self.y = 200
            if event.type == pygame.MOUSEWHEEL:            # the wheel turned: bigger or smaller
                self.size = max(10, self.size + event.y * 5)
            # ---------------------------------------------------------
        # Add current state related code here ----------------------------
        keys = pygame.key.get_pressed()                    # every frame: which keys are held?
        if keys[pygame.K_LEFT]:
            self.x -= self.speed * self.delta_t
        if keys[pygame.K_RIGHT]:
            self.x += self.speed * self.delta_t
        if keys[pygame.K_UP]:
            self.y -= self.speed * self.delta_t
        if keys[pygame.K_DOWN]:
            self.y += self.speed * self.delta_t
        if pygame.mouse.get_pressed()[0]:                  # the left button is held:
            self.x, self.y = pygame.mouse.get_pos()        # follow the mouse
        # -------------------------------------------------------------
        return True


    def calculations(self):
        '''
        This method performs calculations such as 
        updating the position of objects, checking for
        collisions, etc.

        make sure all game related variables are updated here
        use self.delta_t for time related calculations
        '''
        # Add calculations code here ----------------------------------



        # -------------------------------------------------------------
 

    def draw(self):
        '''
        This method draws a new frame of the game on the screen.
        '''
        self.screen.fill((255, 255, 255)) # replace with background image if needed
        # Add drawing code here ----------------------------------
        square = pygame.Rect(0, 0, self.size, self.size)
        square.center = (self.x, self.y)
        pygame.draw.rect(self.screen, self.color, square)
        # ---------------------------------------------------------
        pygame.display.flip() # draw the final frame on the screen


    def run(self):
        '''
        This method is the main game loop. It creates the screen and runs the game.
        '''
        pygame.init()
        self.screen = pygame.display.set_mode(self.window_size)
        self.clock = pygame.time.Clock()
        while True:
            self.delta_t = self.clock.tick(self.FPS) / 1000
            if self.handle_events() == False: break
            self.calculations()
            self.draw()            
            
        # final things to do before quitting the game ------------------



        # ---------------------------------------------------------------


if __name__ == "__main__":
    game = Game()
    game.run()
```

## בקיצור

| אני רוצה להגיב... | איפה | קוד |
|---|---|---|
| פעם אחת, כשמקש נלחץ | בתוך לולאת ה-`for` | `if event.type == pygame.KEYDOWN and event.key == pygame.K_SPACE:` |
| פעם אחת, כשמקש משוחרר | בתוך לולאת ה-`for` | `if event.type == pygame.KEYUP and event.key == pygame.K_SPACE:` |
| פעם אחת, כשלוחצים על העכבר | בתוך לולאת ה-`for` | `if event.type == pygame.MOUSEBUTTONDOWN:` ו-`event.pos` |
| כל הזמן, כל עוד מקש לחוץ | אחרי הלולאה | `keys = pygame.key.get_pressed()`, `if keys[pygame.K_LEFT]:` |
| כל הזמן, כל עוד כפתור עכבר לחוץ | אחרי הלולאה | `if pygame.mouse.get_pressed()[0]:` |
| למקום שבו העכבר נמצא עכשיו | אחרי הלולאה | `pygame.mouse.get_pos()` |
