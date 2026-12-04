package expo.modules.displaymetrics

import android.hardware.display.DisplayManager
import android.util.DisplayMetrics
import android.view.Display
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class DisplayMetricsModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("BoardDisplayMetrics")

    Function("getPhysicalMetrics") {
      val displays = appContext.reactContext?.getSystemService(DisplayManager::class.java)
      val display = displays?.getDisplay(Display.DEFAULT_DISPLAY) ?: return@Function null
      val metrics = DisplayMetrics()
      // Real display metrics keep the DPI and pixel dimensions on the same axes.
      @Suppress("DEPRECATION")
      display.getRealMetrics(metrics)
      mapOf(
        "widthPixels" to metrics.widthPixels.toDouble(),
        "heightPixels" to metrics.heightPixels.toDouble(),
        "xdpi" to metrics.xdpi.toDouble(),
        "ydpi" to metrics.ydpi.toDouble()
      )
    }
  }
}
