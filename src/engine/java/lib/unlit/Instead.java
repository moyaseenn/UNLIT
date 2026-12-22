package unlit;

/**
 * On a static method: it takes the place of the library method of the same name and
 * arguments, or joins the class when it has no such method. If it is public, players may
 * call it too: the compiler hears of it. See Before.
 */
public @interface Instead {
    String value();

    /** The method, when its name cannot be used here. */
    String method() default "";
}
