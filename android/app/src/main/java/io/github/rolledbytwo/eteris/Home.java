package io.github.rolledbytwo.eteris;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.window.OnBackInvokedDispatcher;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

/** The window. It only shows the page: the page belongs to the app, so the radio goes on when this window is gone. */
public class Home extends Activity {
  private FrameLayout all, middle;
  private View top, bottom, cover, film;
  private Page page;

  @Override protected void onCreate(Bundle old) {
    super.onCreate(old);
    WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
    getWindow().setStatusBarColor(Color.TRANSPARENT);
    getWindow().setNavigationBarColor(Color.TRANSPARENT);
    if (Build.VERSION.SDK_INT >= 29) { getWindow().setStatusBarContrastEnforced(false); getWindow().setNavigationBarContrastEnforced(false); }
    all = new FrameLayout(this); middle = new FrameLayout(this); top = new View(this); bottom = new View(this);
    all.addView(top, new FrameLayout.LayoutParams(-1, 0, Gravity.TOP));
    all.addView(bottom, new FrameLayout.LayoutParams(-1, 0, Gravity.BOTTOM));
    all.addView(middle, new FrameLayout.LayoutParams(-1, -1));
    setContentView(all);
    ViewCompat.setOnApplyWindowInsetsListener(all, (v, seen) -> { fit(seen); return WindowInsetsCompat.CONSUMED; });

    page = Page.of(this);
    page.show(this, middle);
    if (!page.ready) {
      ImageView logo = new ImageView(this);
      logo.setImageResource(R.drawable.splash); logo.setScaleType(ImageView.ScaleType.CENTER_INSIDE); logo.setBackgroundColor(getColor(R.color.start));
      cover = logo; all.addView(cover, new FrameLayout.LayoutParams(-1, -1));
      cover.postDelayed(this::uncover, 8000); // never in the way for long, whatever happens
    }
    if (old == null || page.fresh) page.open(getIntent().getData(), page.fresh);
    if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
  }

  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); page.open(i.getData(), false); }
  @Override protected void onDestroy() { page.leave(this, isFinishing()); super.onDestroy(); }
  @android.annotation.SuppressLint("GestureBackNavigation") @SuppressWarnings("deprecation") @Override public void onBackPressed() { back(); }

  /** First whatever is open on the page closes. With nothing open the app steps aside and plays on. */
  private void back() { if (film != null) page.unfilm(); else page.back(() -> moveTaskToBack(true)); }

  /** The page stays clear of the clock, the camera and the gesture bar. The strips there take its colours. */
  private void fit(WindowInsetsCompat seen) {
    Insets bars = film != null ? Insets.NONE : seen.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
    int keys = seen.getInsets(WindowInsetsCompat.Type.ime()).bottom;
    middle.setPadding(bars.left, bars.top, bars.right, Math.max(bars.bottom, keys));
    tall(top, bars.top); tall(bottom, bars.bottom);
  }
  private static void tall(View v, int h) { if (v.getLayoutParams().height != h) { v.getLayoutParams().height = h; v.requestLayout(); } }

  void paint(int up, int down) {
    all.setBackgroundColor(up); top.setBackgroundColor(up); bottom.setBackgroundColor(down);
    WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), all);
    bars.setAppearanceLightStatusBars(Color.luminance(up) > 0.3); bars.setAppearanceLightNavigationBars(Color.luminance(down) > 0.3);
  }

  void uncover() {
    if (cover == null) return;
    View c = cover; cover = null; c.animate().alpha(0).setDuration(200).withEndAction(() -> all.removeView(c));
  }

  void awake(boolean yes) { if (yes) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); }

  /** The whole screen, for the moving picture. */
  void film(View v) {
    if (film != null) all.removeView(film);
    film = v;
    WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), all);
    if (v == null) bars.show(WindowInsetsCompat.Type.systemBars());
    else {
      all.addView(v, new FrameLayout.LayoutParams(-1, -1));
      bars.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); bars.hide(WindowInsetsCompat.Type.systemBars());
    }
    ViewCompat.requestApplyInsets(all);
  }
}
