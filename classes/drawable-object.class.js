/**
 * Base class for everything that can be drawn on the canvas.
 */
class DrawableObject {
  /** Set to true to see the blue collision frames while debugging. */
  static showFrames = false;

  x = 120;
  y = 280;
  img;
  height = 150;
  width = 100;
  imageCache = {};
  currentImage = 0;

  /**
   * Loads a single image and sets it as the current image.
   * @param {string} path - Path to the image file.
   */
  loadImage(path) {
    let img = new Image();
    img.onload = () => this.prepareImage(path, img);
    img.src = path;
    this.img = img;
  }

  /**
   * Unpacks (decodes) a loaded image once into an ImageBitmap in the size it is drawn in.
   * Without this, the browser unpacks the big PNG files only when they are drawn for the
   * first time - in the middle of the game - and the game stops for a moment (e.g. when Pepe starts walking).
   * @param {string} path - Path of the image (key in the image cache).
   * @param {HTMLImageElement} img - The loaded image.
   */
  prepareImage(path, img) {
    let size = { resizeWidth: Math.round(this.width), resizeHeight: Math.round(this.height), resizeQuality: "high" };
    createImageBitmap(img, size)
      .then((bitmap) => {
        if (this.imageCache[path] === img) this.imageCache[path] = bitmap;
        if (this.img === img) this.img = bitmap;
      })
      .catch(() => {});
  }

  /**
   * Draws the current image. A broken image is skipped instead of stopping the game.
   * @param {CanvasRenderingContext2D} ctx - The canvas context to draw on.
   */
  draw(ctx) {
    try {
      ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
    } catch {
      // The image is not loaded or broken: it is simply not drawn this time.
    }
  }

  /**
   * Draws the collision frame of characters and enemies (only when showFrames is true).
   * @param {CanvasRenderingContext2D} ctx - The canvas context to draw on.
   */
  drawFrame(ctx) {
    if (!DrawableObject.showFrames || !this.offset) return;
    ctx.beginPath();
    ctx.lineWidth = "5";
    ctx.strokeStyle = "blue";
    ctx.rect(
      this.x + this.offset.left,
      this.y + this.offset.top,
      this.width - this.offset.left - this.offset.right,
      this.height - this.offset.top - this.offset.bottom,
    );
    ctx.stroke();
  }

  /**
   * Loads several images into the image cache, e.g. for an animation.
   * @param {string[]} arr - Paths to the image files.
   */
  loadImages(arr) {
    arr.forEach((path) => {
      let img = new Image();
      img.onload = () => this.prepareImage(path, img);
      img.src = path;
      this.imageCache[path] = img;
    });
  }
}
