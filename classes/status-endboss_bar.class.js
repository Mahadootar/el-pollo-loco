/**
 * Shows the energy of the endboss. Starts full.
 */
class StatusEndbossBar extends StatusBar {
  /**
   * Creates the endboss bar at the top right.
   */
  constructor() {
    super(
      "img/7_statusbars/3_icons/icon_health_endboss.png",
      "img/7_statusbars/4_bar_elements/statusbar_orange.png",
      500,
      0,
      100,
    );
  }
}
