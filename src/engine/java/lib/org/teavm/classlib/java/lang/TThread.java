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
 * Changed for UNLIT. TeaVM switches between threads whenever the page is idle, and a check
 * runs from start to end without ever being idle. Here a thread runs to its end when it is
 * started. That is one of the orders a JDK may choose too, and it is the same every time.
 * Nobody waits for a sleeping thread: it would only keep the player waiting.
 */
package org.teavm.classlib.java.lang;

public class TThread extends TObject implements TRunnable {
    private static TThread mainThread = new TThread(null, "main");
    private static TThread currentThread = mainThread;
    private static int nextId = 1;
    private static int nextNumber;
    private static UncaughtExceptionHandler defaultHandler;

    private final TRunnable target;
    private final long id = nextId++;
    private String name;
    private int priority = 5;
    private boolean daemon;
    private boolean started;
    private boolean interrupted;
    private UncaughtExceptionHandler handler;

    public TThread() {
        this(null, "Thread-" + nextNumber++);
    }

    public TThread(String name) {
        this(null, name);
    }

    public TThread(TRunnable target) {
        this(target, "Thread-" + nextNumber++);
    }

    public TThread(TRunnable target, String name) {
        this.target = target;
        this.name = name;
    }

    public void start() {
        if (started) {
            throw new TIllegalThreadStateException();
        }
        started = true;
        TThread before = currentThread;
        currentThread = this;
        try {
            run();
        } catch (Throwable t) {
            UncaughtExceptionHandler own = getUncaughtExceptionHandler();
            if (own != null) {
                own.uncaughtException(this, t);
            } else {
                System.err.print("Exception in thread \"" + name + "\" ");
                t.printStackTrace();
            }
        } finally {
            currentThread = before;
        }
    }

    @Override
    public void run() {
        if (target != null) {
            target.run();
        }
    }

    public final void join() throws InterruptedException {
    }

    public final void join(long millis) throws InterruptedException {
    }

    public final void join(long millis, int nanos) throws InterruptedException {
    }

    public static void sleep(long millis) throws InterruptedException {
        if (millis < 0) {
            throw new IllegalArgumentException("timeout value is negative");
        }
    }

    public static void yield() {
    }

    public static TThread currentThread() {
        return currentThread;
    }

    static TThread getMainThread() {
        return mainThread;
    }

    static void setCurrentThread(TThread thread) {
        currentThread = thread;
    }

    /** A started thread has already come to its end, unless it is the one that asks. */
    public final boolean isAlive() {
        return this == currentThread || this == mainThread;
    }

    public final String getName() {
        return name;
    }

    public final void setName(String name) {
        this.name = name;
    }

    public long getId() {
        return id;
    }

    public final int getPriority() {
        return priority;
    }

    public final void setPriority(int priority) {
        if (priority < 1 || priority > 10) {
            throw new IllegalArgumentException();
        }
        this.priority = priority;
    }

    public final boolean isDaemon() {
        return daemon;
    }

    public final void setDaemon(boolean daemon) {
        this.daemon = daemon;
    }

    public void interrupt() {
        interrupted = true;
    }

    public boolean isInterrupted() {
        return interrupted;
    }

    public static boolean interrupted() {
        boolean was = currentThread.interrupted;
        currentThread.interrupted = false;
        return was;
    }

    public static int activeCount() {
        return 1;
    }

    public TStackTraceElement[] getStackTrace() {
        return new TStackTraceElement[0];
    }

    public TClassLoader getContextClassLoader() {
        return TClassLoader.getSystemClassLoader();
    }

    public UncaughtExceptionHandler getUncaughtExceptionHandler() {
        return handler != null ? handler : defaultHandler;
    }

    public void setUncaughtExceptionHandler(UncaughtExceptionHandler handler) {
        this.handler = handler;
    }

    public static UncaughtExceptionHandler getDefaultUncaughtExceptionHandler() {
        return defaultHandler;
    }

    public static void setDefaultUncaughtExceptionHandler(UncaughtExceptionHandler handler) {
        defaultHandler = handler;
    }

    public interface UncaughtExceptionHandler {
        void uncaughtException(TThread t, Throwable e);
    }
}
