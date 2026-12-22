package unlit;

import java.util.Collection;
import java.util.Map;
import java.util.Set;

/**
 * Turns values into the small pictures the stage shows (Val in engine/types.ts) and
 * sends one short text for every event of a watched run. trace.ts reads them.
 *
 * Values are only ever looked at, never asked: toString() of a player's own class is
 * their code, and running it here would print, count or fail out of turn.
 */
public final class Look {
    private static final int CLIP = 120;
    private static final int ITEMS = 16;
    private static final int PAIRS = 12;
    /** Things inside things: enough for a linked list of twelve. */
    private static final int DEEP = 12;
    /** Values in one picture, all levels together. */
    private static final int VALUES = 300;

    private static StringBuilder out;

    /** Every name that holds something which can change in place, and the call it belongs to. */
    private static Object[] held;
    private static int[] heldName;
    private static int[] heldDepth;
    /** what the stage was last told about each */
    private static String[] heldText;
    private static int heldCount;

    /** Objects already met. Their place in this list is their number on the stage. */
    private static Object[] seen;
    private static int seenCount;

    /** The object whose fields are being read. */
    private static String[] fieldName;
    private static Object[] fieldValue;
    private static int fieldCount;

    private static StringBuilder args;

    /** What is being drawn: the outermost thing first. One that holds itself is drawn once. */
    private static Object[] around;
    /** how many values the picture may still hold */
    private static int room;

    private Look() {
    }

    static void start() {
        out = new StringBuilder();
        args = new StringBuilder();
        around = new Object[DEEP + 1];
        held = new Object[32];
        heldName = new int[32];
        heldDepth = new int[32];
        heldText = new String[32];
        heldCount = 0;
        seen = new Object[256];
        seenCount = 0;
        fieldName = new String[PAIRS];
        fieldValue = new Object[PAIRS];
    }

    private static void send() {
        String event = out.toString();
        out.setLength(0);
        Rt.say(event);
    }

    // ---- events

    static void line(int site) {
        changes();
        out.append("line ").append(Rt.depth).append(' ').append(site);
        send();
    }

    static void test(int site, boolean yes) {
        out.append("test ").append(Rt.depth).append(' ').append(site).append(yes ? " yes" : " no");
        send();
    }

    static void arg(Object v, int name) {
        String text = text(v);
        args.append('\t').append(name).append(' ').append(text);
        hold(Rt.depth, v, name, text);
    }

    static void called(int site) {
        changes(Rt.depth - 1);
        out.append("call ").append(Rt.depth).append(' ').append(site).append(args);
        args.setLength(0);
        send();
    }

    static void set(int depth, Object v, int name) {
        String text = text(v);
        out.append("set ").append(depth).append(' ').append(name).append(' ').append(text);
        send();
        hold(depth, v, name, text);
    }

    static void left() {
        changes();
        out.append("ret ").append(Rt.depth);
        send();
        forget(Rt.depth - 1);
    }

    static void left(Object v) {
        changes();
        out.append("ret ").append(Rt.depth).append(' ').append(text(v));
        send();
        forget(Rt.depth - 1);
    }

    static void unwound(int to) {
        changes();
        out.append("back ").append(to);
        send();
        forget(to);
    }

    static void ask(Object v) {
        out.append("ask ");
        quote(String.valueOf(v));
        send();
    }

    /** Looks again at everything that can change without being assigned. */
    static void changes() {
        changes(Rt.depth);
    }

    private static void changes(int upTo) {
        for (int i = 0; i < heldCount; i++) {
            if (heldDepth[i] > upTo) {
                continue;
            }
            String text = text(held[i]);
            if (!text.equals(heldText[i])) {
                heldText[i] = text;
                out.append("set ").append(heldDepth[i]).append(' ').append(heldName[i]).append(' ').append(text);
                send();
            }
        }
    }

    private static void hold(int depth, Object v, int name, String text) {
        boolean keep = v != null && !(v instanceof String) && !(v instanceof Number) && !(v instanceof Boolean)
                && !(v instanceof Character);
        for (int i = 0; i < heldCount; i++) {
            if (heldDepth[i] == depth && heldName[i] == name) {
                if (keep) {
                    held[i] = v;
                    heldText[i] = text;
                } else {
                    drop(i);
                }
                return;
            }
        }
        if (!keep || heldCount == held.length) {
            return;
        }
        held[heldCount] = v;
        heldName[heldCount] = name;
        heldText[heldCount] = text;
        heldDepth[heldCount++] = depth;
    }

    private static void drop(int i) {
        heldCount--;
        held[i] = held[heldCount];
        heldName[i] = heldName[heldCount];
        heldDepth[i] = heldDepth[heldCount];
        heldText[i] = heldText[heldCount];
        held[heldCount] = null;
    }

    private static void forget(int deeperThan) {
        for (int i = heldCount - 1; i >= 0; i--) {
            if (heldDepth[i] > deeperThan) {
                drop(i);
            }
        }
    }

    // ---- values

    /** Called by unlit$peek for every field. */
    public static void field(String name, Object v) {
        if (fieldCount < PAIRS) {
            fieldName[fieldCount] = name;
            fieldValue[fieldCount] = v;
        }
        fieldCount++;
    }

    public static void field(String name, int v) {
        field(name, (Object) v);
    }

    public static void field(String name, long v) {
        field(name, (Object) v);
    }

    public static void field(String name, double v) {
        field(name, (Object) v);
    }

    public static void field(String name, float v) {
        field(name, (Object) v);
    }

    public static void field(String name, char v) {
        field(name, (Object) v);
    }

    public static void field(String name, boolean v) {
        field(name, (Object) v);
    }

    private static int number(Object o) {
        for (int i = 0; i < seenCount; i++) {
            if (seen[i] == o) {
                return i + 1;
            }
        }
        if (seenCount == seen.length) {
            return 0;
        }
        seen[seenCount++] = o;
        return seenCount;
    }

    private static void head(String kind, String r) {
        out.append("{\"t\":\"").append(kind).append("\",\"r\":");
        quote(clipped(r, CLIP));
    }

    private static void plain(String kind, String r) {
        head(kind, r);
        out.append('}');
    }

    private static String clipped(String s, int most) {
        return s.length() > most ? s.substring(0, most - 1) + "\u2026" : s;
    }

    private static void id(Object o) {
        int n = number(o);
        if (n > 0) {
            out.append(",\"id\":").append(n);
        }
    }

    /** The classes of the library that a program names itself. List.of and its like have secret ones. */
    private static final String KNOWN = " ArrayList LinkedList ArrayDeque PriorityQueue Stack Vector HashSet LinkedHashSet TreeSet HashMap"
            + " LinkedHashMap TreeMap StringBuilder Scanner BufferedReader StringReader StringWriter PrintWriter InputStreamReader Random StringJoiner ";

    private static void cls(Object o) {
        String name = name(o);
        if (o instanceof Peek || o instanceof Enum || KNOWN.contains(" " + name + " ")) {
            out.append(",\"cls\":");
            quote(name);
        }
    }

    private static String text(Object o) {
        StringBuilder keep = out;
        out = new StringBuilder();
        room = VALUES;
        val(o, 0);
        String text = out.toString();
        out = keep;
        return text;
    }

    /** May what is inside `o` be drawn? */
    private static boolean opens(Object o, int deep) {
        if (deep >= DEEP || room <= 0) {
            return false;
        }
        for (int i = 0; i < deep; i++) {
            if (around[i] == o) {
                return false;
            }
        }
        around[deep] = o;
        return true;
    }

    private static void val(Object o, int deep) {
        room--;
        String kind = simple(o);
        if (kind != null) {
            plain(kind, literal(o));
            return;
        }
        if (o instanceof Enum<?> e) {
            head("other", e.name());
            cls(o);
            out.append('}');
            return;
        }
        Object[] items = items(o);
        if (items != null) {
            int n = length(o);
            head(o instanceof Set ? "set" : "list", printed(o, deep));
            id(o);
            if (opens(o, deep)) {
                out.append(",\"xs\":[");
                for (int i = 0; i < items.length && room > 0; i++) {
                    if (i > 0) {
                        out.append(',');
                    }
                    val(items[i], deep + 1);
                }
                out.append(']');
            }
            if (n > items.length) {
                out.append(",\"n\":").append(n);
            }
            cls(o);
            out.append('}');
            return;
        }
        if (o instanceof Map<?, ?> m && !(o instanceof Peek)) {
            head("dict", printed(o, deep));
            id(o);
            if (opens(o, deep)) {
                out.append(",\"kv\":[");
                int i = 0;
                for (Map.Entry<?, ?> e : m.entrySet()) {
                    if (i == PAIRS || room <= 0) {
                        break;
                    }
                    if (i++ > 0) {
                        out.append(',');
                    }
                    out.append('[');
                    quote(clipped(printed(e.getKey(), deep + 1), CLIP));
                    out.append(',');
                    val(e.getValue(), deep + 1);
                    out.append(']');
                }
                out.append(']');
            }
            if (m.size() > PAIRS) {
                out.append(",\"n\":").append(m.size());
            }
            cls(o);
            out.append('}');
            return;
        }
        String name = name(o);
        if (name.isEmpty()) {
            plain("fn", "lambda");
            return;
        }
        head(o instanceof Peek ? "obj" : "other", printed(o, deep));
        id(o);
        if (o instanceof Peek p && opens(o, deep)) {
            out.append(",\"kv\":[");
            Object[] values = new Object[PAIRS];
            String[] names = new String[PAIRS];
            int n = fields(p, names, values);
            for (int i = 0; i < n && i < PAIRS && room > 0; i++) {
                if (i > 0) {
                    out.append(',');
                }
                out.append('[');
                quote(names[i]);
                out.append(',');
                val(values[i], deep + 1);
                out.append(']');
            }
            out.append(']');
        }
        cls(o);
        out.append('}');
    }

    private static int fields(Peek p, String[] names, Object[] values) {
        fieldCount = 0;
        p.unlit$peek();
        for (int i = 0; i < fieldCount && i < PAIRS; i++) {
            names[i] = fieldName[i];
            values[i] = fieldValue[i];
            fieldValue[i] = null;
        }
        return fieldCount;
    }

    /** The kind of a value that is only itself, or null for one with something inside. */
    private static String simple(Object o) {
        if (o == null) {
            return "none";
        }
        if (o instanceof String || o instanceof Character) {
            return "str";
        }
        if (o instanceof Integer || o instanceof Long || o instanceof Short || o instanceof Byte) {
            return "int";
        }
        if (o instanceof Double || o instanceof Float) {
            return "float";
        }
        return o instanceof Boolean ? "bool" : null;
    }

    /** A simple value the way Java source writes it. */
    private static String literal(Object o) {
        if (o instanceof Character c) {
            return c == '\'' ? "'\\''" : "'" + escaped(c.toString(), '"') + "'";
        }
        if (o instanceof String s) {
            // Nothing beyond the cut has to be looked at.
            return "\"" + clipped(escaped(s.length() > CLIP ? s.substring(0, CLIP) : s, '"'), CLIP - 2) + "\"";
        }
        return String.valueOf(o);
    }

    private static String escaped(String s, char mark) {
        StringBuilder b = new StringBuilder();
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '\n') {
                b.append("\\n");
            } else if (c == '\t') {
                b.append("\\t");
            } else if (c == '\r') {
                b.append("\\r");
            } else if (c == '\\' || c == mark) {
                b.append('\\').append(c);
            } else {
                b.append(c);
            }
        }
        return b.toString();
    }

    private static String printed(Object o, int deep) {
        StringBuilder to = new StringBuilder();
        print(o, deep, to);
        return to.toString();
    }

    /** A value the way System.out.println shows it, arrays the way Arrays.toString does. */
    private static void print(Object o, int deep, StringBuilder to) {
        if (to.length() > CLIP) {
            return;
        }
        if (simple(o) != null) {
            String s = String.valueOf(o);
            to.append(s.length() > CLIP ? s.substring(0, CLIP) : s);
            return;
        }
        if (o instanceof Enum<?> e) {
            to.append(e.name());
            return;
        }
        if (deep > DEEP) {
            to.append('\u2026');
            return;
        }
        Object[] items = items(o);
        if (items != null) {
            to.append('[');
            for (int i = 0; i < items.length; i++) {
                if (i > 0) {
                    to.append(", ");
                }
                print(items[i], deep + 1, to);
            }
            to.append(length(o) > items.length ? ", \u2026]" : "]");
            return;
        }
        if (o instanceof Peek p) {
            String[] names = new String[PAIRS];
            Object[] values = new Object[PAIRS];
            int n = fields(p, names, values);
            to.append(name(o)).append('[');
            for (int i = 0; i < n && i < PAIRS; i++) {
                if (i > 0) {
                    to.append(", ");
                }
                to.append(names[i]).append('=');
                print(values[i], deep + 1, to);
            }
            to.append(']');
            return;
        }
        if (o instanceof Map<?, ?> m) {
            to.append('{');
            int i = 0;
            for (Map.Entry<?, ?> e : m.entrySet()) {
                if (i == ITEMS) {
                    to.append(", \u2026");
                    break;
                }
                if (i++ > 0) {
                    to.append(", ");
                }
                print(e.getKey(), deep + 1, to);
                to.append('=');
                print(e.getValue(), deep + 1, to);
            }
            to.append('}');
            return;
        }
        if (o instanceof Map.Entry<?, ?> e) {
            print(e.getKey(), deep + 1, to);
            to.append('=');
            print(e.getValue(), deep + 1, to);
            return;
        }
        if (o instanceof CharSequence || o instanceof Throwable) {
            to.append(o instanceof Throwable ? name(o) : literal(o.toString()));
            return;
        }
        String name = name(o);
        to.append(name.isEmpty() ? "lambda" : name);
    }

    /** The first few items of an array or a library collection, null for anything else. */
    private static Object[] items(Object o) {
        if (o instanceof Collection<?> c && !(o instanceof Peek)) {
            Object[] first = new Object[Math.min(c.size(), ITEMS)];
            int i = 0;
            for (Object x : c) {
                if (i == first.length) {
                    break;
                }
                first[i++] = x;
            }
            return first;
        }
        if (!o.getClass().isArray()) {
            return null;
        }
        Object[] first = new Object[Math.min(length(o), ITEMS)];
        for (int i = 0; i < first.length; i++) {
            if (o instanceof int[] a) {
                first[i] = a[i];
            } else if (o instanceof Object[] a) {
                first[i] = a[i];
            } else if (o instanceof double[] a) {
                first[i] = a[i];
            } else if (o instanceof char[] a) {
                first[i] = a[i];
            } else if (o instanceof boolean[] a) {
                first[i] = a[i];
            } else if (o instanceof long[] a) {
                first[i] = a[i];
            } else if (o instanceof float[] a) {
                first[i] = a[i];
            } else if (o instanceof short[] a) {
                first[i] = a[i];
            } else if (o instanceof byte[] a) {
                first[i] = a[i];
            }
        }
        return first;
    }

    private static int length(Object o) {
        if (o instanceof Collection<?> c) {
            return c.size();
        }
        if (o instanceof int[] a) {
            return a.length;
        }
        if (o instanceof Object[] a) {
            return a.length;
        }
        if (o instanceof double[] a) {
            return a.length;
        }
        if (o instanceof char[] a) {
            return a.length;
        }
        if (o instanceof boolean[] a) {
            return a.length;
        }
        if (o instanceof long[] a) {
            return a.length;
        }
        if (o instanceof float[] a) {
            return a.length;
        }
        if (o instanceof short[] a) {
            return a.length;
        }
        return ((byte[]) o).length;
    }

    /** 'Solution$Lamp' is Lamp and 'Solution$1Pet' is Pet. A lambda has no name. */
    private static String name(Object o) {
        String s = o.getClass().getName();
        if (s.contains("$$Lambda") || s.contains("$lambda")) {
            return "";
        }
        int from = Math.max(s.lastIndexOf('.'), s.lastIndexOf('$')) + 1;
        while (from < s.length() && s.charAt(from) >= '0' && s.charAt(from) <= '9') {
            from++;
        }
        return s.substring(from);
    }

    private static void quote(String s) {
        out.append('"');
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '"' || c == '\\') {
                out.append('\\').append(c);
            } else if (c < ' ') {
                out.append(c < 16 ? "\\u000" : "\\u00").append(Integer.toHexString(c));
            } else {
                out.append(c);
            }
        }
        out.append('"');
    }
}
