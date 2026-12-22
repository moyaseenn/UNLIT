package unlit;

/**
 * Given to every class the player writes, so that an object can be drawn with its
 * fields without calling any code of the player's.
 */
public interface Peek {
    /** Calls Look.field once for every field, the parent's first. */
    void unlit$peek();
}
