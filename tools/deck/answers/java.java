// Model answers for the CS 067 lessons, written by hand.
//
// Not one program: each block starts with a marker line, "//@ <skill>/<step>",
// and runs to the next marker. tools/deck/extract.mjs uses a block in place of
// the answer the old game stored, which was often right but hard to read. The
// fresh version of a step (five places later) is built from the same block with
// its new names, except for the whole-file programs, whose fresh versions are
// different tasks and have blocks of their own.
//
// Style: braces on every if and loop, one statement per line. One-line methods
// only where the starter writes them that way.

//@ 67-decisions/2
if ("OUTAGE".equals(kind)) {
    System.out.println("URGENT");
} else if (hours >= 24 || "BILLING".equals(kind)) {
    System.out.println("REVIEW");
} else {
    System.out.println("QUEUE");
}

//@ 67-decisions/4
if ("LIVE".equals(mode)) {
    System.out.println("ON AIR");
} else {
    System.out.println("QUIET");
}

//@ 67-scan/0
int count = 0;
while (feed.hasNextInt()) {
    int weight = feed.nextInt();
    if (weight >= 5) {
        count++;
    }
}
System.out.println(count);

//@ 67-scan/1
int sum = 0;
while (feed.hasNextInt()) {
    int weight = feed.nextInt();
    if (weight == -1) {
        break;
    }
    sum += weight;
}
System.out.println(sum);

//@ 67-scan/2
String last = "NONE";
while (feed.hasNext()) {
    if (feed.hasNextInt()) {
        last = Integer.toString(feed.nextInt());
    } else {
        feed.next();
    }
}
System.out.println(last);

//@ 67-scan/4
int count = 0;
while (in.hasNextInt()) {
    int reading = in.nextInt();
    if (reading < 0) {
        count++;
    }
}
System.out.println(count);

//@ 67-arrays/2
int total = 0;
for (int[] row : laps) {
    if (row.length > 0) {
        total += row[row.length - 1];
    }
}
System.out.println(total);

//@ 67-arrays/3
int count = 0;
for (int[] row : rows) {
    for (int seat : row) {
        if (seat == 0) {
            count++;
            break;
        }
    }
}
System.out.println(count);

//@ 67-arrays/4
if (temperatures.length == 0) {
    System.out.println("EMPTY");
} else {
    int last = temperatures[temperatures.length - 1];
    System.out.println(last - temperatures[0]);
}

//@ 67-methods/1
static int minutes(int hours) {
    return hours * 60;
}
static int minutes(int hours, int extra) {
    return minutes(hours) + extra;
}

//@ 67-methods/4
static int change(int price, int paid) {
    if (paid < price) {
        return -1;
    }
    return paid - price;
}

//@ 67-program/3
import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner in = new Scanner(System.in);
    int climbers = in.nextInt();
    in.nextLine();
    String route = in.nextLine();
    System.out.println(route);
    System.out.println((climbers + 3) / 4);
  }
}

//@ 67-program/4
import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner in = new Scanner(System.in);
    int seats = in.nextInt();
    in.nextLine();
    String show = in.nextLine();
    while (in.hasNextInt()) {
      int group = in.nextInt();
      if (group <= seats) {
        seats = seats - group;
      }
    }
    System.out.println(show);
    System.out.println(seats);
  }
}

//@ 67-program/8
import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner in = new Scanner(System.in);
    int climbers = in.nextInt();
    in.nextLine();
    String route = in.nextLine();
    System.out.println(route);
    System.out.println(climbers % 4);
  }
}

//@ 67-program/9
import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner in = new Scanner(System.in);
    int seats = in.nextInt();
    in.nextLine();
    String show = in.nextLine();
    int refused = 0;
    while (in.hasNextInt()) {
      int group = in.nextInt();
      if (group <= seats) {
        seats = seats - group;
      } else {
        refused++;
      }
    }
    System.out.println(show);
    System.out.println(refused);
  }
}

//@ 67-driver/0
import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner in = new Scanner(System.in);
    Fare bill = new Fare(in.nextInt());
    bill.reduce(in.nextInt());
    System.out.println(bill.amount());
  }
}
class Fare {
  private int value;
  Fare(int start) { value = start; }
  void reduce(int n) {
    value = Math.max(0, value - n);
  }
  int amount() { return value; }
}

//@ 67-driver/1
import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner in = new Scanner(System.in);
    Jar first = new Jar(in.nextInt());
    Jar second = new Jar(in.nextInt());
    int request = in.nextInt();
    if (request <= first.count()) {
      first.change(-request);
      second.change(request);
    }
    System.out.println(first.count() + " " + second.count());
  }
}
class Jar {
  private int coins;
  Jar(int n) { coins = n; }
  int count() { return coins; }
  void change(int n) { coins += n; }
}

//@ 67-driver/2
import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner in = new Scanner(System.in);
    Hill trail = new Hill();
    while (in.hasNextInt()) {
      trail.move(in.nextInt());
    }
    System.out.println(trail.peak());
  }
}
class Hill {
  private int here = 0;
  private int highest = 0;
  void move(int n) {
    here += n;
    highest = Math.max(highest, here);
  }
  int peak() { return highest; }
}

//@ 67-driver/3
import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner in = new Scanner(System.in);
    Lift cab = new Lift();
    while (in.hasNext()) {
      cab.go(in.next());
    }
    System.out.println(cab.floor());
  }
}
class Lift {
  private int floor = 1;
  void go(String word) {
    if (word.equals("UP") && floor < 5) {
      floor++;
    } else if (word.equals("DOWN") && floor > 1) {
      floor--;
    }
  }
  int floor() { return floor; }
}

//@ 67-driver/4
import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner in = new Scanner(System.in);
    Cuts film = new Cuts(in.next());
    while (in.hasNext()) {
      film.take(in.next());
    }
    System.out.println(film.total());
  }
}
class Cuts {
  private String last;
  private int count = 0;
  Cuts(String first) { last = first; }
  void take(String name) {
    if (!name.equals(last)) {
      count++;
    }
    last = name;
  }
  int total() { return count; }
}

//@ 67-driver/6
import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner in = new Scanner(System.in);
    Jar first = new Jar(in.nextInt());
    Jar second = new Jar(in.nextInt());
    int moved = Math.min(in.nextInt(), first.count());
    first.change(-moved);
    second.change(moved);
    System.out.println(first.count() + " " + second.count());
  }
}
class Jar {
  private int coins;
  Jar(int n) { coins = n; }
  int count() { return coins; }
  void change(int n) { coins += n; }
}

//@ 67-driver/7
import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner in = new Scanner(System.in);
    Hill trail = new Hill(in.nextInt());
    while (in.hasNextInt()) {
      trail.move(in.nextInt());
    }
    System.out.println(trail.peak());
  }
}
class Hill {
  private int here;
  private int highest;
  Hill(int start) {
    here = start;
    highest = start;
  }
  void move(int n) {
    here += n;
    highest = Math.max(highest, here);
  }
  int peak() { return highest; }
}

//@ 67-driver/8
import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner in = new Scanner(System.in);
    Lift cab = new Lift();
    while (in.hasNext()) {
      cab.go(in.next());
    }
    System.out.println(cab.ignored());
  }
}
class Lift {
  private int floor = 1;
  private int ignored = 0;
  void go(String word) {
    if (word.equals("UP") && floor < 5) {
      floor++;
    } else if (word.equals("DOWN") && floor > 1) {
      floor--;
    } else {
      ignored++;
    }
  }
  int ignored() { return ignored; }
}

//@ 67-driver/9
import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner in = new Scanner(System.in);
    Cuts film = new Cuts(in.next());
    while (in.hasNext()) {
      film.take(in.next());
    }
    System.out.println(film.total());
  }
}
class Cuts {
  private String last;
  private int count = 0;
  Cuts(String first) { last = first; }
  void take(String name) {
    if (!name.equalsIgnoreCase(last)) {
      count++;
    }
    last = name;
  }
  int total() { return count; }
}

//@ 67-state/1
static class Cabin {
    private int free;
    Cabin(int seats) { free = seats; }
    boolean book(int n) {
        if (n <= 0 || n > free) {
            return false;
        }
        free -= n;
        return true;
    }
    int left() { return free; }
}

//@ 67-state/2
static class Timer {
    private int fastest = -1;
    void lap(int seconds) {
        if (fastest == -1 || seconds < fastest) {
            fastest = seconds;
        }
    }
    int best() { return fastest; }
    void reset() { fastest = -1; }
}

//@ 67-order/2
record Racer(String name, int points) {}
static void order(List<Racer> racers) {
    racers.sort(Comparator.comparing(Racer::points).reversed()
        .thenComparing(Racer::name));
}

//@ 67-inheritance/3
abstract static class Check { abstract boolean accepts(int n); }
static class Shifted extends Check {
    private final Check base;
    private final int offset;
    Shifted(Check base, int offset) {
        this.base = base;
        this.offset = offset;
    }
    @Override boolean accepts(int n) {
        return base.accepts(n + offset);
    }
}

//@ 67-strategy/1
interface Rate { int quote(int boxes); }
static int bill(Rate rate, int[] loads) {
    int total = 0;
    for (int boxes : loads) {
        total += rate.quote(boxes);
    }
    return total;
}

//@ 67-strategy/3
interface Rule { boolean ok(String s); }
static int choose(List<String> items, Rule rule) {
    for (int i = 0; i < items.size(); i++) {
        if (rule.ok(items.get(i))) {
            return i;
        }
    }
    return -1;
}

//@ 67-strategy/4
interface Shift { int move(int time); }
static class Offset implements Shift {
    private final int minutes;
    Offset(int minutes) { this.minutes = minutes; }
    public int move(int time) { return time + minutes; }
}

//@ 67-validation/0
static int roundTrip(int miles) {
    if (miles < 0) {
        throw new IllegalArgumentException();
    }
    return miles * 2;
}

//@ 67-validation/1
static int reading(String raw, int fallback) {
    try {
        return Integer.parseInt(raw.trim());
    } catch (NumberFormatException ex) {
        return fallback;
    }
}

//@ 67-validation/2
static class Stock {
    private int count;
    Stock(int n) { count = n; }
    int left() { return count; }
    void take(int n) {
        if (n <= 0) {
            throw new IllegalArgumentException();
        }
        if (n > count) {
            throw new IllegalStateException();
        }
        count -= n;
    }
}

//@ 67-validation/4
static int checked(int n) {
    if (n < 0 || n > 100) {
        throw new IllegalArgumentException();
    }
    return n;
}

//@ 67-trace/1
import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner in = new Scanner(System.in);
    int distance = in.nextInt();
    int minutes = in.nextInt();
    Pace.report(distance, minutes);
  }
}
class Pace {
  static void report(int n, int m) {
    System.out.println(rate(n, m));
  }
  static int rate(int d, int t) {
    if (t == 0) {
      return -1;
    }
    return d / t;
  }
}

//@ 67-trace/3
import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner in = new Scanner(System.in);
    int position = in.nextInt();
    String word = in.next();
    if (position < 1 || position > word.length()) {
      System.out.println("NONE");
    } else {
      System.out.println(word.charAt(position - 1));
    }
  }
}

//@ 67-trace/4
import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner in = new Scanner(System.in);
    int total = 0;
    boolean found = false;
    while (in.hasNext()) {
      try {
        total += Integer.parseInt(in.next());
        found = true;
      } catch (NumberFormatException ex) {
        // Not a whole number, so go on to the next word.
      }
    }
    if (found) {
      System.out.println(total);
    } else {
      System.out.println("NONE");
    }
  }
}

//@ 67-trace/6
import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner in = new Scanner(System.in);
    int distance = in.nextInt();
    int minutes = in.nextInt();
    Pace.report(distance, minutes);
  }
}
class Pace {
  static void report(int n, int m) {
    System.out.println(rate(n, m));
  }
  static int rate(int d, int t) {
    if (d == 0) {
      return -1;
    }
    return t / d;
  }
}

//@ 67-trace/8
import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner in = new Scanner(System.in);
    int position = in.nextInt();
    String word = in.next();
    if (position < 1 || position > word.length()) {
      System.out.println("NONE");
    } else {
      System.out.println(word.charAt(word.length() - position));
    }
  }
}

//@ 67-trace/9
import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner in = new Scanner(System.in);
    int best = 0;
    boolean found = false;
    while (in.hasNext()) {
      try {
        int value = Integer.parseInt(in.next());
        if (!found || value > best) {
          best = value;
        }
        found = true;
      } catch (NumberFormatException ex) {
        // Not a whole number, so go on to the next word.
      }
    }
    if (found) {
      System.out.println(best);
    } else {
      System.out.println("NONE");
    }
  }
}

//@ 67-tests/0
interface Lift { boolean accepts(int load); }
static boolean passes(Lift lift) {
    return !lift.accepts(0) && lift.accepts(1)
        && lift.accepts(5) && !lift.accepts(6);
}

//@ 67-tests/1
interface Label { String join(String zone, String id); }
static boolean passes(Label label) {
    return "N-7".equals(label.join("N", "7"))
        && "2".equals(label.join("", "2"));
}

//@ 67-index/1
static Map<String, Integer> count(List<String> scans) {
    Map<String, Integer> counts = new TreeMap<>();
    for (String station : scans) {
        counts.put(station, counts.getOrDefault(station, 0) + 1);
    }
    return counts;
}

//@ 67-index/2
static Map<String, Integer> balance(String[] items, int[] changes) {
    Map<String, Integer> totals = new TreeMap<>();
    for (int i = 0; i < items.length; i++) {
        int total = totals.getOrDefault(items[i], 0) + changes[i];
        if (total == 0) {
            totals.remove(items[i]);
        } else {
            totals.put(items[i], total);
        }
    }
    return totals;
}

//@ 67-index/4
Set<String> active = new LinkedHashSet<>();
for (String channel : channels) {
    if (!"OFF".equals(channel)) {
        active.add(channel);
    }
}
System.out.println(active);

//@ 67-generics/1
static <T> List<T> alternate(List<T> items) {
    List<T> result = new ArrayList<>();
    for (int i = 0; i < items.size(); i += 2) {
        result.add(items.get(i));
    }
    return result;
}

//@ 67-generics/2
static double positive(List<? extends Number> values) {
    double sum = 0.0;
    for (Number value : values) {
        double x = value.doubleValue();
        if (x > 0) {
            sum += x;
        }
    }
    return sum;
}

//@ 67-generics/3
static <T> List<T> visible(List<T> feed, Set<T> muted) {
    List<T> kept = new ArrayList<>();
    for (T item : feed) {
        if (!muted.contains(item)) {
            kept.add(item);
        }
    }
    return kept;
}

//@ 67-events/0
static class Panel {
    private int value;
    void press(String command) {
        if ("UP".equals(command)) {
            value++;
        } else if ("DOWN".equals(command) && value > 0) {
            value--;
        } else if ("RESET".equals(command)) {
            value = 0;
        }
    }
    int read() { return value; }
}

//@ 67-events/1
static class Lamp { boolean on; }
static Runnable wire(Lamp lamp) {
    return () -> lamp.on = !lamp.on;
}

//@ 67-events/2
interface Listener { void changed(boolean online); }
static class Monitor {
    private final Listener listener;
    private boolean online;
    Monitor(Listener listener) { this.listener = listener; }
    void set(boolean online) {
        if (online != this.online) {
            this.online = online;
            listener.changed(online);
        }
    }
}

//@ 67-events/3
static class Ticker {
    private final Runnable beat;
    private boolean paused;
    Ticker(Runnable beat) { this.beat = beat; }
    void pause(boolean paused) { this.paused = paused; }
    void tick() {
        if (!paused) {
            beat.run();
        }
    }
}

//@ 67-events/4
static class Beats {
    private int count;
    void event(String name) {
        if ("BELL".equals(name)) {
            count += 2;
        } else if ("CLEAR".equals(name)) {
            count = 0;
        }
    }
    int read() { return count; }
}

//@ 67-repository/2
interface Store {
    int get(String id);
    void save(String id, int n);
}
static boolean move(Store s, String from, String to, int n) {
    if (n <= 0 || from.equals(to)) {
        return false;
    }
    int available = s.get(from);
    if (available < n) {
        return false;
    }
    int present = s.get(to);
    s.save(from, available - n);
    s.save(to, present + n);
    return true;
}

//@ 67-repository/3
interface Store {
    String get(String key);
    void put(String key, String text);
}
static boolean update(Store s, String key, String text) {
    if (text.equals(s.get(key))) {
        return false;
    }
    s.put(key, text);
    return true;
}

//@ 67-repository/4
interface Notes { String find(int room); }
static String note(Notes notes, int room, String fallback) {
    String found = notes.find(room);
    if (found == null) {
        return fallback;
    }
    return found;
}

//@ 67-files/0
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.IOException;
public class Main {
  public static void main(String[] args)
      throws IOException {
    try (BufferedReader in =
        new BufferedReader(
          new InputStreamReader(System.in))) {
      String name = in.readLine();
      String code = in.readLine();
      System.out.println(code + " " + name);
    }
  }
}

//@ 67-files/1
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.IOException;
import java.io.StringWriter;
public class Main {
  public static void main(String[] args)
      throws IOException {
    try (BufferedReader in =
        new BufferedReader(
          new InputStreamReader(System.in));
         StringWriter out =
           new StringWriter()) {
      out.write("[" + in.readLine() + "]");
      out.write("[" + in.readLine() + "]");
      System.out.println(out.toString());
    }
  }
}

//@ 67-files/2
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.IOException;
import java.io.StringWriter;
public class Main {
  public static void main(String[] args)
      throws IOException {
    try (BufferedReader in =
        new BufferedReader(
          new InputStreamReader(System.in));
         StringWriter out =
           new StringWriter()) {
      int number = 0;
      String line = in.readLine();
      while (line != null) {
        String name = line.trim();
        if (!name.isEmpty()) {
          number++;
          out.write(number + ". " + name + "\n");
        }
        line = in.readLine();
      }
      System.out.print(out.toString());
    }
  }
}

//@ 67-files/3
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.IOException;
import java.io.StringWriter;
public class Main {
  public static void main(String[] args)
      throws IOException {
    try (BufferedReader in =
        new BufferedReader(
          new InputStreamReader(System.in));
         StringWriter out =
           new StringWriter()) {
      String field = in.readLine();
      while (field != null) {
        String value = in.readLine();
        if (value == null) {
          value = "?";
        }
        out.write(field + "=" + value + "\n");
        field = in.readLine();
      }
      System.out.print(out.toString());
    }
  }
}

//@ 67-files/4
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.IOException;
import java.io.StringWriter;
public class Main {
  public static void main(String[] args)
      throws IOException {
    try (BufferedReader in =
        new BufferedReader(
          new InputStreamReader(System.in));
         StringWriter out =
           new StringWriter()) {
      boolean any = false;
      String line = in.readLine();
      while (line != null) {
        String name = line.trim();
        if (name.equals("END")) {
          break;
        }
        if (!name.isEmpty()) {
          if (any) {
            out.write(", ");
          }
          out.write(name);
          any = true;
        }
        line = in.readLine();
      }
      if (!any) {
        out.write("NONE");
      }
      System.out.println(out.toString());
    }
  }
}

//@ 67-files/5
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.IOException;
public class Main {
  public static void main(String[] args)
      throws IOException {
    try (BufferedReader in =
        new BufferedReader(
          new InputStreamReader(System.in))) {
      String name = in.readLine();
      String code = in.readLine().trim();
      System.out.println(code + " " + name);
    }
  }
}

//@ 67-files/6
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.IOException;
import java.io.StringWriter;
public class Main {
  public static void main(String[] args)
      throws IOException {
    try (BufferedReader in =
        new BufferedReader(
          new InputStreamReader(System.in));
         StringWriter out =
           new StringWriter()) {
      String first = in.readLine();
      String second = in.readLine();
      out.write("[" + second + "]");
      out.write("[" + first + "]");
      System.out.println(out.toString());
    }
  }
}

//@ 67-files/7
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.IOException;
import java.io.StringWriter;
public class Main {
  public static void main(String[] args)
      throws IOException {
    try (BufferedReader in =
        new BufferedReader(
          new InputStreamReader(System.in));
         StringWriter out =
           new StringWriter()) {
      int number = 0;
      String line = in.readLine();
      while (line != null) {
        number++;
        String name = line.trim();
        if (!name.isEmpty()) {
          out.write(number + ". " + name + "\n");
        }
        line = in.readLine();
      }
      System.out.print(out.toString());
    }
  }
}

//@ 67-files/8
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.IOException;
import java.io.StringWriter;
public class Main {
  public static void main(String[] args)
      throws IOException {
    try (BufferedReader in =
        new BufferedReader(
          new InputStreamReader(System.in));
         StringWriter out =
           new StringWriter()) {
      String field = in.readLine();
      while (field != null) {
        String value = in.readLine();
        if (value == null) {
          out.write(field + "=?\n");
        } else if (!value.isEmpty()) {
          out.write(field + "=" + value + "\n");
        }
        field = in.readLine();
      }
      System.out.print(out.toString());
    }
  }
}

//@ 67-files/9
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.IOException;
import java.io.StringWriter;
public class Main {
  public static void main(String[] args)
      throws IOException {
    try (BufferedReader in =
        new BufferedReader(
          new InputStreamReader(System.in));
         StringWriter out =
           new StringWriter()) {
      boolean any = false;
      String line = in.readLine();
      while (line != null) {
        String name = line.trim();
        if (!name.isEmpty() && !name.equals("END")) {
          if (any) {
            out.write(", ");
          }
          out.write(name);
          any = true;
        }
        line = in.readLine();
      }
      if (!any) {
        out.write("NONE");
      }
      System.out.println(out.toString());
    }
  }
}
