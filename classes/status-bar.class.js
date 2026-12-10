/**
 * Base class for all status bars. The bar is drawn exactly as full as the value,
 * so every change is visible (e.g. 95 %), not only steps of 20 %.
 */
class StatusBar extends DrawableObject {
  height = 50;
  width = 200;
  percentage = 0;
  label = "";

  /**
   * Loads the icon and the bar images, sets the position and the start value.
   * @param {string} iconPath - The icon on the left (heart, coin, bottle …).
   * @param {string} fillPath - The full, colored bar (blue, green or orange).
   * @param {number} x - Position (x) on the screen.
   * @param {number} y - Position (y) on the screen.
   * @param {number} percentage - Start value from 0 to 100.
   * @param {number|string} [label] - Number shown next to the bar (optional).
   */
  constructor(iconPath, fillPath, x, y, percentage, label = "") {
    super();
    this.icon = this.createImage(iconPath);
    this.fill = this.createImage(fillPath);
    this.empty = this.createImage("img/7_statusbars/4_bar_elements/statusbar_empty.png");
    this.x = x;
    this.y = y;
    this.setPercentage(percentage, label);
  }

  /**
   * Creates an image from a path.
   * @param {string} path - Path to the image file.
   * @returns {HTMLImageElement} The image.
   */
  createImage(path) {
    let img = new Image();
    img.src = path;
    return img;
  }

  /**
   * Sets a new value and the number shown next to the bar.
   * @param {number} percentage - Value from 0 to 100.
   * @param {number|string} [label] - Number shown next to the bar (optional).
   */
  setPercentage(percentage, label = "") {
    this.percentage = Math.min(100, Math.max(0, percentage));
    this.label = String(label);
  }

  /**
   * Draws the bar, the icon and, if there is one, the number next to it.
   * @param {CanvasRenderingContext2D} ctx - The canvas context to draw on.
   */
  draw(ctx) {
    try {
      this.drawBar(ctx);
      ctx.drawImage(this.icon, this.x - 6, this.y, this.height, this.height);
      this.drawLabel(ctx);
    } catch {
      // An image of the bar is not loaded or broken: the bar is simply not drawn this time.
    }
  }

  /**
   * Draws the empty bar and over it only the part of the colored bar that fits the value.
   * The bar images are 595 px wide, the bar itself goes from 36 to 558 px.
   * @param {CanvasRenderingContext2D} ctx - The canvas context to draw on.
   */
  drawBar(ctx) {
    let barX = this.x + 22;
    let barWidth = this.width - 22;
    let barHeight = (barWidth * 158) / 595;
    let barY = this.y + (this.height - barHeight) / 2;
    ctx.drawImage(this.empty, barX, barY, barWidth, barHeight);
    let sourceWidth = 36 + (522 * this.percentage) / 100;
    let width = (barWidth * sourceWidth) / 595;
    ctx.drawImage(this.fill, 0, 0, sourceWidth, 158, barX, barY, width, barHeight);
  }

  /**
   * Draws the exact number next to the bar, if there is one.
   * @param {CanvasRenderingContext2D} ctx - The canvas context to draw on.
   */
  drawLabel(ctx) {
    if (this.label === "") return;
    ctx.font = "24px zabars, sans-serif";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "black";
    ctx.fillStyle = "white";
    ctx.strokeText(this.label, this.x + this.width + 6, this.y + this.height / 2 + 2);
    ctx.fillText(this.label, this.x + this.width + 6, this.y + this.height / 2 + 2);
  }
}
