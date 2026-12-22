package unlit;

/**
 * On a static method: run it first, whenever the library method of the same name and
 * arguments is called. It gets the same arguments, after the object if there is one.
 * build.mjs makes it so. The value is the class as Java names it.
 */
public @interface Before {
    String value();

    /** The method, when its name cannot be used here. */
    String method() default "";
}
