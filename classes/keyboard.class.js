/**
 * Remembers which keys (or touch buttons) are pressed at the moment.
 */
class Keyboard {
  LEFT = false;
  RIGHT = false;
  SPACE = false;
  UP = false;
  D = false;
  /** Is set once per press of D (or the throw button) and cleared after the bottle was thrown. */
  throwRequested = false;
  /** The arrow key pressed last ("LEFT" or "RIGHT"), used when both are pressed at once. */
  lastDirection = "";
}
