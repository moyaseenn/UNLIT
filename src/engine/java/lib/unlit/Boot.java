package unlit;

import org.teavm.interop.Export;

/** Where every program starts and ends. The page calls the two exported methods. */
public final class Boot {
    private Boot() {
    }

    /** TeaVM wants a main method. All it does here is keep the other two in the program. */
    public static void main(String[] args) {
        run(0, false);
        where();
    }

    /** Runs check number `check`. A watched run also tells the stage what happens. */
    @Export(name = "run")
    static void run(int check, boolean watch) {
        Rt.start(watch);
        Throwable stopped = null;
        try {
            Entry.run(check);
        } catch (Throwable t) {
            stopped = t;
        }
        if (Rt.on) {
            Look.changes();
            Rt.on = false;
        }
        if (stopped != null) {
            Rt.say("threw " + stopped.getClass().getName());
            String words = words(stopped);
            if (words != null) {
                Rt.say("words " + words);
            }
            for (StackTraceElement e : stopped.getStackTrace()) {
                Rt.say("at " + e.getLineNumber() + " " + e.getClassName() + "." + e.getMethodName());
            }
        }
        Rt.end();
    }

    /** After a stop that no Java code could see, such as running out of memory. */
    @Export(name = "where")
    static void where() {
        Rt.end();
    }

    /** getMessage() may be the player's own, and may break in turn. */
    private static String words(Throwable t) {
        try {
            return t.getMessage();
        } catch (Throwable again) {
            return null;
        }
    }
}
