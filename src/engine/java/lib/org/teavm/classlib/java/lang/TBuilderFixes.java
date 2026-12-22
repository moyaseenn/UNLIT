package org.teavm.classlib.java.lang;

import unlit.Before;
import unlit.Digits;
import unlit.Instead;

/** What unlit.Fixes is for the rest of the library, for StringBuilder and StringBuffer: only this package can see the class they share. */
final class TBuilderFixes {
    private TBuilderFixes() {
    }

    private static void index(int i, int length) {
        if (i < 0 || i >= length) {
            throw new StringIndexOutOfBoundsException("Index " + i + " out of bounds for length " + length);
        }
    }

    private static void range(int from, int to, int length) {
        if (from < 0 || from > to || to > length) {
            throw new StringIndexOutOfBoundsException("Range [" + from + ", " + to + ") out of bounds for length " + length);
        }
    }

    @Before("java.lang.AbstractStringBuilder")
    static void charAt(TAbstractStringBuilder b, int i) {
        index(i, b.length());
    }

    @Before("java.lang.AbstractStringBuilder")
    static void setCharAt(TAbstractStringBuilder b, int i, char c) {
        index(i, b.length());
    }

    @Before("java.lang.AbstractStringBuilder")
    static void deleteCharAt(TAbstractStringBuilder b, int i) {
        index(i, b.length());
    }

    @Before("java.lang.AbstractStringBuilder")
    static void delete(TAbstractStringBuilder b, int from, int to) {
        range(from, Math.min(to, b.length()), b.length());
    }

    @Before("java.lang.AbstractStringBuilder")
    static void substring(TAbstractStringBuilder b, int from, int to) {
        range(from, to, b.length());
    }

    @Before("java.lang.AbstractStringBuilder")
    static void insert(TAbstractStringBuilder b, int at, String s) {
        range(at, b.length(), b.length());
    }

    @Before("java.lang.AbstractStringBuilder")
    static void insert(TAbstractStringBuilder b, int at, char c) {
        range(at, b.length(), b.length());
    }

    /** The library only moves the end, over whatever was there. */
    @Before("java.lang.AbstractStringBuilder")
    static void setLength(TAbstractStringBuilder b, int length) {
        while (b.length() < length) {
            b.append('\0');
        }
    }

    @Instead("java.lang.AbstractStringBuilder")
    static TAbstractStringBuilder insert(TAbstractStringBuilder b, int at, double v) {
        return b.insert(at, Digits.text(v, false));
    }

    @Instead("java.lang.AbstractStringBuilder")
    static TAbstractStringBuilder insert(TAbstractStringBuilder b, int at, float v) {
        return b.insert(at, Digits.text(v, true));
    }
}
