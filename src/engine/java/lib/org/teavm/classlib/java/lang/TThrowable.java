/*
 *  Copyright 2013 Alexey Andreev.
 *
 *  Licensed under the Apache License, Version 2.0 (the "License");
 *  you may not use this file except in compliance with the License.
 *  You may obtain a copy of the License at
 *
 *       http://www.apache.org/licenses/LICENSE-2.0
 *
 *  Unless required by applicable law or agreed to in writing, software
 *  distributed under the License is distributed on an "AS IS" BASIS,
 *  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 *  See the License for the specific language governing permissions and
 *  limitations under the License.
 */

/*
 * Changed for UNLIT. TeaVM asks the browser for a stack and gets addresses in the
 * WebAssembly module, which say nothing to a player. Here a stack is the list of the
 * player's own open calls, kept by unlit.Rt. printStackTrace also follows the JDK's
 * layout, and suppressed exceptions are printed with it.
 */
package org.teavm.classlib.java.lang;

import java.io.PrintStream;
import java.io.PrintWriter;
import org.teavm.classlib.java.util.TArrays;
import org.teavm.interop.Remove;
import org.teavm.interop.Rename;
import org.teavm.interop.Superclass;
import unlit.Rt;

@Superclass("java.lang.Object")
public class TThrowable extends RuntimeException {
    private static final long serialVersionUID = 2026791432677149320L;
    private String message;
    private TThrowable cause;
    private boolean suppressionEnabled;
    private boolean writableStackTrace;
    private TThrowable[] suppressed;
    private TStackTraceElement[] stackTrace;
    /** the open calls when this was made, as unlit.Rt numbers them */
    private int[] places;

    @SuppressWarnings("unused")
    @Rename("fakeInit")
    protected TThrowable(String message, TThrowable cause, boolean enableSuppression, boolean writableStackTrace) {
    }

    @Rename("<init>")
    public void init(String message, TThrowable cause, boolean enableSuppression, boolean writableStackTrace) {
        if (writableStackTrace) {
            fillInStackTrace();
        }
        this.suppressionEnabled = enableSuppression;
        this.writableStackTrace = writableStackTrace;
        this.message = message;
        this.cause = cause;
    }

    @Rename("fakeInit")
    public TThrowable() {
    }

    @Rename("<init>")
    private void init() {
        this.suppressionEnabled = true;
        this.writableStackTrace = true;
        fillInStackTrace();
    }

    @Rename("fakeInit")
    public TThrowable(@SuppressWarnings("unused") String message) {
    }

    @Rename("<init>")
    private void init(String message) {
        this.suppressionEnabled = true;
        this.writableStackTrace = true;
        fillInStackTrace();
        this.message = message;
    }

    @SuppressWarnings("unused")
    @Rename("fakeInit")
    public TThrowable(String message, TThrowable cause) {
    }

    @Rename("<init>")
    private void init(String message, TThrowable cause) {
        this.suppressionEnabled = true;
        this.writableStackTrace = true;
        fillInStackTrace();
        this.message = message;
        this.cause = cause;
    }

    @SuppressWarnings("unused")
    @Rename("fakeInit")
    public TThrowable(TThrowable cause) {
    }

    @Rename("<init>")
    private void init(TThrowable cause) {
        this.suppressionEnabled = true;
        this.writableStackTrace = true;
        fillInStackTrace();
        this.cause = cause;
        // As in the JDK: an exception made from another one says what that one was.
        this.message = cause != null ? cause.toString() : null;
    }

    @Override
    public Throwable fillInStackTrace() {
        places = Rt.open();
        stackTrace = null;
        return this;
    }

    @Rename("getMessage")
    public String getMessage0() {
        return message;
    }

    @Rename("getLocalizedMessage")
    public String getLocalizedMessage0() {
        return getMessage();
    }

    @Remove
    public native TThrowable getCause();

    @Rename("getCause")
    public TThrowable getCause0() {
        return cause != this ? cause : null;
    }

    @Remove
    public native Class<?> getClass0();

    @Rename("toString")
    public String toString0() {
        String message = getLocalizedMessage();
        return getClass().getName() + (message != null ? ": " + message : "");
    }

    public TThrowable initCause(TThrowable cause) {
        if (this.cause != this && this.cause != null) {
            throw new IllegalStateException("Can't overwrite cause with " + (cause != null ? cause.toString() : "a null"));
        }
        if (cause == this) {
            throw new IllegalArgumentException("Self-causation not permitted");
        }
        this.cause = cause;
        return this;
    }

    private TStackTraceElement[] stack() {
        if (stackTrace == null) {
            int count = places != null ? places.length : 0;
            int from = 0;
            while (from < count && makes(places[from])) {
                from++;
            }
            stackTrace = new TStackTraceElement[count - from];
            for (int i = from; i < count; i++) {
                stackTrace[i - from] = new TStackTraceElement(Rt.name(places[i], 0), Rt.name(places[i], 1),
                        Rt.name(places[i], 2), Rt.lineOf(places[i]));
            }
        }
        return stackTrace;
    }

    /** A stack starts where an exception was made, not inside its own constructors. */
    private boolean makes(int place) {
        if (Rt.name(place, 1).equals("<init>")) {
            String owner = Rt.name(place, 0);
            for (Class<?> c = getClass(); c != null; c = c.getSuperclass()) {
                if (c.getName().equals(owner)) {
                    return true;
                }
            }
        }
        return false;
    }

    private void write(StringBuilder to, String indent, String label) {
        to.append(indent).append(label).append(toString()).append('\n');
        for (TStackTraceElement e : stack()) {
            to.append(indent).append("\tat ").append(e.toString()).append('\n');
        }
        if (suppressed != null) {
            for (TThrowable t : suppressed) {
                t.write(to, indent + "\t", "Suppressed: ");
            }
        }
        if (cause != null && cause != this) {
            cause.write(to, indent, "Caused by: ");
        }
    }

    @Override
    public void printStackTrace() {
        printStackTrace(System.err);
    }

    public void printStackTrace(PrintStream stream) {
        StringBuilder text = new StringBuilder();
        write(text, "", "");
        stream.print(text.toString());
    }

    public void printStackTrace(PrintWriter stream) {
        StringBuilder text = new StringBuilder();
        write(text, "", "");
        stream.print(text.toString());
    }

    @Rename("getStackTrace")
    public TStackTraceElement[] getStackTrace0() {
        return stack().clone();
    }

    public void setStackTrace(TStackTraceElement[] stackTrace) {
        this.stackTrace = stackTrace.clone();
    }

    @Rename("getSuppressed")
    public final TThrowable[] getSuppressed0() {
        return suppressed != null ? TArrays.copyOf(suppressed, suppressed.length) : new TThrowable[0];
    }

    public final void addSuppressed(TThrowable exception) {
        if (exception == this) {
            throw new IllegalArgumentException("Self-suppression not permitted");
        }
        if (exception == null) {
            throw new NullPointerException("Cannot suppress a null exception.");
        }
        if (!suppressionEnabled) {
            return;
        }
        suppressed = suppressed == null ? new TThrowable[1] : TArrays.copyOf(suppressed, suppressed.length + 1);
        suppressed[suppressed.length - 1] = exception;
    }
}
