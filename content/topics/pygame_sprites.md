# PyGame - Sprites

So far our images were **static**: a UFO always looks the same. But a coin that spins, a character that walks or a flag that waves need **animation**. Just like in a flip book, an animation is a series of pictures, called **frames**, shown one after the other, fast.

Instead of keeping every frame in its own file, games put all the frames together in **one** image, called a **sprite sheet**. The game then draws only **one small part** of the sheet each time, and moves to the next part to animate.

This is what we're going to build, three coins spinning:

![Three coins, gold, silver and bronze, spinning around](content/images/pygame_coins_spinning.gif)

## The Sprite Sheet: `Coins.png`

Download `Coins.png` from the **Files** section of this unit and put it next to your Python file. This is it:

![The sprite sheet Coins.png: three rows of coins on a transparent background. The top row is gold, the middle row is silver and the bottom row is bronze. In every row there are 10 pictures of the same coin, turning a little more in each one: from facing us, through standing on its edge, and back](content/files/Coins.png)

* The whole image is **500 × 150** pixels.
* It has **3 rows**: gold coins, silver coins and bronze coins.
* Every row has **10 frames** of the coin turning around.
* So every frame is 500 / 10 = **50** pixels wide and 150 / 3 = **50** pixels high.

The frames are **numbered from 0**, just like a list: the columns are frames 0 to 9, and the rows are 0 to 2. To animate a coin, we draw the frames of **one row**, from left to right, one after the other. After frame 9 we go back to frame 0, and the coin spins on and on.

## Step 1: Load the Sheet

The whole sheet is loaded **once**, like any image, in `load_and_initialize_resources`:

```python
        self.coins_image = pygame.image.load("Coins.png")   # 500 x 150: 3 rows of 10 frames
```

## Step 2: The Variables

In `__init__` we prepare the sizes of the sheet and two counters:

```python
        self.FRAME_WIDTH = 50          # the size of one frame in the sprite sheet
        self.FRAME_HEIGHT = 50
        self.NUM_FRAMES = 10           # frames in each row
        self.general_counter = 0       # +1 every loop
        self.coin_frame = 0            # which frame of the coin to show now: 0 to 9
```

* `general_counter` - counts the loops of the game. It goes up by 1 **every** time the game loop runs, and never goes back.
* `coin_frame` - which frame of the coin we show now. It starts at 0, goes up to 9, and then back to 0.

Why two counters? Because the game loop runs 60 times a second. If we moved to the next frame on **every** loop, the coin would make 6 full turns every second, way too fast to see. So `general_counter` counts every loop, and we decide **when** `coin_frame` moves on.

## Step 3: Advance the Frame, in `calculations`

```python
        self.general_counter += 1
        if self.general_counter % 4 == 0:          # every 4 loops: the next frame
            self.coin_frame += 1
            if self.coin_frame == self.NUM_FRAMES:  # after the last frame: back to the first
                self.coin_frame = 0
```

* `self.general_counter % 4 == 0` is `True` once every 4 loops: when the counter is 4, 8, 12, 16 and so on. Only then does `coin_frame` move to the next frame.
* When `coin_frame` reaches 10, there is no such frame (the last one is 9), so it goes back to 0.

Here is what happens, loop after loop:

| `general_counter` | 1 | 2 | 3 | **4** | 5 | 6 | 7 | **8** | ... | **36** | ... | **40** | ... |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `coin_frame` | 0 | 0 | 0 | **1** | 1 | 1 | 1 | **2** | ... | **9** | ... | **0** | ... |

The number after the `%` sets the **speed** of the animation:

| Condition | A new frame every | At 60 FPS | Full turns of the coin per second |
|---|---|---|---|
| `% 2 == 0` | 2 loops | 30 frames a second | 3 |
| `% 4 == 0` | 4 loops | 15 frames a second | 1.5 |
| `% 6 == 0` | 6 loops | 10 frames a second | 1 |

A bigger number means a slower animation.

## Step 4: Draw Only One Frame, in `draw`

Now we need to draw only the frame we want, not the whole sheet. `blit` can get a **third** argument: the rectangle of the **part of the image** to draw, as `(x, y, width, height)` inside the image.

![The sprite sheet Coins.png with a grid. The columns are numbered 0 to 9 at the top, this is coin_frame, and the rows are numbered 0 to 2 on the left. The frame in column 3 of row 1, a silver coin, is marked with a red square. An arrow along the bottom shows that its x is 3 × 50 = 150, and an arrow on the side shows that its y is 1 × 50 = 50. Below: self.screen.blit(self.coins_image, (300, 200), (150, 50, 50, 50)). The second argument is where to draw, and the third is x, y, width, height of the part. Only the silver coin in the red square is drawn](content/images/pygame_sprite_sheet.svg)

To find the part, we calculate where the frame starts in the sheet:

* **x** - the frames are side by side, each `FRAME_WIDTH` wide, so frame number `coin_frame` starts at `x = coin_frame * FRAME_WIDTH`. Frame 0 is at 0, frame 1 at 50, frame 3 at 150, frame 9 at 450.
* **y** - the row we want, times the frame height: `y = row * FRAME_HEIGHT`. Gold is row 0 (`y = 0`), silver row 1 (`y = 50`), bronze row 2 (`y = 100`).
* The **width** and **height** of the part are the size of one frame.

```python
        x = self.coin_frame * self.FRAME_WIDTH   # the column of the frame in the sheet
        y = 1 * self.FRAME_HEIGHT                # row 1: the silver coin
        self.screen.blit(self.coins_image, (300, 200), (x, y, self.FRAME_WIDTH, self.FRAME_HEIGHT))
```

The three arguments of `blit`:

1. `self.coins_image` - **what** to draw from: the whole sheet.
2. `(300, 200)` - **where** to draw on the screen: the top left corner, as always. A `Rect` works here too, exactly as in the **PyGame - Images** item.
3. `(x, y, self.FRAME_WIDTH, self.FRAME_HEIGHT)` - **which part** of the sheet to take.

Since `calculations` changes `coin_frame` every few loops, `x` changes too, and each time a different frame is drawn in the same place. That's the animation.

## The Full Example

Three coins, one from each row. They all use the same `coin_frame`, so they spin together.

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

## Ideas and Tips

* **Different speeds.** One `general_counter` is enough for the whole game. Each animation gets its own frame variable and its own number after the `%`. For example, `% 3` for a fast coin and `% 8` for a slowly waving flag.
* **Different coins at different times.** Give every coin its own frame variable that starts at a different number (e.g. 0, 3 and 6), and they won't all turn together.
* **Bigger coins.** Scale the whole sheet once when loading, e.g. `pygame.transform.scale_by(sheet, 2)`. Then every frame is twice as big, so `FRAME_WIDTH` and `FRAME_HEIGHT` are 100.
* **Characters.** A sheet for a character usually has a row for every action: walking right, walking left, jumping. Choosing the row (the `y`) chooses the action, and `coin_frame` (here it would be `walk_frame`) chooses the step.

## In Short

| What | How |
|---|---|
| Load the sheet (once) | `self.coins_image = pygame.image.load("Coins.png")` |
| Count every loop (in `calculations`) | `self.general_counter += 1` |
| Advance the frame every N loops | `if self.general_counter % N == 0: self.coin_frame += 1` |
| Back to the first frame | `if self.coin_frame == self.NUM_FRAMES: self.coin_frame = 0` |
| Where the frame is in the sheet | `x = self.coin_frame * self.FRAME_WIDTH`, `y = row * self.FRAME_HEIGHT` |
| Draw only that frame | `self.screen.blit(sheet, position, (x, y, self.FRAME_WIDTH, self.FRAME_HEIGHT))` |
