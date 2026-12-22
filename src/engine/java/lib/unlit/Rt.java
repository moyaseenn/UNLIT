package unlit;

import org.teavm.interop.Import;

/**
 * The methods that weave.ts adds calls to.
 *
 * TeaVM's WebAssembly output leaves out the checks a real Java machine makes: a
 * null, an index past the end or a wrong cast stops the whole program where no
 * catch can see it. The first half of this class puts those checks back, with
 * the words a JDK uses. The second half knows which line every open call is on,
 * which gives errors their line and gives the stage something to play.
 *
 * Nothing here has a field initializer. A class with one is looked after by TeaVM
 * on every call, and these methods run on every line of the player's program.
 */
public final class Rt {
    /** Deeper than any lesson goes, and well inside the stack of every browser. */
    static final int DEEP = 2600;
    /**
     * Bytes that all arrays of one run may take together, those already given up included.
     * No lesson comes near, and a program that keeps making them has to stop before the
     * browser tab does.
     */
    private static final double ROOM = 512 << 20;
    /** The longest array the library may make. */
    private static final int LONGEST = 16 << 20;

    /** the place in the code that each open call is at; at[0] is nobody's */
    static int[] at;
    static int depth;
    static int work;
    static int left;
    static double room;
    static int timesFull;
    static boolean on;
    /** the streams that were used last */
    static Object[] used;
    static int usedAt;

    private Rt() {
    }

    /** The page looks at the clock, and says after how many lines to ask again. A program whose time is up does not come back. */
    @Import(module = "unlit", name = "tick")
    private static native int tick();

    /** One letter of an event for the page, or -1 when the event is complete. */
    @Import(module = "unlit", name = "put")
    private static native void put(int letter);

    /** One letter of a place's class (0), method (1) or file (2), or -1 after the last. 3 is its line. */
    @Import(module = "unlit", name = "place")
    private static native int place(int site, int what, int i);

    /** Ends the program: System.exit. It does not come back. */
    @Import(module = "unlit", name = "exit")
    static native void exit();

    static void say(String event) {
        for (int i = 0; i < event.length(); i++) {
            put(event.charAt(i));
        }
        put(-1);
    }

    static void start(boolean watch) {
        at = new int[DEEP + 2];
        depth = 0;
        work = 0;
        left = 0;
        room = ROOM;
        timesFull = 0;
        used = new Object[64];
        usedAt = 0;
        if (watch) {
            Look.start();
        }
        on = watch;
    }

    // ---- what a Java machine checks

    public static void nn(Object o, String why) {
        if (o == null) {
            throw new NullPointerException(why);
        }
    }

    /** The same for the library's own methods: build.mjs lists those that begin with this. */
    public static void need(Object o) {
        if (o == null) {
            throw new NullPointerException();
        }
    }

    /** Stands where an array would be. It never comes back; the result only gives the place a type. */
    public static Object missing(String why) {
        throw new NullPointerException(why);
    }

    /** The index, when an array of that length has such a place. */
    public static int within(int i, int length) {
        if (i < 0 || i >= length) {
            throw new ArrayIndexOutOfBoundsException("Index " + i + " out of bounds for length " + length);
        }
        return i;
    }

    public static void cast(Object o, boolean fits, String to) {
        if (!fits && o != null) {
            String from = o.getClass().getName();
            String where = home(to);
            throw new ClassCastException("class " + from + " cannot be cast to class " + to + " (" + from
                + (home(from).equals(where) ? " and " + to + " are" : " is" + home(from) + "; " + to + " is") + where + ")");
        }
    }

    private static String home(String type) {
        boolean library = type.startsWith("java.") || type.startsWith("[Ljava.") || type.startsWith("[") && type.indexOf('L') < 0;
        return library ? " in module java.base of loader 'bootstrap'" : " in unnamed module of loader 'app'";
    }

    /** A stream runs once. The library's own would quietly run again, or start in the middle. */
    public static void once(Object stream) {
        for (Object o : used) {
            if (o == stream) {
                throw new IllegalStateException("stream has already been operated upon or closed");
            }
        }
        used[usedAt] = stream;
        usedAt = (usedAt + 1) % used.length;
    }

    /** What is left of a division. The page works it out exactly, TeaVM only nearly: 5.0 % 0.1 would be 0. */
    @Import(module = "unlit", name = "rem")
    public static native double rem(double a, double b);

    public static float rem(float a, float b) {
        return (float) rem((double) a, (double) b);
    }

    public static double negative(double v) {
        return v * -1.0;
    }

    public static float negative(float v) {
        return v * -1.0f;
    }

    // ---- a value on its way into a variable that a catch may ask for: weave.ts says why

    public static int keep(int v) {
        return v;
    }

    public static long keep(long v) {
        return v;
    }

    public static float keep(float v) {
        return v;
    }

    public static double keep(double v) {
        return v;
    }

    public static Object keep(Object v) {
        return v;
    }

    // ---- the parts of a record's hashCode

    public static int hash(int v) {
        return v;
    }

    public static int hash(long v) {
        return (int) (v ^ v >>> 32);
    }

    public static int hash(double v) {
        return Double.hashCode(v);
    }

    public static int hash(float v) {
        return Float.hashCode(v);
    }

    public static int hash(char v) {
        return v;
    }

    public static int hash(boolean v) {
        return v ? 1231 : 1237;
    }

    public static int hash(Object v) {
        return v == null ? 0 : v.hashCode();
    }

    // ---- memory

    /** Stands before every array the player makes. */
    public static void room(int length, int each) {
        if (length < 0) {
            throw new NegativeArraySizeException(String.valueOf(length));
        }
        take(16 + (double) length * each);
    }

    /** The same for new int[a][b][c]. One with two dimensions says that a is 1. */
    public static void room(int a, int b, int c, int each) {
        if (a < 0 || b < 0 || c < 0) {
            throw new NegativeArraySizeException(String.valueOf(a < 0 ? a : b < 0 ? b : c));
        }
        take(16 + a * (20.0 + b * (20.0 + (double) c * each)));
    }

    /**
     * Stands before every array the library makes (build.mjs puts it there). A text that
     * grows leaves a shorter one behind at every step, so of texts only the length counts.
     */
    public static void grow(int length, boolean text) {
        if (length < 1024) {
            if (length < 0) {
                throw new NegativeArraySizeException(String.valueOf(length));
            }
        } else if (length > LONGEST) {
            throw new OutOfMemoryError("Java heap space");
        } else if (!text) {
            take(4.0 * length);
        }
    }

    private static void take(double bytes) {
        room -= bytes;
        // at is null while the library is still setting itself up
        if (room < 0 && at != null) {
            // A program that catches this gets some more, but every time less.
            room = ROOM / Math.pow(8, ++timesFull);
            throw new OutOfMemoryError("Java heap space");
        }
    }

    // ---- where the program is

    public static int enter(int site) {
        if (depth >= DEEP) {
            throw new StackOverflowError();
        }
        at[++depth] = site;
        return depth;
    }

    /** A catch or finally of the call at depth `to` has taken over. */
    public static void back(int to) {
        if (on && depth > to) {
            Look.unwound(to);
        }
        depth = to;
    }

    public static void line(int site) {
        at[depth] = site;
        work++;
        beat();
        if (on) {
            Look.line(site);
        }
    }

    /** A line around the player's code: known to errors, but neither counted nor shown. */
    public static void quiet(int site) {
        at[depth] = site;
        beat();
        if (on) {
            Look.changes();
        }
    }

    /** Once around a loop that has no line of its own to report. */
    public static void beat() {
        if (--left < 0) {
            left = tick();
        }
    }

    // ---- what the stage plays

    public static void test(int site, boolean yes) {
        if (on) {
            Look.test(site, yes);
        }
    }

    /** All arguments have been reported: the call may be shown. */
    public static void called(int site) {
        Look.called(site);
    }

    public static void arg(int v, int name) {
        Look.arg(v, name);
    }

    public static void arg(long v, int name) {
        Look.arg(v, name);
    }

    public static void arg(double v, int name) {
        Look.arg(v, name);
    }

    public static void arg(float v, int name) {
        Look.arg(v, name);
    }

    public static void arg(char v, int name) {
        Look.arg(v, name);
    }

    public static void arg(boolean v, int name) {
        Look.arg(v, name);
    }

    public static void arg(Object v, int name) {
        Look.arg(v, name);
    }

    public static void set(int v, int name) {
        if (on) {
            Look.set(depth, v, name);
        }
    }

    public static void set(long v, int name) {
        if (on) {
            Look.set(depth, v, name);
        }
    }

    public static void set(double v, int name) {
        if (on) {
            Look.set(depth, v, name);
        }
    }

    public static void set(float v, int name) {
        if (on) {
            Look.set(depth, v, name);
        }
    }

    public static void set(char v, int name) {
        if (on) {
            Look.set(depth, v, name);
        }
    }

    public static void set(boolean v, int name) {
        if (on) {
            Look.set(depth, v, name);
        }
    }

    public static void set(Object v, int name) {
        if (on) {
            Look.set(depth, v, name);
        }
    }

    /** A static field belongs to no call. */
    public static void share(int v, int name) {
        if (on) {
            Look.set(0, v, name);
        }
    }

    public static void share(long v, int name) {
        if (on) {
            Look.set(0, v, name);
        }
    }

    public static void share(double v, int name) {
        if (on) {
            Look.set(0, v, name);
        }
    }

    public static void share(float v, int name) {
        if (on) {
            Look.set(0, v, name);
        }
    }

    public static void share(char v, int name) {
        if (on) {
            Look.set(0, v, name);
        }
    }

    public static void share(boolean v, int name) {
        if (on) {
            Look.set(0, v, name);
        }
    }

    public static void share(Object v, int name) {
        if (on) {
            Look.set(0, v, name);
        }
    }

    public static void leave() {
        if (on) {
            Look.left();
        }
        depth--;
    }

    public static void leave(int v) {
        if (on) {
            Look.left(v);
        }
        depth--;
    }

    public static void leave(long v) {
        if (on) {
            Look.left(v);
        }
        depth--;
    }

    public static void leave(double v) {
        if (on) {
            Look.left(v);
        }
        depth--;
    }

    public static void leave(float v) {
        if (on) {
            Look.left(v);
        }
        depth--;
    }

    public static void leave(char v) {
        if (on) {
            Look.left(v);
        }
        depth--;
    }

    public static void leave(boolean v) {
        if (on) {
            Look.left(v);
        }
        depth--;
    }

    public static void leave(Object v) {
        if (on) {
            Look.left(v);
        }
        depth--;
    }

    /** Something was read from the keyboard side of the program. */
    public static void ask(Object v) {
        if (on) {
            Look.ask(v);
        }
    }

    public static void ask(int v) {
        if (on) {
            Look.ask(v);
        }
    }

    public static void ask(double v) {
        if (on) {
            Look.ask(v);
        }
    }

    // ---- the end

    /** Every open call's place, innermost first. Exceptions keep one of these. */
    public static int[] open() {
        int[] all = new int[Math.min(depth, 1024)];
        for (int i = 0; i < all.length; i++) {
            all[i] = at[depth - i];
        }
        return all;
    }

    /** The class (0), method (1) or file (2) of a place. */
    public static String name(int site, int what) {
        StringBuilder b = new StringBuilder();
        for (int c = place(site, what, 0); c >= 0; c = place(site, what, b.length())) {
            b.append((char) c);
        }
        return b.toString();
    }

    public static int lineOf(int site) {
        return place(site, 3, 0);
    }

    /** Tells the page how much ran and where every open call is, innermost first. */
    static void end() {
        StringBuilder b = new StringBuilder("end ").append(work);
        for (int site : open()) {
            b.append(' ').append(site);
        }
        say(b.toString());
    }
}
