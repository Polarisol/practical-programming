# PyGame - ספרייטים

עד עכשיו התמונות שלנו היו **סטטיות**: עב"ם תמיד נראה אותו דבר. אבל מטבע שמסתובב, דמות שהולכת או דגל שמתנופף צריכים **אנימציה**. בדיוק כמו בספר דפדוף, אנימציה היא סדרה של תמונות, שנקראות **פריימים**, שמוצגות אחת אחרי השנייה, מהר.

במקום לשמור כל פריים בקובץ משלו, משחקים שמים את כל הפריימים יחד בתמונה **אחת**, שנקראת **גיליון ספרייטים** (sprite sheet). המשחק מצייר בכל פעם רק **חלק קטן אחד** מהגיליון, ועובר לחלק הבא כדי ליצור אנימציה.

זה מה שנבנה, שלושה מטבעות מסתובבים:

![שלושה מטבעות, זהב, כסף וארד, מסתובבים](content/images/pygame_coins_spinning.gif)

## גיליון הספרייטים: `Coins.png`

הורידו את `Coins.png` מאזור ה**קבצים** של היחידה הזו ושימו אותו ליד קובץ ה-Python שלכם. הנה הוא:

![גיליון הספרייטים Coins.png: שלוש שורות של מטבעות על רקע שקוף. השורה העליונה זהב, האמצעית כסף והתחתונה ארד. בכל שורה יש 10 תמונות של אותו מטבע, שמסתובב קצת יותר בכל אחת: מפנה אלינו את הפנים, דרך עמידה על הצד, וחזרה](content/files/Coins.png)

* כל התמונה היא בגודל **500 × 150** פיקסלים.
* יש בה **3 שורות**: מטבעות זהב, מטבעות כסף ומטבעות ארד.
* בכל שורה יש **10 פריימים** של המטבע מסתובב.
* לכן כל פריים הוא ברוחב 500 / 10 = **50** פיקסלים ובגובה 150 / 3 = **50** פיקסלים.

הפריימים **ממוספרים מ-0**, בדיוק כמו רשימה: העמודות הן פריימים 0 עד 9, והשורות הן 0 עד 2. כדי להנפיש מטבע, מציירים את הפריימים של **שורה אחת**, משמאל לימין, אחד אחרי השני. אחרי פריים 9 חוזרים לפריים 0, והמטבע מסתובב שוב ושוב.

## שלב 1: טוענים את הגיליון

את כל הגיליון טוענים **פעם אחת**, כמו כל תמונה, ב-`load_and_initialize_resources`:

```python
        self.coins_image = pygame.image.load("Coins.png")   # 500 x 150: 3 rows of 10 frames
```

## שלב 2: המשתנים

ב-`__init__` מכינים את הגדלים של הגיליון ושני מונים:

```python
        self.FRAME_WIDTH = 50          # the size of one frame in the sprite sheet
        self.FRAME_HEIGHT = 50
        self.NUM_FRAMES = 10           # frames in each row
        self.general_counter = 0       # +1 every loop
        self.coin_frame = 0            # which frame of the coin to show now: 0 to 9
```

* `general_counter` - סופר את הסיבובים של לולאת המשחק. הוא עולה ב-1 **בכל** פעם שהלולאה רצה, ואף פעם לא חוזר אחורה.
* `coin_frame` - איזה פריים של המטבע מראים עכשיו. הוא מתחיל ב-0, עולה עד 9, ואז חוזר ל-0.

למה שני מונים? כי לולאת המשחק רצה 60 פעמים בשנייה. אם היינו עוברים לפריים הבא **בכל** סיבוב, המטבע היה מסתובב 6 סיבובים שלמים בכל שנייה, מהר מדי בשביל לראות משהו. לכן `general_counter` סופר כל סיבוב, ואנחנו מחליטים **מתי** `coin_frame` מתקדם.

## שלב 3: מקדמים את הפריים, ב-`calculations`

```python
        self.general_counter += 1
        if self.general_counter % 4 == 0:          # every 4 loops: the next frame
            self.coin_frame += 1
            if self.coin_frame == self.NUM_FRAMES:  # after the last frame: back to the first
                self.coin_frame = 0
```

* `self.general_counter % 4 == 0` הוא `True` פעם אחת בכל 4 סיבובים: כשהמונה הוא 4, 8, 12, 16 וכן הלאה. רק אז `coin_frame` עובר לפריים הבא.
* כש-`coin_frame` מגיע ל-10, אין פריים כזה (האחרון הוא 9), ולכן הוא חוזר ל-0.

הנה מה שקורה, סיבוב אחרי סיבוב:

| `general_counter` | 1 | 2 | 3 | **4** | 5 | 6 | 7 | **8** | ... | **36** | ... | **40** | ... |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `coin_frame` | 0 | 0 | 0 | **1** | 1 | 1 | 1 | **2** | ... | **9** | ... | **0** | ... |

המספר שאחרי ה-`%` קובע את ה**מהירות** של האנימציה:

| תנאי | פריים חדש בכל | ב-60 FPS | סיבובים שלמים של המטבע בשנייה |
|---|---|---|---|
| `% 2 == 0` | 2 סיבובי לולאה | 30 פריימים בשנייה | 3 |
| `% 4 == 0` | 4 סיבובי לולאה | 15 פריימים בשנייה | 1.5 |
| `% 6 == 0` | 6 סיבובי לולאה | 10 פריימים בשנייה | 1 |

מספר גדול יותר אומר אנימציה איטית יותר.

## שלב 4: מציירים רק פריים אחד, ב-`draw`

עכשיו צריך לצייר רק את הפריים שאנחנו רוצים, ולא את כל הגיליון. `blit` יכולה לקבל ארגומנט **שלישי**: המלבן של ה**חלק מהתמונה** שצריך לצייר, בתור `(x, y, width, height)` בתוך התמונה.

![גיליון הספרייטים Coins.png עם רשת. העמודות ממוספרות 0 עד 9 למעלה, זה coin_frame, והשורות ממוספרות 0 עד 2 משמאל. הפריים בעמודה 3 של שורה 1, מטבע כסף, מסומן בריבוע אדום. חץ לאורך התחתית מראה שה-x שלו הוא 3 × 50 = 150, וחץ בצד מראה שה-y שלו הוא 1 × 50 = 50. מתחת: self.screen.blit(self.coins_image, (300, 200), (150, 50, 50, 50)). הארגומנט השני אומר לאן לצייר, והשלישי הוא x, y, רוחב וגובה של החלק. מצויר רק מטבע הכסף שבריבוע האדום](content/images/pygame_sprite_sheet_he.svg)

כדי למצוא את החלק, מחשבים איפה הפריים מתחיל בגיליון:

* **x** - הפריימים נמצאים זה לצד זה, כל אחד ברוחב `FRAME_WIDTH`, ולכן פריים מספר `coin_frame` מתחיל ב-`x = coin_frame * FRAME_WIDTH`. פריים 0 נמצא ב-0, פריים 1 ב-50, פריים 3 ב-150, פריים 9 ב-450.
* **y** - השורה שאנחנו רוצים, כפול גובה הפריים: `y = row * FRAME_HEIGHT`. זהב הוא שורה 0 (`y = 0`), כסף שורה 1 (`y = 50`), ארד שורה 2 (`y = 100`).
* ה**רוחב** וה**גובה** של החלק הם הגודל של פריים אחד.

```python
        x = self.coin_frame * self.FRAME_WIDTH   # the column of the frame in the sheet
        y = 1 * self.FRAME_HEIGHT                # row 1: the silver coin
        self.screen.blit(self.coins_image, (300, 200), (x, y, self.FRAME_WIDTH, self.FRAME_HEIGHT))
```

שלושת הארגומנטים של `blit`:

1. `self.coins_image` - **ממה** מציירים: כל הגיליון.
2. `(300, 200)` - **לאן** מציירים על המסך: הפינה השמאלית העליונה, כמו תמיד. גם `Rect` עובד כאן, בדיוק כמו בפריט **PyGame - תמונות**.
3. `(x, y, self.FRAME_WIDTH, self.FRAME_HEIGHT)` - **איזה חלק** מהגיליון לקחת.

מכיוון ש-`calculations` משנה את `coin_frame` כל כמה סיבובים, גם `x` משתנה, ובכל פעם מצויר פריים אחר באותו מקום. זו האנימציה.

## הדוגמה המלאה

שלושה מטבעות, אחד מכל שורה. כולם משתמשים באותו `coin_frame`, ולכן הם מסתובבים יחד.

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
        self.FRAME_WIDTH = 50          # the size of one frame in the sprite sheet
        self.FRAME_HEIGHT = 50
        self.NUM_FRAMES = 10           # frames in each row
        self.general_counter = 0       # +1 every loop
        self.coin_frame = 0            # which frame of the coin to show now: 0 to 9
        # -------------------------------------------------------------


    def load_and_initialize_resources(self):
        '''
        This method loads and initializes all resources such as images, sounds, etc.
        '''
        # Add resource loading code here ------------------------------
        self.coins_image = pygame.image.load("Coins.png")   # 500 x 150: 3 rows of 10 frames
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
        self.general_counter += 1
        if self.general_counter % 4 == 0:          # every 4 loops: the next frame
            self.coin_frame += 1
            if self.coin_frame == self.NUM_FRAMES:  # after the last frame: back to the first
                self.coin_frame = 0
        # -------------------------------------------------------------
 

    def draw(self):
        '''
        This method draws a new frame of the game on the screen.
        '''
        self.screen.fill((255, 255, 255)) # replace with background image if needed
        # Add drawing code here ----------------------------------
        x = self.coin_frame * self.FRAME_WIDTH      # the column of the frame in the sheet
        for row in range(3):                        # row 0: gold, 1: silver, 2: bronze
            y = row * self.FRAME_HEIGHT
            self.screen.blit(self.coins_image, (175 + row * 100, 175),
                             (x, y, self.FRAME_WIDTH, self.FRAME_HEIGHT))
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

## רעיונות וטיפים

* **מהירויות שונות.** `general_counter` אחד מספיק לכל המשחק. כל אנימציה מקבלת משתנה פריים משלה ומספר משלה אחרי ה-`%`. למשל, `% 3` למטבע מהיר ו-`% 8` לדגל שמתנופף לאט.
* **מטבעות שונים בזמנים שונים.** תנו לכל מטבע משתנה פריים משלו שמתחיל במספר אחר (למשל 0, 3 ו-6), והם לא יסתובבו כולם יחד.
* **מטבעות גדולים יותר.** שנו את הגודל של כל הגיליון פעם אחת בזמן הטעינה, למשל `pygame.transform.scale_by(sheet, 2)`. אז כל פריים גדול פי שניים, ולכן `FRAME_WIDTH` ו-`FRAME_HEIGHT` הם 100.
* **דמויות.** בגיליון של דמות יש בדרך כלל שורה לכל פעולה: הליכה ימינה, הליכה שמאלה, קפיצה. בחירת השורה (ה-`y`) בוחרת את הפעולה, ו-`coin_frame` (כאן הוא היה נקרא `walk_frame`) בוחר את הצעד.

## בקיצור

| מה | איך |
|---|---|
| טעינת הגיליון (פעם אחת) | `self.coins_image = pygame.image.load("Coins.png")` |
| ספירה של כל סיבוב (ב-`calculations`) | `self.general_counter += 1` |
| קידום הפריים כל N סיבובים | `if self.general_counter % N == 0: self.coin_frame += 1` |
| חזרה לפריים הראשון | `if self.coin_frame == self.NUM_FRAMES: self.coin_frame = 0` |
| איפה הפריים נמצא בגיליון | `x = self.coin_frame * self.FRAME_WIDTH`, `y = row * self.FRAME_HEIGHT` |
| ציור רק של הפריים הזה | `self.screen.blit(sheet, position, (x, y, self.FRAME_WIDTH, self.FRAME_HEIGHT))` |
