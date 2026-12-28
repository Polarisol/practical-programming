# Pygame - Reacting to Events and State

A game must react to the player: to the keyboard and to the mouse. Pygame gives us **two different ways** to do this, and our skeleton has a place for each of them. Choosing the right one makes the difference between a jump that happens once and a jump that repeats 60 times a second.

## The Relevant Part of the Skeleton

Everything happens in `handle_events`:

```python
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
```

There are two marked places:

1. **Inside the `for` loop** - for **events**: things that **happened** since the last frame. "A key **was** pressed."
2. **After the `for` loop** - for the **current state**: how things **are** right now. "A key **is** pressed."

`handle_events` runs once every frame, about 60 times a second.

## Reacting to Events

`pygame.event.get()` returns a list of everything that happened since the last frame, and the `for` loop goes over it. Every event has a **type**, `event.type`, and more details depending on the type.

An event happens **once**. When a key is pressed and held for 3 seconds, there is one `KEYDOWN` event when it goes down, and one `KEYUP` event when it is released. Nothing in between.

| Event type | When it happens | Its details |
|---|---|---|
| `pygame.QUIT` | The window's X was clicked | |
| `pygame.KEYDOWN` | A key was pressed | `event.key` - which key |
| `pygame.KEYUP` | A key was released | `event.key` - which key |
| `pygame.MOUSEBUTTONDOWN` | A mouse button was pressed | `event.button` (1 = left, 2 = middle, 3 = right), `event.pos` - where |
| `pygame.MOUSEBUTTONUP` | A mouse button was released | `event.button`, `event.pos` |
| `pygame.MOUSEMOTION` | The mouse moved | `event.pos` - where it is now |
| `pygame.MOUSEWHEEL` | The mouse wheel turned | `event.y` - positive up, negative down |

### A Key Was Pressed

First check the type of the event, then which key it was:

```python
            if event.type == pygame.KEYDOWN:
                if event.key == pygame.K_SPACE:
                    self.jump()
                if event.key == pygame.K_p:
                    self.paused = not self.paused
```

### A Mouse Button Was Pressed

```python
            if event.type == pygame.MOUSEBUTTONDOWN:
                if event.button == 1:                    # the left button
                    mouse_x, mouse_y = event.pos         # where it was clicked
                    self.shoot_at(mouse_x, mouse_y)
```

Use events for actions that should happen **once per press**: jump, shoot one bullet, pause, choose a cell, open a menu.

## Key Names

Every key has a name that starts with `pygame.K_`:

| Key | Constant |
|---|---|
| Up arrow | `pygame.K_UP` |
| Down arrow | `pygame.K_DOWN` |
| Left arrow | `pygame.K_LEFT` |
| Right arrow | `pygame.K_RIGHT` |
| Spacebar | `pygame.K_SPACE` |
| Enter / Return | `pygame.K_RETURN` |
| Escape | `pygame.K_ESCAPE` |
| F1 | `pygame.K_F1` |
| A | `pygame.K_a` |
| B | `pygame.K_b` |
| C | `pygame.K_c` |
| 1 | `pygame.K_1` |
| 2 | `pygame.K_2` |
| 3 | `pygame.K_3` |
| Numpad 0 | `pygame.K_KP0` |
| Numpad 1 | `pygame.K_KP1` |
| Numpad add (+) | `pygame.K_KP_PLUS` |
| Numpad subtract (-) | `pygame.K_KP_MINUS` |

Letters are written in **lowercase**: `pygame.K_a`, not `pygame.K_A`. The same `K_a` is used whether Shift is pressed or not.

## Reacting to the Current State

This place is **after** the `for` loop, so it runs once every frame, whether something happened or not. Here we don't ask "what happened?" but "what is the situation **right now**?".

### Which Keys Are Held Down

```python
        keys = pygame.key.get_pressed()
        if keys[pygame.K_LEFT]:
            self.x -= self.speed * self.delta_t
        if keys[pygame.K_RIGHT]:
            self.x += self.speed * self.delta_t
```

`pygame.key.get_pressed()` tells, for **every** key, if it is held down at this moment. `keys[pygame.K_LEFT]` is `True` for as long as the left arrow is held. Since this runs every frame, the player keeps moving for as long as the key is held, and stops the moment it is released.

### The Mouse Right Now

```python
        mouse_x, mouse_y = pygame.mouse.get_pos()        # where the mouse is now
        buttons = pygame.mouse.get_pressed()             # which buttons are held now
        if buttons[0]:                                   # 0 = left, 1 = middle, 2 = right
            self.x, self.y = mouse_x, mouse_y            # follow the mouse while the button is held
```

* `pygame.mouse.get_pos()` - where the mouse is now, e.g. `(250, 130)`.
* `pygame.mouse.get_pressed()` - which mouse buttons are held now, e.g. `(True, False, False)` when only the left one is.

> Notice the different numbering: in events `event.button` is 1, 2, 3, but `get_pressed()` returns a tuple, so its indexes are 0, 1, 2.

Use the state for **continuous** actions: walking, driving, aiming, dragging, a spaceship that keeps turning, a gun that keeps firing.

## Event or State?

Ask yourself: "Should this happen **once** when the key is pressed, or **all the time** while it is held?"

| | Event (inside the `for` loop) | Current state (after the loop) |
|---|---|---|
| The question | "What **happened**?" | "How are things **now**?" |
| Keyboard | `event.type == pygame.KEYDOWN` and `event.key` | `pygame.key.get_pressed()` |
| Mouse | `event.type == pygame.MOUSEBUTTONDOWN`, `event.button`, `event.pos` | `pygame.mouse.get_pressed()`, `pygame.mouse.get_pos()` |
| How often | Once, at the moment of the press | Every frame, as long as it is held |
| Good for | Jump, shoot once, pause, click a cell | Walk, drive, aim, drag, keep firing |

A common mistake is to put a one-time action in the state part. Then holding the space key for one second makes the player jump 60 times. And the other way round: moving with `KEYDOWN` moves the player only one step per press, even if the key is held.

## The Full Example

A square you can control. The arrows move it (state), the space key gives it a new color and `R` brings it back to the middle (events), the mouse wheel changes its size (event), and holding the left mouse button makes it follow the mouse (state).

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
        self.x = 300                  # the square's center
        self.y = 200
        self.size = 60
        self.speed = 250              # pixels per second
        self.color = (50, 120, 220)
        # -------------------------------------------------------------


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
            if event.type == pygame.KEYDOWN:
                if event.key == pygame.K_SPACE:            # once per press: a new color
                    self.color = (random.randint(0, 255), random.randint(0, 255), random.randint(0, 255))
                if event.key == pygame.K_r:                # once per press: back to the middle
                    self.x = 300
                    self.y = 200
            if event.type == pygame.MOUSEWHEEL:            # the wheel turned: bigger or smaller
                self.size = max(10, self.size + event.y * 5)
            # ---------------------------------------------------------
        # Add current state related code here ----------------------------
        keys = pygame.key.get_pressed()                    # every frame: which keys are held?
        if keys[pygame.K_LEFT]:
            self.x -= self.speed * self.delta_t
        if keys[pygame.K_RIGHT]:
            self.x += self.speed * self.delta_t
        if keys[pygame.K_UP]:
            self.y -= self.speed * self.delta_t
        if keys[pygame.K_DOWN]:
            self.y += self.speed * self.delta_t
        if pygame.mouse.get_pressed()[0]:                  # the left button is held:
            self.x, self.y = pygame.mouse.get_pos()        # follow the mouse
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
        square = pygame.Rect(0, 0, self.size, self.size)
        square.center = (self.x, self.y)
        pygame.draw.rect(self.screen, self.color, square)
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

| I want to react... | Where | Code |
|---|---|---|
| once, when a key is pressed | inside the `for` loop | `if event.type == pygame.KEYDOWN and event.key == pygame.K_SPACE:` |
| once, when a key is released | inside the `for` loop | `if event.type == pygame.KEYUP and event.key == pygame.K_SPACE:` |
| once, when the mouse is clicked | inside the `for` loop | `if event.type == pygame.MOUSEBUTTONDOWN:` and `event.pos` |
| all the time, while a key is held | after the loop | `keys = pygame.key.get_pressed()`, `if keys[pygame.K_LEFT]:` |
| all the time, while a mouse button is held | after the loop | `if pygame.mouse.get_pressed()[0]:` |
| to where the mouse is now | after the loop | `pygame.mouse.get_pos()` |
