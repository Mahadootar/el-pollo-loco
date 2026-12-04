/**
 * Shows how many coins were collected. Starts empty.
 */
class StatusCoinBar extends StatusBar {
  /**
   * Creates the coin bar below the health bar.
   */
  constructor() {
    super(
      "img/7_statusbars/3_icons/icon_coin.png",
      "img/7_statusbars/4_bar_elements/statusbar_orange.png",
      40,
      45,
      0,
      0,
    );
  }
}
