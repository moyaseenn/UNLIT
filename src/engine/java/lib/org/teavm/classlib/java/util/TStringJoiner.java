package org.teavm.classlib.java.util;

/** The library has no StringJoiner of its own. */
public final class TStringJoiner {
    private final String between;
    private final String before;
    private final String after;
    private StringBuilder parts;
    private String empty;

    public TStringJoiner(CharSequence delimiter) {
        this(delimiter, "", "");
    }

    public TStringJoiner(CharSequence delimiter, CharSequence prefix, CharSequence suffix) {
        TObjects.requireNonNull(prefix, "The prefix must not be null");
        TObjects.requireNonNull(delimiter, "The delimiter must not be null");
        TObjects.requireNonNull(suffix, "The suffix must not be null");
        between = delimiter.toString();
        before = prefix.toString();
        after = suffix.toString();
    }

    public TStringJoiner setEmptyValue(CharSequence value) {
        empty = TObjects.requireNonNull(value, "The empty value must not be null").toString();
        return this;
    }

    public TStringJoiner add(CharSequence part) {
        if (parts == null) {
            parts = new StringBuilder();
        } else {
            parts.append(between);
        }
        parts.append(part);
        return this;
    }

    public TStringJoiner merge(TStringJoiner other) {
        if (other.parts != null) {
            add(other.parts.toString());
        }
        return this;
    }

    public int length() {
        return toString().length();
    }

    @Override
    public String toString() {
        if (parts == null) {
            return empty != null ? empty : before + after;
        }
        return before + parts + after;
    }
}
