package unlit;

import java.io.PrintStream;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.DoubleSummaryStatistics;
import java.util.DuplicateFormatFlagsException;
import java.util.FormatFlagsConversionMismatchException;
import java.util.HashMap;
import java.util.IllegalFormatConversionException;
import java.util.IllegalFormatFlagsException;
import java.util.IllegalFormatPrecisionException;
import java.util.IntSummaryStatistics;
import java.util.List;
import java.util.LongSummaryStatistics;
import java.util.Map;
import java.util.MissingFormatWidthException;
import java.util.NoSuchElementException;
import java.util.Objects;
import java.util.Optional;
import java.util.OptionalDouble;
import java.util.OptionalInt;
import java.util.OptionalLong;
import java.util.UnknownFormatConversionException;
import java.util.function.Function;
import java.util.stream.Collector;
import org.teavm.interop.Import;

/**
 * Where the library answers in other words than a JDK, or not quite the same, these
 * methods put it right, one library method each. Before and Instead say how they are used.
 *
 * What a program can see is what counts: results, and the class and message of what is
 * thrown. tests/java/library.txt lists the behaviour that is checked. The larger changes
 * are classes of their own, in the folder next to this one.
 */
public final class Fixes {
    private Fixes() {
    }

    // ---- text

    /** A letter beyond the first 65,536, such as a smiley, takes two places. They stay in order. */
    @Instead("java.lang.StringBuilder")
    static StringBuilder reverse(StringBuilder b) {
        int n = b.length();
        for (int i = 0; i < n / 2; i++) {
            swap(b, i, n - 1 - i);
        }
        for (int i = 0; i + 1 < n; i++) {
            if (Character.isLowSurrogate(b.charAt(i)) && Character.isHighSurrogate(b.charAt(i + 1))) {
                swap(b, i, i + 1);
            }
        }
        return b;
    }

    private static void swap(StringBuilder b, int i, int j) {
        char c = b.charAt(i);
        b.setCharAt(i, b.charAt(j));
        b.setCharAt(j, c);
    }

    @Before("java.lang.String")
    static void charAt(String s, int i) {
        if (i < 0 || i >= s.length()) {
            throw new StringIndexOutOfBoundsException("Index " + i + " out of bounds for length " + s.length());
        }
    }

    @Before("java.lang.String")
    static void substring(String s, int from, int to) {
        if (from < 0 || from > to || to > s.length()) {
            throw new StringIndexOutOfBoundsException("begin " + from + ", end " + to + ", length " + s.length());
        }
    }

    @Instead("java.lang.String")
    static String substring(String s, int from) {
        return s.substring(from, s.length());
    }

    @Before("java.lang.String")
    static void repeat(String s, int count) {
        if (count < 0) {
            throw new IllegalArgumentException("count is negative: " + count);
        }
    }

    @Before("java.lang.String")
    static void compareTo(String s, String other) {
        if (other == null) {
            throw new NullPointerException("Cannot read field \"value\" because \"anotherString\" is null");
        }
    }

    // ---- numbers

    private static NumberFormatException notNumber(String s, int radix) {
        return new NumberFormatException("For input string: \"" + s + "\"" + (radix == 10 ? "" : " under radix " + radix));
    }

    @Instead("java.lang.Integer")
    static int parseInt(String s, int radix) {
        return (int) whole(s, radix, Integer.MIN_VALUE);
    }

    @Instead("java.lang.Long")
    static long parseLong(String s, int radix) {
        return whole(s, radix, Long.MIN_VALUE);
    }

    /** Counts downwards, because there is one more negative number than there are positive ones. */
    private static long whole(String s, int radix, long smallest) {
        if (s == null) {
            throw new NumberFormatException("Cannot parse null string: null");
        }
        int at = 0;
        boolean minus = false;
        if (!s.isEmpty() && (s.charAt(0) == '-' || s.charAt(0) == '+')) {
            minus = s.charAt(0) == '-';
            at = 1;
        }
        if (at == s.length()) {
            throw notNumber(s, radix);
        }
        long limit = minus ? smallest : -(smallest + 1) * -1;
        long value = 0;
        for (; at < s.length(); at++) {
            char c = s.charAt(at);
            int digit = c >= '0' && c <= '9' ? c - '0' : c >= 'a' && c <= 'z' ? c - 'a' + 10 : c >= 'A' && c <= 'Z' ? c - 'A' + 10 : 99;
            if (digit >= radix || value < limit / radix || value * radix < limit + digit) {
                throw notNumber(s, radix);
            }
            value = value * radix - digit;
        }
        return minus ? value : -value;
    }

    /** Looks the text over first, so that what follows can only succeed. */
    @Before("java.lang.Double")
    static void parseDouble(String s) {
        decimal(s);
    }

    @Before("java.lang.Float")
    static void parseFloat(String s) {
        decimal(s);
    }

    private static void decimal(String all) {
        if (all == null) {
            throw new NullPointerException("Cannot invoke \"String.trim()\" because \"in\" is null");
        }
        String s = all.trim();
        if (s.isEmpty()) {
            throw new NumberFormatException("empty String");
        }
        int at = s.charAt(0) == '-' || s.charAt(0) == '+' ? 1 : 0;
        String rest = s.substring(at);
        if (rest.equals("NaN") || rest.equals("Infinity")) {
            return;
        }
        int digits = 0;
        boolean dot = false;
        for (; at < s.length(); at++) {
            char c = s.charAt(at);
            if (c == '.') {
                if (dot) {
                    throw new NumberFormatException("multiple points");
                }
                dot = true;
            } else if (c >= '0' && c <= '9') {
                digits++;
            } else {
                break;
            }
        }
        boolean fine = digits > 0;
        if (fine && at < s.length() && (s.charAt(at) == 'e' || s.charAt(at) == 'E')) {
            at++;
            if (at < s.length() && (s.charAt(at) == '-' || s.charAt(at) == '+')) {
                at++;
            }
            int from = at;
            while (at < s.length() && s.charAt(at) >= '0' && s.charAt(at) <= '9') {
                at++;
            }
            fine = at > from;
        }
        if (at < s.length() && "fFdD".indexOf(s.charAt(at)) >= 0) {
            at++;
        }
        if (!fine || at < s.length()) {
            throw notNumber(s, 10);
        }
    }

    @Instead("java.lang.Long")
    public static int hashCode(long v) {
        return (int) (v ^ (v >>> 32));
    }

    /** The library calls 0.0 and -0.0 the same. A JDK compares the bits. */
    @Instead("java.lang.Double")
    static boolean equals(Double a, Object b) {
        return b instanceof Double && Double.doubleToLongBits(a) == Double.doubleToLongBits((Double) b);
    }

    @Instead("java.lang.Float")
    static boolean equals(Float a, Object b) {
        return b instanceof Float && Float.floatToIntBits(a) == Float.floatToIntBits((Float) b);
    }

    /** Half goes up, also below zero: -2.5 becomes -2. */
    @Instead("java.lang.Math")
    static long round(double v) {
        double down = Math.floor(v);
        return (long) (v - down >= 0.5 ? down + 1 : down);
    }

    @Instead("java.lang.Math")
    static int round(float v) {
        double down = Math.floor(v);
        return (int) (v - down >= 0.5 ? down + 1 : down);
    }

    // The browser has these too, and knows them better: the logarithm of 1000 has to be 3, and
    // the library's own formula makes it 2.9999999999999996.

    @Instead("java.lang.Math")
    @Import(module = "teavmMath", name = "log10")
    static native double log10(double v);

    @Instead("java.lang.Math")
    @Import(module = "teavmMath", name = "cbrt")
    static native double cbrt(double v);

    @Instead("java.lang.Math")
    @Import(module = "teavmMath", name = "log1p")
    static native double log1p(double v);

    @Instead("java.lang.Math")
    @Import(module = "teavmMath", name = "expm1")
    static native double expm1(double v);

    @Instead("java.lang.Math")
    @Import(module = "teavmMath", name = "sinh")
    static native double sinh(double v);

    @Instead("java.lang.Math")
    @Import(module = "teavmMath", name = "cosh")
    static native double cosh(double v);

    @Instead("java.lang.Math")
    @Import(module = "teavmMath", name = "tanh")
    static native double tanh(double v);

    @Instead("java.lang.Math")
    static double toRadians(double degrees) {
        return degrees * 0.017453292519943295;
    }

    /** Half goes to the even neighbour: 0.5 becomes 0 and 1.5 becomes 2. */
    @Instead("java.lang.Math")
    static double rint(double v) {
        double down = Math.floor(v);
        double rest = v - down;
        return Math.copySign(rest > 0.5 || rest == 0.5 && Rt.rem(down, 2.0) != 0 ? down + 1 : down, v);
    }

    /** The distance to the next number. */
    @Instead("java.lang.Math")
    static double ulp(double v) {
        double a = Math.abs(v);
        return a == Double.MAX_VALUE ? a - Math.nextDown(a) : Double.isInfinite(a) ? a : Math.nextUp(a) - a;
    }

    /** What is left when the nearest whole number of times is taken away, so it can be below zero. */
    @Instead("java.lang.Math")
    static double IEEEremainder(double v, double by) {
        double b = Math.abs(by);
        double rest = Double.isInfinite(b) ? Math.abs(v) : Rt.rem(Math.abs(v), b * 2);
        if (rest * 2 > b) {
            rest -= b;
            if (rest * 2 >= b) {
                rest -= b;
            }
        }
        return v < 0 ? -rest : rest;
    }

    private static int narrow(long v) {
        if (v != (int) v) {
            throw new ArithmeticException("integer overflow");
        }
        return (int) v;
    }

    private static long fits(boolean yes, long v) {
        if (!yes) {
            throw new ArithmeticException("long overflow");
        }
        return v;
    }

    @Instead("java.lang.Math")
    static int addExact(int a, int b) {
        return narrow((long) a + b);
    }

    @Instead("java.lang.Math")
    static int subtractExact(int a, int b) {
        return narrow((long) a - b);
    }

    @Instead("java.lang.Math")
    static int multiplyExact(int a, int b) {
        return narrow((long) a * b);
    }

    @Instead("java.lang.Math")
    static int incrementExact(int a) {
        return narrow(a + 1L);
    }

    @Instead("java.lang.Math")
    static int decrementExact(int a) {
        return narrow(a - 1L);
    }

    @Instead("java.lang.Math")
    static int negateExact(int a) {
        return narrow(-(long) a);
    }

    @Instead("java.lang.Math")
    static int toIntExact(long v) {
        return narrow(v);
    }

    @Instead("java.lang.Math")
    static long addExact(long a, long b) {
        long r = a + b;
        return fits(((a ^ r) & (b ^ r)) >= 0, r);
    }

    @Instead("java.lang.Math")
    static long subtractExact(long a, long b) {
        long r = a - b;
        return fits(((a ^ b) & (a ^ r)) >= 0, r);
    }

    @Instead("java.lang.Math")
    static long multiplyExact(long a, long b) {
        long r = a * b;
        return fits(a == 0 || r / a == b && !(a == -1 && b == Long.MIN_VALUE), r);
    }

    // ---- names

    @Instead("java.lang.Enum")
    static Enum<?> valueOf(Class<?> type, String name) {
        if (name == null) {
            throw new NullPointerException("Name is null");
        }
        for (Object one : type.getEnumConstants()) {
            if (((Enum<?>) one).name().equals(name)) {
                return (Enum<?>) one;
            }
        }
        throw new IllegalArgumentException("No enum constant " + spoken(type.getName()) + "." + name);
    }

    /** The name with points, or null: a JDK has none for a type that is declared inside a method. */
    private static String spoken(String name) {
        for (int i = 1; i < name.length(); i++) {
            if (name.charAt(i - 1) == '$' && name.charAt(i) >= '0' && name.charAt(i) <= '9') {
                return null;
            }
        }
        return name.replace('$', '.');
    }

    // ---- order

    @Before("java.util.Comparator$NaturalOrder")
    static void compare(Object order, Object a, Object b) {
        Rt.need(a);
    }

    // ---- lists

    @Instead("java.util.ArrayList")
    static void checkIndex(ArrayList<?> list, int i) {
        listIndex(i, list.size());
    }

    private static void listIndex(int i, int size) {
        if (i < 0 || i >= size) {
            throw new IndexOutOfBoundsException("Index " + i + " out of bounds for length " + size);
        }
    }

    private static void place(int i, int size) {
        if (i < 0 || i > size) {
            throw new IndexOutOfBoundsException("Index: " + i + ", Size: " + size);
        }
    }

    private static void arrayIndex(int i, int size) {
        if (i < 0 || i >= size) {
            throw new ArrayIndexOutOfBoundsException("Index " + i + " out of bounds for length " + size);
        }
    }

    @Instead("java.util.ArrayList")
    static void checkIndexForAdd(ArrayList<?> list, int i) {
        place(i, list.size());
    }

    @Before(value = "java.util.ArrayList", method = "<init>")
    static void arrayList(int capacity) {
        if (capacity < 0) {
            throw new IllegalArgumentException("Illegal Capacity: " + capacity);
        }
    }

    @Before("java.util.AbstractList")
    static void subList(List<?> list, int from, int to) {
        if (from < 0) {
            throw new IndexOutOfBoundsException("fromIndex = " + from);
        }
        if (to > list.size()) {
            throw new IndexOutOfBoundsException("toIndex = " + to);
        }
        if (from > to) {
            throw new IllegalArgumentException("fromIndex(" + from + ") > toIndex(" + to + ")");
        }
    }

    /** LinkedList's get, set, add and remove by number all come through here. */
    @Before("java.util.LinkedList")
    static void listIterator(List<?> list, int i) {
        place(i, list.size());
    }

    @Before("java.util.AbstractSequentialList")
    static void get(List<?> list, int i) {
        if (i == list.size()) {
            throw new IndexOutOfBoundsException("Index: " + i + ", Size: " + i);
        }
    }

    @Before(value = "java.util.AbstractSequentialList", method = "remove")
    static void removeAt(List<?> list, int i) {
        get(list, i);
    }

    @Before(value = "java.util.AbstractSequentialList", method = "set")
    static void setAt(List<?> list, int i, Object element) {
        get(list, i);
    }

    @Before(value = "java.util.Arrays$ArrayAsList", method = "get")
    static void asListGet(List<?> list, int i) {
        arrayIndex(i, list.size());
    }

    @Before(value = "java.util.Arrays$ArrayAsList", method = "set")
    static void asListSet(List<?> list, int i, Object element) {
        arrayIndex(i, list.size());
    }

    /** List.of and Stream.toList. A JDK keeps one or two elements without an array, with words of its own. */
    @Before(value = "java.util.TemplateCollections$ImmutableArrayList", method = "get")
    static void fixedGet(List<?> list, int i) {
        if (list.isEmpty() || list.size() > 2) {
            arrayIndex(i, list.size());
        } else {
            smallGet(list, i);
        }
    }

    @Before(value = "java.util.TemplateCollections$SingleElementList", method = "get")
    static void oneGet(List<?> list, int i) {
        smallGet(list, i);
    }

    @Before(value = "java.util.TemplateCollections$TwoElementsList", method = "get")
    static void twoGet(List<?> list, int i) {
        smallGet(list, i);
    }

    private static void smallGet(List<?> list, int i) {
        if (i < 0 || i >= list.size()) {
            throw new IndexOutOfBoundsException("Index: " + i + " Size: " + list.size());
        }
    }

    @Before("java.util.Collections")
    static void max(Collection<?> c) {
        some(c);
    }

    @Before("java.util.Collections")
    static void max(Collection<?> c, Comparator<?> by) {
        some(c);
    }

    @Before("java.util.Collections")
    static void min(Collection<?> c) {
        some(c);
    }

    @Before("java.util.Collections")
    static void min(Collection<?> c, Comparator<?> by) {
        some(c);
    }

    private static void some(Collection<?> c) {
        if (c.isEmpty()) {
            throw new NoSuchElementException();
        }
    }

    // ---- arrays: without these the program would stop where no catch can see it

    private static void part(int from, int to, int length) {
        if (from > to) {
            throw new IllegalArgumentException(from + " > " + to);
        }
        if (from < 0 || from > length) {
            throw new ArrayIndexOutOfBoundsException("Array index out of range: " + from);
        }
    }

    @Before("java.util.Arrays")
    static void copyOfRange(int[] a, int from, int to) {
        part(from, to, a.length);
    }

    @Before("java.util.Arrays")
    static void copyOfRange(long[] a, int from, int to) {
        part(from, to, a.length);
    }

    @Before("java.util.Arrays")
    static void copyOfRange(double[] a, int from, int to) {
        part(from, to, a.length);
    }

    @Before("java.util.Arrays")
    static void copyOfRange(char[] a, int from, int to) {
        part(from, to, a.length);
    }

    @Before("java.util.Arrays")
    static void copyOfRange(boolean[] a, int from, int to) {
        part(from, to, a.length);
    }

    @Before("java.util.Arrays")
    static void copyOfRange(Object[] a, int from, int to) {
        part(from, to, a.length);
    }

    private static void copy(int length) {
        if (length < 0) {
            throw new NegativeArraySizeException(String.valueOf(length));
        }
    }

    @Before("java.util.Arrays")
    static void copyOf(int[] a, int length) {
        copy(length);
    }

    @Before("java.util.Arrays")
    static void copyOf(double[] a, int length) {
        copy(length);
    }

    @Before("java.util.Arrays")
    static void copyOf(Object[] a, int length) {
        copy(length);
    }

    // ---- Objects and Optional

    @Instead("java.util.Objects")
    static Object requireNonNull(Object o) {
        if (o == null) {
            throw new NullPointerException();
        }
        return o;
    }

    @Before(value = "java.util.Objects", method = "checkIndex")
    static void objectsIndex(int i, int length) {
        listIndex(i, length);
    }

    private static void present(boolean yes) {
        if (!yes) {
            throw new NoSuchElementException("No value present");
        }
    }

    @Before("java.util.Optional")
    static void get(Optional<?> o) {
        present(o.isPresent());
    }

    @Before("java.util.Optional")
    static void orElseThrow(Optional<?> o) {
        present(o.isPresent());
    }

    @Before("java.util.OptionalInt")
    static void getAsInt(OptionalInt o) {
        present(o.isPresent());
    }

    @Before("java.util.OptionalInt")
    static void orElseThrow(OptionalInt o) {
        present(o.isPresent());
    }

    @Before("java.util.OptionalLong")
    static void getAsLong(OptionalLong o) {
        present(o.isPresent());
    }

    @Before("java.util.OptionalLong")
    static void orElseThrow(OptionalLong o) {
        present(o.isPresent());
    }

    @Before("java.util.OptionalDouble")
    static void getAsDouble(OptionalDouble o) {
        present(o.isPresent());
    }

    @Before("java.util.OptionalDouble")
    static void orElseThrow(OptionalDouble o) {
        present(o.isPresent());
    }

    @Instead("java.util.Optional")
    static String toString(Optional<?> o) {
        return o.isPresent() ? "Optional[" + o.get() + "]" : "Optional.empty";
    }

    @Instead("java.util.OptionalInt")
    static String toString(OptionalInt o) {
        return o.isPresent() ? "OptionalInt[" + o.getAsInt() + "]" : "OptionalInt.empty";
    }

    @Instead("java.util.OptionalLong")
    static String toString(OptionalLong o) {
        return o.isPresent() ? "OptionalLong[" + o.getAsLong() + "]" : "OptionalLong.empty";
    }

    @Instead("java.util.OptionalDouble")
    static String toString(OptionalDouble o) {
        return o.isPresent() ? "OptionalDouble[" + o.getAsDouble() + "]" : "OptionalDouble.empty";
    }

    // ---- streams

    @Instead("java.util.IntSummaryStatistics")
    static String toString(IntSummaryStatistics s) {
        return String.format("IntSummaryStatistics{count=%d, sum=%d, min=%d, average=%f, max=%d}",
            s.getCount(), s.getSum(), s.getMin(), s.getAverage(), s.getMax());
    }

    @Instead("java.util.LongSummaryStatistics")
    static String toString(LongSummaryStatistics s) {
        return String.format("LongSummaryStatistics{count=%d, sum=%d, min=%d, average=%f, max=%d}",
            s.getCount(), s.getSum(), s.getMin(), s.getAverage(), s.getMax());
    }

    @Instead("java.util.DoubleSummaryStatistics")
    static String toString(DoubleSummaryStatistics s) {
        return String.format("DoubleSummaryStatistics{count=%d, sum=%f, min=%f, average=%f, max=%f}",
            s.getCount(), s.getSum(), s.getMin(), s.getAverage(), s.getMax());
    }

    @Instead("java.util.stream.Collectors")
    static <T, K, U> Collector<T, ?, Map<K, U>> toMap(Function<? super T, ? extends K> key, Function<? super T, ? extends U> value) {
        return Collector.of(HashMap::new, (map, t) -> {
            K k = key.apply(t);
            U u = Objects.requireNonNull(value.apply(t));
            U old = map.putIfAbsent(k, u);
            if (old != null) {
                throw new IllegalStateException("Duplicate key " + k + " (attempted merging values " + old + " and " + u + ")");
            }
        }, (a, b) -> {
            a.putAll(b);
            return a;
        });
    }

    // ---- what the compiler's list of methods leaves out

    /** Without it, print(0.1f) would find print(double) and show 0.10000000149011612. */
    @Instead("java.io.PrintStream")
    public static void print(PrintStream out, float v) {
        out.print(String.valueOf(v));
    }

    @Instead("java.io.PrintStream")
    public static void print(PrintStream out, boolean v) {
        out.print(String.valueOf(v));
    }

    @Instead("java.io.PrintStream")
    public static void println(PrintStream out, char[] v) {
        out.println(String.valueOf(v));
    }

    @Instead("java.lang.Character")
    public static String toString(int codePoint) {
        return new String(Character.toChars(codePoint));
    }

    @Instead("java.lang.System")
    public static void exit(int status) {
        Rt.exit();
    }

    // ---- mistakes

    /** The place of a line that nobody numbered. */
    @Instead("java.lang.StackTraceElement")
    static String toString(StackTraceElement e) {
        String line = e.getLineNumber() < 0 ? "" : ":" + e.getLineNumber();
        return e.getClassName() + "." + e.getMethodName() + "(" + e.getFileName() + line + ")";
    }

    @Instead("java.util.IllegalFormatConversionException")
    static String getMessage(IllegalFormatConversionException e) {
        return e.getConversion() + " != " + e.getArgumentClass().getName();
    }

    @Instead("java.util.UnknownFormatConversionException")
    static String getMessage(UnknownFormatConversionException e) {
        return "Conversion = '" + e.getConversion() + "'";
    }

    @Instead("java.util.MissingFormatWidthException")
    static String getMessage(MissingFormatWidthException e) {
        return e.getFormatSpecifier();
    }

    @Instead("java.util.IllegalFormatPrecisionException")
    static String getMessage(IllegalFormatPrecisionException e) {
        return String.valueOf(e.getPrecision());
    }

    @Instead("java.util.IllegalFormatFlagsException")
    static String getMessage(IllegalFormatFlagsException e) {
        return "Flags = '" + e.getFlags() + "'";
    }

    @Instead("java.util.DuplicateFormatFlagsException")
    static String getMessage(DuplicateFormatFlagsException e) {
        return "Flags = '" + e.getFlags() + "'";
    }

    @Instead("java.util.FormatFlagsConversionMismatchException")
    static String getMessage(FormatFlagsConversionMismatchException e) {
        return "Conversion = " + e.getConversion() + ", Flags = " + e.getFlags();
    }
}
