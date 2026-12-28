# Pygame - כתיבת טקסט

משחקים וסימולציות מציגים הרבה טקסט: ניקוד, טיימר, המהירות של מכונית, "Game Over". ב-Pygame אין פקודה של "כתוב כאן טקסט". במקום זה היא עובדת בשני שלבים:

1. **מרנדרים (render)** את הטקסט: Pygame הופכת את הטקסט לתמונה קטנה (`Surface`).
2. **מציירים (blit)** את התמונה הזו על המסך, בדיוק כמו כל תמונה אחרת (ראו **Pygame - תמונות**).

לכן כל מה שלמדנו על מיקום תמונות עובד גם לטקסט.

## שלב 1: מפעילים את מודול הגופנים

בשלד שלנו, `load_and_initialize_resources` רצה **לפני** `pygame.init()` (שנמצאת ב-`run`). יצירת גופן לפני שמודול הגופנים הופעל נותנת את השגיאה `pygame.error: font not initialized`. לכן השורה הראשונה במתודה מפעילה אותו:

```python
    def load_and_initialize_resources(self):
        pygame.font.init()                                     # must come before creating fonts
        # ... now create the fonts ...
```

## שלב 2: יוצרים גופן (פעם אחת)

אובייקט גופן מחזיק סוג אות **וגודל**. היצירה שלו איטית, ולכן עושים אותה **פעם אחת**, ב-`load_and_initialize_resources`, ושומרים עם `self.`. אם צריך שני גדלים, יוצרים שני גופנים.

```python
        self.font = pygame.font.Font(None, 36)                         # Pygame's default font, size 36
        self.big_font = pygame.font.SysFont("arial", 48, bold=True)    # a font installed on the computer
        self.my_font = pygame.font.Font("my_font.ttf", 30)             # a font file in your project folder
```

| דרך | מתי משתמשים בה |
|---|---|
| `pygame.font.Font(None, size)` | הכי פשוט. הגופן של Pygame עצמה, עובד בכל מחשב |
| `pygame.font.SysFont("arial", size)` | גופן שמותקן במחשב. אם הוא לא נמצא, Pygame משתמשת בשקט בגופן ברירת המחדל שלה. אפשר להוסיף `bold=True` ו-`italic=True` |
| `pygame.font.Font("file.ttf", size)` | קובץ גופן (`.ttf` או `.otf`) ששמים בתיקיית הפרויקט, כמו קובץ תמונה |

## שלב 3: מרנדרים את הטקסט

```python
        text_image = self.font.render("Hello!", True, (0, 0, 0))
```

`render` מקבלת:

| פרמטר | משמעות |
|---|---|
| `"Hello!"` | הטקסט. הוא חייב להיות מחרוזת, ולכן מספר צריך `str(...)` או f-string |
| `True` | קצוות חלקים (antialiasing). כמעט תמיד `True` |
| `(0, 0, 0)` | צבע הטקסט |
| צבע רביעי (לא חובה) | צבע רקע מאחורי הטקסט, למשל `(255, 230, 120)` |

התוצאה היא `Surface`, תמונה קטנה שהגודל שלה מתאים בדיוק לטקסט. רק שורה אחת: `render` לא מבינה `"\n"` (היא מציגה ריבוע קטן), ולכן בשביל שתי שורות מרנדרים שני טקסטים ומציירים אותם אחד מתחת לשני.

## שלב 4: מציירים אותו

בדיוק כמו תמונה, יש שתי דרכים:

**לפי הפינה השמאלית העליונה**, מתאים לדברים כמו ניקוד בפינה:

```python
        self.screen.blit(text_image, (10, 10))
```

**לפי מלבן**, מתאים למירכוז. `get_rect` נותנת את המסגרת של הטקסט, ו-`center=` שם את המרכז שלה איפה שאנחנו רוצים:

```python
        text_rect = text_image.get_rect(center=(300, 200))     # the middle of a 600 x 400 window
        self.screen.blit(text_image, text_rect)
```

מירכוז ידני קשה, כי הרוחב של הטקסט משתנה כשהטקסט משתנה ("9" צר יותר מ-"10"). עם `get_rect(center=...)` Pygame עושה את החישוב בשבילנו.

## טקסט שמשתנה

ניקוד או טיימר משתנים כל הזמן, ולכן צריך לרנדר את הטקסט שלהם **מחדש בכל פריים**, ב-`draw`, עם הערך הנוכחי:

```python
    def draw(self):
        ...
        score_text = self.font.render(f"Score: {self.score}", True, (0, 0, 0))
        self.screen.blit(score_text, (10, 10))
```

יצירת ה**גופן** בכל פריים היא טעות (זה איטי), אבל רינדור ה**טקסט** בכל פריים זה בסדר. טקסט שלא משתנה אף פעם, כמו כותרת, אפשר לרנדר פעם אחת ב-`load_and_initialize_resources` ורק לצייר אותו ב-`draw`.

כדי להציג מספר עם מספר קבוע של ספרות אחרי הנקודה, משתמשים ב-f-string: ‏`f"Time: {self.time_passed:.1f}"` מציג `Time: 12.3`.

## ומה עם עברית?

שני דברים שכדאי לדעת:

1. לגופן חייבות להיות אותיות עבריות. לגופן ברירת המחדל של Pygame (`None`) אין, ולכן הטקסט מופיע כריבועים. משתמשים בגופן שיש בו עברית, למשל `pygame.font.SysFont("arial", 36)` ב-Windows.
2. Pygame כותבת את האותיות משמאל לימין, ולכן עברית יוצאת הפוכה. בטקסט עברי פשוט, הופכים את המחרוזת לפני הרינדור: ‏`self.font.render("שלום"[::-1], True, (0, 0, 0))`.

## דוגמה מלאה

מונה לחיצות: כותרת למעלה (מרונדרת פעם אחת), מספר הלחיצות באמצע וטיימר בפינה (שניהם מרונדרים בכל פריים), ורמז בתחתית.

![הדוגמה רצה: חלון לבן. בפינה השמאלית העליונה "Time: 12.3" בשחור על רקע צהוב. מתחתיו, במרכז, כותרת כחולה גדולה "Click Counter". באמצע 7 אדום גדול, מספר הלחיצות. בתחתית, במרכז, טקסט אפור "Click anywhere in the window"](content/images/pygame_text_example.png)

```python
import pygame
import sys

class Game:
    def __init__(self, main_window=None):
        self.main_window = main_window # for combining with PySide6 application
        self.window_size = (600, 400)
        self.FPS = 60
        self.delta_t = 1.0 / self.FPS
        # Initialize all game related variables here ------------------
        self.load_and_initialize_resources()
        self.clicks = 0
        self.time_passed = 0.0
        # -------------------------------------------------------------


    def load_and_initialize_resources(self):
        '''
        This method loads and initializes all resources such as images, sounds, etc.
        '''
        # Add resource loading code here ------------------------------
        pygame.font.init()                                     # must come before creating fonts
        self.title_font = pygame.font.SysFont("arial", 48, bold=True)
        self.small_font = pygame.font.Font(None, 32)           # None = Pygame's default font
        # the title never changes, so we render it once
        self.title_text = self.title_font.render("Click Counter", True, (30, 60, 150))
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
            if event.type == pygame.MOUSEBUTTONDOWN:
                self.clicks += 1
            # ---------------------------------------------------------
        # Add current state related code here ----------------------------
 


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
        self.time_passed += self.delta_t
        # -------------------------------------------------------------
 

    def draw(self):
        '''
        This method draws a new frame of the game on the screen.
        '''
        self.screen.fill((255, 255, 255)) # replace with background image if needed
        # Add drawing code here ----------------------------------
        # 1. title, centered at the top
        title_rect = self.title_text.get_rect(center=(self.window_size[0] // 2, 60))
        self.screen.blit(self.title_text, title_rect)

        # 2. the number of clicks, big and in the middle of the window
        clicks_text = self.title_font.render(str(self.clicks), True, (200, 40, 40))
        clicks_rect = clicks_text.get_rect(center=(self.window_size[0] // 2, 200))
        self.screen.blit(clicks_text, clicks_rect)

        # 3. the time, at the top left corner, with a background color
        time_text = self.small_font.render(f"Time: {self.time_passed:.1f}", True, (0, 0, 0), (255, 230, 120))
        self.screen.blit(time_text, (10, 10))

        # 4. a hint at the bottom
        hint_text = self.small_font.render("Click anywhere in the window", True, (120, 120, 120))
        hint_rect = hint_text.get_rect(center=(self.window_size[0] // 2, 350))
        self.screen.blit(hint_text, hint_rect)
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

## בקצרה

| מה | איך |
|---|---|
| מפעילים את מודול הגופנים (ראשון, ב-`load_and_initialize_resources`) | `pygame.font.init()` |
| יוצרים גופן (פעם אחת) | `self.font = pygame.font.Font(None, 36)` או `pygame.font.SysFont("arial", 36)` |
| הופכים טקסט לתמונה | `text = self.font.render("Hi", True, (0, 0, 0))` |
| מציירים לפי הפינה השמאלית העליונה | `self.screen.blit(text, (10, 10))` |
| מציירים במרכז | `self.screen.blit(text, text.get_rect(center=(300, 200)))` |
| טקסט שמשתנה | מרנדרים אותו מחדש ב-`draw`, בכל פריים, עם f-string |
