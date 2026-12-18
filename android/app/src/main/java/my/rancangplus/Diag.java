package my.rancangplus.app;

import android.content.Context;
import android.content.SharedPreferences;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** Tiny launch log so we can see why the app closes. */
final class Diag {
    private static final String PREFS = "diag";
    private static final String KEY = "log";

    private Diag() {}

    static String trace(Throwable t) {
        StringWriter sw = new StringWriter();
        t.printStackTrace(new PrintWriter(sw));
        return sw.toString();
    }

    static void reset(Context c, String first) {
        prefs(c).edit().putString(KEY, "").commit();
        add(c, first);
    }

    static void add(Context c, String line) {
        String stamp = new SimpleDateFormat("HH:mm:ss.SSS", Locale.US).format(new Date());
        String cur = prefs(c).getString(KEY, "");
        prefs(c).edit().putString(KEY, cur + stamp + "  " + line + "\n").commit();
    }

    static String read(Context c) {
        String s = prefs(c).getString(KEY, "");
        return s.isEmpty() ? "(no log yet - open Rancang+ first, then open this again)" : s;
    }

    private static SharedPreferences prefs(Context c) {
        return c.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }
}
