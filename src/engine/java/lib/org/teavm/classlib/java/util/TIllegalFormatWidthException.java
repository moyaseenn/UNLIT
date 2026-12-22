package org.teavm.classlib.java.util;

/** Not in the library: what String.format throws for "%5n". */
public class TIllegalFormatWidthException extends TIllegalFormatException {
    private final int width;

    public TIllegalFormatWidthException(int width) {
        this.width = width;
    }

    public int getWidth() {
        return width;
    }

    @Override
    public String getMessage() {
        return Integer.toString(width);
    }
}
