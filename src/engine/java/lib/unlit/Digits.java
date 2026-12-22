package unlit;

import java.util.Locale;
import org.teavm.interop.Import;

/**
 * Decimal numbers as text. The browser knows the shortest digits that give the same number
 * back, and those are the digits a JDK prints (since version 19), so it is asked for them.
 * Where the point goes and when an E appears is Java's own business, and done here.
 */
public final class Digits {
    /** The place of the first digit that was read last: 2 for hundreds, -1 for tenths. */
    private static int power;

    private Digits() {
    }

    /** Looks up the digits of a positive number, and gives the place of the first one. */
    @Import(module = "unlit", name = "digits")
    private static native int digits(double v, boolean single);

    /** One of those digits as a letter, or -1 after the last. */
    @Import(module = "unlit", name = "digit")
    private static native int digit(int i);

    private static StringBuilder read(double v, boolean single) {
        power = digits(v, single);
        StringBuilder b = new StringBuilder();
        for (int c = digit(0); c >= 0; c = digit(b.length())) {
            b.append((char) c);
        }
        return b;
    }

    /** What println shows. `single` is for a float. */
    public static String text(double v, boolean single) {
        if (v != v) {
            return "NaN";
        }
        if (v < 0 || v == 0 && 1 / v < 0) {
            return "-" + text(-v, single);
        }
        if (v == 0) {
            return "0.0";
        }
        if (v == Double.POSITIVE_INFINITY) {
            return "Infinity";
        }
        StringBuilder b = read(v, single);
        if (power >= -3 && power < 7) {
            return plain(b, Math.max(1, b.length() - power - 1), false).toString();
        }
        int e = power;
        power = 0;
        return plain(b, Math.max(1, b.length() - 1), false).append('E').append(e).toString();
    }

    /** Writes the digits with so many places after the point. */
    private static StringBuilder plain(StringBuilder b, int places, boolean point) {
        StringBuilder s = new StringBuilder();
        for (int place = Math.max(power, 0); place >= -places; place--) {
            if (place == -1) {
                s.append('.');
            }
            int i = power - place;
            s.append(i >= 0 && i < b.length() ? b.charAt(i) : '0');
        }
        return places == 0 && point ? s.append('.') : s;
    }

    /** Keeps only the first digits and rounds half up. */
    private static void cut(StringBuilder b, int keep) {
        if (keep >= b.length()) {
            return;
        }
        boolean up = keep >= 0 && b.charAt(keep) >= '5';
        b.setLength(Math.max(keep, 0));
        if (up) {
            int i = keep - 1;
            while (i >= 0 && b.charAt(i) == '9') {
                b.setLength(i--);
            }
            if (i >= 0) {
                b.setCharAt(i, (char) (b.charAt(i) + 1));
            } else {
                b.append('1');
                power++;
            }
        } else if (keep <= 0) {
            b.append('0');
            power = 0;
        }
    }

    /** What %f, %e and %g show of a number that is not negative. `point` is their # flag. */
    public static String rounded(double v, char letter, int precision, boolean point) {
        StringBuilder b;
        if (v == 0) {
            b = new StringBuilder("0");
            power = 0;
        } else {
            b = read(v, false);
        }
        boolean e = letter == 'e';
        int places = precision;
        if (letter == 'g') {
            int all = Math.max(precision, 1);
            cut(b, all);
            e = power < -4 || power >= all;
            places = e ? all - 1 : all - 1 - power;
        }
        if (!e) {
            cut(b, power + 1 + places);
            return plain(b, places, point).toString();
        }
        cut(b, places + 1);
        int p = power;
        power = 0;
        StringBuilder s = plain(b, places, point).append(p < 0 ? "e-" : "e+");
        if (Math.abs(p) < 10) {
            s.append('0');
        }
        return s.append(Math.abs(p)).toString();
    }

    /** What a language puts between thousands, and what before the fraction. */
    public static String marks(Locale locale) {
        switch (locale == null ? "" : locale.getLanguage()) {
            case "de":
            case "es":
            case "it":
            case "nl":
            case "pt":
            case "tr":
            case "id":
            case "da":
            case "el":
                return ".,";
            case "fr":
                return "\u202f,";
            case "cs":
            case "fi":
            case "nb":
            case "no":
            case "pl":
            case "ru":
            case "sv":
            case "uk":
                return "\u00a0,";
            default:
                return ",.";
        }
    }
}
