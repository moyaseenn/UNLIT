package unlit;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * String.split. Regular expressions more than double the time it takes to build a program,
 * and nearly every split a lesson makes is at a comma or at blanks. weave.ts sends those
 * calls here, and the program does without the rest.
 */
public final class Text {
    private Text() {
    }

    /** Splits at every `between`, which stands for itself. */
    public static String[] split(String s, String between, int limit) {
        List<String> parts = new ArrayList<>();
        int from = 0;
        while (limit <= 0 || parts.size() < limit - 1) {
            // "" cuts after every letter.
            int at = between.isEmpty() ? from + 1 : s.indexOf(between, from);
            if (at < 0 || at > s.length()) {
                break;
            }
            parts.add(s.substring(from, at));
            from = at + between.length();
        }
        return done(parts, s, from, limit);
    }

    /** Splits at "\\s+": one or more blanks. */
    public static String[] words(String s, int limit) {
        List<String> parts = new ArrayList<>();
        int from = 0;
        for (int i = 0; i < s.length() && (limit <= 0 || parts.size() < limit - 1); i++) {
            if (blank(s.charAt(i))) {
                parts.add(s.substring(from, i));
                while (i + 1 < s.length() && blank(s.charAt(i + 1))) {
                    i++;
                }
                from = i + 1;
            }
        }
        return done(parts, s, from, limit);
    }

    private static boolean blank(char c) {
        return c == ' ' || c >= 9 && c <= 13;
    }

    /** The library's own kept an empty piece in front when it split between all letters. */
    @Instead("java.util.regex.Pattern")
    static String[] split(Pattern pattern, CharSequence input, int limit) {
        String s = input.toString();
        List<String> parts = new ArrayList<>();
        int from = 0;
        Matcher m = pattern.matcher(s);
        while ((limit <= 0 || parts.size() < limit - 1) && m.find()) {
            if (m.end() > 0) {
                parts.add(s.substring(from, m.start()));
                from = m.end();
            }
        }
        return done(parts, s, from, limit);
    }

    /** Adds what is left, and with no limit takes empty pieces off the end. */
    private static String[] done(List<String> parts, String s, int from, int limit) {
        if (parts.isEmpty()) {
            return new String[]{s};
        }
        parts.add(s.substring(from));
        int size = parts.size();
        while (limit == 0 && size > 0 && parts.get(size - 1).isEmpty()) {
            size--;
        }
        String[] all = new String[size];
        for (int i = 0; i < size; i++) {
            all[i] = parts.get(i);
        }
        return all;
    }
}
