package org.teavm.classlib.java.util;

import org.teavm.classlib.java.io.TSerializable;
import org.teavm.classlib.java.lang.TCloneNotSupportedException;
import org.teavm.classlib.java.lang.TCloneable;
import org.teavm.classlib.java.lang.TIllegalArgumentException;
import org.teavm.classlib.java.lang.TObject;
import org.teavm.interop.Rename;

/** A HashSet with a JDK's order: the keys of a HashMap, whose table starts at the size a JDK picks. */
public class THashSet<E> extends TAbstractSet<E> implements TCloneable, TSerializable {
    transient THashMap<E, THashSet<E>> backingMap;

    public THashSet() {
        this(new THashMap<>());
    }

    public THashSet(int capacity) {
        this(new THashMap<>(capacity));
    }

    public THashSet(int capacity, float loadFactor) {
        this(new THashMap<>(capacity, loadFactor));
    }

    public THashSet(TCollection<? extends E> collection) {
        this(new THashMap<>(THashMap.capacity(Math.max(collection.size(), 12))));
        addAll(collection);
    }

    THashSet(THashMap<E, THashSet<E>> backingMap) {
        this.backingMap = backingMap;
    }

    @Override
    public boolean add(E object) {
        return backingMap.put(object, this) == null;
    }

    @Override
    public void clear() {
        backingMap.clear();
    }

    @Override
    public boolean contains(Object object) {
        return backingMap.containsKey(object);
    }

    @Override
    public boolean isEmpty() {
        return backingMap.isEmpty();
    }

    @Override
    public TIterator<E> iterator() {
        return backingMap.keySet().iterator();
    }

    @Override
    public boolean remove(Object object) {
        return backingMap.remove(object) != null;
    }

    @Override
    public int size() {
        return backingMap.size();
    }

    @Override
    public Object clone() {
        return clone0();
    }

    @Rename("clone")
    @SuppressWarnings("unchecked")
    public TObject clone0() {
        try {
            THashSet<E> clone = (THashSet<E>) super.clone();
            clone.backingMap = (THashMap<E, THashSet<E>>) backingMap.clone();
            return clone;
        } catch (TCloneNotSupportedException e) {
            return null;
        }
    }

    public static <T> THashSet<T> newHashSet(int size) {
        if (size < 0) {
            throw new TIllegalArgumentException("Negative number of elements: " + size);
        }
        return new THashSet<>(THashMap.capacity(size));
    }
}
