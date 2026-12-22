package org.teavm.classlib.java.lang;

/** Thrown when a thread is started a second time. TeaVM has no such class. */
public class TIllegalThreadStateException extends IllegalArgumentException {
    public TIllegalThreadStateException() {
    }

    public TIllegalThreadStateException(String message) {
        super(message);
    }
}
