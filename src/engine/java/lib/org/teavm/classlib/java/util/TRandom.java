package org.teavm.classlib.java.util;

import org.teavm.classlib.impl.RandomUtils;
import org.teavm.classlib.java.io.TSerializable;
import org.teavm.classlib.java.lang.TObject;
import org.teavm.classlib.java.util.random.TRandomGenerator;

/** Random as a JDK has it: the same numbers in the same order for the same seed, from every method. */
public class TRandom extends TObject implements TRandomGenerator, TSerializable {
    private static final long MASK = (1L << 48) - 1;

    private long seed;
    /** nextGaussian makes two numbers at a time and keeps the second one here. */
    private double spare;
    private boolean hasSpare;

    public TRandom() {
        this((long) (Math.random() * MASK));
    }

    public TRandom(long seed) {
        setSeed(seed);
    }

    public void setSeed(long seed) {
        this.seed = (seed ^ 0x5DEECE66DL) & MASK;
        hasSpare = false;
    }

    protected int next(int bits) {
        seed = seed * 0x5DEECE66DL + 0xBL & MASK;
        return (int) (seed >>> 48 - bits);
    }

    @Override
    public int nextInt() {
        return next(32);
    }

    private static void bound(boolean fine) {
        if (!fine) {
            throw new IllegalArgumentException("bound must be positive");
        }
    }

    private static void range(boolean fine) {
        if (!fine) {
            throw new IllegalArgumentException("bound must be greater than origin");
        }
    }

    @Override
    public int nextInt(int bound) {
        bound(bound > 0);
        int r = next(31);
        int m = bound - 1;
        if ((bound & m) == 0) {
            return (int) (bound * (long) r >> 31);
        }
        // Numbers from the last, incomplete round would come up too often, so they are drawn again.
        for (int u = r; u - (r = u % bound) + m < 0;) {
            u = next(31);
        }
        return r;
    }

    @Override
    public int nextInt(int origin, int bound) {
        range(origin < bound);
        int r = nextInt();
        int n = bound - origin;
        int m = n - 1;
        if ((n & m) == 0) {
            return (r & m) + origin;
        }
        if (n > 0) {
            for (int u = r >>> 1; u + m - (r = u % n) < 0;) {
                u = nextInt() >>> 1;
            }
            return r + origin;
        }
        while (r < origin || r >= bound) {
            r = nextInt();
        }
        return r;
    }

    @Override
    public long nextLong() {
        return ((long) next(32) << 32) + next(32);
    }

    @Override
    public long nextLong(long bound) {
        bound(bound > 0);
        return nextLong(0, bound);
    }

    @Override
    public long nextLong(long origin, long bound) {
        range(origin < bound);
        long r = nextLong();
        long n = bound - origin;
        long m = n - 1;
        if ((n & m) == 0) {
            return (r & m) + origin;
        }
        if (n > 0) {
            for (long u = r >>> 1; u + m - (r = u % n) < 0;) {
                u = nextLong() >>> 1;
            }
            return r + origin;
        }
        while (r < origin || r >= bound) {
            r = nextLong();
        }
        return r;
    }

    @Override
    public boolean nextBoolean() {
        return next(1) != 0;
    }

    @Override
    public float nextFloat() {
        return next(24) / (float) (1 << 24);
    }

    @Override
    public double nextDouble() {
        return (((long) next(26) << 27) + next(27)) / (double) (1L << 53);
    }

    @Override
    public double nextDouble(double bound) {
        bound(bound > 0 && bound < Double.POSITIVE_INFINITY);
        return TRandomGenerator.super.nextDouble(bound);
    }

    @Override
    public double nextDouble(double origin, double bound) {
        range(origin < bound && bound - origin < Double.POSITIVE_INFINITY);
        return TRandomGenerator.super.nextDouble(origin, bound);
    }

    @Override
    public void nextBytes(byte[] bytes) {
        int random = 0;
        for (int i = 0; i < bytes.length; i++) {
            random = i % 4 == 0 ? nextInt() : random >> 8;
            bytes[i] = (byte) random;
        }
    }

    @Override
    public double nextGaussian() {
        if (hasSpare) {
            hasSpare = false;
            return spare;
        }
        double[] pair = RandomUtils.pairGaussian(this::nextDouble);
        spare = pair[1];
        hasSpare = true;
        return pair[0];
    }
}
