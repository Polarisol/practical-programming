# The Pygame Skeleton Code

Every Pygame game does the same few things: it opens a window, and then, again and again, many times every second, it checks what the player did, updates the game and draws a new picture. To save you from writing this from scratch every time, you get a **skeleton**: a ready class called `Game` with an empty place for each of these jobs. You only fill in the empty places.

Download the skeleton from the **Files** section of this unit. Before you start, install Pygame:

```bash
pip install pygame
```

## The Big Picture: The Game Loop

![The structure of the Pygame skeleton. __init__ initializes the variables and calls load_and_initialize_resources, which loads sounds, images and so on. Then run creates the window, starts the game and starts the game loop while keeping track of the time. The loop goes again and again through handle_events, which reacts to keyboard and mouse events, calculations, which changes the variables according to the desired logic, and draw, which draws the background and objects using the variables, and then back to handle_events](content/images/pygame_skeleton_structure.png)

The diagram shows the whole skeleton. The top part runs **once**, when the game is created: `__init__` sets up the game's variables and calls `load_and_initialize_resources` to load images and sounds. Then `run` opens the window and starts the **game loop**, the colored boxes, which goes around and around until the game ends.

A game is like a flip book. Every page (a **frame**) is a still picture, and when the pages change fast enough, things look like they move. The skeleton draws 60 frames every second, and for **every frame** it goes once around the loop, in 3 steps:

1. `handle_events` - what did the player do? (keys, mouse, closing the window)
2. `calculations` - update the game: move things, check collisions, count points.
3. `draw` - draw the new frame on the screen.

This repeats until the player closes the window. You never call these methods yourself: the loop in `run` calls them for you. Notice how the variables connect the boxes: `handle_events` and `calculations` **change** them, and `draw` only **uses** them to draw.

Each method has a place marked with dashed lines, like this:

```python
        # Add calculations code here ----------------------------------



        # -------------------------------------------------------------
```

Your code goes **between** the dashed lines. The code outside them is the skeleton's own work, and you usually don't need to touch it.

## `__init__`: The Game's Variables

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

* `self.window_size` - the size of the window in pixels: 600 wide and 400 high. Change it if you want a bigger window.
* `self.FPS` - **F**rames **P**er **S**econd: how many times every second the loop runs.
* `self.delta_t` - the time, in seconds, that passed since the last frame. About 1/60 of a second. More about it in `calculations`.
* `self.main_window` - used only when the game runs inside a PySide6 window. When you run the game by itself, it is `None` and you can ignore it.

In the marked place you create **all the variables of the game**: the player's position, the speed, the score, the list of enemies and so on. Always with `self.`, so that every other method can use them:

```python
        self.x = 300          # the ball's center, in pixels
        self.y = 200
        self.speed = 200      # pixels per second
        self.score = 0
```

> **Remember:** in the window, (0, 0) is the **top left** corner. `x` grows to the right and `y` grows **down**.

## `load_and_initialize_resources`: Images and Sounds

`__init__` calls this method once, at the start. Here you load the files the game needs, such as pictures:

```python
        self.player_image = pygame.image.load("player.png")
```

Load files **once**, here, and not in `draw`. Loading a file 60 times a second makes the game very slow.

> **Note:** this method runs before `pygame.init()` (which is called in `run`). Loading images with `pygame.image.load` works here. Fonts (`pygame.font`) and `.convert()` on an image need Pygame to be started first, so they will give an error here. Sounds need `pygame.mixer.init()` before them (see **Pygame - Music and Sounds**).

## `handle_events`: What Did the Player Do?

This is the method where the game listens to the player. There are **two different ways** to react to the keyboard and the mouse, and each one has its own place in the method.

### 1. Events: Something Just Happened

```python
        events = pygame.event.get()
        for event in events:
            if event.type == pygame.QUIT:
                ...
            # Add more event handling code here ----------------------



            # ---------------------------------------------------------
```

`pygame.event.get()` returns a list of everything that **happened** since the last frame: a key was pressed, a key was released, the mouse was clicked, the window was closed. The `for` loop goes over them one by one.

An event happens **once**. When the player presses the space key and holds it down for 2 seconds, there is **one** `KEYDOWN` event, at the moment the key went down, and not 120 of them.

So events are good for actions that should happen **once per press**: jump, shoot, pause, change a color:

```python
            if event.type == pygame.KEYDOWN:              # a key was pressed
                if event.key == pygame.K_SPACE:
                    self.jump()
                if event.key == pygame.K_p:
                    self.paused = not self.paused
            if event.type == pygame.MOUSEBUTTONDOWN:      # the mouse was clicked
                self.x, self.y = event.pos                # where it was clicked
```

The skeleton already handles one event for you: `pygame.QUIT`, which happens when the player closes the window. It stops Pygame and ends the game.

Useful events:

| Event | When it happens | Useful details |
|---|---|---|
| `pygame.QUIT` | The window's X was clicked | |
| `pygame.KEYDOWN` | A key was pressed | `event.key`, e.g. `pygame.K_SPACE`, `pygame.K_a` |
| `pygame.KEYUP` | A key was released | `event.key` |
| `pygame.MOUSEBUTTONDOWN` | A mouse button was pressed | `event.pos`, `event.button` (1 = left, 3 = right) |
| `pygame.MOUSEBUTTONUP` | A mouse button was released | `event.pos`, `event.button` |
| `pygame.MOUSEMOTION` | The mouse moved | `event.pos` |

### 2. The Current State: What Is Going On Right Now

```python
        # Add current state related code here ----------------------------



        # -------------------------------------------------------------
```

This place is **outside** the `for` loop, so it runs once every frame, whether something happened or not. Here we don't ask "what happened?" but "what is the situation **now**?": which keys **are held down** right now, and where the mouse **is** right now.

```python
        keys = pygame.key.get_pressed()
        if keys[pygame.K_LEFT]:          # is the left arrow held down now?
            self.dx = -1
        elif keys[pygame.K_RIGHT]:
            self.dx = 1
        else:
            self.dx = 0
```

* `pygame.key.get_pressed()` - tells, for every key, if it is held down **at this moment**. `keys[pygame.K_LEFT]` is `True` as long as the left arrow is held.
* `pygame.mouse.get_pos()` - where the mouse is now, e.g. `(250, 130)`.
* `pygame.mouse.get_pressed()` - which mouse buttons are held down now, e.g. `(True, False, False)` when only the left one is.

Since this code runs every frame, a held key keeps acting for as long as it is held. That's exactly what we want for **continuous** actions: walking, driving, aiming, a spaceship that keeps turning.

### Which One Do I Use?

Ask yourself: "Should this happen **once** when the key is pressed, or **all the time** while it is held?"

| Event (inside the `for` loop) | Current state (after the loop) |
|---|---|
| "A key **was** pressed" | "A key **is** pressed" |
| Happens once, at the moment of the press | True every frame, as long as the key is held |
| Jump, shoot one bullet, pause, open a menu | Walk, drive, turn, keep shooting |
| `event.type == pygame.KEYDOWN` | `pygame.key.get_pressed()` |
| `event.type == pygame.MOUSEBUTTONDOWN` | `pygame.mouse.get_pressed()`, `pygame.mouse.get_pos()` |

Try it: put the jump code in the "current state" place instead of the events place, and hold the space key. The player will jump again and again, every frame, as long as the key is held.

> **Tip:** `handle_events` only **records** what the player wants, for example `self.dx = -1`. The moving itself is done in `calculations`. This keeps each method with one job.

## `calculations`: Update the Game

```python
    def calculations(self):
        # Add calculations code here ----------------------------------



        # -------------------------------------------------------------
```

Here the game world changes: things move, fall, bounce, collide, and the score changes. **All** the game's variables are updated here. This method does not draw anything.

### Moving with `delta_t`

The loop **tries** to run 60 times a second, but a frame can take a little longer, for example when the computer is busy. So, before every frame, the skeleton measures the real time that passed since the last frame and keeps it in `self.delta_t` (in seconds):

```python
            self.delta_t = self.clock.tick(self.FPS) / 1000
```

Use it for everything that depends on time. Give speeds in **pixels per second**, and multiply them by `self.delta_t`:

```python
        self.x += self.dx * self.speed * self.delta_t
```

With `self.speed = 200`, the ball moves 200 pixels every second, on a fast computer and on a slow one. This is the same as in physics: distance = speed × time. In the same way, acceleration changes the speed: `self.vy += self.gravity * self.delta_t`.

> Without `delta_t` (e.g. `self.x += 3`), the ball moves 3 pixels per **frame**, so on a slow computer the whole game becomes slow.

## `draw`: Draw a New Frame

```python
    def draw(self):
        self.screen.fill((255, 255, 255)) # replace with background image if needed
        # Add drawing code here ----------------------------------



        # ---------------------------------------------------------
        pygame.display.flip() # draw the final frame on the screen
```

Every frame is drawn **from the beginning**:

1. `fill` paints the whole screen white and erases the previous frame. Without it, a moving ball leaves a trail behind it. Colors are `(red, green, blue)`, each from 0 to 255.
2. In the marked place you draw everything, by the values of the variables. What is drawn **later** appears **on top**, so draw the background first and the player last.
3. `pygame.display.flip()` shows the finished frame on the screen. Until then the player sees nothing, so the frame never appears half drawn.

```python
        pygame.draw.circle(self.screen, (0, 120, 255), (int(self.x), int(self.y)), 20)
        pygame.draw.rect(self.screen, (0, 0, 0), (50, 300, 120, 20))    # x, y, width, height
        self.screen.blit(self.player_image, (self.x, self.y))           # draw an image
```

`draw` only draws. It does not move things or change variables: that is the job of `calculations`.

## `run`: The Loop Itself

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

* `pygame.init()` starts Pygame.
* `set_mode` opens the window and returns `self.screen`, the surface we draw on.
* `self.clock.tick(self.FPS)` waits just enough to keep 60 frames a second, and returns how many **milliseconds** passed since the last frame. Dividing by 1000 gives seconds.
* `handle_events` returns `False` when the window was closed, and then `break` leaves the loop.

The last marked place is for things to do when the game ends, such as saving the high score to a file. When you run the game file by itself, `handle_events` already ends the program with `sys.exit()` when the window is closed, so this place is reached only when the game runs inside a PySide6 application.

## The Last Lines

```python
if __name__ == "__main__":
    game = Game()
    game.run()
```

When you run this file, these lines create a `Game` object and start its loop. When the file is **imported** by another file (for example, by a PySide6 program that opens the game from a button), these lines don't run, and the other program creates the `Game` and calls `run()` itself.

## A Full Example: A Ball You Can Move

Here is the skeleton with all the places filled in. The arrows move the ball (current state), the space key gives it a new random color (event), and a mouse click moves it to the clicked point (event).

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

Try to:

* Hold the space key. The color changes only once, because `KEYDOWN` is an event.
* Hold an arrow. The ball keeps moving, because `get_pressed` is checked every frame.
* Hold two arrows together, e.g. up and right. The ball moves diagonally.
* Change `self.speed` to 400 and see the ball move twice as fast.

## In Short

| Part | Its job | You put here |
|---|---|---|
| `__init__` | Creates the game's variables | Positions, speeds, score, lists |
| `load_and_initialize_resources` | Runs once at the start | Loading images and sounds |
| `handle_events` - the `for` loop | Reacts to things that **happened** | Once per press: jump, shoot, click |
| `handle_events` - after the loop | Checks what **is** going on now | Held keys, mouse position: walking, aiming |
| `calculations` | Updates the game world | Moving (with `delta_t`), collisions, score |
| `draw` | Draws one frame | `fill`, shapes and images, in order |
| `run` | The loop that calls them all, 60 times a second | Things to do when the game ends |
