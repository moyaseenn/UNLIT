package org.teavm.classlib.java.util;

import org.teavm.classlib.java.lang.TIllegalStateException;
import unlit.Instead;

/**
 * The iterators of lists, as a JDK has them. The library's own remember how long the list
 * was at the start. A JDK looks at how long it is now: that is why removing the last but
 * one element inside a for loop ends the loop early instead of throwing.
 */
final class TListWalk<E> implements TListIterator<E> {
    private final TAbstractList<E> list;
    private int at;
    /** the element next or previous gave last, -1 for none */
    private int last = -1;
    private int expected;

    private TListWalk(TAbstractList<E> list, int at) {
        this.list = list;
        this.at = at;
        expected = list.modCount;
    }

    @Instead("java.util.AbstractList")
    static <E> TIterator<E> iterator(TAbstractList<E> list) {
        return new TListWalk<>(list, 0);
    }

    @Instead("java.util.AbstractList")
    static <E> TListIterator<E> listIterator(TAbstractList<E> list, int at) {
        if (at < 0 || at > list.size()) {
            throw new IndexOutOfBoundsException("Index: " + at);
        }
        return new TListWalk<>(list, at);
    }

    /** ArrayList has a loop of its own for this. It stops as soon as the list is changed. */
    @Instead("java.util.ArrayList")
    static <E> void forEach(TArrayList<E> list, java.util.function.Consumer<? super E> action) {
        int expected = list.modCount;
        for (int i = 0; i < list.size() && list.modCount == expected; i++) {
            action.accept(list.get(i));
        }
        if (list.modCount != expected) {
            throw new TConcurrentModificationException();
        }
    }

    private void check() {
        if (list.modCount != expected) {
            throw new TConcurrentModificationException();
        }
    }

    private void checkLast() {
        if (last < 0) {
            throw new TIllegalStateException();
        }
        check();
    }

    @Override
    public boolean hasNext() {
        return at != list.size();
    }

    @Override
    public E next() {
        check();
        if (at >= list.size()) {
            throw new TNoSuchElementException();
        }
        last = at;
        return list.get(at++);
    }

    @Override
    public boolean hasPrevious() {
        return at != 0;
    }

    @Override
    public E previous() {
        check();
        if (at == 0) {
            throw new TNoSuchElementException();
        }
        last = --at;
        return list.get(at);
    }

    @Override
    public int nextIndex() {
        return at;
    }

    @Override
    public int previousIndex() {
        return at - 1;
    }

    @Override
    public void remove() {
        checkLast();
        list.remove(last);
        at = last;
        last = -1;
        expected = list.modCount;
    }

    @Override
    public void set(E element) {
        checkLast();
        list.set(last, element);
    }

    @Override
    public void add(E element) {
        check();
        list.add(at++, element);
        last = -1;
        expected = list.modCount;
    }
}
