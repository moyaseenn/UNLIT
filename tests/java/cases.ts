/**
 * Small programs that go wrong, or right, in one particular way each, with exactly what the
 * engine has to answer. The deck shows that lessons work. This shows that a player who does
 * something else gets the truth: Java's own words, at the right place on the right line.
 *
 * In the programs «these letters» are where an error has to point. A single « stands on the
 * line that is to blame, when no letters are.
 */
import type { Check, Mode, RunError, Task } from '../../src/engine/types.ts'
import type { Job } from './lab/judge.ts'
import { skills } from './jobs.ts'

interface Marked extends Pick<RunError, 'line' | 'col' | 'endCol'> {
  code: string
}

function unmark(marked: string): Marked {
  const [from, to] = [marked.indexOf('«'), marked.indexOf('»')]
  const code = marked.replace(/[«»]/g, '')
  if (from < 0) return { code, line: undefined, col: undefined, endCol: undefined }
  const before = marked.slice(0, from)
  const line = before.split('\n').length
  if (to < 0) return { code, line, col: undefined, endCol: undefined }
  const col = from - before.lastIndexOf('\n')
  return { code, line, col, endCol: col + Math.max(1, to - from - 1) }
}

const MODES: Record<string, Mode> = { body: 'body', members: 'members', file: 'java-file' }
/** 'body: a name that is not there' */
type Title = `${'body' | 'members' | 'file'}: ${string}`
const modeOf = (title: Title): Mode => MODES[title.slice(0, title.indexOf(':'))] ?? 'body'
const main = (lines: string) => `public class Main {\n    public static void main(String[] args) {\n${lines}\n    }\n}`

// ---- programs javac refuses

const COUNT = { setup: 'int count = 3;' }
const TOO_MANY = 'class, interface, annotation type, enum, record, method or field expected'

const REFUSED: [title: Title, code: string, message: string, detail?: Record<string, string>, check?: Check][] = [
  // names
  ['body: a name that is not there', 'int total = 4;\nSystem.out.println(«totl»);', 'cannot find symbol: variable totl', { name: 'totl', near: 'total' }],
  ['body: a type in small letters', '«string» name = "Mo";\nSystem.out.println(name);', 'cannot find symbol: class string', { near: 'String' }],
  ['body: System in small letters', '«system.out».println(count);', 'package system does not exist', undefined, COUNT],
  ['body: a method in small letters', 'int n = «Integer.parseint»("3");', 'cannot find symbol: method parseint(String)', { location: 'class Integer', near: 'parseInt' }],
  ['body: a method that lists have and texts do not', 'String s = "abc";\nSystem.out.println(«s.size»());', 'cannot find symbol: method size()', { name: 'size', location: 'variable s of type String' }],
  ['body: append on a list', 'List<String> xs = new ArrayList<>();\n«xs.append»("a");', 'cannot find symbol: method append(String)', { location: 'variable xs of type List<String>' }],
  ['body: length without brackets', 'String s = "abc";\nSystem.out.println(«s.length»);', 'cannot find symbol: variable length', { name: 'length' }],
  ['body: a method nobody wrote', 'System.out.println(«twice»(4));', 'cannot find symbol: method twice(int)', { name: 'twice' }],
  ['members: the check asks for a method that is not there', 'static int twice(int n) {\n    return n + n;\n}', 'cannot find symbol: method thrice(int)', { near: 'twice' }, { call: 'System.out.println(thrice(3));' }],
  ['file: a class that was not imported', main('        «Scanner» in = new Scanner(System.in);'), 'cannot find symbol: class Scanner', { name: 'Scanner', location: 'class Main' }],
  ['file: a class that does not exist', 'import «java.util.Lost»;\n' + main(''), 'cannot find symbol: class Lost', { location: 'package java.util' }],
  ['file: a package this Java does not have', 'import «java.net.URL»;\n' + main(''), 'package java.net does not exist'],
  ['body: the same name twice', '«int count = 5;»\nSystem.out.println(count);', 'variable count is already defined in method main(String[])', undefined, COUNT],
  ['members: the same method twice', 'static int one() { return 1; }\n«static int one() {»\n    return 2;\n}', 'method one() is already defined'],
  ['file: a private field of another class', main('        System.out.println(«new Lamp().level»);') + '\nclass Lamp { private int level = 1; }', 'level has private access in Lamp'],
  ['file: a private field of a record', 'record Beacon(String id, int power) {}\n' + main('        System.out.println(«new Beacon("a", 1).id»);'), 'id has private access in Beacon'],

  // types
  ['body: a text for a number', 'int count = «"three"»;\nSystem.out.println(count);', 'incompatible types: String cannot be converted to int'],
  ['body: a number for a text', 'String s = «5»;', 'incompatible types: int cannot be converted to String'],
  ['body: a text for a letter', 'char c = «"a"»;', 'incompatible types: String cannot be converted to char'],
  ['body: a decimal for a whole number', 'int half = «5 / 2.0»;', 'incompatible types: possible lossy conversion from double to int'],
  ['body: one = in a condition', 'int x = 3;\nif («x = 3») {\n    System.out.println("yes");\n}', 'incompatible types: int cannot be converted to boolean'],
  ['body: a text in a list of numbers', 'List<Integer> xs = new ArrayList<>();\nxs.add(«"a"»);', 'incompatible types: String cannot be converted to Integer'],
  ['body: int between < and >', 'List<«int»> xs = new ArrayList<>();', 'unexpected type', { required: 'reference', found: 'int' }],
  ['body: a value on the left side', 'int x = 1;\n«3» = x;', 'unexpected type', { required: 'variable', found: 'value' }],
  ['body: minus with a text', 'String name = "Mo";\nint more = «name - 1»;', "bad operand types for binary operator '-'", { first: 'String', second: 'int' }],
  ['body: a place in a number', 'System.out.println(«count[0]»);', 'array required, but int found', undefined, COUNT],
  ['body: a place in a text', 'String name = "Mo";\nSystem.out.println(«name[0]»);', 'array required, but String found'],
  ['body: a place in a list', 'List<Integer> xs = new ArrayList<>();\nxs.add(1);\nSystem.out.println(«xs[0]»);', 'array required, but List<Integer> found'],
  ['body: a number has no parts', 'System.out.println(«count.length»);', 'int cannot be dereferenced', undefined, COUNT],
  ['members: a value out of a void method', 'static void twice(int n) {\n    return «n + n»;\n}', 'incompatible types: unexpected return value'],
  ['members: a text out of an int method', 'static int name() {\n    return «"Mo"»;\n}', 'incompatible types: String cannot be converted to int'],
  ['members: printing nothing', 'static void go() {}\nstatic void show() {\n    System.out.println(«go()»);\n}', "'void' type not allowed here"],
  ['members: too many arguments', 'static int twice(int n) { return n + n; }\nstatic int test() {\n    return «twice»(2, 3);\n}', 'method twice cannot be applied to given types',
    { required: 'int', found: 'int,int', reason: 'actual and formal argument lists differ in length' }],
  ['members: a class with a promise it does not keep', 'interface Shape { double area(); }\n«static class Dot implements Shape {»\n}', 'Dot is not abstract and does not override abstract method area() in Shape'],
  ['members: a promised method that is not public', 'interface Shape { double area(); }\nstatic class Dot implements Shape {\n    «double area() { return 0; }»\n}',
    'area() in Dot cannot implement area() in Shape: attempting to assign weaker access privileges; was public'],
  ['members: a constructor that nobody can call', 'static class Lamp {\n    Lamp(int level) {}\n}\nstatic Lamp make() {\n    return «new Lamp()»;\n}', 'constructor Lamp in class Lamp cannot be applied to given types', { required: 'int', found: 'no arguments' }],

  // what javac can foresee
  ['members: a way without return', 'static int twice(int n) {\n    int doubled = n + n;\n«}»', 'missing return statement'],
  ['body: a name without a value', 'int total;\nSystem.out.println(«total»);', 'variable total might not have been initialized'],
  ['body: a value on one way only', 'int total;\nif (count > 2) {\n    total = 1;\n}\nSystem.out.println(«total»);', 'variable total might not have been initialized', undefined, COUNT],
  ['body: a final name changed', 'final int k = 1;\n«k» = 2;\nSystem.out.println(k);', 'cannot assign a value to final variable k'],
  ['body: a lambda that changes a name from outside', 'int n = 0;\nRunnable r = () -> «n»++;\nr.run();', 'local variables referenced from a lambda expression must be final or effectively final'],
  ['members: a line after return', 'static int twice(int n) {\n    return n + n;\n    «System.out.println("done");»\n}', 'unreachable statement'],
  ['body: a line after break', 'for (int i = 0; i < 3; i++) {\n    break;\n    «count++;»\n}\nSystem.out.println(count);', 'unreachable statement', undefined, COUNT],
  ['body: a line after an endless loop', 'while (true) {\n    count++;\n}\n«System.out.println(count);»', 'unreachable statement', undefined, COUNT],
  ['body: a switch that forgets some days', 'int day = 3;\nString name = «switch (day) {»\n    case 1 -> "Mon";\n    case 2 -> "Tue";\n};', 'the switch expression does not cover all possible input values'],
  ['members: an exception that nobody announces', 'static void show() {\n    «throw new Exception("stop");»\n}', 'unreported exception Exception; must be caught or declared to be thrown'],
  ['members: an exception that cannot come', 'static void show() {\n    try {\n        int a = 1;\n    } «catch (java.io.IOException e) {»\n    }\n}', 'exception IOException is never thrown in body of corresponding try statement'],
  ['members: an object method called without an object', 'int price() { return 1; }\nstatic int sale() {\n    return «price»();\n}', 'non-static method price() cannot be referenced from a static context'],

  // the shape of the text
  ['body: no semicolon', 'int total = 4«»\nSystem.out.println(total);', "';' expected"],
  ['members: no semicolon after return', 'static int twice(int n) {\n    return n + n«»\n}', "';' expected"],
  ["body: Python's print", 'print("hi")«»', "';' expected"],
  ['body: no closing bracket', 'System.out.println("hello"«;»', "')' or ',' expected"],
  ['body: an if without brackets', 'int x = 1;\nif« »x == 1 {\n    x = 2;\n}', "'(' expected"],
  ['body: a text that does not end', 'System.out.println(«"hello);»', 'unclosed string literal'],
  ['body: a text in the quotes of a letter', "String s = «'abc';»", 'unclosed character literal'],
  ['body: quotes from a word processor', 'System.out.println(«“»hi”);', "illegal character: '\\u201c'"],
  ['body: a comment in Python', '«#» add one\nint a = 1;', "illegal character: '#'"],
  ['body: a plus with nothing after it', 'int total = 4 + «;»\nSystem.out.println(total);', 'illegal start of expression'],
  ['body: new left out', 'List<String> xs = ArrayList<«>»();', 'illegal start of expression'],
  ['body: a sum that is no step', 'int x = 1;\n«x + 1»;', 'not a statement'],
  ['body: else without if', '«e»lse {\n    System.out.println(2);\n}', "'else' without 'if'"],
  ['members: a method without a result type', 'static «t»wice(int n) {\n    return n * 2;\n}', 'invalid method declaration; return type required'],
  ['body: a method where lines go', '«p»ublic static void main(String[] args) {\n    System.out.println(1);\n}', 'illegal start of expression'],
  ['members: the method above never closes', 'static int twice(int n) {\n    return n + n;\n\n«s»tatic int thrice(int n) {\n    return 3 * n;\n}', 'illegal start of expression'],
  ['body: a brace too many before else', 'if (count > 2) {\n    System.out.println(1);\n}\n«}» else {\n    System.out.println(2);\n}', TOO_MANY, undefined, COUNT],
  ['body: a brace too many at the end', 'for (int i = 0; i < 3; i++) {\n    System.out.println(i);\n}\n«}»', TOO_MANY],
  ['members: a brace too many at the end', 'static int one() {\n    return 1;\n}\n«}»', TOO_MANY],
  ['body: a brace never closed', 'for (int i = 0; i < 3; i++) {\n«    System.out.println(i);', 'reached end of file while parsing', { open: '1' }],
  ['members: a brace never closed', 'static int one() {\n    if (true) {\n«        return 1;', 'reached end of file while parsing', { open: '2' }],
  ['file: a brace never closed', 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("ok");\n    }«»\n', 'reached end of file while parsing', { open: '1' }],
  ['body: only the first of two', 'int x = «"a"»;\nint y = "b";', 'incompatible types: String cannot be converted to int'],
  ['body: after an import that was moved up', 'import java.util.List;\nint a = «"x"»;', 'incompatible types: String cannot be converted to int'],
  ['body: lines ended as Windows ends them', 'int total = 4;\r\n\r\nSystem.out.println(«totl»);', 'cannot find symbol: variable totl'],

  // a file that cannot be started
  ['file: a package line', '// my file\n«package demo;\npublic class Main {\n}', 'Leave out the package line.'],
  ['file: another class than Main', '«class Other {}', 'Declare public class Main in Main.java.'],
  ['file: Main is not public', '«class Main { public static void main(String[] a) {} }', 'Declare public class Main in Main.java.'],
  ['file: a public class with another name', '«public class Parcel {»\n    public static void main(String[] args) {}\n}', 'class Parcel is public, should be declared in a file named Parcel.java'],
  ['file: no main method', '\n«public class Main {}', 'Declare public static void main(String[] args) in Main.'],
  ['file: main without static', 'public class Main {\n«    public void main(String[] args) {}\n}', 'Declare public static void main(String[] args) in Main.'],
  ['file: main with a result', 'public class Main {\n«    public static int main(String[] a) { return 1; }\n}', 'Declare public static void main(String[] args) in Main.'],
  ['file: main in the parent only', 'class Parent { public static void main(String[] a) {} }\n«public class Main extends Parent {}', 'Declare public static void main(String[] args) in Main.'],
]

// ---- programs that stop on the way

const scanner = (lines: string) => `import java.util.Scanner;\n${main('        Scanner in = new Scanner(System.in);\n' + lines)}`

const STOPPED: [title: Title, code: string, kind: string, message: string, check?: Check, printed?: string][] = [
  ['body: a division by zero', 'int a = 5;\nint b = 0;\nSystem.out.println("before");\n«System.out.println(a / b);', 'ArithmeticException', '/ by zero', {}, 'before'],
  ['body: past the end of an array', 'int[] a = {1, 2, 3};\nint i = 3;\n«System.out.println(a[i]);', 'ArrayIndexOutOfBoundsException', 'Index 3 out of bounds for length 3'],
  ['body: past the end of a list', 'List<Integer> xs = new ArrayList<>(List.of(1, 2));\n«System.out.println(xs.get(2));', 'IndexOutOfBoundsException', 'Index 2 out of bounds for length 2'],
  ['body: past the end of a text', 'String s = "abc";\n«System.out.println(s.charAt(3));', 'StringIndexOutOfBoundsException', 'Index 3 out of bounds for length 3'],
  ['body: a piece past the end of a text', 'String s = "abc";\n«System.out.println(s.substring(2, 5));', 'StringIndexOutOfBoundsException', 'begin 2, end 5, length 3'],
  ['body: a method of nothing', 'String s = null;\n«System.out.println(s.length());', 'NullPointerException', 'Cannot invoke "String.length()" because "s" is null'],
  ['body: a map without the key', 'Map<String, Integer> m = new HashMap<>();\n«int n = m.get("a");', 'NullPointerException', 'Cannot invoke "Integer.intValue()" because the return value of "Map.get(Object)" is null'],
  ['members: an array that is not there', 'static int first(int[] a) {\n    System.out.println("in");\n«    return a[0];\n}', 'NullPointerException', 'Cannot load from int array because "a" is null', { call: 'System.out.println(first(null));' }, 'in'],
  ['members: the length of nothing', 'static int size(String[] a) {\n    System.out.println("in");\n«    return a.length;\n}', 'NullPointerException', 'Cannot read the array length because "a" is null', { call: 'size(null);' }, 'in'],
  ['body: a text that is no number', '«int n = Integer.parseInt("12a");', 'NumberFormatException', 'For input string: "12a"'],
  ['body: a cast that does not fit', 'Object o = "text";\n«Integer n = (Integer) o;', 'ClassCastException', 'class String cannot be cast to class Integer'],
  ['body: a list changed in its own loop', 'List<Integer> xs = new ArrayList<>(List.of(1, 2, 3));\n«for (int x : xs) {\n    if (x == 1) xs.remove(0);\n}', 'ConcurrentModificationException', ''],
  ['body: a list that cannot change', 'List<Integer> xs = List.of(1, 2);\n«xs.add(3);', 'UnsupportedOperationException', ''],
  ['body: an array of less than nothing', 'int n = -2;\n«int[] a = new int[n];', 'NegativeArraySizeException', '-2'],
  ['body: the end of an iterator', 'Iterator<Integer> it = new ArrayList<Integer>().iterator();\n«it.next();', 'NoSuchElementException', ''],
  ['body: an empty optional', 'Optional<String> o = Optional.empty();\n«System.out.println(o.get());', 'NoSuchElementException', 'No value present'],
  ['file: no more input', scanner('        int a = in.nextInt();\n«        int b = in.nextInt();\n        System.out.println(a + b);'), 'NoSuchElementException', '', { setup: '3' }],
  ['file: a word where a number should be', scanner('«        int a = in.nextInt();'), 'InputMismatchException', '', { setup: 'three' }],
  ['file: no more lines', scanner('        System.out.println(in.nextLine());\n«        System.out.println(in.nextLine());'), 'NoSuchElementException', 'No line found', { setup: 'three' }, 'three'],
  ['members: an exception of their own', 'static class Full extends RuntimeException {\n    Full(String why) { super(why); }\n}\nstatic void put(int n) {\n«    if (n > 2) throw new Full("no room for " + n);\n}', 'Full', 'no room for 3', { call: 'put(3);' }],
  ['members: an exception that is announced', 'static void open(String name) throws Exception {\n«    throw new Exception("no file " + name);\n}', 'Exception', 'no file a', { call: 'open("a");' }],
  ['members: an exception in a constructor', 'static class Box {\n    int size;\n    Box(int size) {\n«        if (size < 0) throw new IllegalArgumentException("size " + size);\n        this.size = size;\n    }\n}', 'IllegalArgumentException', 'size -1', { call: 'new Box(-1);' }],
  ['members: an exception without words', 'static void go() {\n«    throw new IllegalStateException();\n}', 'IllegalStateException', '', { call: 'go();' }],
  ['members: only the first line of the words', 'static void go() {\n«    throw new IllegalStateException("one\\ntwo");\n}', 'IllegalStateException', 'one', { call: 'go();' }],
  ['members: an exception around another', 'static void outer() {\n    try {\n        Integer.parseInt("x");\n    } catch (NumberFormatException e) {\n«        throw new IllegalStateException("wrapped", e);\n    }\n}', 'IllegalStateException', 'wrapped', { call: 'outer();' }],
  ['members: an exception thrown again keeps its place', 'static void outer() throws Exception {\n    try {\n«        Integer.parseInt("x");\n    } catch (NumberFormatException e) {\n        System.out.println("again");\n        throw e;\n    }\n}', 'NumberFormatException', 'For input string: "x"', { call: 'outer();' }, 'again'],
  ['members: the check itself stumbles', 'static String find() {\n    return null;\n}', 'NullPointerException', 'Cannot invoke "String.length()" because the return value of "find()" is null', { call: 'System.out.println(find().length());' }],
  ['members: a null in a sort', 'static void go() {\n    List<String> xs = new ArrayList<>();\n    xs.add(null);\n    xs.add("b");\n«    Collections.sort(xs);\n}', 'NullPointerException', '', { call: 'go();' }],
  ['members: calls without end', 'static int down(int n) {\n«    return down(n + 1);\n}', 'StackOverflowError', '', { call: 'System.out.println(down(1));' }],
  // On one line, because the one that finds the stack full may be either of them.
  ['members: two methods that call each other without end', '«static boolean even(int n) { return n == 0 || odd(n - 1); } static boolean odd(int n) { return n != 0 && even(n - 1); }', 'StackOverflowError', '', { call: 'System.out.println(even(1000));\nSystem.out.println(even(-1));' }, 'true'],
  ['file: a mistake in a second class', scanner('        System.out.println("start");\n        System.out.println(Trips.route(0));') + '\nclass Trips {\n    static int route(int n) { return split(n); }\n«    static int split(int n) { return 5 / n; }\n}', 'ArithmeticException', '/ by zero', {}, 'start'],
]

// ---- programs that never end, or want too much

const LINES = 'still running after 10,000,000 lines'
const ENDLESS: [title: Title, code: string, error: Partial<RunError>, call?: string][] = [
  ['body: while that never gets there', 'int i = 0;\n«while (i < 10) {\n    int k = i;\n    if (k < 0) System.out.println(k);\n}', { kind: 'TimeLimit', message: LINES, detail: { loop: 'while' } }],
  ['body: while (true) and nothing in it', 'int i = 0;\n«while (true);', { kind: 'TimeLimit', message: LINES, detail: { loop: 'while' } }],
  ['body: for that counts the wrong way', '«for (int i = 0; i < 10; i--) {\n    int k = i;\n}', { kind: 'TimeLimit', message: LINES, detail: { loop: 'for' } }],
  ['body: do that never gets there', 'int n = 1;\n«do {\n    n = n * 1;\n} while (n < 5);', { kind: 'TimeLimit', message: LINES, detail: { loop: 'do' } }],
  ['body: the inner loop of two', 'for (int i = 0; i < 3; i++) {\n    int j = 0;\n«    while (j < 3) {\n        int k = j;\n    }\n}', { kind: 'TimeLimit', message: LINES, detail: { loop: 'while' } }],
  ['members: a loop in a method a loop calls', 'static int step(int n) {\n    int m = n + 1;\n    return m - 1;\n}\nstatic void go() {\n    int n = 0;\n«    while (n < 5) {\n        n = step(n);\n    }\n}', { kind: 'TimeLimit', message: LINES, detail: { loop: 'while' } }, 'go();'],
  ['body: a list that grows as fast as its loop', 'List<Integer> xs = new ArrayList<>(List.of(1));\n«for (int i = 0; i < xs.size(); i++) {\n    xs.add(i);\n}', { kind: 'TimeLimit', message: LINES, detail: { loop: 'for' } }],
  ['body: nothing the program catches keeps it going', '«while (true) {\n    try {\n        int a = 1;\n        a++;\n    } catch (Throwable t) {\n        System.out.println("caught");\n    } finally {\n        int b = 2;\n    }\n}', { kind: 'TimeLimit', message: LINES }],
  ['body: a stream without end', '«System.out.println(Stream.iterate(1, x -> x + 1).filter(x -> x < 0).findFirst());', { kind: 'TimeLimit', message: LINES }],
  ['body: printing without end', 'while (true) {\n«    System.out.println("hi");\n}', { kind: 'OutputLimit', message: 'printed more than 20,000 characters' }],
  ['body: printing without end, whatever is caught', 'while (true) {\n    try {\n«        System.out.println("hi");\n    } catch (Throwable t) {\n        System.out.println("caught");\n    } finally {\n        System.out.print("f");\n    }\n}', { kind: 'OutputLimit' }],
  ['body: arrays without end', 'List<int[]> all = new ArrayList<>();\nwhile (true) {\n«    all.add(new int[1000000]);\n}', { kind: 'MemoryLimit', message: 'Java heap space' }],
  ['body: a text that doubles without end', 'String s = "abc";\nwhile (true) {\n«    s = s + s;\n}', { kind: 'MemoryLimit', message: 'Java heap space' }],
  ['body: an array larger than the laptop', '«int[] a = new int[2000000000];', { kind: 'MemoryLimit', message: 'Java heap space' }],
]

// ---- programs that work

/** Every pair is what the program reads, or what is called in it, and what it prints. */
const WORKS: [title: Title, code: string, ...tries: [given: string, want: string][]][] = [
  ['file: a second class, and nothing left over from the check before',
    'import java.util.Scanner;\nclass Bill {\n    int cost(int items) { return 2 * items; }\n}\npublic class Main {\n    static int starts = 0;\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        System.out.println(++starts + "/" + new Bill().cost(in.nextInt()));\n    }\n}',
    ['3\n', '1/6'], ['10\n', '1/20'], ['0\n', '1/0']],
  ['file: every kind of input', scanner('        while (in.hasNextLine()) System.out.println(in.nextLine());'),
    ['a\n\nb\n', 'a\n\nb'], ['', ''], ['  “Hi” 🙌\nA B', '  “Hi” 🙌\nA B'], ['"X";\r\n', '"X";'], ['Ω', 'Ω']],
  ['file: a main with dots', 'public class Main {\n    public static void main(String... words) {\n        System.out.println(words.length);\n    }\n}', ['', '0']],
  ['file: a reader and a writer',
    'import java.io.*;\npublic class Main {\n    public static void main(String[] a) throws IOException {\n        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));\n        StringWriter out = new StringWriter();\n        out.write(in.readLine().trim());\n        System.out.println(out.toString());\n    }\n}',
    [' A B \nC\n', 'A B'], [' Hi', 'Hi']],
  ['body: an import that was copied along', 'import java.util.List;\n\nList<Integer> xs = List.of(1);\nSystem.out.println(xs);', ['', '[1]']],
  ['body: nothing but a comment', '// later', ['', '']],
  ['body: tabs and Windows line ends', 'int a = 1;\r\n\tif (a > 0) {\r\n\t\tSystem.out.println("yes");\r\n\t}\r\n', ['', 'yes']],
  ['body: System.exit ends it, and no finally runs', 'try {\n    System.out.println("a");\n    System.exit(0);\n} finally {\n    System.out.println("never");\n}', ['', 'a']],
  ['body: a long loop is no endless one', 'long sum = 0;\nfor (int i = 0; i < 3000000; i++) {\n    sum += i;\n}\nSystem.out.println(sum);', ['', '4499998500000']],
  ['body: sorting a great many', 'List<Integer> xs = new ArrayList<>();\nfor (int i = 0; i < 100000; i++) xs.add((i * 7919) % 100003);\nCollections.sort(xs);\nSystem.out.println(xs.get(0) + " " + xs.get(99999));', ['', '0 100002']],
  ['body: letters of many languages', 'String s = "héllo wörld 🙌 Ω 日本";\nSystem.out.println(s);\nSystem.out.println(s.length());\nSystem.out.println(new StringBuilder("ab🙌c").reverse());', ['', 'héllo wörld 🙌 Ω 日本\n19\nc🙌ba']],
  ['body: a clock that runs and a sleep that does not', 'long a = System.nanoTime();\nThread.sleep(3000);\nSystem.out.println(System.nanoTime() >= a);\nSystem.out.println(System.currentTimeMillis() > 1700000000000L);', ['', 'true\ntrue']],
  ['body: a thread', 'Thread t = new Thread(() -> System.out.println("in " + Thread.currentThread().getName()));\nt.start();\nt.join();\nSystem.out.println("done");', ['', 'in Thread-0\ndone']],
  ['body: an unchecked list', 'List xs = new ArrayList();\nxs.add(1);\nxs.add("a");\nSystem.out.println(xs);', ['', '[1, a]']],
  ['members: a stack deep enough for any lesson', 'static int sum(int n) {\n    return n == 0 ? 0 : n + sum(n - 1);\n}', ['System.out.println(sum(2500));', '3126250']],
  ['members: too deep, and caught', 'static int down(int n) {\n    return down(n + 1);\n}\nstatic String safe() {\n    try {\n        return "" + down(1);\n    } catch (StackOverflowError e) {\n        return "too deep";\n    }\n}', ['System.out.println(safe() + safe());', 'too deeptoo deep']],
  ['members: where an exception was made', 'static class Box {\n    Box(int size) {\n        check(size);\n    }\n    void check(int n) {\n        if (n < 0) throw new IllegalArgumentException("size " + n);\n    }\n}\nstatic void go() {\n    try {\n        new Box(-1);\n    } catch (RuntimeException e) {\n        e.printStackTrace(System.out);\n    }\n}',
    ['go();', 'java.lang.IllegalArgumentException: size -1\n\tat Solution$Box.check(Solution.java:6)\n\tat Solution$Box.<init>(Solution.java:3)\n\tat Solution.go(Solution.java:11)\n\tat Solution.main(Solution.java)']],
  ['members: the order in which things happen', 'static int say(String s, int v) {\n    System.out.print(s);\n    return v;\n}\nstatic void go() {\n    int[] none = null;\n    int[] two = new int[2];\n    try { none[say("a", 0)] = say("b", 1); } catch (NullPointerException e) { System.out.println(" " + e.getMessage()); }\n    try { two[say("c", 2)] = say("d", 1); } catch (ArrayIndexOutOfBoundsException e) { System.out.println(" " + e.getMessage()); }\n    try { two[say("e", 2)] += say("f", 1); } catch (ArrayIndexOutOfBoundsException e) { System.out.println(" " + e.getMessage()); }\n    try { System.out.println(say("g", 1) / say("h", 0)); } catch (ArithmeticException e) { System.out.println(" " + e.getMessage()); }\n}',
    ['go();', 'ab Cannot store to int array because "none" is null\ncd Index 2 out of bounds for length 2\ne Index 2 out of bounds for length 2\ngh / by zero']],
]

// ---- a way of working

const SKY = [{ setup: 'Sky\n', want: 'Sky' }, { setup: 'Blue water\n', want: 'Blue water' }]
const line = (code: string, helper = '') => `import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    String name = in.nextLine();\n    ${code}\n  }\n}\n${helper}`
const BOOK = 'class Book { private String label; Book(String v){ label=v; } String read(){return label;} }'
const DRIVER = line('System.out.println(new Book(name).read());', BOOK)
const IDLE = line('System.out.println(name);')
const STREAMS = [
  'import java.io.BufferedReader;', 'import java.io.InputStreamReader;', 'import java.io.StringWriter;', 'import java.io.IOException;',
  'public class Main {', ' public static void main(String[] args) throws IOException {',
  '   try (BufferedReader in = new BufferedReader(new InputStreamReader(System.in))) {',
  '     StringWriter out = new StringWriter();', '     out.write(in.readLine());', '     System.out.println(out.toString());', '   }', ' }', '}',
].join('\n')
const READS = STREAMS.replace('out.write(in.readLine());', 'String data = in.readLine();').replace('out.toString()', 'data')
const WRITES = 'import java.io.StringWriter;\n' + line('StringWriter log = new StringWriter(); log.write(name); System.out.println(log);')
const BOTH = STREAMS.replace('System.in))) {', 'System.in));').replace('new StringWriter();', 'new StringWriter()) {')
const LATER = STREAMS.replace('try (BufferedReader', 'BufferedReader').replace('System.in))) {', 'System.in));').replace('out.write', 'try (in; out){ out.write')
const PLAIN = LATER.replace('try (in; out){', '{')

const STATE = 'The output matches. Create an object of a second top-level class and give it a private field to hold its own state.'
const CALL = 'The output matches. Call an instance method on the object you made so it can work with its own state.'
const READ = 'The output matches. Read a line with readLine() on a BufferedReader for this task.'
const WRITE = 'The output matches. Build the text with a call to write() on a StringWriter for this task.'
const CLOSE = 'The output matches. Put both the reader and the writer in try-with-resources so Java closes both when the block ends.'

const FORMS: [name: string, form: string, code: string, missing?: string][] = [
  ['an object with its own state', 'driver', DRIVER],
  ['another name, and this.', 'driver', DRIVER.replaceAll('Book', 'RecordBox').replace('return label', 'return this.label')],
  ['no form at all', 'none', IDLE],
  ['no object', 'driver', IDLE, STATE],
  ['state shared by all', 'driver', DRIVER.replace('private String', 'private static String'), STATE],
  ['state open to all', 'driver', DRIVER.replace('private String', 'String'), STATE],
  ['a class nobody uses', 'driver', line('System.out.println(name);', BOOK), STATE],
  ['an object nobody asks', 'driver', line('new Book(name); System.out.println(name);', BOOK), CALL],
  ['a helper nobody calls', 'driver', line('System.out.println(name);', BOOK).replace('public class Main {', 'public class Main { static String unused(){return new Book("z").read();}'), STATE],
  ['reads and writes', 'reader', STREAMS],
  ['reads and writes', 'writer', STREAMS],
  ['reads and writes', 'streams', STREAMS],
  ['only reads', 'reader', READS],
  ['only writes', 'writer', WRITES],
  ['a helper that reads', 'streams', STREAMS.replace('in.readLine()', 'read(in)').replace('public class Main {', 'public class Main { static String read(BufferedReader src) throws IOException {return src.readLine();}')],
  ['only writes', 'streams', WRITES, READ],
  ['only reads', 'streams', READS, WRITE],
  ['writes in a comment', 'writer', IDLE + '\n// new StringWriter().write("x")', WRITE],
  ['a readLine of their own', 'reader', line('System.out.println(new Box().readLine(name));', 'class Box {String readLine(String s){return s;}}'), READ],
  ['both opened in the brackets', 'managed', BOTH],
  ['both named in the brackets', 'managed', LATER],
  ['only the reader is closed', 'managed', STREAMS, CLOSE],
  ['closing does not matter here', 'streams', PLAIN],
  ['nothing is closed', 'managed', PLAIN, CLOSE],
]

/** What to write in place of the answer's own line, and whether that keeps the rule. */
const MEMBERS: Record<string, { answer: string; keeps: [string, helper?: string][]; breaks: string[] }> = {
  '67-inheritance': {
    answer: 'return super.cost(boxes) + 3;',
    keeps: [['return 3 + super.cost(boxes);'], ['final int initial = super /* fee */ .cost(\n     boxes  ); return initial + 3;'], ['return extra(super.cost(boxes));', '\nstatic int extra(int bill) { return bill + 3; }']],
    breaks: ['return 2 * boxes + 3;', 'return new Courier().cost(boxes) + 3;', 'super.cost(boxes); return 2 * boxes + 3;', 'return 2 * boxes + 3; /* super.cost(boxes) */'],
  },
  '67-encoding': {
    answer: 'return beacon.id() + "," + beacon.power();',
    keeps: [['return String.format("%s,%d", beacon.id(), beacon.power());'], ['String text = beacon /* name */ . id ( );\n    return text + "," + beacon  . power( );'], ['return join(beacon);', '\nstatic String join(Beacon b){ return b.id() + "," + b.power(); }']],
    breaks: ['return beacon.id + "," + beacon.power;', 'return beacon.id() + "," + beacon.power;', 'return beacon.id + "," + beacon.power(); // .id()'],
  },
}
const LINES_OF: Record<string, string> = {
  '67-inheritance': 'Your result matches at this rate. Call super.cost on this object and add 3 to its result. The rate can change.',
  '67-encoding': 'The text matches. Read the record through id() and power(). Direct access to its private fields fails outside the enclosing class.',
}

function memberJobs(): Job[] {
  const jobs: Job[] = []
  for (const [skill, { answer, keeps, breaks }] of Object.entries(MEMBERS))
    for (const step of skills.flatMap(s => s.steps).filter(s => s.memberRule && s.id.startsWith(skill))) {
      const { id, mode, checks, memberRule, answers } = step
      const task: Task = { id, mode, checks, memberRule }
      // The last step gives the class it provides another name.
      const [own] = /\b(Courier|Beacon)Next\b/.exec(answers[0] ?? '') ?? []
      const put = (code: string) => (own ? code.replace(/\b(Courier|Beacon)\b/g, own) : code)
      const given = put(answers[0] ?? '')
      for (const [code, helper = ''] of keeps) jobs.push({ id: `rule ${id}: ${code}`, kind: 'ways of working', task, code: given.replace(put(answer), put(code)) + put(helper), passes: true })
      for (const code of breaks) {
        const whole = given.replace(put(answer), put(code))
        const at = whole.split('\n').findIndex(row => row.includes(put(code).split('\n')[0] ?? '')) + 1
        jobs.push({ id: `rule ${id}: ${code}`, kind: 'ways of working', task, code: whole, passes: false, report: { error: undefined, rule: { message: LINES_OF[skill], line: at } } })
      }
    }
  return jobs
}

// ---- stories, told in full

const STORIES: [title: Title, code: string, check: Check, story: string][] = [
  ['body: names and what they hold', 'int total = 4;\ntotal = total * 2;\nString name = "Mo";\nSystem.out.println(name + total);', {}, `
line 1
int total = 4
line 2
int total = 8
line 3
str name = "Mo"
line 4
out "Mo8\\n"`],
  ['body: a loop that counts', 'int sum = 0;\nfor (int i = 0; i < 2; i++) {\n    sum += i;\n}\nSystem.out.println(sum);', {}, `
line 1
int sum = 0
line 2
int i = 0
test 2 yes
line 3
int sum = 0
line 2
int i = 1
test 2 yes
line 3
int sum = 1
line 2
int i = 2
test 2 no
drop i
line 5
out "1\\n"`],
  ['body: while with if and else in it', 'int n = 5;\nwhile (n > 3) {\n    if (n % 2 == 0) {\n        System.out.println("even");\n    } else {\n        System.out.println("odd");\n    }\n    n--;\n}', {}, `
line 1
int n = 5
line 2
test 2 yes
line 3
test 3 no
line 6
out "odd\\n"
line 8
int n = 4
line 2
test 2 yes
line 3
test 3 yes
line 4
out "even\\n"
line 8
int n = 3
line 2
test 2 no`],
  ['body: a loop over a list', 'List<Integer> xs = new ArrayList<>();\nxs.add(3);\nxs.add(4);\nfor (int x : xs) {\n    System.out.print(x);\n}\nxs.remove(0);', {}, `
line 1
list xs = []
line 2
list xs = [3]
line 3
list xs = [3, 4]
line 4
int x = 3
line 5
out "3"
line 4
int x = 4
line 5
out "4"
line 4
drop x
line 7
list xs = [4]`],
  ['body: an array', 'int[] a = {5, 6};\na[1] = 7;\na[0]++;\nfor (int v : a) System.out.println(v);', {}, `
line 1
list a = [5, 6]
line 2
list a = [5, 7]
line 3
list a = [6, 7]
line 4
int v = 6
out "6\\n"
line 4
int v = 7
out "7\\n"
line 4`],
  ['body: a map', 'Map<String, Integer> m = new HashMap<>();\nm.put("a", 1);\nm.merge("a", 5, Integer::sum);\nfor (String k : m.keySet()) {\n    System.out.println(k + m.get(k));\n}', {}, `
line 1
dict m = {}
line 2
dict m = {a=1}
line 3
dict m = {a=6}
line 4
str k = "a"
line 5
out "a6\\n"
line 4`],
  ['body: every kind of value', "double d = 2.5;\nboolean ok = d > 2;\nchar c = 'x';\nlong big = 5L;\nObject none = null;\nStringBuilder b = new StringBuilder();\nb.append(c);", {}, `
line 1
float d = 2.5
line 2
bool ok = true
line 3
str c = 'x'
line 4
int big = 5
line 5
none none = null
line 6
other b = ""
line 7
other b = "x"`],
  ['body: conditions with more than one part', 'int a = 3;\nif (a > 1 && a < 3) System.out.println("no");\nif (a > 5 || a == 3) System.out.println("yes");\nif (!(a > 2)) a = 5;\ndo {\n    a--;\n} while (a > 1);', {}, `
line 1
int a = 3
line 2
test 2 no
line 3
test 3 yes
out "yes\\n"
line 4
test 4 no
line 6
int a = 2
line 7
test 7 yes
line 6
int a = 1
line 7
test 7 no`],
  ['body: switch, old and new', 'int day = 2;\nString name = switch (day) {\n    case 1 -> "Mon";\n    case 2 -> "Tue";\n    default -> "?";\n};\nswitch (name) {\n    case "Tue":\n        System.out.println("T");\n        break;\n    default:\n        System.out.println("-");\n}', {}, `
line 1
int day = 2
line 2
line 4
str name = "Tue"
line 7
line 9
out "T\\n"
line 10`],
  ['body: try, catch and finally', 'try {\n    int n = Integer.parseInt("x");\n    System.out.println(n);\n} catch (NumberFormatException e) {\n    System.out.println("bad");\n} finally {\n    System.out.println("done");\n}', {}, `
line 2
line 4
other e = NumberFormatException
line 5
out "bad\\n"
drop e
line 7
out "done\\n"`],
  ['members: a call and what comes back', 'static int twice(int n) {\n    int doubled = n + n;\n    return doubled;\n}', { call: 'int got = twice(3);\nSystem.out.println(got);' }, `
  call twice(int n = 3) on 1
  line 2
  int doubled = 6
  line 3
  twice gives int 6
int got = 6
out "6\\n"`],
  ['members: a method that calls itself', 'static int fact(int n) {\n    if (n <= 1) return 1;\n    return n * fact(n - 1);\n}', { call: 'System.out.println(fact(3));' }, `
  call fact(int n = 3) on 1
  line 2
  test 2 no
  line 3
    call fact(int n = 2) on 1
    line 2
    test 2 no
    line 3
      call fact(int n = 1) on 1
      line 2
      test 2 yes
      fact gives int 1
    fact gives int 2
  fact gives int 6
out "6\\n"`],
  ['members: an object that changes', 'static class Lamp {\n    private int level = 1;\n    Lamp(int level) {\n        this.level = level;\n    }\n    void up() {\n        level++;\n    }\n    int level() {\n        return level;\n    }\n}', { call: 'Lamp a = new Lamp(4);\na.up();\nSystem.out.println(a.level());' }, `
  call Lamp.<init>(int level = 4) on 3
  obj this = Lamp[level=0]
  line 2
  obj this = Lamp[level=1]
  line 4
  obj this = Lamp[level=4]
  Lamp.<init> gives none void
obj a = Lamp[level=4]
  call Lamp.up(obj this = Lamp[level=4]) on 6
  line 7
obj a = Lamp[level=5]
  obj this = Lamp[level=5]
  Lamp.up gives none void
  call Lamp.level(obj this = Lamp[level=5]) on 9
  line 10
  Lamp.level gives int 5
out "5\\n"`],
  ['members: something all calls share', 'static int count = 0;\nstatic void add() {\n    count++;\n}', { call: 'add();\nSystem.out.println(count);' }, `
line 1
int count = 0
  call add() on 2
  line 3
int count = 1
  add gives none void
out "1\\n"`],
  ['members: a record', 'record Point(int x, int y) {\n    int sum() { return x + y; }\n}', { call: 'Point p = new Point(1, 2);\nSystem.out.println(p.sum() + " " + p);' }, `
obj p = Point[x=1, y=2]
  call Point.sum(obj this = Point[x=1, y=2]) on 2
  line 2
  Point.sum gives int 3
out "3 Point[x=1, y=2]\\n"`],
  ['body: a lambda, and a loop in it', 'int[] a = {1, 2};\nRunnable r = () -> {\n    for (int v : a) {\n        System.out.print(v);\n    }\n};\nr.run();', {}, `
line 1
list a = [1, 2]
line 2
fn r = lambda
line 7
  call lambda(list a = [1, 2]) on 3
  line 3
  int v = 1
  line 4
out "1"
  line 3
  int v = 2
  line 4
out "2"
  line 3
  lambda gives none void`],
  ['body: a stream on several lines', 'List<String> xs = List.of("b", "a");\nString all = xs.stream()\n    .map(s -> s.toUpperCase())\n    .sorted()\n    .collect(Collectors.joining(","));\nSystem.out.println(all);', {}, `
line 1
list xs = [b, a]
line 2
line 3
line 4
  call lambda(str s = "b") on 3
  line 3
  lambda gives str "B"
  call lambda(str s = "a") on 3
  line 3
  lambda gives str "A"
line 5
str all = "A,B"
line 6
out "A,B\\n"`],
  ['members: an exception on its way up', 'static int half(int n) {\n    return 10 / n;\n}\nstatic String safe(int n) {\n    try {\n        return "" + half(n);\n    } catch (ArithmeticException e) {\n        return "none";\n    }\n}', { call: 'System.out.println(safe(0));' }, `
  call safe(int n = 0) on 4
  line 6
    call half(int n = 0) on 1
    line 2
    half gives other error
  line 7
  other e = ArithmeticException
  line 8
  safe gives str "none"
out "none\\n"`],
  ['members: an exception nobody catches', 'static int half(int n) {\n    return 10 / n;\n}', { call: 'System.out.println(half(0));' }, `
  call half(int n = 0) on 1
  line 2
err 2 ArithmeticException: / by zero`],
  ['file: what is read', scanner('        int n = in.nextInt();\n        while (n > 0) {\n            n = in.nextInt();\n        }'), { setup: '2 0' }, `
line 4
other in = Scanner
line 5
ask "2"
int n = 2
line 6
test 6 yes
line 7
ask "0"
int n = 0
line 6
test 6 no`],
]

// ---- all of them

const MAIN_CHECK = (mode: Mode, check: Check = {}): Task['checks'] => [{ setup: check.setup, call: mode === 'java-file' ? undefined : check.call, want: '' }]

export const caseJobs: Job[] = [
  ...REFUSED.map(([title, marked, message, detail, check]): Job => {
    const { code, ...place } = unmark(marked)
    const mode = modeOf(title)
    return { id: title, kind: 'programs javac refuses', code, task: { id: title, mode, checks: MAIN_CHECK(mode, check) }, passes: false, report: { checks: [], error: { kind: 'Compile', message, ...place, ...(detail ? { detail } : {}) } } }
  }),
  ...STOPPED.map(([title, marked, kind, message, check, printed = '']): Job => {
    const { code, line } = unmark(marked)
    const mode = modeOf(title)
    return { id: title, kind: 'programs that stop on the way', code, task: { id: title, mode, checks: MAIN_CHECK(mode, check) }, passes: false, report: { error: undefined, checks: [{ gotText: printed, error: { kind, message, line, col: undefined } }] } }
  }),
  ...ENDLESS.map(([title, marked, error, call]): Job => {
    const { code, line } = unmark(marked)
    const mode = modeOf(title)
    return { id: title, kind: 'programs without end', code, task: { id: title, mode, checks: MAIN_CHECK(mode, { call }) }, passes: false, report: { error: undefined, checks: [{ error: { ...error, line } }] } }
  }),
  ...WORKS.map(([title, code, ...tries]): Job => {
    const mode = modeOf(title)
    return { id: title, kind: 'programs that work', code, task: { id: title, mode, checks: tries.map(([given, want]) => (mode === 'java-file' ? { setup: given, want } : { call: given, want })) }, passes: true }
  }),
  ...FORMS.map(([name, form, code, missing]): Job => ({
    id: `form ${form}: ${name}`, kind: 'ways of working', code, task: { id: name, mode: 'java-file', form, checks: SKY }, passes: !missing,
    ...(missing ? { report: { error: undefined, rule: { message: missing, line: code.split('\n').findIndex(row => row.includes('static void main')) + 1 } } } : {}),
  })),
  // A wrong value is told before a missing way of working, and a mistake in the code before both.
  { id: 'form driver: a wrong value first', kind: 'ways of working', code: line('System.out.println("Sky");'), task: { id: 'wrong', mode: 'java-file', form: 'driver', checks: SKY }, passes: false, report: { rule: undefined, traceIndex: 1, checks: [{ ok: true }, { ok: false, error: undefined }] } },
  { id: 'form driver: a mistake first', kind: 'ways of working', code: DRIVER.replace('.read()', '.missing()'), task: { id: 'mistake', mode: 'java-file', form: 'driver', checks: SKY }, passes: false, report: { rule: undefined, error: { kind: 'Compile', line: 6 } } },
  ...memberJobs(),
  ...STORIES.map(([title, code, check, story]): Job => ({ id: title, kind: 'stories told in full', code, show: { mode: modeOf(title), check }, story: story.slice(1) })),
]
