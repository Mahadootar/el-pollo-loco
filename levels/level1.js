/** The first level. It is created new with initLevel() at every game start. */
let level1;

/** Positions [x, y] of the 10 coins in level 1. */
const COIN_POSITIONS = [
  [400, 280],
  [500, 260],
  [600, 270],
  [850, 150],
  [950, 70],
  [1050, 150],
  [1300, 280],
  [1400, 280],
  [1600, 150],
  [1900, 70],
];

/** x positions of the 10 bottles that lie on the ground in level 1. */
const BOTTLE_POSITIONS = [
  250, 750, 950, 1150, 1230, 1500, 1580, 1700, 1780, 1860,
];

/** Folder names of the background layers, from the back (air) to the front. */
const BACKGROUND_LAYERS = [
  "air",
  "3_third_layer",
  "2_second_layer",
  "1_first_layer",
];
/**
 * Creates level 1 with all enemies, clouds, background layers, coins and bottles.
 */
function initLevel() {
  level1 = new Level(
    createEnemies(),
    [new Cloud()],
    createBackgrounds(),
    COIN_POSITIONS.map(([x, y]) => new Coins(x, y)),
    BOTTLE_POSITIONS.map((x) => new Bottles(x, 370)),
  );
}

/**
 * Creates all enemies: 5 normal chickens, 6 small chickens and the endboss.
 * @returns {MoveableObject[]} All enemies of the level.
 */
function createEnemies() {
  let chickens = Array.from({ length: 5 }, () => new Chicken());
  let smallChickens = Array.from({ length: 6 }, () => new SmallChicken());
  return [...chickens, ...smallChickens, new Endboss()];
}

/**
 * Creates the background from -719 to 719 * 4. Image 1 and 2 of each layer take turns.
 * @returns {Background[]} All background layers.
 */
function createBackgrounds() {
  let backgrounds = [];
  for (let i = -1; i <= 4; i++) {
    let n = i % 2 == 0 ? 1 : 2;
    BACKGROUND_LAYERS.forEach((layer) => {
      let path = layer == "air" ? "air.png" : `${layer}/${n}.png`;
      backgrounds.push(
        new Background(`img/5_background/layers/${path}`, 719 * i),
      );
    });
  }
  return backgrounds;
}
