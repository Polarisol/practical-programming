# Pygame Cheat Sheet

## Start

**Install Pygame**
```bash
pip install pygame
```

**Start a new game:** copy the skeleton (in Files) and fill in the dashed places:

| Where | What goes there |
|---|---|
| `__init__` | the game's variables, with `self.` |
| `load_and_initialize_resources` | loading images and sounds |
| `handle_events` | reacting to keys and mouse |
| `calculations` | moving and changing things |
| `draw` | drawing everything |

## Coordinates and Colors

`(0, 0)` is the **top left** corner. `x` grows right, `y` grows **down**.

**A color**
```python
self.BLUE = (50, 120, 220)          # (red, green, blue), 0 to 255
```

## Drawing (in `draw`)

**Clear the screen**
```python
self.screen.fill((255, 255, 255))
```

**A rectangle** (top left corner + size)
```python
pygame.draw.rect(self.screen, self.BLUE, (x, y, width, height))
```

**A circle** (center + radius)
```python
pygame.draw.circle(self.screen, self.BLUE, (x, y), radius)
```

**Only the outline**
```python
pygame.draw.rect(self.screen, self.BLUE, (x, y, width, height), 2)   # 2 pixels thick
```

## Moving Things (in `calculations`)

**Move at a speed** (pixels per second)
```python
self.x += self.speed * self.delta_t
```

**Fall with gravity**
```python
self.vy += self.g * self.delta_t
self.y += self.vy * self.delta_t
```

## Keyboard and Mouse (in `handle_events`)

**Once, when a key is pressed** (inside the `for` loop)
```python
if event.type == pygame.KEYDOWN and event.key == pygame.K_SPACE:
    self.jump()
```

**All the time, while a key is held** (after the `for` loop)
```python
keys = pygame.key.get_pressed()
if keys[pygame.K_LEFT]:
    self.x -= self.speed * self.delta_t
```

**A mouse click** (inside the `for` loop)
```python
if event.type == pygame.MOUSEBUTTONDOWN:
    mouse_x, mouse_y = event.pos
```

**Where the mouse is now**
```python
mouse_x, mouse_y = pygame.mouse.get_pos()
```

## Images

**Load an image** (once, in `load_and_initialize_resources`)
```python
self.ufo_image = pygame.image.load("ufo.png")
```

**Change its size**
```python
self.ufo_image = pygame.transform.scale(self.ufo_image, (100, 60))
```

**Draw it by its top left corner**
```python
self.screen.blit(self.ufo_image, (x, y))
```

**Draw it by its center**
```python
self.ufo_rect = self.ufo_image.get_rect(center=(x, y))
self.screen.blit(self.ufo_image, self.ufo_rect)
```

**A background** (scale once, draw first instead of `fill`)
```python
self.bg_image = pygame.transform.scale(pygame.image.load("bg.png"), self.window_size)
self.screen.blit(self.bg_image, (0, 0))
```

## Text

**Make a font** (once, in `load_and_initialize_resources`)
```python
pygame.font.init()                          # first, before any font
self.font = pygame.font.Font(None, 36)
```

**Write text** (in `draw`)
```python
text = self.font.render(f"Score: {self.score}", True, (0, 0, 0))
self.screen.blit(text, (10, 10))
```

**Centered text**
```python
self.screen.blit(text, text.get_rect(center=(300, 200)))
```

## Sounds (in `load_and_initialize_resources`)

**Start the mixer** (first!)
```python
pygame.mixer.init()
```

**A sound effect**
```python
self.hit_sound = pygame.mixer.Sound("hit.wav")    # load once
self.hit_sound.play()                             # play when it happens
```

**Background music, forever**
```python
pygame.mixer.music.load("music.ogg")
pygame.mixer.music.play(-1)
```

## Sprite Animation

**Advance the frame every 4 loops** (in `calculations`)
```python
self.general_counter += 1
if self.general_counter % 4 == 0:
    self.coin_frame += 1
    if self.coin_frame == self.NUM_FRAMES:
        self.coin_frame = 0
```

**Draw only the current frame** (in `draw`)
```python
x = self.coin_frame * self.FRAME_WIDTH
y = row * self.FRAME_HEIGHT
self.screen.blit(self.coins_image, (300, 200), (x, y, self.FRAME_WIDTH, self.FRAME_HEIGHT))
```

## Grid

**Create it** (in `__init__`)
```python
self.grid = []
for row in range(self.ROWS):
    new_row = []
    for col in range(self.COLS):
        new_row.append((255, 255, 255))
    self.grid.append(new_row)
```

**Draw a cell with a frame**
```python
cell = (self.GRID_X + col * self.CELL_SIZE, self.GRID_Y + row * self.CELL_SIZE, self.CELL_SIZE, self.CELL_SIZE)
pygame.draw.rect(self.screen, self.grid[row][col], cell)
pygame.draw.rect(self.screen, (64, 64, 64), cell, 1)
```

**Which cell was clicked**
```python
col = (mouse_x - self.GRID_X) // self.CELL_SIZE
row = (mouse_y - self.GRID_Y) // self.CELL_SIZE
if 0 <= row < self.ROWS and 0 <= col < self.COLS:
    self.grid[row][col] = self.RED
```

## Pygame Inside a PySide App

**Open the game from a PySide window**
```python
from my_game import Game              # my_game.py = your game file

self.game = Game(self)                # in the window's __init__
self.game.run()                       # instead of show(), e.g. in a button's method
```
