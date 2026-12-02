/**
 * Base class for all status bars. It shows one of six images (0, 20, 40, 60, 80, 100 %).
 */
class StatusBar extends DrawableObject {
  height = 50;
  width = 200;
  images = [];
  percentage = 0;
  label = "";

  /**
   * Loads the six images, sets the position and the start value.
   * @param {string[]} images - Six image paths from 0 % to 100 %.
   * @param {number} x - Position (x) on the screen.
   * @param {number} y - Position (y) on the screen.
   * @param {number} percentage - Start value from 0 to 100.
   * @param {number|string} [label] - Number shown next to the bar (optional).
   */
  constructor(images, x, y, percentage, label = "") {
    super();
    this.images = images;
    this.loadImages(images);
    this.x = x;
    this.y = y;
    this.setPercentage(percentage, label);
  }

  /**
   * Sets a new value, shows the matching image and the number next to the bar.
   * @param {number} percentage - Value from 0 to 100.
   * @param {number|string} [label] - Number shown next to the bar (optional).
   */
  setPercentage(percentage, label = "") {
    this.percentage = percentage;
    this.label = String(label);
    let path = this.images[this.resolveImageIndex()];
    this.img = this.imageCache[path];
  }

  /**
   * Draws the bar and, if there is one, the exact number next to it.
   * The number shows every change, also small ones that do not change the bar image.
   * @param {CanvasRenderingContext2D} ctx - The canvas context to draw on.
   */
  draw(ctx) {
    super.draw(ctx);
    if (this.label === "") return;
    ctx.font = "24px zabars, sans-serif";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "black";
    ctx.fillStyle = "white";
    ctx.strokeText(this.label, this.x + this.width + 6, this.y + this.height / 2 + 2);
    ctx.fillText(this.label, this.x + this.width + 6, this.y + this.height / 2 + 2);
  }

  /**
   * Finds the image that fits the current percentage.
   * @returns {number} Index from 0 (empty) to 5 (full).
   */
  resolveImageIndex() {
    if (this.percentage == 100) {
      return 5;
    } else if (this.percentage > 80) {
      return 4;
    } else if (this.percentage > 60) {
      return 3;
    } else if (this.percentage > 40) {
      return 2;
    } else if (this.percentage > 0) {
      return 1;
    } else {
      return 0;
    }
  }
}
