# Pygame - רשת של אלמנטים

הרבה משחקים וסימולציות בנויים על **רשת** (grid): לוח של תאים בשורות ובעמודות. שחמט, שולה המוקשים, איקס-עיגול, מבוך, עורך ציורי פיקסלים, וגם סימולציות מדעיות: חום שמתפשט בלוח, שריפת יער, או משחק החיים (Game of Life), שבו כל תא מחושב לפי השכנים שלו.

בפריט הזה נבנה רשת של ריבועים צבעוניים, כל אחד עם מסגרת דקה בצבע אפור כהה, ונאפשר לשחקן ללחוץ על תא כדי לשנות אותו. בדרך נלמד את 4 הדברים שכל רשת צריכה: איך **לשמור** אותה בזיכרון, איך **לאתחל** אותה, איך **לצייר** אותה, ואיך לדעת **על איזה תא לחצו**.

![חלון Pygame עם רשת של 6 שורות ו-8 עמודות של ריבועים, כל אחד בצבע אקראי אחר עם מסגרת דקה בצבע אפור כהה. לתא אחד, זה שלחצו עליו אחרון, יש מסגרת לבנה עבה](content/images/pygame_grid_example.png)

## שמירת הרשת: רשימה של רשימות

הרשת נשמרת במשתנה אחד, `self.grid`: **רשימה של שורות**, שבה כל שורה היא **רשימה של תאים**. כאן כל תא מכיל צבע.

![הרשת בתור רשימה של שורות. self.grid[0] עד self.grid[5] הן שש שורות, כל אחת רשימה של 8 ריבועים צבעוניים שממוספרים 0 עד 7. השורה self.grid[2] מסומנת, ובתוכה הריבוע מספר 4: self.grid[2][4] הוא הצבע (77, 250, 215)](content/images/pygame_grid_list_he.svg)

* `self.grid[2]` היא כל השורה מספר 2 (רשימה של 8 צבעים).
* `self.grid[2][4]` הוא התא בשורה 2, עמודה 4: **קודם השורה, אחר כך העמודה**.

השורות והעמודות ממוספרות מ-0, כמו בכל רשימה. שורה 0 היא למעלה, ועמודה 0 היא משמאל.

> **זכרו את הסדר:** `grid[row][col]`, השורה קודם. אבל על המסך זה הפוך: `x` (ימינה ושמאלה) מגיע מה**עמודה**, ו-`y` (למעלה ולמטה) מגיע מה**שורה**. בלבול ביניהם הוא הבאג הכי נפוץ ברשתות.

## הגדלים של הרשת

את הגדלים שומרים במשתנים (ב-`__init__`), כדי שכל שאר הקוד ישתמש באותם מספרים, ושינוי של הרשת יהיה שינוי של שורה אחת בלבד:

```python
        self.ROWS = 6
        self.COLS = 8
        self.CELL_SIZE = 40                   # every cell is 40 x 40 pixels
        self.GRID_X = 140                     # the top left corner of the whole grid
        self.GRID_Y = 80
        self.FRAME_COLOR = (64, 64, 64)       # dark gray
```

כל הרשת ברוחב `COLS * CELL_SIZE = 320` פיקסלים ובגובה `ROWS * CELL_SIZE = 240`. `GRID_X` ו-`GRID_Y` ממקמים אותה בחלון: כאן, ‎(600 - 320) / 2 = 140‎ ו-‎(400 - 240) / 2 = 80‎ שמים אותה בדיוק באמצע.

## אתחול הרשת

בונים את הרשת ב-`__init__` עם שתי לולאות, אחת בתוך השנייה: הלולאה החיצונית בונה את השורות, והלולאה הפנימית ממלאת כל שורה בתאים.

```python
        self.grid = []
        for row in range(self.ROWS):
            new_row = []
            for col in range(self.COLS):
                new_row.append(self.random_color())
            self.grid.append(new_row)
```

`random_color` היא מתודה קטנה משלנו שמחזירה צבע אקראי:

```python
    def random_color(self):
        return (random.randint(0, 255), random.randint(0, 255), random.randint(0, 255))
```

(אל תשכחו `import random` בראש הקובץ.)

תא לא חייב להכיל צבע. בשולה המוקשים הוא יכול להכיל `True` או `False` (מוקש או לא), בסימולציית חום טמפרטורה, ובאיקס-עיגול `""`, `"X"` או `"O"`. הדרך שבה בונים את הרשת, מציירים אותה ולוחצים עליה נשארת בדיוק אותו דבר.

## ציור הרשת

ב-`draw` עוברים על כל התאים עם שתי לולאות, ומציירים כל אחד מהם כמלבן. לאן הולך התא שבשורה `row` ובעמודה `col`?

![הרשת בחלון. התא בשורה 2, עמודה 4 מסומן. ה-x שלו הוא GRID_X = 140, ועוד 4 תאים של 40 פיקסלים = 160, כלומר x = 300. ה-y שלו הוא GRID_Y = 80, ועוד 2 תאים של 40 פיקסלים = 80, כלומר y = 160. כל תא ברוחב CELL_SIZE = 40. מתחת: x = GRID_X + col * CELL_SIZE = 140 + 4 * 40 = 300, y = GRID_Y + row * CELL_SIZE = 80 + 2 * 40 = 160, ו-pygame.draw.rect(self.screen, self.grid[2][4], (300, 160, 40, 40))](content/images/pygame_grid_to_pixels_he.svg)

* `x = GRID_X + col * CELL_SIZE` - מתחילים בקצה השמאלי של הרשת, ומדלגים `col` תאים ימינה.
* `y = GRID_Y + row * CELL_SIZE` - מתחילים בקצה העליון של הרשת, ומדלגים `row` תאים למטה.

```python
        for row in range(self.ROWS):
            for col in range(self.COLS):
                x = self.GRID_X + col * self.CELL_SIZE
                y = self.GRID_Y + row * self.CELL_SIZE
                cell = (x, y, self.CELL_SIZE, self.CELL_SIZE)
                pygame.draw.rect(self.screen, self.grid[row][col], cell)      # the color
                pygame.draw.rect(self.screen, self.FRAME_COLOR, cell, 1)      # the 1 pixel frame
```

כל תא מצויר **פעמיים**, באותו מקום:

1. מלבן **מלא** בצבע של התא.
2. מעליו, רק **קו המתאר**, בעובי פיקסל אחד (הארגומנט האחרון, `1`), באפור כהה. זו המסגרת שמפרידה בין התאים.

לסדר יש משמעות: אם המסגרת הייתה מצוירת קודם, המלבן המלא היה מכסה אותה.

## על איזה תא לחצו?

עכשיו הכיוון ההפוך: השחקן לחץ על נקודה כלשהי `(x, y)` על המסך, ואנחנו רוצים לדעת את **השורה והעמודה** של התא שנמצא שם.

לחיצה היא **אירוע** (היא קורית פעם אחת), ולכן היא נכנסת לתוך לולאת ה-`for` של `handle_events`. `event.pos` אומר איפה העכבר היה, ו-`event.button` איזה כפתור נלחץ (1 = שמאלי, 3 = ימני):

```python
            if event.type == pygame.MOUSEBUTTONDOWN and event.button == 1:   # left click
                mouse_x, mouse_y = event.pos
                col = (mouse_x - self.GRID_X) // self.CELL_SIZE
                row = (mouse_y - self.GRID_Y) // self.CELL_SIZE
```

![אותה רשת עם לחיצת עכבר ב-(318, 175). קווים מקווקווים מהקצוות של החלון נפגשים בנקודת הלחיצה, בתוך התא של שורה 2, עמודה 4. מתחת: col = (mouse_x - GRID_X) // CELL_SIZE = (318 - 140) // 40 = 178 // 40 = 4, row = (mouse_y - GRID_Y) // CELL_SIZE = (175 - 80) // 40 = 95 // 40 = 2, כלומר התא שנלחץ הוא self.grid[2][4]](content/images/pygame_grid_click_he.svg)

זו נוסחת הציור, הפוכה:

1. `mouse_x - GRID_X` - כמה רחוקה הלחיצה מהקצה השמאלי של הרשת: ‎318 - 140 = 178‎ פיקסלים.
2. `// CELL_SIZE` - כמה תאים **שלמים** נכנסים במרחק הזה: ‎178 // 40 = 4‎ (4 תאים הם 160 פיקסלים, ו-18 הפיקסלים שנשארו נמצאים בתוך תא מספר 4).

`//` היא חלוקה בשלמים: היא מחלקת וזורקת את מה שאחרי הנקודה העשרונית. זה בדיוק מה שצריך, כי כל נקודה בתוך תא, מהקצה השמאלי שלו ועד הקצה הימני, צריכה לתת את אותה עמודה.

### האם הלחיצה בתוך הרשת?

השחקן יכול ללחוץ גם **מחוץ** לרשת. אז הנוסחה נותנת מספרים שהם לא תאים אמיתיים: לחיצה משמאל לרשת נותנת עמודה שלילית, ולחיצה מימין לה נותנת עמודה 8 או יותר. לכן לפני שמשתמשים ב-`row` וב-`col`, בודקים אותם:

```python
                if 0 <= row < self.ROWS and 0 <= col < self.COLS:          # inside the grid?
                    print("clicked row", row, "column", col)
                    self.grid[row][col] = self.random_color()              # react: a new color
                    self.selected = (row, col)
```

> **למה זה כל כך חשוב?** עמודה 8 הייתה מקריסה את התוכנית עם `IndexError`. אבל עמודה `-1` **לא** הייתה מקריסה: ב-Python, `my_list[-1]` הוא האיבר **האחרון** ברשימה. כך שלחיצה קצת משמאל לרשת הייתה משנה בשקט תא בצד הימני של הרשת. ה-`if` מונע את שניהם.

### תגובה ללחיצה

בתוך ה-`if` עושים עם התא את מה שהמשחק צריך. כאן נותנים לו צבע אקראי חדש, וזוכרים אותו ב-`self.selected` (שמתחיל כ-`None` ב-`__init__`), כדי ש-`draw` תוכל לסמן אותו במסגרת לבנה, **אחרי** הרשת, מעליה:

```python
        if self.selected is not None:                                         # mark the last click
            row, col = self.selected
            x = self.GRID_X + col * self.CELL_SIZE
            y = self.GRID_Y + row * self.CELL_SIZE
            pygame.draw.rect(self.screen, (255, 255, 255), (x, y, self.CELL_SIZE, self.CELL_SIZE), 3)
```

במשחקים אחרים, התגובה יכולה להיות לשים `"X"` בתא, לפתוח תא בשולה המוקשים, או להחליף תא בין "חי" ל"מת".

## עדכון הרשת מעצמה

לחיצות הן לא הדרך היחידה שבה רשת משתנה. בסימולציה, התאים משתנים **מעצמם**, ב-`calculations`. למשל, עם `general_counter` (כמו ב-**Pygame - ספרייטים**), תא אקראי אחד משנה את הצבע שלו כל חצי שנייה:

```python
        self.general_counter += 1
        if self.general_counter % 30 == 0:                 # every 30 loops = half a second
            row = random.randint(0, self.ROWS - 1)
            col = random.randint(0, self.COLS - 1)
            self.grid[row][col] = self.random_color()
```

זכרו את החלוקה מהשלד: `handle_events` ו-`calculations` **משנות** את `self.grid`, ו-`draw` רק **מציירת** את מה שיש בה.

## הדוגמה המלאה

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
        self.ROWS = 6
        self.COLS = 8
        self.CELL_SIZE = 40                   # every cell is 40 x 40 pixels
        self.GRID_X = 140                     # the top left corner of the whole grid
        self.GRID_Y = 80
        self.FRAME_COLOR = (64, 64, 64)       # dark gray
        self.selected = None                  # the last clicked cell: (row, col), or None

        # the grid: a list of rows, every row is a list of colors
        self.grid = []
        for row in range(self.ROWS):
            new_row = []
            for col in range(self.COLS):
                new_row.append(self.random_color())
            self.grid.append(new_row)
        # -------------------------------------------------------------


    def random_color(self):
        return (random.randint(0, 255), random.randint(0, 255), random.randint(0, 255))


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
            if event.type == pygame.MOUSEBUTTONDOWN and event.button == 1:   # left click
                mouse_x, mouse_y = event.pos
                col = (mouse_x - self.GRID_X) // self.CELL_SIZE
                row = (mouse_y - self.GRID_Y) // self.CELL_SIZE
                if 0 <= row < self.ROWS and 0 <= col < self.COLS:          # inside the grid?
                    print("clicked row", row, "column", col)
                    self.grid[row][col] = self.random_color()              # react: a new color
                    self.selected = (row, col)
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



        # -------------------------------------------------------------
 

    def draw(self):
        '''
        This method draws a new frame of the game on the screen.
        '''
        self.screen.fill((255, 255, 255)) # replace with background image if needed
        # Add drawing code here ----------------------------------
        for row in range(self.ROWS):
            for col in range(self.COLS):
                x = self.GRID_X + col * self.CELL_SIZE
                y = self.GRID_Y + row * self.CELL_SIZE
                cell = (x, y, self.CELL_SIZE, self.CELL_SIZE)
                pygame.draw.rect(self.screen, self.grid[row][col], cell)      # the color
                pygame.draw.rect(self.screen, self.FRAME_COLOR, cell, 1)      # the 1 pixel frame
        if self.selected is not None:                                         # mark the last click
            row, col = self.selected
            x = self.GRID_X + col * self.CELL_SIZE
            y = self.GRID_Y + row * self.CELL_SIZE
            pygame.draw.rect(self.screen, (255, 255, 255), (x, y, self.CELL_SIZE, self.CELL_SIZE), 3)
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
| שמירת הרשת | רשימה של שורות: `self.grid[row][col]` |
| אתחול (ב-`__init__`) | שתי לולאות: בונים כל `new_row`, ואז `self.grid.append(new_row)` |
| תא ← פיקסלים (לציור) | `x = GRID_X + col * CELL_SIZE`, `y = GRID_Y + row * CELL_SIZE` |
| ציור תא עם מסגרת | `pygame.draw.rect(screen, color, cell)`, ואז `pygame.draw.rect(screen, FRAME_COLOR, cell, 1)` |
| פיקסלים ← תא (לחיצה) | `col = (mouse_x - GRID_X) // CELL_SIZE`, `row = (mouse_y - GRID_Y) // CELL_SIZE` |
| בדיקת הלחיצה | `if 0 <= row < ROWS and 0 <= col < COLS:` |
| תגובה | משנים את `self.grid[row][col]` |
