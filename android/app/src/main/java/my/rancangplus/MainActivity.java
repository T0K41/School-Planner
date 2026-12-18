package my.rancangplus.app;

import android.content.Context;
import android.os.Bundle;
import com.google.androidbrowserhelper.trusted.LauncherActivity;

public class MainActivity extends LauncherActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        Diag.reset(this, "onCreate start");
        final Context app = getApplicationContext();
        final Thread.UncaughtExceptionHandler prev = Thread.getDefaultUncaughtExceptionHandler();
        Thread.setDefaultUncaughtExceptionHandler((thread, error) -> {
            Diag.add(app, "CRASH:\n" + Diag.trace(error));
            if (prev != null) prev.uncaughtException(thread, error);
        });
        try {
            super.onCreate(savedInstanceState);
            Diag.add(this, "super.onCreate returned");
        } catch (RuntimeException e) {
            Diag.add(this, "EXCEPTION in onCreate:\n" + Diag.trace(e));
            throw e;
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        Diag.add(this, "onResume");
    }

    @Override
    public void finish() {
        Diag.add(this, "finish() called from:\n" + Diag.trace(new Throwable("finish")));
        super.finish();
    }

    @Override
    protected void onDestroy() {
        Diag.add(this, "onDestroy");
        super.onDestroy();
    }
}
