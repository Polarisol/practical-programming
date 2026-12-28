# קוד השלד של Pygame

כל משחק ב-Pygame עושה את אותם דברים בודדים: הוא פותח חלון, ואז, שוב ושוב, הרבה פעמים בכל שנייה, הוא בודק מה השחקן עשה, מעדכן את המשחק ומצייר תמונה חדשה. כדי שלא תצטרכו לכתוב את כל זה מאפס בכל פעם, אתם מקבלים **שלד** (skeleton): מחלקה מוכנה בשם `Game` עם מקום ריק לכל אחת מהעבודות האלה. אתם רק ממלאים את המקומות הריקים.

הורידו את השלד מאזור ה**קבצים** של היחידה הזו. לפני שמתחילים, התקינו את Pygame:

```bash
pip install pygame
```

## התמונה הגדולה: לולאת המשחק

![המבנה של שלד Pygame. __init__ מאתחלת את המשתנים וקוראת ל-load_and_initialize_resources, שטוענת צלילים, תמונות וכו'. אחר כך run יוצרת את החלון, מתחילה את המשחק ואת לולאת המשחק ושומרת על מעקב אחרי הזמן. הלולאה עוברת שוב ושוב דרך handle_events, שמגיבה לאירועי מקלדת ועכבר, calculations, שמשנה את המשתנים לפי ההיגיון הרצוי, ו-draw, שמציירת את הרקע והאובייקטים לפי המשתנים, ואז חוזרת ל-handle_events](content/images/pygame_skeleton_structure.png)

התרשים מראה את כל השלד. החלק העליון רץ **פעם אחת**, כשהמשחק נוצר: `__init__` מכינה את המשתנים של המשחק וקוראת ל-`load_and_initialize_resources` כדי לטעון תמונות וצלילים. אחר כך `run` פותחת את החלון ומתחילה את **לולאת המשחק**, המלבנים הצבעוניים, שמסתובבת שוב ושוב עד שהמשחק נגמר.

משחק הוא כמו ספר דפדוף. כל דף (**פריים**, frame) הוא תמונה קפואה, וכשהדפים מתחלפים מספיק מהר, נראה שדברים זזים. השלד מצייר 60 פריימים בכל שנייה, ו**בכל פריים** הוא עובר סיבוב אחד בלולאה, ב-3 שלבים:

1. `handle_events` - מה השחקן עשה? (מקשים, עכבר, סגירת החלון)
2. `calculations` - מעדכנים את המשחק: מזיזים דברים, בודקים התנגשויות, סופרים נקודות.
3. `draw` - מציירים את הפריים החדש על המסך.

זה חוזר על עצמו עד שהשחקן סוגר את החלון. אתם אף פעם לא קוראים למתודות האלה בעצמכם: הלולאה ב-`run` קוראת להן בשבילכם. שימו לב איך המשתנים מחברים בין המלבנים: `handle_events` ו-`calculations` **משנות** אותם, ו-`draw` רק **משתמשת** בהם כדי לצייר.

בכל מתודה יש מקום שמסומן בקווים מקווקווים, כך:

```python
        # Add calculations code here ----------------------------------



        # -------------------------------------------------------------
```

הקוד שלכם נכתב **בין** הקווים המקווקווים. הקוד שמחוץ להם הוא העבודה של השלד עצמו, ובדרך כלל אין צורך לגעת בו.

## `__init__`: המשתנים של המשחק

```python
    def __init__(self, main_window=None):
        self.main_window = main_window # for combining with PySide6 application
        self.window_size = (600, 400)
        self.FPS = 60
        self.delta_t = 1.0 / self.FPS
        # Initialize all game related variables here ------------------
        self.load_and_initialize_resources()



        # -------------------------------------------------------------
```

* `self.window_size` - גודל החלון בפיקסלים: 600 ברוחב ו-400 בגובה. שנו אותו אם אתם רוצים חלון גדול יותר.
* `self.FPS` - **F**rames **P**er **S**econd (פריימים בשנייה): כמה פעמים בכל שנייה הלולאה רצה.
* `self.delta_t` - הזמן, בשניות, שעבר מאז הפריים הקודם. בערך 1/60 שנייה. עוד עליו ב-`calculations`.
* `self.main_window` - משמש רק כשהמשחק רץ בתוך חלון של PySide6. כשמריצים את המשחק לבד, הוא `None` ואפשר להתעלם ממנו.

במקום המסומן יוצרים את **כל המשתנים של המשחק**: המיקום של השחקן, המהירות, הניקוד, רשימת האויבים וכן הלאה. תמיד עם `self.`, כדי שכל מתודה אחרת תוכל להשתמש בהם:

```python
        self.x = 300          # the ball's center, in pixels
        self.y = 200
        self.speed = 200      # pixels per second
        self.score = 0
```

> **זכרו:** בחלון, (0, 0) היא הפינה **השמאלית העליונה**. `x` גדל ימינה ו-`y` גדל **למטה**.

## `load_and_initialize_resources`: תמונות וצלילים

`__init__` קוראת למתודה הזו פעם אחת, בהתחלה. כאן טוענים את הקבצים שהמשחק צריך, למשל תמונות:

```python
        self.player_image = pygame.image.load("player.png")
```

טוענים קבצים **פעם אחת**, כאן, ולא ב-`draw`. טעינה של קובץ 60 פעמים בשנייה הופכת את המשחק לאיטי מאוד.

> **שימו לב:** המתודה הזו רצה לפני `pygame.init()` (שנקראת ב-`run`). טעינת תמונות עם `pygame.image.load` עובדת כאן. גופנים (`pygame.font`) ו-`.convert()` על תמונה צריכים ש-Pygame כבר תהיה מופעלת, ולכן הם יתנו כאן שגיאה. צלילים צריכים `pygame.mixer.init()` לפניהם (ראו **Pygame - מוזיקה וצלילים**).

## `handle_events`: מה השחקן עשה?

זו המתודה שבה המשחק מקשיב לשחקן. יש **שתי דרכים שונות** להגיב למקלדת ולעכבר, ולכל אחת מהן יש מקום משלה במתודה.

### 1. אירועים: משהו קרה עכשיו

```python
        events = pygame.event.get()
        for event in events:
            if event.type == pygame.QUIT:
                ...
            # Add more event handling code here ----------------------



            # ---------------------------------------------------------
```

`pygame.event.get()` מחזירה רשימה של כל מה ש**קרה** מאז הפריים הקודם: מקש נלחץ, מקש שוחרר, העכבר נלחץ, החלון נסגר. לולאת ה-`for` עוברת עליהם אחד אחד.

אירוע (event) קורה **פעם אחת**. כשהשחקן לוחץ על מקש הרווח ומחזיק אותו 2 שניות, יש אירוע `KEYDOWN` **אחד**, ברגע שהמקש ירד, ולא 120 כאלה.

לכן אירועים טובים לפעולות שצריכות לקרות **פעם אחת בכל לחיצה**: קפיצה, ירייה, השהיה, החלפת צבע:

```python
            if event.type == pygame.KEYDOWN:              # a key was pressed
                if event.key == pygame.K_SPACE:
                    self.jump()
                if event.key == pygame.K_p:
                    self.paused = not self.paused
            if event.type == pygame.MOUSEBUTTONDOWN:      # the mouse was clicked
                self.x, self.y = event.pos                # where it was clicked
```

השלד כבר מטפל בשבילכם באירוע אחד: `pygame.QUIT`, שקורה כשהשחקן סוגר את החלון. הוא עוצר את Pygame ומסיים את המשחק.

אירועים שימושיים:

| אירוע | מתי הוא קורה | פרטים שימושיים |
|---|---|---|
| `pygame.QUIT` | לחצו על ה-X של החלון | |
| `pygame.KEYDOWN` | מקש נלחץ | `event.key`, למשל `pygame.K_SPACE`, `pygame.K_a` |
| `pygame.KEYUP` | מקש שוחרר | `event.key` |
| `pygame.MOUSEBUTTONDOWN` | כפתור עכבר נלחץ | `event.pos`, `event.button` (1 = שמאלי, 3 = ימני) |
| `pygame.MOUSEBUTTONUP` | כפתור עכבר שוחרר | `event.pos`, `event.button` |
| `pygame.MOUSEMOTION` | העכבר זז | `event.pos` |

### 2. המצב הנוכחי: מה קורה ממש עכשיו

```python
        # Add current state related code here ----------------------------



        # -------------------------------------------------------------
```

המקום הזה נמצא **מחוץ** ללולאת ה-`for`, ולכן הוא רץ פעם אחת בכל פריים, בין אם משהו קרה ובין אם לא. כאן לא שואלים "מה קרה?" אלא "מה המצב **עכשיו**?": אילו מקשים **לחוצים** ממש עכשיו, ואיפה העכבר **נמצא** ממש עכשיו.

```python
        keys = pygame.key.get_pressed()
        if keys[pygame.K_LEFT]:          # is the left arrow held down now?
            self.dx = -1
        elif keys[pygame.K_RIGHT]:
            self.dx = 1
        else:
            self.dx = 0
```

* `pygame.key.get_pressed()` - אומרת, לכל מקש, אם הוא לחוץ **ברגע זה**. `keys[pygame.K_LEFT]` הוא `True` כל עוד החץ השמאלי לחוץ.
* `pygame.mouse.get_pos()` - איפה העכבר נמצא עכשיו, למשל `(250, 130)`.
* `pygame.mouse.get_pressed()` - אילו כפתורי עכבר לחוצים עכשיו, למשל `(True, False, False)` כשרק השמאלי לחוץ.

מכיוון שהקוד הזה רץ בכל פריים, מקש לחוץ ממשיך לפעול כל עוד מחזיקים אותו. זה בדיוק מה שאנחנו רוצים לפעולות **מתמשכות**: הליכה, נסיעה, כיוון, חללית שממשיכה להסתובב.

### באיזו מהן להשתמש?

שאלו את עצמכם: "האם זה צריך לקרות **פעם אחת** כשלוחצים על המקש, או **כל הזמן** כל עוד הוא לחוץ?"

| אירוע (בתוך לולאת ה-`for`) | מצב נוכחי (אחרי הלולאה) |
|---|---|
| "מקש **נלחץ**" | "מקש **לחוץ**" |
| קורה פעם אחת, ברגע הלחיצה | נכון בכל פריים, כל עוד המקש לחוץ |
| קפיצה, ירייה אחת, השהיה, פתיחת תפריט | הליכה, נסיעה, סיבוב, ירי רצוף |
| `event.type == pygame.KEYDOWN` | `pygame.key.get_pressed()` |
| `event.type == pygame.MOUSEBUTTONDOWN` | `pygame.mouse.get_pressed()`, `pygame.mouse.get_pos()` |

נסו: העבירו את קוד הקפיצה מהמקום של האירועים למקום של "המצב הנוכחי", והחזיקו את מקש הרווח. השחקן יקפוץ שוב ושוב, בכל פריים, כל עוד המקש לחוץ.

> **טיפ:** `handle_events` רק **רושמת** מה השחקן רוצה, למשל `self.dx = -1`. התזוזה עצמה נעשית ב-`calculations`. כך לכל מתודה יש תפקיד אחד.

## `calculations`: מעדכנים את המשחק

```python
    def calculations(self):
        # Add calculations code here ----------------------------------



        # -------------------------------------------------------------
```

כאן עולם המשחק משתנה: דברים זזים, נופלים, קופצים, מתנגשים, והניקוד משתנה. **כל** המשתנים של המשחק מתעדכנים כאן. המתודה הזו לא מציירת כלום.

### תזוזה עם `delta_t`

הלולאה **מנסה** לרוץ 60 פעמים בשנייה, אבל פריים יכול לקחת קצת יותר זמן, למשל כשהמחשב עסוק. לכן, לפני כל פריים, השלד מודד את הזמן האמיתי שעבר מאז הפריים הקודם ושומר אותו ב-`self.delta_t` (בשניות):

```python
            self.delta_t = self.clock.tick(self.FPS) / 1000
```

השתמשו בו בכל דבר שתלוי בזמן. תנו מהירויות ב**פיקסלים לשנייה**, והכפילו אותן ב-`self.delta_t`:

```python
        self.x += self.dx * self.speed * self.delta_t
```

עם `self.speed = 200`, הכדור זז 200 פיקסלים בכל שנייה, גם במחשב מהיר וגם במחשב איטי. זה בדיוק כמו בפיזיקה: דרך = מהירות × זמן. באותו אופן, תאוצה משנה את המהירות: `self.vy += self.gravity * self.delta_t`.

> בלי `delta_t` (למשל `self.x += 3`), הכדור זז 3 פיקסלים בכל **פריים**, ולכן במחשב איטי כל המשחק נהיה איטי.

## `draw`: מציירים פריים חדש

```python
    def draw(self):
        self.screen.fill((255, 255, 255)) # replace with background image if needed
        # Add drawing code here ----------------------------------



        # ---------------------------------------------------------
        pygame.display.flip() # draw the final frame on the screen
```

כל פריים מצויר **מההתחלה**:

1. `fill` צובעת את כל המסך בלבן ומוחקת את הפריים הקודם. בלעדיה, כדור שזז משאיר שובל מאחוריו. צבעים הם `(red, green, blue)`, כל אחד מ-0 עד 255.
2. במקום המסומן מציירים הכול, לפי הערכים של המשתנים. מה שמצויר **מאוחר יותר** מופיע **מעל**, אז ציירו קודם את הרקע ובסוף את השחקן.
3. `pygame.display.flip()` מציגה את הפריים הגמור על המסך. עד אז השחקן לא רואה כלום, ולכן הפריים אף פעם לא מופיע חצי מצויר.

```python
        pygame.draw.circle(self.screen, (0, 120, 255), (int(self.x), int(self.y)), 20)
        pygame.draw.rect(self.screen, (0, 0, 0), (50, 300, 120, 20))    # x, y, width, height
        self.screen.blit(self.player_image, (self.x, self.y))           # draw an image
```

`draw` רק מציירת. היא לא מזיזה דברים ולא משנה משתנים: זה התפקיד של `calculations`.

## `run`: הלולאה עצמה

```python
    def run(self):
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
```

* `pygame.init()` מפעילה את Pygame.
* `set_mode` פותחת את החלון ומחזירה את `self.screen`, המשטח שעליו מציירים.
* `self.clock.tick(self.FPS)` מחכה בדיוק מספיק כדי לשמור על 60 פריימים בשנייה, ומחזירה כמה **מילישניות** עברו מאז הפריים הקודם. חלוקה ב-1000 נותנת שניות.
* `handle_events` מחזירה `False` כשהחלון נסגר, ואז `break` יוצא מהלולאה.

המקום המסומן האחרון הוא לדברים שעושים כשהמשחק נגמר, כמו שמירת השיא בקובץ. כשמריצים את קובץ המשחק לבד, `handle_events` כבר מסיימת את התוכנית עם `sys.exit()` כשהחלון נסגר, ולכן מגיעים למקום הזה רק כשהמשחק רץ בתוך אפליקציית PySide6.

## השורות האחרונות

```python
if __name__ == "__main__":
    game = Game()
    game.run()
```

כשמריצים את הקובץ הזה, השורות האלה יוצרות אובייקט `Game` ומפעילות את הלולאה שלו. כשהקובץ **מיובא** (import) על ידי קובץ אחר (למשל, תוכנית PySide6 שפותחת את המשחק מכפתור), השורות האלה לא רצות, והתוכנית האחרת יוצרת את ה-`Game` וקוראת ל-`run()` בעצמה.

## דוגמה מלאה: כדור שאפשר להזיז

הנה השלד עם כל המקומות מלאים. החצים מזיזים את הכדור (מצב נוכחי), מקש הרווח נותן לו צבע אקראי חדש (אירוע), ולחיצת עכבר מעבירה אותו לנקודה שנלחצה (אירוע).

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
        self.x = 300                # ball center, in pixels
        self.y = 200
        self.radius = 20
        self.speed = 200            # pixels per second
        self.dx = 0                 # direction, set by the arrow keys
        self.dy = 0
        self.color = (0, 120, 255)
        # -------------------------------------------------------------


    def load_and_initialize_resources(self):
        '''
        This method loads and initializes all resources such as images, sounds, etc.
        '''
        # Add resource loading code here ------------------------------
        pass  # nothing to load in this example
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
            # once per press: a new random color
            if event.type == pygame.KEYDOWN and event.key == pygame.K_SPACE:
                self.color = (random.randint(0, 255), random.randint(0, 255), random.randint(0, 255))
            # once per click: jump to the mouse
            if event.type == pygame.MOUSEBUTTONDOWN:
                self.x, self.y = event.pos
            # ---------------------------------------------------------
        # Add current state related code here ----------------------------
        # every frame: which arrows are held down right now?
        keys = pygame.key.get_pressed()
        self.dx = 0
        self.dy = 0
        if keys[pygame.K_LEFT]:
            self.dx = -1
        if keys[pygame.K_RIGHT]:
            self.dx = 1
        if keys[pygame.K_UP]:
            self.dy = -1
        if keys[pygame.K_DOWN]:
            self.dy = 1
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
        self.x += self.dx * self.speed * self.delta_t
        self.y += self.dy * self.speed * self.delta_t
        # keep the ball inside the window
        width, height = self.window_size
        self.x = max(self.radius, min(self.x, width - self.radius))
        self.y = max(self.radius, min(self.y, height - self.radius))
        # -------------------------------------------------------------
 

    def draw(self):
        '''
        This method draws a new frame of the game on the screen.
        '''
        self.screen.fill((255, 255, 255)) # replace with background image if needed
        # Add drawing code here ----------------------------------
        pygame.draw.circle(self.screen, self.color, (int(self.x), int(self.y)), self.radius)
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

נסו:

* החזיקו את מקש הרווח. הצבע משתנה רק פעם אחת, כי `KEYDOWN` הוא אירוע.
* החזיקו חץ. הכדור ממשיך לזוז, כי את `get_pressed` בודקים בכל פריים.
* החזיקו שני חצים יחד, למשל למעלה וימינה. הכדור זז באלכסון.
* שנו את `self.speed` ל-400 וראו שהכדור זז מהר פי שניים.

## בקיצור

| חלק | התפקיד שלו | מה שמים כאן |
|---|---|---|
| `__init__` | יוצרת את המשתנים של המשחק | מיקומים, מהירויות, ניקוד, רשימות |
| `load_and_initialize_resources` | רצה פעם אחת בהתחלה | טעינת תמונות וצלילים |
| `handle_events` - לולאת ה-`for` | מגיבה לדברים ש**קרו** | פעם אחת בכל לחיצה: קפיצה, ירייה, קליק |
| `handle_events` - אחרי הלולאה | בודקת מה **קורה** עכשיו | מקשים לחוצים, מיקום העכבר: הליכה, כיוון |
| `calculations` | מעדכנת את עולם המשחק | תזוזה (עם `delta_t`), התנגשויות, ניקוד |
| `draw` | מציירת פריים אחד | `fill`, צורות ותמונות, לפי הסדר |
| `run` | הלולאה שקוראת לכולן, 60 פעמים בשנייה | דברים לעשות כשהמשחק נגמר |
