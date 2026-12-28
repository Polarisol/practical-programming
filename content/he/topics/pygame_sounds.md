# Pygame - מוזיקה וצלילים

משחק בלי צלילים מרגיש ריק. "בוינג" קצר כשכדור פוגע ברצפה או צפצוף כשהשחקן קופץ אומרים לשחקן שמשהו קרה, גם כשהוא לא מסתכל. מוזיקת רקע יוצרת אווירה. Pygame משמיעה את שניהם עם המודול **mixer** שלה, `pygame.mixer`.

אפשר להוריד את הדוגמה המלאה, עם קובצי הצליל שלה, מאזור ה**קבצים** של היחידה הזו.

## שני סוגים של צלילים

Pygame מתייחסת לצלילים קצרים ולמוזיקה בצורה שונה:

| | אפקטים קוליים | מוזיקה |
|---|---|---|
| מה | צלילים קצרים: קפיצה, ירייה, פגיעה, מטבע | רצועת רקע ארוכה אחת |
| יוצרים עם | `pygame.mixer.Sound` | `pygame.mixer.music` |
| כמה בבת אחת | כמה צלילים יכולים להתנגן יחד | רק רצועה אחת בכל פעם |
| איך נטען | כל הקובץ נכנס לזיכרון | נקרא מהקובץ חלק אחרי חלק בזמן הנגינה |
| סוגי קבצים מתאימים | WAV, OGG | OGG, MP3 |

## שלב 1: מפעילים את ה-mixer

בשלד שלנו, `load_and_initialize_resources` רצה **לפני** `pygame.init()` (שנמצאת ב-`run`). טעינת צליל לפני שה-mixer הופעל נותנת את השגיאה `pygame.error: mixer not initialized`. לכן השורה הראשונה במתודה מפעילה את ה-mixer:

```python
    def load_and_initialize_resources(self):
        pygame.mixer.init()                                   # must come before loading sounds
        # ... now load the sounds ...
```

## אפקטים קוליים

### טעינה

כמו תמונות, צלילים נטענים **פעם אחת**, ב-`load_and_initialize_resources`, ונשמרים עם `self.`:

```python
        self.jump_sound = pygame.mixer.Sound("jump.wav")
        self.bounce_sound = pygame.mixer.Sound("bounce.wav")
```

שימו את קובצי הצליל באותה תיקייה של קובץ ה-Python, בדיוק כמו התמונות.

### השמעה

```python
        self.jump_sound.play()
```

`play` מתחילה את הצליל וחוזרת **מיד**: המשחק לא מחכה שהצליל ייגמר. הצליל ממשיך להתנגן ברקע בזמן שלולאת המשחק ממשיכה. אם משמיעים צליל אחר, או את אותו צליל שוב, הם מתנגנים **יחד**.

מתודות שימושיות של `Sound`:

| מתודה | מה היא עושה |
|---|---|
| `play()` | משמיעה את הצליל פעם אחת |
| `play(loops=2)` | משמיעה אותו פעם אחת ואז חוזרת עליו עוד 2 פעמים. `loops=-1` חוזר לנצח |
| `stop()` | עוצרת את הצליל |
| `set_volume(0.5)` | עוצמה, מ-`0.0` (שקט) עד `1.0` (מלאה) |
| `get_length()` | אורך הצליל, בשניות |

### מתי להשמיע צליל?

משמיעים צליל ב**רגע** שמשהו קורה, ורק פעם אחת. יש שני מקומות טיפוסיים:

**1. באירוע, ב-`handle_events`.** השחקן לחץ על מקש, ולכן מושמע צליל. שימו את זה בתוך לולאת ה-`for`, עם האירועים, כדי שהצליל יושמע **פעם אחת בכל לחיצה**:

```python
            if event.type == pygame.KEYDOWN and event.key == pygame.K_SPACE:
                self.vy = -600                # jump
                self.jump_sound.play()
```

> אם שמים את `play()` בחלק של "המצב הנוכחי", עם `get_pressed`, הצליל מתחיל מחדש **בכל פריים** כל עוד המקש לחוץ, 60 פעמים בשנייה. זה נשמע כמו זמזום.

**2. כשמשהו קורה במשחק, ב-`calculations`.** הכדור פגע ברצפה, שני אובייקטים התנגשו, השחקן קיבל נקודה:

```python
        if self.y > self.floor_y:             # the ball hit the floor
            self.y = self.floor_y
            if self.vy > 100:                 # only a real hit makes a sound
                self.bounce_sound.play()
            self.vy = -self.vy * 0.7          # bounce back, slower
```

שימו לב ל-`if self.vy > 100`. כשהכדור כמעט נח על הרצפה, הוא "פוגע" ברצפה בכל פריים במהירות זעירה. בלי הבדיקה הזו, הוא היה משמיע את צליל הקפיצה 60 פעמים בשנייה. אותו דבר קורה בהתנגשויות: משמיעים את הצליל כשהאובייקטים **מתחילים** לגעת, ולא בכל פריים שבו הם נוגעים.

## מוזיקת רקע

מוזיקה לא צריכה משתנה: יש רק `pygame.mixer.music` אחד, ונותנים לו את הקובץ שצריך לנגן:

```python
        pygame.mixer.music.load("music.ogg")
        pygame.mixer.music.set_volume(0.4)
        pygame.mixer.music.play(-1)           # -1 = repeat forever
```

גם השורות האלה יכולות להיכנס ל-`load_and_initialize_resources`, אחרי `pygame.mixer.init()`, כדי שהמוזיקה תתחיל יחד עם המשחק.

| פקודה | מה היא עושה |
|---|---|
| `pygame.mixer.music.load("file.ogg")` | בוחרת את הרצועה. טעינה של רצועה חדשה מחליפה את הישנה |
| `pygame.mixer.music.play()` | מנגנת פעם אחת. `play(-1)` חוזרת לנצח |
| `pygame.mixer.music.pause()` / `unpause()` | משהה וממשיכה מאותו מקום |
| `pygame.mixer.music.stop()` | עוצרת |
| `pygame.mixer.music.fadeout(2000)` | נחלשת בהדרגה במשך 2000 מילישניות, ואז עוצרת |
| `pygame.mixer.music.set_volume(0.4)` | עוצמה, מ-`0.0` עד `1.0` |

שמרו על המוזיקה שקטה יותר מהאפקטים, בערך `0.3` עד `0.5`, כדי שעדיין יהיה אפשר לשמוע את האפקטים.

כדי להחליף מוזיקה, למשל במעבר לשלב חדש או כשהמשחק נגמר, פשוט טוענים ומנגנים קובץ אחר:

```python
            pygame.mixer.music.load("game_over.ogg")
            pygame.mixer.music.play()
```

## איפה מוצאים צלילים

* **מכינים לבד.** מקליטים עם הטלפון, או משתמשים בכלי חינמי כמו [Audacity](https://www.audacityteam.org) כדי לחתוך ולערוך.
* **אתרי צלילים חינמיים.** ב-[Kenney](https://kenney.nl/assets) וב-[OpenGameArt](https://opengameart.org) יש צלילים ומוזיקה חינמיים למשחקים, וב-[Freesound](https://freesound.org) יש אוסף ענק. בדקו את הרישיון של כל קובץ: חלק מהם מבקשים שתכתבו את שם היוצר (קרדיט) בפרויקט שלכם.
* **המירו** ל-OGG או ל-WAV אם צריך. גם את זה Audacity יודע לעשות.

שמרו על צלילים **קצרים** וחתכו את השקט שבתחילתם, אחרת הם יישמעו קצת אחרי הדבר שגרם להם.

## הדוגמה המלאה

כדור נופל עם כבידה וקופץ מהרצפה. כל קפיצה אמיתית עושה "בוינג", מקש הרווח גורם לכדור לקפוץ עם "ווּפ", ומקש `M` משהה וממשיך את המוזיקה.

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
        self.x = 300                # ball center, in pixels
        self.y = 100
        self.vy = 0                 # vertical velocity, pixels per second
        self.g = 900                # gravity, pixels per second squared
        self.radius = 25
        self.floor_y = 360          # the ball's center can't go below this
        self.music_paused = False
        # -------------------------------------------------------------


    def load_and_initialize_resources(self):
        '''
        This method loads and initializes all resources such as images, sounds, etc.
        '''
        # Add resource loading code here ------------------------------
        pygame.mixer.init()                                   # must come before loading sounds
        self.jump_sound = pygame.mixer.Sound("jump.wav")
        self.bounce_sound = pygame.mixer.Sound("bounce.wav")
        self.bounce_sound.set_volume(0.7)
        pygame.mixer.music.load("music.ogg")
        pygame.mixer.music.set_volume(0.4)
        pygame.mixer.music.play(-1)                           # -1 = repeat forever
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
                if event.key == pygame.K_SPACE:               # jump: once per press
                    self.vy = -600
                    self.jump_sound.play()
                if event.key == pygame.K_m:                   # pause or continue the music
                    if self.music_paused:
                        pygame.mixer.music.unpause()
                    else:
                        pygame.mixer.music.pause()
                    self.music_paused = not self.music_paused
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
        self.vy += self.g * self.delta_t
        self.y += self.vy * self.delta_t
        if self.y > self.floor_y:                             # the ball hit the floor
            self.y = self.floor_y
            if self.vy > 100:                                 # only a real hit makes a sound
                self.bounce_sound.play()
            self.vy = -self.vy * 0.7                          # bounce back, slower
        # -------------------------------------------------------------
 

    def draw(self):
        '''
        This method draws a new frame of the game on the screen.
        '''
        self.screen.fill((255, 255, 255)) # replace with background image if needed
        # Add drawing code here ----------------------------------
        pygame.draw.rect(self.screen, (120, 90, 60), (0, self.floor_y + self.radius, 600, 400))
        pygame.draw.circle(self.screen, (230, 120, 40), (self.x, self.y), self.radius)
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

| מה | איך |
|---|---|
| הפעלת ה-mixer (ראשון, ב-`load_and_initialize_resources`) | `pygame.mixer.init()` |
| טעינת אפקט קולי (פעם אחת) | `self.hit_sound = pygame.mixer.Sound("hit.wav")` |
| השמעה | `self.hit_sound.play()` |
| עוצמה | `self.hit_sound.set_volume(0.5)` |
| מוזיקת רקע | `pygame.mixer.music.load("music.ogg")`, ואז `pygame.mixer.music.play(-1)` |
| השהיה, המשך, עצירה | `pygame.mixer.music.pause()`, `unpause()`, `stop()` |
| איפה להשמיע | באירוע `KEYDOWN` (בלולאת ה-`for`), או כשמשהו קורה ב-`calculations`, **פעם אחת** |
