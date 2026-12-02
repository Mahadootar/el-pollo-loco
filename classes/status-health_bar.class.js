/**
 * Shows Pepe's energy. Starts full.
 */
class StatusHealthBar extends StatusBar {
  /**
   * Creates the health bar at the top left.
   */
  constructor() {
    super(
      [
        "img/7_statusbars/1_statusbar/2_statusbar_health/blue/0.png",
        "img/7_statusbars/1_statusbar/2_statusbar_health/blue/20.png",
        "img/7_statusbars/1_statusbar/2_statusbar_health/blue/40.png",
        "img/7_statusbars/1_statusbar/2_statusbar_health/blue/60.png",
        "img/7_statusbars/1_statusbar/2_statusbar_health/blue/80.png",
        "img/7_statusbars/1_statusbar/2_statusbar_health/blue/100.png",
      ],
      40,
      0,
      100,
      100,
    );
  }
}
