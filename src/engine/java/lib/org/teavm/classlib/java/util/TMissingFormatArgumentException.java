package org.teavm.classlib.java.util;

/** Not in the library: what String.format throws when it runs out of values. */
public class TMissingFormatArgumentException extends TIllegalFormatException {
    private final String specifier;

    public TMissingFormatArgumentException(String specifier) {
        this.specifier = specifier;
    }

    public String getFormatSpecifier() {
        return specifier;
    }

    @Override
    public String getMessage() {
        return "Format specifier '" + specifier + "'";
    }
}
