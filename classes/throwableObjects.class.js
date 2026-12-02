/**
 * A salsa bottle that Pepe throws.
 */
class ThrowableObject extends MoveableObject {
  /**Images of the rotation bottle */
  IMAGES_ROTATION = [
    "img/6_salsa_bottle/bottle_rotation/1_bottle_rotation.png",
    "img/6_salsa_bottle/bottle_rotation/2_bottle_rotation.png",
    "img/6_salsa_bottle/bottle_rotation/3_bottle_rotation.png",
    "img/6_salsa_bottle/bottle_rotation/4_bottle_rotation.png",
  ];

  /**Images of the bottle splash */
  IMAGES_SPLASH = [
    "img/6_salsa_bottle/bottle_rotation/bottle_splash/1_bottle_splash.png",
    "img/6_salsa_bottle/bottle_rotation/bottle_splash/2_bottle_splash.png",
    "img/6_salsa_bottle/bottle_rotation/bottle_splash/3_bottle_splash.png",
    "img/6_salsa_bottle/bottle_rotation/bottle_splash/4_bottle_splash.png",
    "img/6_salsa_bottle/bottle_rotation/bottle_splash/5_bottle_splash.png",
    "img/6_salsa_bottle/bottle_rotation/bottle_splash/6_bottle_splash.png",
  ];

  isSplashing = false;
  speed = 12;
  gravityInterval = 1000 / 40;

  /**
   * Creates the bottle and throws it.
   * @param {number} x - Start position (x).
   * @param {number} y - Start position (y).
   * @param {boolean} toLeft - True if the bottle flies to the left.
   */
  constructor(x, y, toLeft) {
    super().loadImage(
      "img/6_salsa_bottle/bottle_rotation/1_bottle_rotation.png",
    );
    this.loadImages(this.IMAGES_ROTATION);
    this.loadImages(this.IMAGES_SPLASH);
    this.x = x;
    this.y = y;
    this.toLeft = toLeft;
    this.height = 60;
    this.width = 50;
    this.throw();
  }

  /**
   * Throws the bottle up in an arc and moves it to the left or to the right.
   */
  throw() {
    this.speedY = 10;
    this.applyGravity();
    setStoppableInterval(() => {
      if (this.isSplashing) return;
      if (this.toLeft) {
        this.x -= this.speed;
      } else {
        this.x += this.speed;
      }
    }, 25);
    setStoppableInterval(() => {
      let images = this.isSplashing ? this.IMAGES_SPLASH : this.IMAGES_ROTATION;
      this.playAnimation(images);
    }, 80);
  }

  /**
   * Lets the bottle burst: it stops in the air and shows the splash images once.
   */
  splash() {
    this.isSplashing = true;
    this.currentImage = 0;
    this.speedY = 0;
    this.acceleration = 0;
  }
}
