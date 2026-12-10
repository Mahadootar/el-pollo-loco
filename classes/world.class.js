/** Icons that are shown on the left of the status bars. */
const STATUS_ICONS = {
  health: "img/7_statusbars/3_icons/icon_health.png",
  coin: "img/7_statusbars/3_icons/icon_coin.png",
  bottle: "img/7_statusbars/3_icons/icon_salsa_bottle.png",
  endboss: "img/7_statusbars/3_icons/icon_health_endboss.png",
};

/** Colored bars that fill the status bars. */
const STATUS_COLORS = {
  blue: "img/7_statusbars/4_bar_elements/statusbar_blue.png",
  green: "img/7_statusbars/4_bar_elements/statusbar_green.png",
  orange: "img/7_statusbars/4_bar_elements/statusbar_orange.png",
};

/**
 * The game world. It draws everything, checks all collisions and ends the game.
 */
class World {
  character = new Character();
  level = level1;
  ctx;
  canvas;
  keyboard;
  camera_x = 0;
  healthBar = new StatusBar(STATUS_ICONS.health, STATUS_COLORS.blue, 40, 0, 100, 100);
  coinBar = new StatusBar(STATUS_ICONS.coin, STATUS_COLORS.orange, 40, 45, 0, 0);
  bottleBar = new StatusBar(STATUS_ICONS.bottle, STATUS_COLORS.green, 40, 90, 0, 0);
  endbossBar = new StatusBar(STATUS_ICONS.endboss, STATUS_COLORS.orange, 500, 0, 100);
  throwableObjects = [];
  collectedCoins = 0;
  totalCoins = this.level.coins.length;
  totalBottles = this.level.bottles.length;
  collectedBottles = 0;
  lastThrowTime = 0;
  /** True as soon as the game is won or lost, so it can only end once. */
  isGameOver = false;

  /**
   * Creates the world and starts drawing and all checks.
   * @param {HTMLCanvasElement} canvas - The canvas to draw on.
   * @param {Keyboard} keyboard - The pressed keys.
   */
  constructor(canvas, keyboard) {
    this.ctx = canvas.getContext("2d");
    this.canvas = canvas;
    this.keyboard = keyboard;
    this.draw();
    this.setWorld();
    this.run();
    this.checkCoinCollision();
    this.checkBottleCollision();
  }

  /**
   * Gives Pepe and all enemies access to the world.
   */
  setWorld() {
    this.character.world = this;
    this.level.enemies.forEach((enemy) => {
      enemy.world = this;
    });
  }

  /**
   * Draws the whole game again and again (about 60 times per second).
   */
  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.translate(this.camera_x, 0);
    this.addObjectsToMap(this.level.backgrounds);
    this.drawGameObjects();
    this.ctx.translate(-this.camera_x, 0);
    this.drawStatusBars();

    this.animationFrame = requestAnimationFrame(() => this.draw());
  }

  /**
   * Draws everything that moves with the camera.
   */
  drawGameObjects() {
    this.addToMap(this.character);
    this.addObjectsToMap(this.level.clouds);
    this.addObjectsToMap(this.level.enemies);
    this.addObjectsToMap(this.level.coins);
    this.addObjectsToMap(this.level.bottles);
    this.addObjectsToMap(this.throwableObjects);
  }

  /**
   * Draws the status bars. They stay fixed on the screen.
   */
  drawStatusBars() {
    this.addToMap(this.healthBar);
    this.addToMap(this.coinBar);
    this.addToMap(this.bottleBar);
    this.addToMap(this.endbossBar);
  }

  /**
   * Starts the checks for enemies and bottles.
   */
  run() {
    setStoppableInterval(() => {
      this.checkCollisions();
      this.checkBottleHits();
      this.splashBottlesOnGround();
      this.checkThrowableObject();
    }, 1000 / 60);
  }

  /**
   * Throws one bottle for every press of D, if Pepe has a bottle and the last throw is long enough ago.
   * The press is remembered in keyboard.throwRequested, so even a very short tap is not lost.
   */
  checkThrowableObject() {
    if (!this.keyboard.throwRequested) return;
    this.keyboard.throwRequested = false;
    if (this.collectedBottles > 0 && !this.character.isDead() && this.isThrowReady()) {
      this.throwBottle();
    }
  }

  /**
   * Checks if enough time has passed since the last throw (0.8 seconds),
   * so bottles can not be thrown one after another like from a machine gun.
   * @returns {boolean} True if Pepe may throw again.
   */
  isThrowReady() {
    return new Date().getTime() - this.lastThrowTime > 800;
  }

  /**
   * Creates a bottle in front of Pepe and throws it in the direction he is looking.
   */
  throwBottle() {
    this.lastThrowTime = new Date().getTime();
    let toLeft = this.character.otherDirection;
    let startX = toLeft ? this.character.x : this.character.x + 100;
    let bottle = new ThrowableObject(startX, this.character.y + 100, toLeft);
    this.throwableObjects.push(bottle);
    this.collectedBottles--;
    this.updateBottleBar();
    playSound("throw");
  }

  /**
   * Checks if Pepe touches a living enemy. After the end of the game nobody can be hit any more.
   */
  checkCollisions() {
    if (this.isGameOver) return;
    this.level.enemies.forEach((enemy) => {
      if (this.character.isColliding(enemy) && !enemy.isDead()) {
        this.handleEnemyCollision(enemy);
      }
    });
  }

  /**
   * Pepe kills every chicken he lands on from above. Otherwise he gets hurt.
   * @param {MoveableObject} enemy - The enemy Pepe touches.
   */
  handleEnemyCollision(enemy) {
    if (
      this.character.isAboveGround() &&
      this.character.speedY < 0 &&
      enemy instanceof Chicken
    ) {
      enemy.energy = 0;
      this.removeDeadEnemy(enemy, 1000);
      playSound("chickenDead");
    } else if (!this.character.isHurt()) {
      this.characterGetHit(enemy);
    }
  }

  /**
   * Pepe loses as much energy as the enemy's damage
   * (small chicken 10, normal chicken 15, endboss 25).
   * @param {MoveableObject} enemy - The enemy that hits Pepe.
   */
  characterGetHit(enemy) {
    this.character.hit(enemy.damage);
    this.healthBar.setPercentage(this.character.energy, this.character.energy);
    playSound("hurt");
    if (this.character.isDead()) {
      this.gameLost();
    }
  }

  /**
   * Removes a dead enemy from the level after a short time.
   * @param {MoveableObject} enemy - The dead enemy.
   * @param {number} delay - Time in milliseconds until it disappears.
   */
  removeDeadEnemy(enemy, delay) {
    setTimeout(() => {
      let index = this.level.enemies.indexOf(enemy);
      if (index != -1) {
        this.level.enemies.splice(index, 1);
      }
    }, delay);
  }

  /**
   * Checks if a flying bottle hits a living enemy.
   */
  checkBottleHits() {
    this.throwableObjects.forEach((bottle) => {
      this.level.enemies.forEach((enemy) => {
        if (
          bottle.isColliding(enemy) &&
          !enemy.isDead() &&
          !bottle.isSplashing
        ) {
          this.handleBottleHit(bottle, enemy);
        }
      });
    });
  }

  /**
   * A bottle kills a chicken or hurts the endboss. Then the bottle disappears.
   * @param {ThrowableObject} bottle - The bottle that hits.
   * @param {MoveableObject} enemy - The enemy that is hit.
   */
  handleBottleHit(bottle, enemy) {
    playSound("bottleBreak");
    if (enemy instanceof Chicken) {
      enemy.energy = 0;
      this.removeDeadEnemy(enemy, 1000);
      playSound("chickenDead");
    } else {
      this.endbossGetHit(enemy);
    }
    this.splashBottle(bottle);
  }

  /**
   * Lets the bottle burst and removes it after the splash animation.
   * @param {ThrowableObject} bottle - The bottle that hit something.
   */
  splashBottle(bottle) {
    bottle.splash();
    setTimeout(() => {
      this.throwableObjects = this.throwableObjects.filter((b) => b !== bottle);
    }, 480);
  }

  /**
   * The endboss loses energy. When he is dead, the game is won.
   * @param {Endboss} endboss - The endboss.
   */
  endbossGetHit(endboss) {
    endboss.hit(10);
    this.endbossBar.setPercentage(endboss.energy);
    playSound("endbossHit");
    if (endboss.isDead()) {
      this.removeDeadEnemy(endboss, 3000);
      this.gameWon();
    }
  }

  /**
   * Lets every bottle burst that reaches the ground.
   */
  splashBottlesOnGround() {
    this.throwableObjects.forEach((bottle) => {
      if (!bottle.isSplashing && bottle.y + bottle.height >= 425) {
        this.splashBottle(bottle);
        playSound("bottleBreak");
      }
    });
  }

  /**
   * Checks if Pepe collects a coin.
   */
  checkCoinCollision() {
    setStoppableInterval(() => {
      this.level.coins.forEach((coin, index) => {
        if (this.character.isColliding(coin)) {
          this.collectedCoins++;
          this.level.coins.splice(index, 1);
          playSound("coin");
          this.coinBar.setPercentage(
            (this.collectedCoins / this.totalCoins) * 100,
            this.collectedCoins,
          );
        }
      });
    }, 100);
  }

  /**
   * Checks if Pepe collects a bottle from the ground.
   */
  checkBottleCollision() {
    setStoppableInterval(() => {
      this.level.bottles.forEach((bottle, index) => {
        if (this.character.isColliding(bottle)) {
          this.collectedBottles++;
          this.level.bottles.splice(index, 1);
          this.updateBottleBar();
          playSound("pickup");
        }
      });
    }, 100);
  }

  /**
   * Shows the number of bottles Pepe has in the bottle bar.
   */
  updateBottleBar() {
    this.bottleBar.setPercentage(
      (this.collectedBottles / this.totalBottles) * 100,
      this.collectedBottles,
    );
  }

  /**
   * Draws several objects.
   * @param {DrawableObject[]} objects - The objects to draw.
   */
  addObjectsToMap(objects) {
    objects.forEach((o) => {
      this.addToMap(o);
    });
  }

  /**
   * Draws one object. Objects that look to the left are mirrored.
   * @param {DrawableObject} mo - The object to draw.
   */
  addToMap(mo) {
    if (mo.otherDirection) {
      this.flipImage(mo);
    }
    mo.draw(this.ctx);
    mo.drawFrame(this.ctx);
    if (mo.otherDirection) {
      this.flipImageBack(mo);
    }
  }

  /**
   * Mirrors the canvas so the object is drawn looking to the left.
   * @param {DrawableObject} mo - The object to mirror.
   */
  flipImage(mo) {
    this.ctx.save();
    this.ctx.translate(mo.width, 0);
    this.ctx.scale(-1, 1);
    mo.x = mo.x * -1;
  }

  /**
   * Undoes the mirroring after the object was drawn.
   * @param {DrawableObject} mo - The mirrored object.
   */
  flipImageBack(mo) {
    mo.x = mo.x * -1;
    this.ctx.restore();
  }

  /**
   * Ends the game with the "You lost" screen.
   */
  gameLost() {
    this.endGame("img/You won, you lost/You lost.png", "lose");
  }

  /**
   * Ends the game with the "You won" screen.
   */
  gameWon() {
    this.endGame("img/You won, you lost/You won A.png", "win");
  }

  /**
   * Waits a moment, stops the game, plays the end sound and shows the end screen.
   * Runs only once, even if Pepe is hit again or the game is won and lost at the same time.
   * @param {string} imagePath - Path to the image of the end screen.
   * @param {string} soundName - Name of the sound for the end ("win" or "lose").
   */
  endGame(imagePath, soundName) {
    if (this.isGameOver) return;
    this.isGameOver = true;
    setTimeout(() => {
      stopGame();
      playSound(soundName);
      document.getElementById("endScreenImg").src = imagePath;
      document.getElementById("endScreen").classList.remove("d-none");
    }, 1500);
  }
}
