# Combining with PySide

A PySide6 app can open a Pygame game in its own window, for example from a **Play** button. Our skeleton is ready for this: the `Game` class is just a class, so we use it like any other window class.

It works almost exactly like opening a second PySide window:

| A second PySide window | A Pygame game |
|---|---|
| `from about_window import AboutWindow` | `from my_game import Game` |
| `self.about_window = AboutWindow()` in `__init__` | `self.game = Game(self)` in `__init__` |
| `self.about_window.show()` to open it | `self.game.run()` to open it |

![A small PySide window called My App with a Play button. A red arrow labeled self.game.run() goes from the button to a bigger Pygame window called pygame window, with a blue ball in it](content/images/pygame_pyside.png)

Clicking **Play** opens the game in its own window. Here the game is the moving ball from **The Pygame Skeleton Code**.

## The Two Files

Put both files in the same folder:

* `my_game.py` - your game, written in the skeleton.
* `main.py` - the PySide app. This is the file you run.

`main.py`:

```python
import sys
from PySide6.QtWidgets import QApplication, QWidget, QPushButton
from my_game import Game


class MainWindow(QWidget):

    def __init__(self):
        super().__init__()
        self.game = Game(self)          # created, but not running yet
        self.initUI()

    def initUI(self):
        self.setWindowTitle("My App")
        self.setGeometry(100, 100, 300, 150)

        self.play_button = QPushButton("Play", self)
        self.play_button.setGeometry(100, 50, 100, 40)
        self.play_button.clicked.connect(self.play_clicked)

    def play_clicked(self):
        self.game.run()                 # opens the Pygame window


if __name__ == "__main__":
    app = QApplication(sys.argv)
    window = MainWindow()
    window.show()
    sys.exit(app.exec())
```

* `from my_game import Game` - the file name without `.py`.
* `Game(self)` - `self` is the PySide window. The skeleton keeps it in `self.main_window`, so the game can reach the app's widgets if it needs to.
* `self.game.run()` - opens the game window and starts the game loop. This is what `show()` is for a PySide window.

## What Happens When the Game Ends

When the player closes the game window, `run` ends and the PySide app goes on. The skeleton takes care of this: since `my_game.py` is **imported** and not run directly, `handle_events` returns `False` instead of calling `sys.exit()`, so only the game ends, not the whole app.

This is also when the "final things to do before quitting the game" part at the end of `run` runs. It's a good place to send a result back to the app:

```python
        # final things to do before quitting the game ------------------
        self.main_window.score_label.setText(f"Score: {self.score}")
```

## Good to Know

* **The PySide window waits.** While the game runs, the PySide window doesn't respond. It comes back as soon as the game window is closed.
* **Playing again** with the same `self.game` continues from where the game stopped, because the object keeps its variables. For a fresh game every time, create the object in the button's method instead: `self.game = Game(self)` and then `self.game.run()`.
