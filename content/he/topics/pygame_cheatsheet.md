# שליף Pygame

## התחלה

**התקנת Pygame**
```bash
pip install pygame
```

**משחק חדש:** מעתיקים את השלד (בקבצים) וממלאים את המקומות המקווקווים:

| איפה | מה שמים שם |
|---|---|
| `__init__` | המשתנים של המשחק, עם `self.` |
| `load_and_initialize_resources` | טעינת תמונות וצלילים |
| `handle_events` | תגובה למקשים ולעכבר |
| `calculations` | הזזה ושינוי של דברים |
| `draw` | ציור של הכול |

## קואורדינטות וצבעים

`(0, 0)` היא הפינה **השמאלית העליונה**. `x` גדל ימינה, `y` גדל **למטה**.

**צבע**
```python
self.BLUE = (50, 120, 220)          # (red, green, blue), 0 to 255
```

## ציור (ב-`draw`)

**ניקוי המסך**
```python
self.screen.fill((255, 255, 255))
```

**מלבן** (פינה שמאלית עליונה + גודל)
```python
pygame.draw.rect(self.screen, self.BLUE, (x, y, width, height))
```

**עיגול** (מרכז + רדיוס)
```python
pygame.draw.circle(self.screen, self.BLUE, (x, y), radius)
```

**רק קו מתאר**
```python
pygame.draw.rect(self.screen, self.BLUE, (x, y, width, height), 2)   # 2 pixels thick
```

## הזזת דברים (ב-`calculations`)

**תזוזה במהירות** (פיקסלים לשנייה)
```python
self.x += self.speed * self.delta_t
```

**נפילה עם כבידה**
```python
self.vy += self.g * self.delta_t
self.y += self.vy * self.delta_t
```

## מקלדת ועכבר (ב-`handle_events`)

**פעם אחת, כשמקש נלחץ** (בתוך לולאת ה-`for`)
```python
if event.type == pygame.KEYDOWN and event.key == pygame.K_SPACE:
    self.jump()
```

**כל הזמן, כל עוד מקש לחוץ** (אחרי לולאת ה-`for`)
```python
keys = pygame.key.get_pressed()
if keys[pygame.K_LEFT]:
    self.x -= self.speed * self.delta_t
```

**לחיצת עכבר** (בתוך לולאת ה-`for`)
```python
if event.type == pygame.MOUSEBUTTONDOWN:
    mouse_x, mouse_y = event.pos
```

**איפה העכבר עכשיו**
```python
mouse_x, mouse_y = pygame.mouse.get_pos()
```

## תמונות

**טעינת תמונה** (פעם אחת, ב-`load_and_initialize_resources`)
```python
self.ufo_image = pygame.image.load("ufo.png")
```

**שינוי הגודל שלה**
```python
self.ufo_image = pygame.transform.scale(self.ufo_image, (100, 60))
```

**ציור לפי הפינה השמאלית העליונה**
```python
self.screen.blit(self.ufo_image, (x, y))
```

**ציור לפי המרכז**
```python
self.ufo_rect = self.ufo_image.get_rect(center=(x, y))
self.screen.blit(self.ufo_image, self.ufo_rect)
```

**רקע** (משנים גודל פעם אחת, מציירים ראשון במקום `fill`)
```python
self.bg_image = pygame.transform.scale(pygame.image.load("bg.png"), self.window_size)
self.screen.blit(self.bg_image, (0, 0))
```

## טקסט

**יוצרים גופן** (פעם אחת, ב-`load_and_initialize_resources`)
```python
pygame.font.init()                          # first, before any font
self.font = pygame.font.Font(None, 36)
```

**כותבים טקסט** (ב-`draw`)
```python
text = self.font.render(f"Score: {self.score}", True, (0, 0, 0))
self.screen.blit(text, (10, 10))
```

**טקסט במרכז**
```python
self.screen.blit(text, text.get_rect(center=(300, 200)))
```

## צלילים (ב-`load_and_initialize_resources`)

**הפעלת ה-mixer** (ראשון!)
```python
pygame.mixer.init()
```

**אפקט קולי**
```python
self.hit_sound = pygame.mixer.Sound("hit.wav")    # load once
self.hit_sound.play()                             # play when it happens
```

**מוזיקת רקע, לנצח**
```python
pygame.mixer.music.load("music.ogg")
pygame.mixer.music.play(-1)
```

## אנימציית ספרייטים

**קידום הפריים כל 4 סיבובים** (ב-`calculations`)
```python
self.general_counter += 1
if self.general_counter % 4 == 0:
    self.coin_frame += 1
    if self.coin_frame == self.NUM_FRAMES:
        self.coin_frame = 0
```

**ציור רק של הפריים הנוכחי** (ב-`draw`)
```python
x = self.coin_frame * self.FRAME_WIDTH
y = row * self.FRAME_HEIGHT
self.screen.blit(self.coins_image, (300, 200), (x, y, self.FRAME_WIDTH, self.FRAME_HEIGHT))
```

## רשת

**יצירה** (ב-`__init__`)
```python
self.grid = []
for row in range(self.ROWS):
    new_row = []
    for col in range(self.COLS):
        new_row.append((255, 255, 255))
    self.grid.append(new_row)
```

**ציור תא עם מסגרת**
```python
cell = (self.GRID_X + col * self.CELL_SIZE, self.GRID_Y + row * self.CELL_SIZE, self.CELL_SIZE, self.CELL_SIZE)
pygame.draw.rect(self.screen, self.grid[row][col], cell)
pygame.draw.rect(self.screen, (64, 64, 64), cell, 1)
```

**על איזה תא לחצו**
```python
col = (mouse_x - self.GRID_X) // self.CELL_SIZE
row = (mouse_y - self.GRID_Y) // self.CELL_SIZE
if 0 <= row < self.ROWS and 0 <= col < self.COLS:
    self.grid[row][col] = self.RED
```

## Pygame בתוך אפליקציית PySide

**פתיחת המשחק מחלון PySide**
```python
from my_game import Game              # my_game.py = your game file

self.game = Game(self)                # in the window's __init__
self.game.run()                       # instead of show(), e.g. in a button's method
```
