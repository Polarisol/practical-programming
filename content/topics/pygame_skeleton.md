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

* `self.window_size` - the size of the window in pixels: 600 wide and 400 high.
* `self.FPS` - **F**rames **P**er **S**econd: how many times every second the loop runs.
* `self.delta_t` - the time, in seconds, that passed since the last frame (about 1/60).
* `self.main_window` - used only when the game runs inside a PySide6 window. Otherwise it is `None`.

In the marked place you create **all the variables of the game** (positions, speeds, score, lists), always with `self.`, so that every other method can use them.

## `load_and_initialize_resources`: Images and Sounds

`__init__` calls it once, at the start. Here you load the files the game needs, such as images and sounds. Load files **once**, here, and never in `draw`.

> **Note:** this method runs before `pygame.init()` (which is in `run`). So sounds need `pygame.mixer.init()` and fonts need `pygame.font.init()` at the top of this method (see **Music and Sounds** and **Drawing Text**).

## `handle_events`: What Did the Player Do?

```python
        events = pygame.event.get()
        for event in events:
            if event.type == pygame.QUIT:
                ...
            # Add more event handling code here ----------------------

            # ---------------------------------------------------------
        # Add current state related code here ----------------------------

        # -------------------------------------------------------------
        return True
```

The method has **two places** for your code:

1. **Inside the `for` loop - events.** Things that **happened** since the last frame: a key **was** pressed, the mouse **was** clicked. Each event comes once, so this is the place for actions that happen once per press.
2. **After the loop - the current state.** What is going on **right now**: which keys **are** held down, where the mouse **is**. It runs every frame, so this is the place for continuous actions.

The skeleton already handles one event: `pygame.QUIT`, when the window is closed. The details and examples are in **Reacting to Events and State**.

## `calculations`: Update the Game

Here the game world changes: things move, collide and the score changes. **All** the game's variables are updated here, and nothing is drawn.

For anything that depends on time, use `self.delta_t`, the real time since the last frame, so the game runs at the same speed on every computer: `self.x += self.speed * self.delta_t` (distance = speed × time).

## `draw`: Draw a New Frame

```python
        self.screen.fill((255, 255, 255)) # replace with background image if needed
        # Add drawing code here ----------------------------------

        # ---------------------------------------------------------
        pygame.display.flip() # draw the final frame on the screen
```

Every frame is drawn **from the beginning**: `fill` erases the previous frame, then you draw everything by the values of the variables (what is drawn later appears on top), and `flip` shows the finished frame. `draw` only draws and doesn't change variables.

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

`run` starts Pygame, opens the window (`self.screen`, the surface we draw on) and runs the loop. `clock.tick` keeps the loop at 60 frames a second and returns the milliseconds since the last frame, which become `self.delta_t` in seconds. When `handle_events` returns `False` (the window was closed), `break` leaves the loop.

The last marked place is for things to do when the game ends. When you run the game file by itself, `sys.exit()` in `handle_events` ends the program first, so this place is reached only when the game runs inside a PySide6 application.

## The Last Lines

```python
if __name__ == "__main__":
    game = Game()
    game.run()
```

When you run this file, these lines create the game and start it. When the file is **imported** by another file (for example, a PySide6 program), they don't run, and the other program creates the `Game` and calls `run()` itself.

## In Short

| Part | Its job | You put here |
|---|---|---|
| `__init__` | Creates the game's variables | Positions, speeds, score, lists |
| `load_and_initialize_resources` | Runs once at the start | Loading images and sounds |
| `handle_events` - the `for` loop | Reacts to things that **happened** | Once per press: jump, shoot, click |
| `handle_events` - after the loop | Checks what **is** going on now | Held keys, mouse position |
| `calculations` | Updates the game world | Moving (with `delta_t`), collisions, score |
| `draw` | Draws one frame | Background, shapes and images, in order |
| `run` | The loop that calls them all, 60 times a second | Things to do when the game ends |
