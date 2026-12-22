package org.teavm.classlib.java.util;

import java.io.Closeable;
import java.io.Flushable;
import java.io.IOException;
import java.io.OutputStream;
import java.io.OutputStreamWriter;
import java.io.PrintStream;
import java.io.UnsupportedEncodingException;
import java.math.BigDecimal;
import java.math.BigInteger;
import java.math.RoundingMode;
import java.util.DuplicateFormatFlagsException;
import java.util.FormatFlagsConversionMismatchException;
import java.util.FormatterClosedException;
import java.util.IllegalFormatConversionException;
import java.util.IllegalFormatFlagsException;
import java.util.IllegalFormatPrecisionException;
import java.util.Locale;
import java.util.MissingFormatWidthException;
import java.util.UnknownFormatConversionException;
import unlit.Digits;

/**
 * Behind String.format and printf. The library's own uses regular expressions and the
 * number formats of every country, which makes a program four times as large and slower to
 * build. This one reads the format letter by letter, rounds the way a JDK does (half up,
 * on the digits that println would show) and knows the marks between digits for the
 * languages in MARKS. Dates (%t) are not supported.
 */
public final class TFormatter implements Closeable, Flushable {
    private Locale locale;
    private Appendable out;
    private IOException ioException;
    private boolean closed;

    // The piece between % and the letter.
    private String format;
    private int at;
    private String flags;
    private int width;
    private int precision;
    private char letter;
    private boolean upper;
    private String piece;

    public TFormatter() {
        this(new StringBuilder(), Locale.getDefault());
    }

    public TFormatter(Appendable out) {
        this(out, Locale.getDefault());
    }

    public TFormatter(Locale locale) {
        this(new StringBuilder(), locale);
    }

    public TFormatter(Appendable out, Locale locale) {
        this.out = out == null ? new StringBuilder() : out;
        this.locale = locale;
    }

    public TFormatter(PrintStream out) {
        this((Appendable) TObjects.requireNonNull(out), Locale.getDefault());
    }

    public TFormatter(OutputStream out) {
        this(new OutputStreamWriter(out), Locale.getDefault());
    }

    public TFormatter(OutputStream out, String charset) throws UnsupportedEncodingException {
        this(new OutputStreamWriter(out, charset), Locale.getDefault());
    }

    public TFormatter(OutputStream out, String charset, Locale locale) throws UnsupportedEncodingException {
        this(new OutputStreamWriter(out, charset), locale);
    }

    private void open() {
        if (closed) {
            throw new FormatterClosedException();
        }
    }

    public Locale locale() {
        open();
        return locale;
    }

    public Appendable out() {
        open();
        return out;
    }

    public IOException ioException() {
        return ioException;
    }

    @Override
    public String toString() {
        open();
        return out.toString();
    }

    @Override
    public void flush() {
        open();
        if (out instanceof Flushable) {
            try {
                ((Flushable) out).flush();
            } catch (IOException e) {
                ioException = e;
            }
        }
    }

    @Override
    public void close() {
        if (!closed) {
            if (out instanceof Closeable) {
                try {
                    ((Closeable) out).close();
                } catch (IOException e) {
                    ioException = e;
                }
            }
            closed = true;
        }
    }

    public TFormatter format(String format, Object... args) {
        return format(locale, format, args);
    }

    public TFormatter format(Locale locale, String format, Object... args) {
        open();
        this.format = format;
        // A JDK reads the whole format before it writes, so a wrong letter anywhere stops the
        // whole line. A value that does not fit is only noticed when its turn comes: what
        // stands before it is written.
        for (at = 0; next(null);) {
            read();
        }
        StringBuilder text = new StringBuilder();
        try {
            int turn = 0;
            int last = -1;
            for (at = 0; next(text);) {
                int which = read();
                if (letter == '%' || letter == 'n') {
                    pad(text, letter == 'n' ? "\n" : "%");
                    continue;
                }
                last = which < 0 ? last : which > 0 ? which - 1 : turn++;
                if (last < 0 || args != null && last >= args.length) {
                    throw new TMissingFormatArgumentException(piece);
                }
                write(text, args == null ? null : args[last], Digits.marks(locale));
            }
        } finally {
            try {
                out.append(text);
            } catch (IOException e) {
                ioException = e;
            }
        }
        return this;
    }

    /** Goes past the next % and copies what stands before it. False when there is none left. */
    private boolean next(StringBuilder text) {
        int percent = format.indexOf('%', at);
        int end = percent < 0 ? format.length() : percent;
        if (text != null) {
            text.append(format, at, end);
        }
        at = percent + 1;
        return percent >= 0;
    }

    private int number() {
        int from = at;
        int value = 0;
        while (at < format.length() && format.charAt(at) >= '0' && format.charAt(at) <= '9') {
            value = value * 10 + format.charAt(at++) - '0';
        }
        return at == from ? -1 : value;
    }

    /** Nothing a JDK would take for a specifier: it names the first letter after the %. */
    private UnknownFormatConversionException unknown(int percent) {
        return new UnknownFormatConversionException(percent + 1 < format.length() ? format.substring(percent + 1, percent + 2) : "%");
    }

    /** Reads one specifier and checks it. Gives the number before $, -1 for "the same one again", 0 for the next one. */
    private int read() {
        int percent = at - 1;
        int which = 0;
        int number = now() == '0' ? -1 : number();
        if (number > 0 && now() == '$') {
            which = number;
            number = -1;
            at++;
        }
        flags = "";
        while (number < 0 && "-#+ 0,(<".indexOf(now()) >= 0) {
            String flag = format.substring(at, ++at);
            if (flags.contains(flag)) {
                throw new DuplicateFormatFlagsException(flag);
            }
            flags += flag;
        }
        if (flag('<')) {
            which = -1;
        }
        width = number < 0 ? number() : number;
        precision = -1;
        if (now() == '.') {
            at++;
            precision = number();
            if (precision < 0) {
                throw unknown(percent);
            }
        }
        letter = now();
        if (letter != '%' && !(letter >= 'a' && letter <= 'z' || letter >= 'A' && letter <= 'Z')) {
            throw unknown(percent);
        }
        at++;
        piece = format.substring(percent, at);
        upper = "BHSCXEG".indexOf(letter) >= 0;
        if (upper) {
            letter += 'a' - 'A';
        }
        if ("bhscdoxefgn%".indexOf(letter) < 0) {
            throw new UnknownFormatConversionException(String.valueOf(letter));
        }
        checkFlags();
        return which;
    }

    /** The letter to be read next. */
    private char now() {
        return at < format.length() ? format.charAt(at) : '\0';
    }

    private boolean flag(char c) {
        return flags.indexOf(c) >= 0;
    }

    /** The flag may not be used with this letter. */
    private void refuse(String some) {
        for (int i = 0; i < some.length(); i++) {
            if (flag(some.charAt(i))) {
                throw new FormatFlagsConversionMismatchException(some.substring(i, i + 1), letter);
            }
        }
    }

    private void checkFlags() {
        boolean fraction = "efg".indexOf(letter) >= 0;
        if (letter == 'n' && width >= 0) {
            throw new TIllegalFormatWidthException(width);
        }
        if (precision >= 0 && !fraction && "sbh".indexOf(letter) < 0) {
            throw new IllegalFormatPrecisionException(precision);
        }
        if (width < 0 && (flag('-') || flag('0') && "doxefg".indexOf(letter) >= 0)) {
            throw new MissingFormatWidthException(piece);
        }
        if ((letter == '%' || letter == 'n') && !flags.isEmpty() && !flags.equals("-") || flag('+') && flag(' ') || flag('-') && flag('0')) {
            throw new IllegalFormatFlagsException(flags);
        }
        switch (letter) {
            case 'b':
            case 'h':
            case 'c':
                refuse("#+ 0,(");
                break;
            case 's':
                refuse("+ 0,(");
                break;
            case 'd':
            case 'g':
                refuse("#");
                break;
            case 'x':
            case 'o':
            case 'e':
                refuse(",");
                break;
            default:
        }
    }

    private void pad(StringBuilder text, String s) {
        int missing = width - s.length();
        if (!flag('-')) {
            blanks(text, missing);
        }
        text.append(s);
        if (flag('-')) {
            blanks(text, missing);
        }
    }

    private static void blanks(StringBuilder text, int n) {
        for (; n > 0; n--) {
            text.append(' ');
        }
    }

    private IllegalFormatConversionException wrong(Object value) {
        return new IllegalFormatConversionException(letter, value.getClass());
    }

    private void write(StringBuilder text, Object value, String marks) {
        String s;
        switch (letter) {
            case 'b':
                s = value instanceof Boolean ? value.toString() : String.valueOf(value != null);
                break;
            case 'h':
                s = value == null ? "null" : Integer.toHexString(value.hashCode());
                break;
            case 's':
                if (flag('#')) {
                    throw new FormatFlagsConversionMismatchException("#", 's');
                }
                s = String.valueOf(value);
                break;
            default:
                if (value == null) {
                    s = "null";
                } else if (letter == 'c') {
                    s = letter(value);
                } else {
                    s = number(value, marks);
                }
        }
        if ((letter == 'b' || letter == 'h' || letter == 's' || value == null) && precision >= 0 && precision < s.length()) {
            s = s.substring(0, precision);
        }
        pad(text, upper ? s.toUpperCase() : s);
    }

    private String letter(Object value) {
        if (value instanceof Character) {
            return value.toString();
        }
        if (value instanceof Integer || value instanceof Short || value instanceof Byte) {
            return new String(Character.toChars(((Number) value).intValue()));
        }
        throw wrong(value);
    }

    private String number(Object value, String marks) {
        boolean minus;
        String digits;
        boolean plain = letter == 'x' || letter == 'o';
        if (letter == 'd' || plain) {
            if (value instanceof BigInteger) {
                digits = ((BigInteger) value).toString(letter == 'd' ? 10 : letter == 'x' ? 16 : 8);
                plain = false;
            } else if (value instanceof Long) {
                long v = (Long) value;
                digits = letter == 'd' ? Long.toString(v) : letter == 'x' ? Long.toHexString(v) : Long.toOctalString(v);
            } else if (value instanceof Integer || value instanceof Short || value instanceof Byte) {
                int v = ((Number) value).intValue();
                if (plain && v < 0 && !(value instanceof Integer)) {
                    v &= value instanceof Byte ? 0xff : 0xffff;
                }
                digits = letter == 'd' ? Integer.toString(v) : letter == 'x' ? Integer.toHexString(v) : Integer.toOctalString(v);
            } else {
                throw wrong(value);
            }
            if (plain) {
                refuse("( +");
            }
            minus = digits.charAt(0) == '-';
            digits = minus ? digits.substring(1) : digits;
            if (flag('#')) {
                digits = (letter == 'x' ? "0x" : "0") + digits;
            }
        } else if (value instanceof BigDecimal) {
            BigDecimal v = (BigDecimal) value;
            minus = v.signum() < 0;
            digits = v.abs().setScale(precision < 0 ? 6 : precision, RoundingMode.HALF_UP).toPlainString();
        } else if (value instanceof Double || value instanceof Float) {
            double v = ((Number) value).doubleValue();
            minus = v < 0 || v == 0 && 1 / v < 0;
            if (v != v || v == Double.POSITIVE_INFINITY || v == Double.NEGATIVE_INFINITY) {
                String word = v != v ? "NaN" : "Infinity";
                return minus ? flag('(') ? "(" + word + ")" : "-" + word : v != v ? word : flag('+') ? "+" + word : flag(' ') ? " " + word : word;
            }
            digits = Digits.rounded(Math.abs(v), letter, precision < 0 ? 6 : precision, flag('#'));
        } else {
            throw wrong(value);
        }
        if (!plain) {
            digits = mark(digits, marks);
        }
        String before = minus ? flag('(') ? "(" : "-" : flag('+') ? "+" : flag(' ') ? " " : "";
        String after = minus && flag('(') ? ")" : "";
        if (flag('0')) {
            StringBuilder zeros = new StringBuilder(before);
            int prefix = flag('#') && letter == 'x' ? 2 : 0;
            zeros.append(digits, 0, prefix);
            for (int n = width - before.length() - digits.length() - after.length(); n > 0; n--) {
                zeros.append('0');
            }
            return zeros.append(digits, prefix, digits.length()).append(after).toString();
        }
        return before + digits + after;
    }

    /** Puts the marks of a language in: the one before the fraction, and with "," the ones between thousands. */
    private String mark(String digits, String marks) {
        int whole = 0;
        while (whole < digits.length() && digits.charAt(whole) >= '0' && digits.charAt(whole) <= '9') {
            whole++;
        }
        StringBuilder s = new StringBuilder();
        for (int i = 0; i < whole; i++) {
            if (flag(',') && i > 0 && (whole - i) % 3 == 0) {
                s.append(marks.charAt(0));
            }
            s.append(digits.charAt(i));
        }
        for (int i = whole; i < digits.length(); i++) {
            s.append(digits.charAt(i) == '.' ? marks.charAt(1) : digits.charAt(i));
        }
        return s.toString();
    }
}
