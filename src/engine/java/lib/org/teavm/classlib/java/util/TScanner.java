package org.teavm.classlib.java.util;

import java.io.Closeable;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.Reader;
import java.math.BigDecimal;
import java.math.BigInteger;
import java.nio.CharBuffer;
import java.nio.charset.Charset;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.InputMismatchException;
import java.util.List;
import java.util.Locale;
import java.util.regex.MatchResult;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Stream;
import unlit.Digits;

/**
 * Scanner without regular expressions, as long as nobody asks for one: words between
 * blanks, lines and numbers are found letter by letter. That makes a program a quarter of
 * the size and quicker to build. Patterns join in with useDelimiter, findInLine and the
 * other methods that take one.
 *
 * It reads its source to the end the first time it needs something. That is also what a
 * JDK's Scanner does with input that is all there from the start.
 */
public final class TScanner implements TIterator<String>, Closeable {
    private Reader source;
    private final Closeable toClose;
    private String text = "";
    /** everything before this has been handed out */
    private int at;
    /** where the next word starts and ends, once word() has found it */
    private int from;
    private int to;
    private boolean closed;
    /** null for blanks */
    private Pattern delimiter;
    private Locale locale = Locale.getDefault();
    private int radix = 10;
    private IOException ioException;
    private MatchResult match;

    private TScanner(Reader source, Closeable toClose) {
        this.source = source;
        this.toClose = toClose;
    }

    public TScanner(String source) {
        this((Reader) null, (Closeable) null);
        text = source;
    }

    public TScanner(Readable source) {
        this(source instanceof Reader ? (Reader) source : new Plain(source), source instanceof Closeable ? (Closeable) source : null);
    }

    public TScanner(InputStream source) {
        this(new InputStreamReader(source), source);
    }

    public TScanner(InputStream source, String charset) {
        this(source, Charset.forName(charset));
    }

    public TScanner(InputStream source, Charset charset) {
        this(new InputStreamReader(source, charset), source);
    }

    public TScanner(File source) throws FileNotFoundException {
        this(new FileInputStream(source));
    }

    public TScanner(File source, String charset) throws FileNotFoundException {
        this(new FileInputStream(source), charset);
    }

    public TScanner(File source, Charset charset) throws IOException {
        this(new FileInputStream(source), charset);
    }

    public TScanner(Path source) throws IOException {
        this(Files.newInputStream(source));
    }

    public TScanner(Path source, String charset) throws IOException {
        this(Files.newInputStream(source), charset);
    }

    public TScanner(Path source, Charset charset) throws IOException {
        this(Files.newInputStream(source), charset);
    }

    /** Something that can only be read through a buffer. */
    private static final class Plain extends Reader {
        private final Readable source;

        Plain(Readable source) {
            this.source = source;
        }

        @Override
        public int read(char[] into, int offset, int length) throws IOException {
            return source.read(CharBuffer.wrap(into, offset, length));
        }

        @Override
        public void close() {
        }
    }

    private void open() {
        if (closed) {
            throw new IllegalStateException("Scanner closed");
        }
        if (source != null) {
            StringBuilder all = new StringBuilder();
            char[] some = new char[1024];
            try {
                for (int n = source.read(some, 0, some.length); n >= 0; n = source.read(some, 0, some.length)) {
                    all.append(some, 0, n);
                }
            } catch (IOException e) {
                ioException = e;
            }
            source = null;
            text = all.toString();
        }
    }

    @Override
    public void close() {
        if (!closed) {
            closed = true;
            if (toClose != null) {
                try {
                    toClose.close();
                } catch (IOException e) {
                    ioException = e;
                }
            }
        }
    }

    public IOException ioException() {
        return ioException;
    }

    // ---- words

    /** What Character.isWhitespace says, without the table of all letters it looks in. */
    private static boolean blank(char c) {
        return c == ' ' || c >= 9 && c <= 13 || c >= 28 && c <= 31
            || c >= 0x1680 && (c == 0x1680 || c >= 0x2000 && c <= 0x200a && c != 0x2007 || c == 0x2028 || c == 0x2029 || c == 0x205f || c == 0x3000);
    }

    /** Finds the next word. False when only delimiters are left. */
    private boolean word() {
        open();
        int end = text.length();
        from = at;
        if (delimiter == null) {
            while (from < end && blank(text.charAt(from))) {
                from++;
            }
            to = from;
            while (to < end && !blank(text.charAt(to))) {
                to++;
            }
            return from < end;
        }
        Matcher m = delimiter.matcher(text);
        if (m.region(at, end).lookingAt()) {
            from = m.end();
        }
        if (from == end) {
            return false;
        }
        boolean more = m.region(from, end).find();
        // A delimiter of no length, such as "", parts the letters. It cannot stand before the first.
        if (more && m.end() == from) {
            more = m.find();
        }
        to = more ? m.start() : end;
        return true;
    }

    /** The next word, which stays where it is. */
    private String peek() {
        if (!word()) {
            throw new TNoSuchElementException();
        }
        return text.substring(from, to);
    }

    @Override
    public boolean hasNext() {
        return word();
    }

    @Override
    public String next() {
        String word = peek();
        at = to;
        return word;
    }

    @Override
    public void remove() {
        throw new UnsupportedOperationException();
    }

    // ---- lines

    private static boolean ends(char c) {
        return c == '\n' || c == '\r' || c == 0x2028 || c == 0x2029 || c == 0x85;
    }

    private int lineEnd() {
        int end = at;
        while (end < text.length() && !ends(text.charAt(end))) {
            end++;
        }
        return end;
    }

    public boolean hasNextLine() {
        open();
        return at < text.length();
    }

    public String nextLine() {
        if (!hasNextLine()) {
            throw new TNoSuchElementException("No line found");
        }
        int end = lineEnd();
        String line = text.substring(at, end);
        at = end < text.length() ? end + (text.startsWith("\r\n", end) ? 2 : 1) : end;
        return line;
    }

    // ---- numbers

    private static boolean digit(char c, int radix) {
        int value = c >= '0' && c <= '9' ? c - '0' : c >= 'a' && c <= 'z' ? c - 'a' + 10 : c >= 'A' && c <= 'Z' ? c - 'A' + 10 : radix;
        return value < radix;
    }

    /** The word as a number that Java can read, null when it is none. Marks between thousands are taken out. */
    private String number(String word, int radix, boolean fraction) {
        String marks = Digits.marks(locale);
        StringBuilder out = new StringBuilder();
        int i = 0;
        int end = word.length();
        if (i < end && (word.charAt(i) == '-' || word.charAt(i) == '+')) {
            out.append(word.charAt(i++));
        }
        if (fraction && (word.startsWith("NaN", i) && end == i + 3 || word.startsWith("Infinity", i) && end == i + 8)) {
            return word;
        }
        int digits = 0;
        int sinceMark = -1;
        for (; i < end; i++) {
            char c = word.charAt(i);
            if (digit(c, radix)) {
                digits++;
                sinceMark = sinceMark < 0 ? -1 : sinceMark + 1;
                out.append(c);
            } else if (c == marks.charAt(0) && (sinceMark < 0 ? digits > 0 && digits < 4 : sinceMark == 3)) {
                sinceMark = 0;
            } else {
                break;
            }
        }
        if (sinceMark >= 0 && sinceMark != 3) {
            return null;
        }
        if (fraction && i < end && word.charAt(i) == marks.charAt(1)) {
            out.append('.');
            for (i++; i < end && digit(word.charAt(i), 10); i++) {
                digits++;
                out.append(word.charAt(i));
            }
        }
        if (digits == 0) {
            return null;
        }
        if (fraction && i < end && (word.charAt(i) == 'e' || word.charAt(i) == 'E')) {
            out.append('e');
            i++;
            if (i < end && (word.charAt(i) == '-' || word.charAt(i) == '+')) {
                out.append(word.charAt(i++));
            }
            if (i == end) {
                return null;
            }
            for (; i < end && digit(word.charAt(i), 10); i++) {
                out.append(word.charAt(i));
            }
        }
        return i == end ? out.toString() : null;
    }

    private String whole(int radix) {
        return fits(number(peek(), radix, false));
    }

    private String fraction() {
        return fits(number(peek(), 10, true));
    }

    private static String fits(String number) {
        if (number == null) {
            throw new InputMismatchException();
        }
        return number;
    }

    /** The word was a number, but one that is too large for its type. It stays where it is. */
    private static InputMismatchException large(NumberFormatException e) {
        return new InputMismatchException(e.getMessage());
    }

    private boolean isWhole(int radix, long smallest, long largest) {
        String number = word() ? number(text.substring(from, to), radix, false) : null;
        if (number == null) {
            return false;
        }
        try {
            long value = Long.parseLong(number, radix);
            return value >= smallest && value <= largest;
        } catch (NumberFormatException e) {
            return false;
        }
    }

    private boolean isFraction() {
        return word() && number(text.substring(from, to), 10, true) != null;
    }

    public boolean hasNextInt() {
        return hasNextInt(radix);
    }

    public boolean hasNextInt(int radix) {
        return isWhole(radix, Integer.MIN_VALUE, Integer.MAX_VALUE);
    }

    public int nextInt() {
        return nextInt(radix);
    }

    public int nextInt(int radix) {
        String number = whole(radix);
        try {
            int value = Integer.parseInt(number, radix);
            at = to;
            return value;
        } catch (NumberFormatException e) {
            throw large(e);
        }
    }

    public boolean hasNextLong() {
        return hasNextLong(radix);
    }

    public boolean hasNextLong(int radix) {
        return isWhole(radix, Long.MIN_VALUE, Long.MAX_VALUE);
    }

    public long nextLong() {
        return nextLong(radix);
    }

    public long nextLong(int radix) {
        String number = whole(radix);
        try {
            long value = Long.parseLong(number, radix);
            at = to;
            return value;
        } catch (NumberFormatException e) {
            throw large(e);
        }
    }

    public boolean hasNextShort() {
        return hasNextShort(radix);
    }

    public boolean hasNextShort(int radix) {
        return isWhole(radix, Short.MIN_VALUE, Short.MAX_VALUE);
    }

    public short nextShort() {
        return nextShort(radix);
    }

    public short nextShort(int radix) {
        String number = whole(radix);
        try {
            short value = Short.parseShort(number, radix);
            at = to;
            return value;
        } catch (NumberFormatException e) {
            throw large(e);
        }
    }

    public boolean hasNextByte() {
        return hasNextByte(radix);
    }

    public boolean hasNextByte(int radix) {
        return isWhole(radix, Byte.MIN_VALUE, Byte.MAX_VALUE);
    }

    public byte nextByte() {
        return nextByte(radix);
    }

    public byte nextByte(int radix) {
        String number = whole(radix);
        try {
            byte value = Byte.parseByte(number, radix);
            at = to;
            return value;
        } catch (NumberFormatException e) {
            throw large(e);
        }
    }

    public boolean hasNextDouble() {
        return isFraction();
    }

    public double nextDouble() {
        double value = Double.parseDouble(fraction());
        at = to;
        return value;
    }

    public boolean hasNextFloat() {
        return isFraction();
    }

    public float nextFloat() {
        float value = Float.parseFloat(fraction());
        at = to;
        return value;
    }

    public boolean hasNextBigInteger() {
        return hasNextBigInteger(radix);
    }

    public boolean hasNextBigInteger(int radix) {
        return word() && number(text.substring(from, to), radix, false) != null;
    }

    public BigInteger nextBigInteger() {
        return nextBigInteger(radix);
    }

    public BigInteger nextBigInteger(int radix) {
        BigInteger value = new BigInteger(whole(radix), radix);
        at = to;
        return value;
    }

    public boolean hasNextBigDecimal() {
        return isFraction();
    }

    public BigDecimal nextBigDecimal() {
        BigDecimal value = new BigDecimal(fraction());
        at = to;
        return value;
    }

    public boolean hasNextBoolean() {
        return word() && ("true".equalsIgnoreCase(text.substring(from, to)) || "false".equalsIgnoreCase(text.substring(from, to)));
    }

    public boolean nextBoolean() {
        String word = peek();
        if (!hasNextBoolean()) {
            throw new InputMismatchException();
        }
        at = to;
        return "true".equalsIgnoreCase(word);
    }

    // ---- patterns

    public Pattern delimiter() {
        return delimiter != null ? delimiter : Pattern.compile("\\p{javaWhitespace}+");
    }

    public TScanner useDelimiter(Pattern pattern) {
        delimiter = pattern;
        return this;
    }

    public TScanner useDelimiter(String pattern) {
        return useDelimiter(Pattern.compile(pattern));
    }

    public boolean hasNext(String pattern) {
        return hasNext(Pattern.compile(pattern));
    }

    public boolean hasNext(Pattern pattern) {
        return word() && pattern.matcher(text).region(from, to).matches();
    }

    public String next(String pattern) {
        return next(Pattern.compile(pattern));
    }

    public String next(Pattern pattern) {
        String word = peek();
        Matcher m = pattern.matcher(text).region(from, to);
        if (!m.matches()) {
            throw new InputMismatchException();
        }
        match = m.toMatchResult();
        at = to;
        return word;
    }

    private String find(Pattern pattern, int end) {
        Matcher m = pattern.matcher(text).region(at, end);
        if (!m.find()) {
            return null;
        }
        match = m.toMatchResult();
        at = m.end();
        return m.group();
    }

    public String findInLine(String pattern) {
        return findInLine(Pattern.compile(pattern));
    }

    public String findInLine(Pattern pattern) {
        open();
        return find(pattern, lineEnd());
    }

    public String findWithinHorizon(String pattern, int horizon) {
        return findWithinHorizon(Pattern.compile(pattern), horizon);
    }

    public String findWithinHorizon(Pattern pattern, int horizon) {
        if (horizon < 0) {
            throw new IllegalArgumentException("horizon < 0");
        }
        open();
        return find(pattern, horizon == 0 ? text.length() : Math.min(at + horizon, text.length()));
    }

    public TScanner skip(String pattern) {
        return skip(Pattern.compile(pattern));
    }

    public TScanner skip(Pattern pattern) {
        open();
        Matcher m = pattern.matcher(text).region(at, text.length());
        if (!m.lookingAt()) {
            throw new TNoSuchElementException();
        }
        match = m.toMatchResult();
        at = m.end();
        return this;
    }

    public MatchResult match() {
        if (match == null) {
            throw new IllegalStateException("No match result available");
        }
        return match;
    }

    public Stream<String> tokens() {
        List<String> all = new ArrayList<>();
        while (word()) {
            all.add(next());
        }
        return all.stream();
    }

    public Stream<MatchResult> findAll(String pattern) {
        return findAll(Pattern.compile(pattern));
    }

    public Stream<MatchResult> findAll(Pattern pattern) {
        open();
        List<MatchResult> all = new ArrayList<>();
        while (find(pattern, text.length()) != null) {
            all.add(match);
        }
        return all.stream();
    }

    // ---- settings

    public Locale locale() {
        return locale;
    }

    public TScanner useLocale(Locale locale) {
        this.locale = locale;
        return this;
    }

    public int radix() {
        return radix;
    }

    public TScanner useRadix(int radix) {
        if (radix < Character.MIN_RADIX || radix > Character.MAX_RADIX) {
            throw new IllegalArgumentException("radix:" + radix);
        }
        this.radix = radix;
        return this;
    }

    public TScanner reset() {
        delimiter = null;
        locale = Locale.getDefault();
        radix = 10;
        return this;
    }

    @Override
    public String toString() {
        return "java.util.Scanner[position=" + at + "][radix=" + radix + "]";
    }
}
