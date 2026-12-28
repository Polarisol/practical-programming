# Pygame - תמונות

צורות זה נחמד, אבל רוב המשחקים משתמשים ב**תמונות**: רקע, חללית, כדור, עץ. בפריט הזה נלמד איך לטעון תמונה, לשנות את הגודל שלה ולצייר אותה במקום הנכון, גם בשביל ה**רקע** וגם בשביל ה**אובייקטים** של המשחק. כאן נשתמש בתמונות **סטטיות**, תמונות שלא משתנות. דמויות מונפשות שבנויות מהרבה תמונות קטנות (sprite sheets) יגיעו בפריט אחר.

אפשר להוריד את הדוגמה המלאה, עם שתי התמונות שלה, מאזור ה**קבצים** של היחידה הזו.

## אילו קובצי תמונה?

* **PNG** - הבחירה הכי טובה לאובייקטים. ל-PNG יכול להיות רקע **שקוף**, כך שמצויר רק האובייקט עצמו, בלי קופסה לבנה מסביבו.
* **JPG** - מתאים לרקעים ולתמונות מצולמות. ב-JPG אין שקיפות.

שימו את קובצי התמונה ב**אותה תיקייה** של קובץ ה-Python, כדי שאפשר יהיה לטעון אותם לפי השם בלבד.

> **טיפ:** אם מתקבלת שגיאה `FileNotFoundError` למרות שהקובץ שם, כנראה ש-VS Code מריץ את התוכנית מתיקייה אחרת. פתחו ב-VS Code את התיקייה של הפרויקט עצמו (**File → Open Folder**), או כתבו את הנתיב המלא של הקובץ.

## שלב 1: טעינת תמונה

```python
        self.ufo_image = pygame.image.load("ufo.png")
```

`pygame.image.load` קוראת את הקובץ ומחזירה **Surface** (משטח): תמונה בזיכרון ש-Pygame יודעת לצייר. שימו לב שגם `self.screen` הוא Surface: לצייר תמונה זה להעתיק Surface אחד על גבי Surface אחר.

טוענים כל תמונה **פעם אחת**, ב-`load_and_initialize_resources`, ושומרים אותה עם `self.`. אף פעם לא טוענים תמונות ב-`draw`: זה היה קורא את הקובץ מהדיסק 60 פעמים בשנייה.

תמונה יודעת מה הגודל שלה:

```python
        print(self.ufo_image.get_size())     # (200, 120)
        print(self.ufo_image.get_width())    # 200
        print(self.ufo_image.get_height())   # 120
```

## שלב 2: שינוי גודל של תמונה

תמונות כמעט אף פעם לא מגיעות בדיוק בגודל שאנחנו צריכים. `pygame.transform` יודעת ליצור תמונה חדשה בגודל אחר:

![תמונת העב"ם בגדלים שונים. הקובץ המקורי ufo.png הוא בגודל 200 על 120 פיקסלים. scale(ufo, (100, 60)) הופך אותו ל-100 על 60. scale_by(ufo, 0.25) הופך אותו לרבע מהגודל, 50 על 30. scale(ufo, (200, 50)) משנה את הרוחב ואת הגובה בצורה שונה, ולכן העב"ם נראה מעוך](content/images/pygame_image_scaling_he.svg)

```python
        ufo = pygame.image.load("ufo.png")                           # 200 x 120
        self.ufo_image = pygame.transform.scale(ufo, (100, 60))      # exactly 100 x 60
        self.small_ufo_image = pygame.transform.scale_by(ufo, 0.25)  # a quarter of the size: 50 x 30
```

* `pygame.transform.scale(image, (width, height))` - נותנת לתמונה החדשה גודל מדויק.
* `pygame.transform.scale_by(image, factor)` - מכפילה את הגודל במספר. `0.5` זה חצי מהגודל, `2` זה פי שניים. הצורה נשארת אותו דבר.

`scale` **לא** שומרת על הפרופורציות בעצמה. אם משנים את הרוחב ואת הגובה בכמויות שונות, התמונה נמתחת או נמעכת. כדי לשמור על הפרופורציות, השתמשו ב-`scale_by`, או חשבו את הגובה מתוך הרוחב.

> שינוי גודל מחזיר תמונה **חדשה**, והמקורית נשארת כמו שהיא. משנים גודל פעם אחת, בזמן הטעינה, ושומרים את התוצאה. שינוי גודל ב-`draw` בכל פריים הוא איטי.

## שלב 3: ציור תמונה עם `blit`

תמונות מציירים עם המתודה **`blit`** של המשטח שעליו מציירים:

```python
        self.screen.blit(image, position)
```

"Blit" פירושו העתקה של גוש פיקסלים מתמונה אחת לתמונה אחרת. ה-`position` אומר לאן התמונה הולכת, ואפשר לתת אותו ב**שתי דרכים שונות**:

![חלון עם רקע דהוי ושני עב"מים. העב"ם השמאלי ממוקם לפי הפינה השמאלית העליונה שלו: נקודה כתומה מסמנת את הפינה שלו ב-(80, 150), והקוד הוא screen.blit(ufo_image, (80, 150)). העב"ם הימני ממוקם לפי מלבן: מלבן ירוק מקווקו סביבו הוא המסגרת של התמונה, נקודה ירוקה מסמנת את מרכז המלבן ב-(430, 220), והפינה השמאלית העליונה שלו ב-(380, 190). הקוד הוא ufo_rect = ufo_image.get_rect(center=(430, 220)) ואחר כך screen.blit(ufo_image, ufo_rect)](content/images/pygame_blit_positions_he.svg)

### דרך 1: לפי הפינה השמאלית העליונה

```python
        self.screen.blit(self.ufo_image, (80, 150))
```

המיקום הוא tuple `(x, y)`: לאן הולכת ה**פינה השמאלית העליונה** של התמונה, בדיוק כמו מלבן ב-`pygame.draw.rect`. זה פשוט, ומתאים לדברים שנשארים במקום אחד.

### דרך 2: לפי מלבן מ-`get_rect`

הרבה פעמים אנחנו לא חושבים על הפינה של אובייקט, אלא על ה**מרכז** שלו: "העב"ם נמצא ב-(430, 220)". בשביל זה מכינים קודם **`pygame.Rect`**, מלבן בגודל של התמונה, עם המתודה `get_rect`:

```python
        self.ufo_rect = self.ufo_image.get_rect(center=(430, 220))
```

`get_rect` מחזירה מלבן בדיוק בגודל של התמונה (כאן 100 × 60), ו-`center=(430, 220)` ממקם את המלבן כך שהמרכז שלו ב-`(430, 220)`. Pygame מחשבת את הפינה בעצמה: `(380, 190)`.

אחר כך נותנים ל-`blit` את המלבן במקום נקודה:

```python
        self.screen.blit(self.ufo_image, self.ufo_rect)
```

`blit` מציירת את התמונה בתוך המלבן. במקום `center` אפשר למקם את המלבן לפי כל אחת מהנקודות שלו, למשל:

```python
        rect = image.get_rect(topleft=(80, 150))     # like way 1
        rect = image.get_rect(midbottom=(300, 400))  # standing on the bottom of the window
        rect = image.get_rect(topright=(600, 0))     # in the top right corner
```

למה להתעסק עם מלבן?

* **קל להזיז.** משנים את המלבן, והתמונה זזה איתו: `self.ufo_rect.center = (self.x, self.y)`.
* **הוא מכיר את הצלעות שלו.** `self.ufo_rect.left`, `.right`, `.top`, `.bottom`, `.centerx`, `.centery`. שימושי כדי לבדוק אם האובייקט הגיע לקיר.
* **התנגשויות.** שני מלבנים יודעים לבדוק אם הם נוגעים: `self.ufo_rect.colliderect(self.rock_rect)`. נשתמש בזה הרבה.

> **שימו לב:** `Rect` שומר רק מספרים שלמים. בשביל תנועה חלקה, שמרו את המיקום במשתנים משלכם (`self.x`, `self.y`, שיכולים להיות `150.37`), והעתיקו אותם למלבן בכל פריים. הדוגמה למטה עושה בדיוק את זה.

## תמונת רקע

רקע הוא פשוט תמונה שמכסה את כל החלון. משנים את הגודל שלה לגודל החלון פעם אחת, ומציירים אותה ב-`(0, 0)` **בהתחלה** של `draw`, במקום `fill`:

```python
    def load_and_initialize_resources(self):
        background = pygame.image.load("background.png")             # 900 x 600
        self.background_image = pygame.transform.scale(background, self.window_size)

    def draw(self):
        self.screen.blit(self.background_image, (0, 0))   # instead of fill: covers the whole window
        # ... then all the objects, on top of it ...
        pygame.display.flip()
```

מכיוון שהרקע מכסה את כל החלון, הוא גם מוחק את הפריים הקודם, בדיוק כמו ש-`fill` עשתה. ציירו אותו **ראשון**: מה שמצויר אחריו מופיע מעליו.

## הדוגמה המלאה

הרקע מותאם לגודל החלון, עב"ם קטן נשאר בפינה (מצויר לפי הפינה השמאלית העליונה שלו), ועב"ם גדול יותר זז עם החצים (מצויר לפי המלבן שלו).

![הדוגמה בזמן ריצה: שמיים עם עננים ושמש, גבעות ירוקות ואדמה חומה. עב"ם קטן בפינה השמאלית העליונה ועב"ם גדול יותר באמצע השמיים](content/images/pygame_images_example.png)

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
        self.x = 300                                          # the UFO's center
        self.y = 150
        self.ufo_rect = self.ufo_image.get_rect(center=(self.x, self.y))
        self.speed = 200                                      # pixels per second
        self.dx = 0
        self.dy = 0
        # -------------------------------------------------------------


    def load_and_initialize_resources(self):
        '''
        This method loads and initializes all resources such as images, sounds, etc.
        '''
        # Add resource loading code here ------------------------------
        background = pygame.image.load("background.png")             # 900 x 600
        self.background_image = pygame.transform.scale(background, self.window_size)
        ufo = pygame.image.load("ufo.png")                           # 200 x 120
        self.ufo_image = pygame.transform.scale(ufo, (100, 60))
        self.small_ufo_image = pygame.transform.scale_by(ufo, 0.25)  # 50 x 30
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
        self.ufo_rect.center = (self.x, self.y)           # move the rectangle, and the image with it
        # -------------------------------------------------------------
 

    def draw(self):
        '''
        This method draws a new frame of the game on the screen.
        '''
        self.screen.blit(self.background_image, (0, 0))   # instead of fill: covers the whole window
        # Add drawing code here ----------------------------------
        self.screen.blit(self.small_ufo_image, (40, 30))   # by its top left corner
        self.screen.blit(self.ufo_image, self.ufo_rect)    # by its rectangle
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
| טעינת תמונה (פעם אחת, ב-`load_and_initialize_resources`) | `img = pygame.image.load("ufo.png")` |
| הגודל שלה | `img.get_size()`, `img.get_width()`, `img.get_height()` |
| שינוי לגודל מדויק | `pygame.transform.scale(img, (100, 60))` |
| שינוי גודל פי מספר | `pygame.transform.scale_by(img, 0.5)` |
| ציור לפי הפינה השמאלית העליונה | `self.screen.blit(img, (x, y))` |
| הכנת מלבן | `rect = img.get_rect(center=(x, y))` |
| ציור לפי המלבן | `self.screen.blit(img, rect)` |
| רקע | משנים לגודל `self.window_size`, ועושים blit ב-`(0, 0)` ראשון, במקום `fill` |
