# Pygame - Music and Sounds

A game without sound feels empty. A short "boing" when a ball hits the floor or a beep when the player jumps tells the player that something happened, even when they don't look. Background music sets the mood. Pygame plays both with its **mixer** module, `pygame.mixer`.

You can download the full example, with its sound files, from the **Files** section of this unit.

## Two Kinds of Sound

Pygame treats short sounds and music differently:

| | Sound effects | Music |
|---|---|---|
| What | Short sounds: jump, shot, hit, coin | One long background track |
| Made with | `pygame.mixer.Sound` | `pygame.mixer.music` |
| How many at once | Several sounds can play together | Only one track at a time |
| How it's loaded | The whole file goes into memory | Read from the file bit by bit while it plays |
| Good file types | WAV, OGG | OGG, MP3 |

## Step 1: Start the Mixer

In our skeleton, `load_and_initialize_resources` runs **before** `pygame.init()` (which is in `run`). Loading a sound before the mixer is started gives the error `pygame.error: mixer not initialized`. So the first line of the method starts the mixer:

```python
    def load_and_initialize_resources(self):
        pygame.mixer.init()                                   # must come before loading sounds
        # ... now load the sounds ...
```

## Sound Effects

### Loading

Like images, sounds are loaded **once**, in `load_and_initialize_resources`, and saved with `self.`:

```python
        self.jump_sound = pygame.mixer.Sound("jump.wav")
        self.bounce_sound = pygame.mixer.Sound("bounce.wav")
```

Put the sound files in the same folder as your Python file, just like the images.

### Playing

```python
        self.jump_sound.play()
```

`play` starts the sound and returns **right away**: the game does not wait for the sound to end. The sound keeps playing in the background while the game loop goes on. If you play another sound, or the same sound again, they play **together**.

Useful methods of a `Sound`:

| Method | What it does |
|---|---|
| `play()` | Plays the sound once |
| `play(loops=2)` | Plays it once and then repeats it 2 more times. `loops=-1` repeats forever |
| `stop()` | Stops the sound |
| `set_volume(0.5)` | Volume, from `0.0` (silent) to `1.0` (full) |
| `get_length()` | The length of the sound, in seconds |

### When to Play a Sound?

Play a sound at the **moment** something happens, and only once. There are two typical places:

**1. On an event, in `handle_events`.** The player pressed a key, so a sound is played. Put it inside the `for` loop, with the events, so it plays **once per press**:

```python
            if event.type == pygame.KEYDOWN and event.key == pygame.K_SPACE:
                self.vy = -600                # jump
                self.jump_sound.play()
```

> If you put `play()` in the "current state" part, with `get_pressed`, the sound starts again **every frame** while the key is held, 60 times a second. It sounds like a buzz.

**2. When something happens in the game, in `calculations`.** The ball hit the floor, two objects collided, the player won a point:

```python
        if self.y > self.floor_y:             # the ball hit the floor
            self.y = self.floor_y
            if self.vy > 100:                 # only a real hit makes a sound
                self.bounce_sound.play()
            self.vy = -self.vy * 0.7          # bounce back, slower
```

Notice the `if self.vy > 100`. When the ball is almost at rest on the floor, it "hits" the floor every frame with a tiny speed. Without this check, it would play the bounce sound 60 times a second. The same thing happens with collisions: play the sound when the objects **start** touching, not on every frame that they touch.

## Background Music

Music doesn't need a variable: there is only one `pygame.mixer.music`, and you give it the file to play:

```python
        pygame.mixer.music.load("music.ogg")
        pygame.mixer.music.set_volume(0.4)
        pygame.mixer.music.play(-1)           # -1 = repeat forever
```

These lines can also go in `load_and_initialize_resources`, after `pygame.mixer.init()`, so the music starts with the game.

| Command | What it does |
|---|---|
| `pygame.mixer.music.load("file.ogg")` | Chooses the track. Loading a new one replaces the old one |
| `pygame.mixer.music.play()` | Plays once. `play(-1)` repeats forever |
| `pygame.mixer.music.pause()` / `unpause()` | Pauses and continues from the same place |
| `pygame.mixer.music.stop()` | Stops |
| `pygame.mixer.music.fadeout(2000)` | Fades out during 2000 milliseconds, then stops |
| `pygame.mixer.music.set_volume(0.4)` | Volume, from `0.0` to `1.0` |

Keep the music quieter than the sound effects, about `0.3` to `0.5`, so that the effects can still be heard.

To change the music, for example when moving to a new level or when the game is over, just load and play another file:

```python
            pygame.mixer.music.load("game_over.ogg")
            pygame.mixer.music.play()
```

## Where to Find Sounds

* **Make them yourself.** Record with your phone, or use a free tool like [Audacity](https://www.audacityteam.org) to cut and edit.
* **Free sound sites.** [Kenney](https://kenney.nl/assets) and [OpenGameArt](https://opengameart.org) have free game sounds and music, and [Freesound](https://freesound.org) has a huge collection. Check the license of every file: some ask you to write the author's name (credit) in your project.
* **Convert** to OGG or WAV if needed. Audacity can do this too.

Keep sounds **short** and cut the silence at their start, or they will be heard a little after the thing that made them.

## The Full Example

A ball falls with gravity and bounces on the floor. Every real bounce makes a "boing", the space key makes the ball jump with a "whoop", and the `M` key pauses and continues the music.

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
        self.x = 300                # ball center, in pixels
        self.y = 100
        self.vy = 0                 # vertical velocity, pixels per second
        self.g = 900                # gravity, pixels per second squared
        self.radius = 25
        self.floor_y = 360          # the ball's center can't go below this
        self.music_paused = False
        # -------------------------------------------------------------


    def load_and_initialize_resources(self):
        '''
        This method loads and initializes all resources such as images, sounds, etc.
        '''
        # Add resource loading code here ------------------------------
        pygame.mixer.init()                                   # must come before loading sounds
        self.jump_sound = pygame.mixer.Sound("jump.wav")
        self.bounce_sound = pygame.mixer.Sound("bounce.wav")
        self.bounce_sound.set_volume(0.7)
        pygame.mixer.music.load("music.ogg")
        pygame.mixer.music.set_volume(0.4)
        pygame.mixer.music.play(-1)                           # -1 = repeat forever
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
                if event.key == pygame.K_SPACE:               # jump: once per press
                    self.vy = -600
                    self.jump_sound.play()
                if event.key == pygame.K_m:                   # pause or continue the music
                    if self.music_paused:
                        pygame.mixer.music.unpause()
                    else:
                        pygame.mixer.music.pause()
                    self.music_paused = not self.music_paused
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
        self.vy += self.g * self.delta_t
        self.y += self.vy * self.delta_t
        if self.y > self.floor_y:                             # the ball hit the floor
            self.y = self.floor_y
            if self.vy > 100:                                 # only a real hit makes a sound
                self.bounce_sound.play()
            self.vy = -self.vy * 0.7                          # bounce back, slower
        # -------------------------------------------------------------
 

    def draw(self):
        '''
        This method draws a new frame of the game on the screen.
        '''
        self.screen.fill((255, 255, 255)) # replace with background image if needed
        # Add drawing code here ----------------------------------
        pygame.draw.rect(self.screen, (120, 90, 60), (0, self.floor_y + self.radius, 600, 400))
        pygame.draw.circle(self.screen, (230, 120, 40), (self.x, self.y), self.radius)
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
| Start the mixer (first, in `load_and_initialize_resources`) | `pygame.mixer.init()` |
| Load a sound effect (once) | `self.hit_sound = pygame.mixer.Sound("hit.wav")` |
| Play it | `self.hit_sound.play()` |
| Volume | `self.hit_sound.set_volume(0.5)` |
| Background music | `pygame.mixer.music.load("music.ogg")`, then `pygame.mixer.music.play(-1)` |
| Pause, continue, stop | `pygame.mixer.music.pause()`, `unpause()`, `stop()` |
| Where to play | On a `KEYDOWN` event (in the `for` loop), or when something happens in `calculations`, **once** |
