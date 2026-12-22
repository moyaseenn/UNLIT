package org.teavm.classlib.java.util;

import java.util.function.BiConsumer;
import java.util.function.BiFunction;
import java.util.function.Consumer;
import java.util.function.Function;
import org.teavm.classlib.java.io.TSerializable;
import org.teavm.classlib.java.lang.TCloneNotSupportedException;
import org.teavm.classlib.java.lang.TCloneable;
import org.teavm.classlib.java.lang.TIllegalArgumentException;
import org.teavm.classlib.java.lang.TIllegalStateException;
import org.teavm.classlib.java.lang.TNullPointerException;
import org.teavm.classlib.java.lang.TObject;
import org.teavm.interop.Rename;

/**
 * A HashMap that goes through its entries in the same order as the one of a JDK. Lessons
 * print maps and sets, and what they print has to be what the player would see anywhere
 * else. So the table has the same sizes, grows at the same moments, and every bin is in
 * the same order. The one thing left out: in a table of 64 or more, a JDK turns a bin of
 * more than eight entries into a tree.
 *
 * LinkedHashMap extends this class and uses its table as it always did.
 */
public class THashMap<K, V> extends TAbstractMap<K, V> implements TCloneable, TSerializable {
    private static final int LARGEST = 1 << 30;

    transient int elementCount;
    /** null until something is put in, except in a LinkedHashMap */
    transient HashEntry<K, V>[] elementData;
    transient int modCount;
    final float loadFactor;
    /** The table grows when there are more entries than this. As long as there is none: its first size, 0 for 16. */
    int threshold;
    private final boolean linked = (Object) this instanceof TLinkedHashMap;

    static class HashEntry<K, V> extends TMapEntry<K, V> {
        final int origKeyHash;
        HashEntry<K, V> next;

        HashEntry(K theKey, int hash) {
            super(theKey, null);
            origKeyHash = hash;
        }

        HashEntry(K theKey, V theValue) {
            super(theKey, theValue);
            origKeyHash = TObjects.hashCode(theKey);
        }

        @Override
        @SuppressWarnings("unchecked")
        public Object clone() {
            HashEntry<K, V> entry = (HashEntry<K, V>) super.clone();
            if (next != null) {
                entry.next = (HashEntry<K, V>) next.clone();
            }
            return entry;
        }
    }

    /** From the first bin to the last. */
    private abstract static class Walk<K, V, T> implements TIterator<T> {
        private final THashMap<K, V> map;
        private int expected;
        private int bin;
        private HashEntry<K, V> next;
        private HashEntry<K, V> current;

        Walk(THashMap<K, V> map) {
            this.map = map;
            expected = map.modCount;
            find();
        }

        abstract T pick(HashEntry<K, V> entry);

        private void find() {
            while (next == null && map.elementData != null && bin < map.elementData.length) {
                next = map.elementData[bin++];
            }
        }

        private void check() {
            if (map.modCount != expected) {
                throw new TConcurrentModificationException();
            }
        }

        @Override
        public boolean hasNext() {
            return next != null;
        }

        @Override
        public T next() {
            check();
            if (next == null) {
                throw new TNoSuchElementException();
            }
            current = next;
            next = current.next;
            find();
            return pick(current);
        }

        @Override
        public void remove() {
            if (current == null) {
                throw new TIllegalStateException();
            }
            check();
            map.removeEntry(current);
            current = null;
            expected = map.modCount;
        }
    }

    public THashMap() {
        loadFactor = 0.75f;
        start();
    }

    public THashMap(int capacity) {
        this(capacity, 0.75f);
    }

    public THashMap(int capacity, float loadFactor) {
        if (capacity < 0) {
            throw new TIllegalArgumentException("Illegal initial capacity: " + capacity);
        }
        if (!(loadFactor > 0)) {
            throw new TIllegalArgumentException("Illegal load factor: " + loadFactor);
        }
        this.loadFactor = loadFactor;
        threshold = powerOfTwo(capacity);
        start();
    }

    public THashMap(TMap<? extends K, ? extends V> map) {
        this();
        putAll(map);
    }

    private void start() {
        if (linked) {
            grow();
        }
    }

    private static int powerOfTwo(int needed) {
        int size = 1;
        while (size < needed && size < LARGEST) {
            size <<= 1;
        }
        return size;
    }

    @SuppressWarnings("unchecked")
    HashEntry<K, V>[] newElementArray(int s) {
        return new HashEntry[s];
    }

    private int hash(Object key) {
        int h = key == null ? 0 : key.hashCode();
        return linked ? h : h ^ h >>> 16;
    }

    private HashEntry<K, V> find(Object key, int hash) {
        if (elementData == null) {
            return null;
        }
        HashEntry<K, V> e = elementData[hash & elementData.length - 1];
        while (e != null && !(e.origKeyHash == hash && (e.key == key || key != null && key.equals(e.key)))) {
            e = e.next;
        }
        return e;
    }

    final HashEntry<K, V> entryByKey(Object key) {
        return find(key, hash(key));
    }

    final HashEntry<K, V> findNonNullKeyEntry(Object key, int index, int hash) {
        return find(key, hash);
    }

    final HashEntry<K, V> findNullKeyEntry() {
        return find(null, 0);
    }

    /** Makes the first table, or one twice as large. */
    private void grow() {
        HashEntry<K, V>[] old = elementData;
        int size = old != null ? old.length * 2 : threshold > 0 ? threshold : 16;
        threshold = old != null && old.length >= 16 ? threshold * 2 : (int) (size * loadFactor);
        HashEntry<K, V>[] table = newElementArray(size);
        for (int i = 0; old != null && i < old.length; i++) {
            // An entry stays in its bin or moves up by the old size. Both parts keep their order.
            HashEntry<K, V> low = null;
            HashEntry<K, V> high = null;
            for (HashEntry<K, V> e = old[i], next; e != null; e = next) {
                next = e.next;
                e.next = null;
                if ((e.origKeyHash & old.length) == 0) {
                    if (low == null) {
                        table[i] = e;
                    } else {
                        low.next = e;
                    }
                    low = e;
                } else {
                    if (high == null) {
                        table[i + old.length] = e;
                    } else {
                        high.next = e;
                    }
                    high = e;
                }
            }
        }
        elementData = table;
    }

    void rehash(int entries) {
        while (entries > threshold && elementData.length < LARGEST) {
            grow();
        }
    }

    void rehash() {
        grow();
    }

    /** What put adds goes to the end of its bin, and then the table grows if it has to. */
    private void append(K key, int hash, V value) {
        if (elementData == null) {
            grow();
        }
        HashEntry<K, V> added = new HashEntry<>(key, hash);
        added.value = value;
        int bin = hash & elementData.length - 1;
        HashEntry<K, V> last = elementData[bin];
        if (last == null) {
            elementData[bin] = added;
        } else {
            int before = 1;
            for (; last.next != null; last = last.next) {
                before++;
            }
            last.next = added;
            if (before >= 8 && elementData.length < 64) {
                grow();
            }
        }
        modCount++;
        if (++elementCount > threshold) {
            grow();
        }
    }

    /** What merge and the compute methods add goes to the front. For them the table grows before the search. */
    private void prepend(K key, int hash, V value) {
        HashEntry<K, V> added = new HashEntry<>(key, hash);
        added.value = value;
        int bin = hash & elementData.length - 1;
        int before = 0;
        for (HashEntry<K, V> e = elementData[bin]; e != null; e = e.next) {
            before++;
        }
        added.next = elementData[bin];
        elementData[bin] = added;
        if (before >= 7 && elementData.length < 64) {
            grow();
        }
        modCount++;
        elementCount++;
    }

    private void room() {
        if (elementData == null || elementCount > threshold) {
            grow();
        }
    }

    private void same(int expected) {
        if (modCount != expected) {
            throw new TConcurrentModificationException();
        }
    }

    @Override
    public V get(Object key) {
        HashEntry<K, V> e = entryByKey(key);
        return e == null ? null : e.value;
    }

    @Override
    public boolean containsKey(Object key) {
        return entryByKey(key) != null;
    }

    @Override
    public boolean containsValue(Object value) {
        if (elementCount > 0) {
            for (HashEntry<K, V> first : elementData) {
                for (HashEntry<K, V> e = first; e != null; e = e.next) {
                    if (e.value == value || value != null && value.equals(e.value)) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    @Override
    public V put(K key, V value) {
        return putImpl(key, value);
    }

    private V putImpl(K key, V value) {
        int hash = hash(key);
        HashEntry<K, V> e = find(key, hash);
        if (e == null) {
            append(key, hash, value);
            return null;
        }
        V old = e.value;
        e.value = value;
        return old;
    }

    @Override
    public void putAll(TMap<? extends K, ? extends V> map) {
        if (!map.isEmpty()) {
            putAllImpl(map);
        }
    }

    void putAllImpl(TMap<? extends K, ? extends V> map) {
        int size = map.size();
        if (elementData == null) {
            int needed = (int) Math.ceil(size / (double) loadFactor);
            if (needed > threshold) {
                threshold = powerOfTwo(needed);
            }
        } else {
            rehash(size);
        }
        for (var it = map.entrySet().iterator(); it.hasNext();) {
            TMap.Entry<? extends K, ? extends V> entry = it.next();
            putImpl(entry.getKey(), entry.getValue());
        }
    }

    @Override
    public V merge(K key, V value, BiFunction<? super V, ? super V, ? extends V> function) {
        if (value == null || function == null) {
            throw new TNullPointerException();
        }
        if (linked) {
            return super.merge(key, value, function);
        }
        room();
        int hash = hash(key);
        HashEntry<K, V> e = find(key, hash);
        if (e == null) {
            prepend(key, hash, value);
            return value;
        }
        V result = value;
        if (e.value != null) {
            int expected = modCount;
            result = function.apply(e.value, value);
            same(expected);
        }
        keep(e, result);
        return result;
    }

    private void keep(HashEntry<K, V> e, V value) {
        if (value == null) {
            removeEntry(e);
        } else {
            e.value = value;
        }
    }

    @Override
    public V compute(K key, BiFunction<? super K, ? super V, ? extends V> function) {
        if (linked) {
            return super.compute(key, function);
        }
        room();
        int hash = hash(key);
        HashEntry<K, V> e = find(key, hash);
        int expected = modCount;
        V result = function.apply(key, e == null ? null : e.value);
        same(expected);
        if (e != null) {
            keep(e, result);
        } else if (result != null) {
            prepend(key, hash, result);
        }
        return result;
    }

    @Override
    public V computeIfAbsent(K key, Function<? super K, ? extends V> function) {
        if (linked) {
            return super.computeIfAbsent(key, function);
        }
        room();
        int hash = hash(key);
        HashEntry<K, V> e = find(key, hash);
        if (e != null && e.value != null) {
            return e.value;
        }
        int expected = modCount;
        V result = function.apply(key);
        same(expected);
        if (e != null) {
            e.value = result;
        } else if (result != null) {
            prepend(key, hash, result);
        }
        return result;
    }

    @Override
    public V computeIfPresent(K key, BiFunction<? super K, ? super V, ? extends V> function) {
        if (linked) {
            return super.computeIfPresent(key, function);
        }
        HashEntry<K, V> e = entryByKey(key);
        if (e == null || e.value == null) {
            return null;
        }
        int expected = modCount;
        V result = function.apply(key, e.value);
        same(expected);
        keep(e, result);
        return result;
    }

    @Override
    public V remove(Object key) {
        HashEntry<K, V> e = removeByKey(key);
        return e == null ? null : e.value;
    }

    final HashEntry<K, V> removeByKey(Object key) {
        HashEntry<K, V> e = entryByKey(key);
        if (e != null) {
            removeEntry(e);
        }
        return e;
    }

    final void removeEntry(HashEntry<K, V> entry) {
        int bin = entry.origKeyHash & elementData.length - 1;
        HashEntry<K, V> e = elementData[bin];
        if (e == entry) {
            elementData[bin] = entry.next;
        } else {
            while (e.next != entry) {
                e = e.next;
            }
            e.next = entry.next;
        }
        modCount++;
        elementCount--;
    }

    @Override
    public void clear() {
        modCount++;
        if (elementCount > 0) {
            elementCount = 0;
            for (int i = 0; i < elementData.length; i++) {
                elementData[i] = null;
            }
        }
    }

    @Override
    public int size() {
        return elementCount;
    }

    @Override
    public boolean isEmpty() {
        return elementCount == 0;
    }

    @Rename("clone")
    @SuppressWarnings("unchecked")
    public TObject clone0() {
        try {
            THashMap<K, V> map = (THashMap<K, V>) super.clone();
            map.elementCount = 0;
            map.elementData = linked ? newElementArray(elementData.length) : null;
            map.threshold = linked ? threshold : 0;
            map.cachedKeySet = null;
            map.cachedValues = null;
            map.putAll(this);
            return map;
        } catch (TCloneNotSupportedException e) {
            return null;
        }
    }

    private void each(Consumer<HashEntry<K, V>> action) {
        if (elementCount > 0) {
            int expected = modCount;
            for (HashEntry<K, V> first : elementData) {
                for (HashEntry<K, V> e = first; e != null; e = e.next) {
                    action.accept(e);
                }
            }
            same(expected);
        }
    }

    @Override
    public void forEach(BiConsumer<? super K, ? super V> action) {
        each(e -> action.accept(e.key, e.value));
    }

    @Override
    public void replaceAll(BiFunction<? super K, ? super V, ? extends V> function) {
        each(e -> e.value = function.apply(e.key, e.value));
    }

    @Override
    public TSet<K> keySet() {
        if (cachedKeySet == null) {
            cachedKeySet = new TAbstractSet<K>() {
                @Override
                public int size() {
                    return elementCount;
                }

                @Override
                public void clear() {
                    THashMap.this.clear();
                }

                @Override
                public boolean contains(Object key) {
                    return containsKey(key);
                }

                @Override
                public boolean remove(Object key) {
                    return removeByKey(key) != null;
                }

                @Override
                public void forEach(Consumer<? super K> action) {
                    each(e -> action.accept(e.key));
                }

                @Override
                public TIterator<K> iterator() {
                    return new Walk<K, V, K>(THashMap.this) {
                        @Override
                        K pick(HashEntry<K, V> entry) {
                            return entry.key;
                        }
                    };
                }
            };
        }
        return cachedKeySet;
    }

    @Override
    public TCollection<V> values() {
        if (cachedValues == null) {
            cachedValues = new TAbstractCollection<V>() {
                @Override
                public int size() {
                    return elementCount;
                }

                @Override
                public void clear() {
                    THashMap.this.clear();
                }

                @Override
                public boolean contains(Object value) {
                    return containsValue(value);
                }

                @Override
                public void forEach(Consumer<? super V> action) {
                    each(e -> action.accept(e.value));
                }

                @Override
                public TIterator<V> iterator() {
                    return new Walk<K, V, V>(THashMap.this) {
                        @Override
                        V pick(HashEntry<K, V> entry) {
                            return entry.value;
                        }
                    };
                }
            };
        }
        return cachedValues;
    }

    @Override
    public TSet<TMap.Entry<K, V>> entrySet() {
        return new TAbstractSet<TMap.Entry<K, V>>() {
            @Override
            public int size() {
                return elementCount;
            }

            @Override
            public void clear() {
                THashMap.this.clear();
            }

            private HashEntry<K, V> same(Object object) {
                if (object instanceof TMap.Entry) {
                    TMap.Entry<?, ?> other = (TMap.Entry<?, ?>) object;
                    HashEntry<K, V> entry = entryByKey(other.getKey());
                    if (entry != null && TObjects.equals(entry.value, other.getValue())) {
                        return entry;
                    }
                }
                return null;
            }

            @Override
            public boolean contains(Object object) {
                return same(object) != null;
            }

            @Override
            public boolean remove(Object object) {
                HashEntry<K, V> entry = same(object);
                if (entry != null) {
                    removeEntry(entry);
                }
                return entry != null;
            }

            @Override
            public void forEach(Consumer<? super TMap.Entry<K, V>> action) {
                each(action::accept);
            }

            @Override
            public TIterator<TMap.Entry<K, V>> iterator() {
                return new Walk<K, V, TMap.Entry<K, V>>(THashMap.this) {
                    @Override
                    TMap.Entry<K, V> pick(HashEntry<K, V> entry) {
                        return entry;
                    }
                };
            }
        };
    }

    static int capacity(int size) {
        return (int) Math.ceil(size / 0.75);
    }

    public static <K, V> THashMap<K, V> newHashMap(int size) {
        if (size < 0) {
            throw new TIllegalArgumentException("Negative number of mappings: " + size);
        }
        return new THashMap<>(capacity(size));
    }
}
