# Pygame - Drawing Text

Games and simulations show a lot of text: a score, a timer, the speed of a car, "Game Over". Pygame has no "write text here" command. Instead it works in two steps:

1. **Render** the text: Pygame turns the text into a small image (a `Surface`).
2. **Blit** that image onto the screen, exactly like any other image (see **Pygame - Images**).

So everything you learned about positioning images also works for text.

## Step 1: Start the Font Module

In our skeleton, `load_and_initialize_resources` runs **before** `pygame.init()` (which is in `run`). Creating a font before the font module is started gives the error `pygame.error: font not initialized`. So the first line of the method starts it:

```python
    def load_and_initialize_resources(self):
        pygame.font.init()                                     # must come before creating fonts
        # ... now create the fonts ...
```

## Step 2: Create a Font (Once)

A font object holds a typeface **and a size**. Creating it is slow, so do it **once**, in `load_and_initialize_resources`, and save it with `self.`. If you need two sizes, create two fonts.

```python
        self.font = pygame.font.Font(None, 36)                         # Pygame's default font, size 36
        self.big_font = pygame.font.SysFont("arial", 48, bold=True)    # a font installed on the computer
        self.my_font = pygame.font.Font("my_font.ttf", 30)             # a font file in your project folder
```

| Way | When to use it |
|---|---|
| `pygame.font.Font(None, size)` | The simplest. Pygame's own font, works on every computer |
| `pygame.font.SysFont("arial", size)` | A font that is installed on the computer. If it isn't found, Pygame quietly uses its default font. You can add `bold=True` and `italic=True` |
| `pygame.font.Font("file.ttf", size)` | A font file (`.ttf` or `.otf`) that you put in the project folder, like an image file |

## Step 3: Render the Text

```python
        text_image = self.font.render("Hello!", True, (0, 0, 0))
```

`render` takes:

| Parameter | Meaning |
|---|---|
| `"Hello!"` | The text. It must be a string, so a number needs `str(...)` or an f-string |
| `True` | Smooth edges (antialiasing). Almost always `True` |
| `(0, 0, 0)` | The text color |
| a 4th color (optional) | A background color behind the text, for example `(255, 230, 120)` |

The result is a `Surface`, a small image whose size fits the text exactly. Only one line: `render` doesn't understand `"\n"` (it shows a small box), so for two lines render two texts and blit them one under the other.

## Step 4: Blit It

Just like an image, there are two ways:

**By the top left corner**, good for things like a score in the corner:

```python
        self.screen.blit(text_image, (10, 10))
```

**By a rectangle**, good for centering. `get_rect` gives the text's box, and `center=` puts its center where we want:

```python
        text_rect = text_image.get_rect(center=(300, 200))     # the middle of a 600 x 400 window
        self.screen.blit(text_image, text_rect)
```

Centering by hand is hard, because the width of the text changes when the text changes ("9" is narrower than "10"). With `get_rect(center=...)` Pygame does the math for us.

## Text That Changes

A score or a timer changes all the time, so its text must be rendered **again in every frame**, in `draw`, with the current value:

```python
    def draw(self):
        ...
        score_text = self.font.render(f"Score: {self.score}", True, (0, 0, 0))
        self.screen.blit(score_text, (10, 10))
```

Creating the **font** every frame is a mistake (it is slow), but rendering the **text** every frame is fine. Text that never changes, like a title, can be rendered once in `load_and_initialize_resources` and only blitted in `draw`.

To show a number with a fixed number of digits after the point, use an f-string: `f"Time: {self.time_passed:.1f}"` shows `Time: 12.3`.

## What About Hebrew?

Two things to know:

1. The font must have Hebrew letters. Pygame's default font (`None`) doesn't, so the text shows as boxes. Use a font that has them, for example `pygame.font.SysFont("arial", 36)` on Windows.
2. Pygame writes the letters from left to right, so Hebrew comes out backwards. For simple Hebrew text, reverse the string before rendering: `self.font.render("שלום"[::-1], True, (0, 0, 0))`.

## A Full Example

A click counter: a title at the top (rendered once), the number of clicks in the middle and a timer in the corner (both rendered every frame), and a hint at the bottom.

![The example running: a white window. At the top left corner, "Time: 12.3" in black on a yellow background. Under it, centered, a big blue title "Click Counter". In the middle a big red 7, the number of clicks. At the bottom, centered, gray text "Click anywhere in the window"](content/images/pygame_text_example.png)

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

## In Short

| What | How |
|---|---|
| Start the font module (first, in `load_and_initialize_resources`) | `pygame.font.init()` |
| Create a font (once) | `self.font = pygame.font.Font(None, 36)` or `pygame.font.SysFont("arial", 36)` |
| Turn text into an image | `text = self.font.render("Hi", True, (0, 0, 0))` |
| Draw it by its top left corner | `self.screen.blit(text, (10, 10))` |
| Draw it centered | `self.screen.blit(text, text.get_rect(center=(300, 200)))` |
| Text that changes | Render it again in `draw`, every frame, with an f-string |
