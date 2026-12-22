/**
 * The Java half of the puzzle factory. One JVM stays up, compiles small
 * programs in memory and runs them, so proving a puzzle takes milliseconds.
 *
 *   java --add-modules jdk.compiler tools/puzzles/Judge.java
 *
 * One JSON job per line comes in and one JSON answer per line goes out, with
 * the same questions as judge.py: run, passes, orders, moments and ideas. The
 * player's code is wrapped the way src/engine/java wraps it: "body" stands
 * inside a method, "members" inside a class, "java-file" is a whole Main.java.
 */
import com.sun.source.tree.*;
import com.sun.source.util.*;
import java.io.*;
import java.lang.reflect.InvocationTargetException;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.regex.*;
import javax.tools.*;

public final class Judge {
    static final PrintStream REPLY = System.out;
    static final JavaCompiler JAVAC = ToolProvider.getSystemJavaCompiler();
    static final StandardJavaFileManager LIBRARY = JAVAC.getStandardFileManager(null, Locale.ENGLISH, StandardCharsets.UTF_8);
    static final List<String> FLAGS = List.of("-proc:none", "-source", "17", "-target", "17", "-Xlint:none", "-Xmaxerrs", "9999", "-g");
    static final String IMPORTS = "import java.util.*; import java.util.function.*; import java.util.stream.*;";

    public static void main(String[] args) throws Exception {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in, StandardCharsets.UTF_8));
        for (String line; (line = in.readLine()) != null; ) {
            Map<String, Object> job = map(new Json(line).value());
            Map<String, Object> answer = new LinkedHashMap<>();
            answer.put("id", job.get("id"));
            try {
                answer.putAll(answer(job));
            } catch (Throwable e) {
                answer.put("fault", e.toString());
            }
            StringBuilder out = new StringBuilder();
            write(answer, out);
            REPLY.println(out);
            REPLY.flush();
        }
    }

    static Map<String, Object> answer(Map<String, Object> job) throws Exception {
        String mode = (String) job.getOrDefault("mode", "body");
        String code = (String) job.get("code");
        return switch ((String) job.get("op")) {
            case "run" -> run(mode, code, new Check((String) job.get("setup"), (String) job.get("call"), null));
            case "passes" -> {
                endless = false;
                List<Integer> caught = failing(mode, List.of(code), checks(job), false).get(0);
                yield Map.of("ok", caught.isEmpty(), "caught", caught, "endless", endless);
            }
            case "orders" -> orders(mode, strings(job.get("lines")), checks(job));
            case "moments" -> moments(mode, code, (String) job.get("setup"));
            case "ideas" -> Map.of("ideas", ideas(code));
            default -> throw new IllegalArgumentException("no such op");
        };
    }

    // ---- programs

    record Check(String setup, String call, String want) { }

    static List<Check> checks(Map<String, Object> job) {
        List<Check> out = new ArrayList<>();
        for (Object o : (List<?>) job.get("checks")) {
            Map<String, Object> c = map(o);
            out.add(new Check((String) c.getOrDefault("setup", ""), (String) c.getOrDefault("call", ""), (String) c.get("want")));
        }
        return out;
    }

    // A loop that never ends would hang the judge, so every loop counts.
    static final Pattern LOOP = Pattern.compile("(?m)^(.*\\b(?:for|while) \\(.*\\{|\\s*do \\{)$");
    static final String COUNTER = "static int count$; static void count$() { if (++count$ > 2000) throw new Error(\"TimeLimit\"); }";

    /** A file javac accepts. Each program has a package of its own, so many fit into one compile. */
    static String wrap(String pack, String mode, String code, List<Check> checks) {
        if (mode.equals("java-file")) {
            String counted = LOOP.matcher(code).replaceAll("$1 Main.count\\$();");
            return "package " + pack + "; " + counted.replaceFirst("(public class Main \\{)", "$1 " + Matcher.quoteReplacement(COUNTER));
        }
        String counted = LOOP.matcher(code).replaceAll("$1 Solution.count\\$();");
        StringBuilder text = new StringBuilder("package " + pack + "; " + IMPORTS + " public class Solution { " + COUNTER + "\n");
        if (mode.equals("members")) text.append(counted).append('\n');
        for (int i = 0; i < checks.size(); i++) {
            text.append("public static void check").append(i).append("(String[] args) throws Exception {\n").append(checks.get(i).setup()).append('\n');
            if (mode.equals("body")) text.append(counted).append('\n');
            text.append(checks.get(i).call()).append("\n}\n");
        }
        return text.append("}\n").toString();
    }

    /** Lines above the player's first one, in a file with a single check. */
    static int above(String mode, Check check) {
        return mode.equals("java-file") ? 0 : mode.equals("members") ? 1 : 2 + check.setup().split("\n", -1).length;
    }

    static String type(String mode) { return mode.equals("java-file") ? "Main" : "Solution"; }

    static final class Source extends SimpleJavaFileObject {
        final String text;
        Source(String pack, String mode, String text) {
            super(URI.create("string:///" + pack + "/" + type(mode) + ".java"), Kind.SOURCE);
            this.text = text;
        }
        @Override
        public CharSequence getCharContent(boolean ignore) { return text; }
    }

    static final class Shelf extends ForwardingJavaFileManager<StandardJavaFileManager> {
        final Map<String, ByteArrayOutputStream> classes = new HashMap<>();
        Shelf() { super(LIBRARY); }
        @Override
        public JavaFileObject getJavaFileForOutput(Location where, String name, JavaFileObject.Kind kind, FileObject from) {
            return new SimpleJavaFileObject(URI.create("mem:///" + name.replace('.', '/') + ".class"), kind) {
                @Override
                public OutputStream openOutputStream() {
                    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
                    classes.put(name, bytes);
                    return bytes;
                }
            };
        }
        /** A fresh copy of the program: nothing is left over from the last run. */
        Class<?> load(String name) throws ClassNotFoundException {
            return new ClassLoader(ClassLoader.getPlatformClassLoader()) {
                @Override
                protected Class<?> findClass(String wanted) throws ClassNotFoundException {
                    ByteArrayOutputStream bytes = classes.get(wanted);
                    if (bytes == null) throw new ClassNotFoundException(wanted);
                    return defineClass(wanted, bytes.toByteArray(), 0, bytes.size());
                }
            }.loadClass(name);
        }
    }

    static List<Diagnostic<? extends JavaFileObject>> compile(Shelf shelf, Collection<Source> sources) {
        DiagnosticCollector<JavaFileObject> found = new DiagnosticCollector<>();
        JAVAC.getTask(null, shelf, found, FLAGS, null, sources).call();
        return found.getDiagnostics().stream().filter(d -> d.getKind() == Diagnostic.Kind.ERROR).toList();
    }

    /** What the program prints, up to the point where it stops. */
    static Throwable launch(Shelf shelf, String pack, String mode, int check, String stdin, ByteArrayOutputStream out) throws Exception {
        PrintStream old = System.out;
        InputStream keys = System.in;
        System.setOut(new PrintStream(out, true, StandardCharsets.UTF_8));
        System.setIn(new ByteArrayInputStream(stdin.getBytes(StandardCharsets.UTF_8)));
        try {
            Class<?> type = shelf.load(pack + "." + type(mode));
            type.getMethod(mode.equals("java-file") ? "main" : "check" + check, String[].class).invoke(null, (Object) new String[0]);
            return null;
        } catch (InvocationTargetException e) {
            return e.getCause();
        } catch (NoSuchMethodException e) {
            return e;
        } finally {
            System.setOut(old);
            System.setIn(keys);
        }
    }

    static Map<String, Object> run(String mode, String code, Check check) throws Exception {
        Shelf shelf = new Shelf();
        int above = above(mode, check);
        List<Diagnostic<? extends JavaFileObject>> errors = compile(shelf, List.of(new Source("p", mode, wrap("p", mode, code, List.of(check)))));
        Map<String, Object> answer = new HashMap<>();
        answer.put("out", "");
        answer.put("err", null);
        if (!errors.isEmpty()) {
            answer.put("err", trouble("Compile", errors.get(0).getMessage(Locale.ENGLISH), (int) errors.get(0).getLineNumber() - above));
            return answer;
        }
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Throwable e = launch(shelf, "p", mode, 0, mode.equals("java-file") ? check.setup() : "", out);
        answer.put("out", out.toString(StandardCharsets.UTF_8));
        if (e != null) {
            int line = 0;
            for (StackTraceElement f : e.getStackTrace()) if ((type(mode) + ".java").equals(f.getFileName())) { line = f.getLineNumber() - above; break; }
            answer.put("err", trouble(ranOn(e) ? "TimeLimit" : e.getClass().getSimpleName(), String.valueOf(e.getMessage()), line));
        }
        return answer;
    }

    static boolean ranOn(Throwable e) { return e instanceof Error && "TimeLimit".equals(e.getMessage()); }

    static Map<String, Object> trouble(String kind, String message, int line) {
        return Map.of("kind", kind, "message", message, "line", line);
    }

    static String seen(String out) {
        return out.replaceAll("(?m)[ \\t]+$", "").replaceAll("\\n+$", "");
    }

    /** Whether a program ran on and on since this was last looked at. */
    static boolean endless;

    /**
     * The checks that each of these programs fails, or only the first one of them. All
     * checks are built in one go, as in the game, so a program that does not compile for
     * one of them fails them all. Programs share compiles too, a hundred at a time.
     */
    static List<List<Integer>> failing(String mode, List<String> programs, List<Check> checks, boolean first) throws Exception {
        List<List<Integer>> out = new ArrayList<>();
        for (int from = 0; from < programs.size(); from += 100) {
            Map<String, Source> sources = new LinkedHashMap<>();
            for (int i = from; i < Math.min(from + 100, programs.size()); i++) sources.put("p" + i, new Source("p" + i, mode, wrap("p" + i, mode, programs.get(i), checks)));
            Shelf shelf = new Shelf();
            // One broken program would keep the others from being built, so it leaves and the rest go again.
            while (!sources.isEmpty()) {
                Set<String> broken = new HashSet<>();
                for (var d : compile(shelf, sources.values())) broken.add(d.getSource().toUri().getPath().split("/")[1]);
                if (broken.isEmpty()) break;
                shelf.classes.clear();
                sources.keySet().removeAll(broken);
            }
            for (int i = from; i < Math.min(from + 100, programs.size()); i++) {
                boolean built = sources.containsKey("p" + i);
                List<Integer> failed = new ArrayList<>();
                for (int c = 0; c < checks.size() && !(first && !failed.isEmpty()); c++) {
                    ByteArrayOutputStream printed = new ByteArrayOutputStream();
                    Throwable e = built ? launch(shelf, "p" + i, mode, c, mode.equals("java-file") ? checks.get(c).setup() : "", printed) : null;
                    endless |= ranOn(e);
                    if (!built || e != null || !seen(printed.toString(StandardCharsets.UTF_8)).equals(seen(checks.get(c).want()))) failed.add(c);
                }
                out.add(failed);
            }
        }
        return out;
    }

    // ---- orders

    static final String TYPE = "(?:int|double|boolean|char|long|String|var|[A-Z]\\w*)(?:<[^()]*?>)?(?:\\[\\])*";
    static final Pattern DECLARES = Pattern.compile("\\b" + TYPE + " ([a-z]\\w*)(?= ?(?:=(?!=)|;|:|,|\\)))");
    static final Pattern NAME = Pattern.compile("(?<![\\w.])([a-z]\\w*)\\b(?! ?\\()");

    /** One line of a shuffled program, and what has to be true where it stands. */
    static final class Row {
        final String text, bare, opens;
        final Set<String> declares = new HashSet<>(), uses = new HashSet<>();
        final int up, down;
        /** whether the statement goes on in the next line */
        final boolean open;
        boolean goesOn = false;
        String home = "";
        Row(String line) {
            text = line;
            bare = line.replaceAll("\"(?:\\\\.|[^\"])*\"|'(?:\\\\.|[^'])'", "0").trim();
            for (Matcher m = DECLARES.matcher(bare); m.find(); ) declares.add(m.group(1));
            down = bare.startsWith("}") ? 1 : 0;
            open = bare.matches("[^@].*[^;{}]");
            long opened = bare.chars().filter(c -> c == '{').count(), closed = bare.chars().filter(c -> c == '}').count();
            up = (int) (opened - closed) + down;
            opens = up <= 0 ? "" : bare.matches(".*\\b(class|interface|enum|record) .*") ? "class"
                : bare.matches("(\\} )?else if .*|if .*") ? "if" : bare.matches("(\\} )?else .*") ? "else"
                : bare.matches("(for|while|do) .*") ? "loop" : bare.startsWith("switch ") ? "switch"
                : bare.startsWith("try (") ? "closing" : bare.startsWith("try ") ? "try"
                : bare.matches("\\} catch .*") ? "try-done" : bare.matches("\\} finally .*") ? "else" : "method";
        }
    }

    static boolean ends(Row r) {
        return r.bare.matches("(return\\b.*|break|continue|throw .*);");
    }

    /** Where a line stands: in a file, in a class, or in a method. */
    static String place(Deque<String> blocks, String outside) {
        for (String b : blocks) if (b.equals("class")) return "class"; else return b.equals("switch") ? "switch" : "method";
        return outside;
    }

    static Map<String, Object> orders(String mode, List<String> lines, List<Check> checks) throws Exception {
        String outside = mode.equals("java-file") ? "file" : mode.equals("members") ? "class" : "method";
        List<Row> rows = lines.stream().map(Row::new).toList();
        // Names of fields may be used anywhere, names of variables only below them.
        Set<String> variables = new HashSet<>(), fields = new HashSet<>();
        Deque<String> blocks = new ArrayDeque<>();
        for (Row r : rows) {
            for (int i = 0; i < r.down; i++) blocks.poll();
            r.home = place(blocks, outside);
            r.goesOn = r != rows.get(0) && rows.get(rows.indexOf(r) - 1).open;
            (r.home.equals("class") && !r.opens.equals("method") ? fields : variables).addAll(r.declares);
            if (r.up > 0) blocks.push(r.opens);
        }
        variables.removeAll(fields);
        for (Row r : rows) for (Matcher m = NAME.matcher(r.bare); m.find(); ) if (variables.contains(m.group(1)) && !r.declares.contains(m.group(1))) r.uses.add(m.group(1));

        List<int[]> found = new ArrayList<>();
        search(rows, outside, new int[rows.size()], 0, new boolean[rows.size()], new ArrayDeque<>(), new ArrayDeque<>(List.of(new HashSet<>())), "", found);
        List<List<Integer>> failed = failing(mode, found.stream().map(o -> String.join("\n", Arrays.stream(o).mapToObj(lines::get).toList())).toList(), checks, true);
        List<Object> good = new ArrayList<>();
        for (int i = 0; i < found.size(); i++) if (failed.get(i).isEmpty()) twins(rows, found.get(i), new Integer[lines.size()], 0, good);
        long tried = 1;
        for (int i = 2; i <= lines.size(); i++) tried *= i;
        Map<String, Integer> same = new HashMap<>();
        for (String l : lines) tried /= same.merge(l, 1, Integer::sum);
        return Map.of("ways", good.size(), "tried", tried, "good", good);
    }

    /** Java does not care how far in a line stands, so two lines that differ only there may trade places. */
    static void twins(List<Row> rows, int[] order, Integer[] now, int at, List<Object> good) {
        if (at == order.length) {
            good.add(List.of(now));
            return;
        }
        Set<String> tried = new HashSet<>();
        for (int k = 0; k < order.length; k++) {
            if (!rows.get(k).text.trim().equals(rows.get(order[at]).text.trim())) continue;
            if (Arrays.asList(now).subList(0, at).contains(k) || !tried.add(rows.get(k).text)) continue;
            now[at] = k;
            twins(rows, order, now, at + 1, good);
        }
    }

    /** Every order that could compile, without asking javac about the hopeless ones. */
    static void search(List<Row> rows, String outside, int[] order, int at, boolean[] used, Deque<String> blocks, Deque<Set<String>> scopes, String last, List<int[]> found) {
        if (at == rows.size()) {
            if (blocks.isEmpty()) found.add(order.clone());
            if (found.size() > 6000) throw new IllegalStateException("too many orders");
            return;
        }
        Set<String> tried = new HashSet<>();
        for (int k = 0; k < rows.size(); k++) {
            Row r = rows.get(k);
            if (used[k] || !tried.add(r.text.trim())) continue;
            Deque<String> now = new ArrayDeque<>(blocks);
            Deque<Set<String>> names = new ArrayDeque<>();
            for (Set<String> s : scopes) names.addLast(new HashSet<>(s));
            if (r.down > 0) {
                String closed = now.poll();
                if (closed == null) continue;
                names.poll();
                boolean goesOn = r.bare.length() > 1;
                if (closed.equals("try") != r.bare.matches("\\} (catch|finally) .*") && !(closed.equals("try-done") && goesOn)) continue;
                if (r.bare.startsWith("} else") && !closed.equals("if")) continue;
            } else if (last.equals("end")) continue;
            if (last.equals("@") && !r.opens.equals("method") && !r.bare.matches(".*\\) \\{.*\\}")) continue;
            if (last.equals("=") != r.goesOn) continue;
            if (!place(now, outside).equals(r.home)) continue;
            Set<String> visible = new HashSet<>();
            names.forEach(visible::addAll);
            if (!visible.containsAll(r.uses)) continue;
            if (r.up > 0) {
                now.push(r.opens);
                names.push(new HashSet<>());
            }
            names.peek().addAll(r.declares);
            used[k] = true;
            order[at] = k;
            search(rows, outside, order, at + 1, used, now, names, ends(r) ? "end" : r.bare.startsWith("@") ? "@" : r.open ? "=" : "", found);
            used[k] = false;
        }
    }

    // ---- moments: what every name holds each time a line is done

    static final String PROBE = "public static java.util.List<Object[]> seen$ = new java.util.ArrayList<>();"
        + " static void seen$(Object... now) { if (seen$.size() < 400) { for (int i = 2; i < now.length; i += 2) now[i] = show$(now[i]); seen$.add(now); } }"
        + " static Object show$(Object o) {"
        + " if (o instanceof String s) return '\"' + s + '\"';"
        + " if (o instanceof Character c) return \"'\" + c + \"'\";"
        + " if (o instanceof int[] a) return java.util.Arrays.toString(a);"
        + " if (o instanceof Number || o instanceof Boolean) return String.valueOf(o);"
        + " return null; }";

    @SuppressWarnings("unchecked")
    static Map<String, Object> moments(String mode, String code, String setup) throws Exception {
        if (mode.equals("members")) return Map.of("steps", List.of());
        Check check = new Check(setup, "", "");
        String text = wrap("p", mode, code, List.of(check));
        int above = above(mode, check);
        JavacTask task = (JavacTask) JAVAC.getTask(null, LIBRARY, d -> { }, FLAGS, null, List.of(new Source("p", mode, text)));
        CompilationUnitTree unit = task.parse().iterator().next();
        SourcePositions places = Trees.instance(task).getSourcePositions();
        LineMap map = unit.getLineMap();
        TreeMap<Long, String> probes = new TreeMap<>(Comparator.reverseOrder());
        int last = code.split("\n", -1).length;
        new TreeScanner<Void, List<String>>() {
            void probe(Tree line, long at, List<String> names) {
                long n = map.getLineNumber(places.getStartPosition(unit, line)) - above;
                if (n < 1 || n > last) return;
                StringBuilder call = new StringBuilder(" " + type(mode) + ".seen$(" + n);
                for (String name : names) call.append(", \"").append(name).append("\", ").append(name);
                probes.merge(at, call.append(");").toString(), (a, b) -> b + a);
            }
            @Override
            public Void visitBlock(BlockTree block, List<String> outer) {
                List<String> names = new ArrayList<>(outer);
                for (StatementTree s : block.getStatements()) {
                    if (s instanceof VariableTree v) {
                        if (v.getInitializer() == null) continue;
                        names.add(v.getName().toString());
                        probe(s, places.getEndPosition(unit, s), names);
                    } else {
                        if (s instanceof ExpressionStatementTree && !s.toString().contains("count$")) probe(s, places.getEndPosition(unit, s), names);
                        s.accept(this, names);
                    }
                }
                return null;
            }
            Void inside(Tree loop, StatementTree body, List<String> names) {
                if (body instanceof BlockTree) probe(loop, places.getStartPosition(unit, body) + 1, names);
                return body.accept(this, names);
            }
            @Override
            public Void visitForLoop(ForLoopTree loop, List<String> outer) {
                List<String> names = new ArrayList<>(outer);
                for (StatementTree s : loop.getInitializer()) if (s instanceof VariableTree v) names.add(v.getName().toString());
                return inside(loop, loop.getStatement(), names);
            }
            @Override
            public Void visitEnhancedForLoop(EnhancedForLoopTree loop, List<String> outer) {
                List<String> names = new ArrayList<>(outer);
                names.add(loop.getVariable().getName().toString());
                return inside(loop, loop.getStatement(), names);
            }
            @Override
            public Void visitLambdaExpression(LambdaExpressionTree lambda, List<String> names) { return null; }
            @Override
            public Void visitClass(ClassTree type, List<String> names) {
                return type.getSimpleName().toString().matches("Solution|Main") ? super.visitClass(type, names) : null;
            }
        }.scan(unit, new ArrayList<>());
        StringBuilder probed = new StringBuilder(text);
        probes.forEach((at, call) -> probed.insert((int) (long) at, call));
        String file = probed.toString().replaceFirst(Pattern.quote(COUNTER), Matcher.quoteReplacement(COUNTER + " " + PROBE));
        Shelf shelf = new Shelf();
        List<Diagnostic<? extends JavaFileObject>> errors = compile(shelf, List.of(new Source("p", mode, file)));
        if (!errors.isEmpty()) throw new IllegalStateException(errors.get(0).getMessage(Locale.ENGLISH));
        Class<?> loaded = shelf.load("p." + type(mode));
        PrintStream old = System.out;
        System.setOut(new PrintStream(new ByteArrayOutputStream()));
        System.setIn(new ByteArrayInputStream(setup.getBytes(StandardCharsets.UTF_8)));
        try {
            loaded.getMethod(mode.equals("java-file") ? "main" : "check0", String[].class).invoke(null, (Object) new String[0]);
        } catch (InvocationTargetException e) {
            return Map.of("steps", List.of());
        } finally {
            System.setOut(old);
        }
        List<Object> steps = new ArrayList<>();
        for (Object[] now : (List<Object[]>) loaded.getField("seen$").get(null)) {
            Map<String, Object> names = new LinkedHashMap<>();
            for (int i = 1; i < now.length; i += 2) if (now[i + 1] != null) names.put((String) now[i], now[i + 1]);
            steps.add(List.of(now[0], names));
        }
        return Map.of("steps", steps);
    }

    // ---- ideas: the pieces of Java a program uses

    static List<String> ideas(String code) throws IOException {
        for (String mode : code.contains("class Main") ? new String[] {"java-file"} : new String[] {"members", "body"}) {
            boolean[] bad = {false};
            Check none = new Check("", "", "");
            JavacTask task = (JavacTask) JAVAC.getTask(null, LIBRARY, d -> bad[0] |= d.getKind() == Diagnostic.Kind.ERROR, FLAGS, null,
                List.of(new Source("p", mode, wrap("p", mode, code, mode.equals("body") ? List.of(none) : List.of()).replace(COUNTER, "").replaceAll(" (Main|Solution)\\.count\\$\\(\\);", ""))));
            CompilationUnitTree unit = task.parse().iterator().next();
            if (bad[0]) continue;
            Set<String> own = new HashSet<>(List.of("Solution", "Main")), out = new TreeSet<>();
            new TreeScanner<Void, Void>() {
                @Override
                public Void visitClass(ClassTree t, Void v) {
                    own.add(t.getSimpleName().toString());
                    return super.visitClass(t, v);
                }
                @Override
                public Void visitTypeParameter(TypeParameterTree t, Void v) {
                    own.add(t.getName().toString());
                    return super.visitTypeParameter(t, v);
                }
            }.scan(unit, null);
            Set<Tree.Kind> plain = EnumSet.of(Tree.Kind.COMPILATION_UNIT, Tree.Kind.IMPORT, Tree.Kind.PACKAGE, Tree.Kind.IDENTIFIER, Tree.Kind.BLOCK, Tree.Kind.EXPRESSION_STATEMENT,
                Tree.Kind.MODIFIERS, Tree.Kind.PARENTHESIZED, Tree.Kind.MEMBER_SELECT, Tree.Kind.METHOD_INVOCATION, Tree.Kind.PRIMITIVE_TYPE, Tree.Kind.NEW_CLASS);
            new TreeScanner<Void, Void>() {
                @Override
                public Void scan(Tree t, Void v) {
                    if (t != null && !plain.contains(t.getKind())) out.add(t.getKind().name());
                    return super.scan(t, v);
                }
                @Override
                public Void visitImport(ImportTree t, Void v) { return null; }
                @Override
                public Void visitPackage(PackageTree t, Void v) { return null; }
                @Override
                public Void visitIdentifier(IdentifierTree t, Void v) {
                    String name = t.getName().toString();
                    if (Character.isUpperCase(name.charAt(0)) && !own.contains(name)) out.add(name);
                    return null;
                }
                @Override
                public Void visitMethodInvocation(MethodInvocationTree t, Void v) {
                    if (t.getMethodSelect() instanceof MemberSelectTree m) out.add("." + m.getIdentifier());
                    return super.visitMethodInvocation(t, v);
                }
                @Override
                public Void visitPrimitiveType(PrimitiveTypeTree t, Void v) {
                    out.add(t.getPrimitiveTypeKind().name().toLowerCase());
                    return null;
                }
                @Override
                public Void visitModifiers(ModifiersTree t, Void v) {
                    for (Object flag : t.getFlags()) if (!"static public".contains(flag.toString())) out.add(flag.toString());
                    return super.visitModifiers(t, v);
                }
            }.scan(unit, null);
            return List.copyOf(out);
        }
        throw new IllegalArgumentException("cannot read " + code);
    }

    // ---- JSON

    @SuppressWarnings("unchecked")
    static Map<String, Object> map(Object o) { return (Map<String, Object>) o; }

    static List<String> strings(Object o) { return ((List<?>) o).stream().map(String::valueOf).toList(); }

    static final class Json {
        final String s;
        int at = 0;
        Json(String s) { this.s = s; }
        char next() {
            while (Character.isWhitespace(s.charAt(at))) at++;
            return s.charAt(at);
        }
        Object value() {
            char c = next();
            if (c == '{') {
                Map<String, Object> out = new LinkedHashMap<>();
                at++;
                while (next() != '}') {
                    String key = (String) value();
                    next();
                    at++;
                    out.put(key, value());
                    if (next() == ',') at++;
                }
                at++;
                return out;
            }
            if (c == '[') {
                List<Object> out = new ArrayList<>();
                at++;
                while (next() != ']') {
                    out.add(value());
                    if (next() == ',') at++;
                }
                at++;
                return out;
            }
            if (c == '"') {
                StringBuilder out = new StringBuilder();
                for (at++; s.charAt(at) != '"'; at++) {
                    if (s.charAt(at) != '\\') { out.append(s.charAt(at)); continue; }
                    char e = s.charAt(++at);
                    if (e == 'u') {
                        out.append((char) Integer.parseInt(s.substring(at + 1, at + 5), 16));
                        at += 4;
                    } else out.append(e == 'n' ? '\n' : e == 't' ? '\t' : e == 'r' ? '\r' : e == 'b' ? '\b' : e == 'f' ? '\f' : e);
                }
                at++;
                return out.toString();
            }
            int from = at;
            while (at < s.length() && "+-.0123456789eEtrufalsn".indexOf(s.charAt(at)) >= 0) at++;
            String word = s.substring(from, at);
            return switch (word) {
                case "true" -> true;
                case "false" -> false;
                case "null" -> null;
                default -> word.matches("-?\\d+") ? (Object) Long.valueOf(word) : (Object) Double.valueOf(word);
            };
        }
    }

    static void write(Object o, StringBuilder out) {
        if (o instanceof Map<?, ?> m) {
            out.append('{');
            String comma = "";
            for (var e : m.entrySet()) {
                out.append(comma);
                write(String.valueOf(e.getKey()), out);
                out.append(':');
                write(e.getValue(), out);
                comma = ",";
            }
            out.append('}');
        } else if (o instanceof List<?> l) {
            out.append('[');
            String comma = "";
            for (Object x : l) {
                out.append(comma);
                write(x, out);
                comma = ",";
            }
            out.append(']');
        } else if (o instanceof String s) {
            out.append('"');
            for (char c : s.toCharArray()) {
                if (c == '"' || c == '\\') out.append('\\').append(c);
                else if (c < 32 || c > 126) out.append(String.format("\\u%04x", (int) c));
                else out.append(c);
            }
            out.append('"');
        } else out.append(o);
    }
}
