import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.PrintStream;
import java.lang.reflect.InvocationTargetException;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Scanner;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import javax.tools.DiagnosticCollector;
import javax.tools.FileObject;
import javax.tools.ForwardingJavaFileManager;
import javax.tools.JavaCompiler;
import javax.tools.JavaFileManager;
import javax.tools.JavaFileObject;
import javax.tools.SimpleJavaFileObject;
import javax.tools.ToolProvider;

/**
 * Compiles and runs many small programs in one Java process, for verify-java.mjs.
 *
 * Every line on standard input is one program: its number, the name of its main
 * class, its source and one input text per run. Every run answers with one line:
 * the program's number, the run's number, what happened (DONE, BUILD, THREW or
 * LATE), what it printed and the words of the error. All texts are base64.
 */
public class Programs {
  static final int SECONDS = 5;
  static final InheritableThreadLocal<OutputStream> screen = new InheritableThreadLocal<>();
  static final InheritableThreadLocal<InputStream> keys = new InheritableThreadLocal<>();

  /** Programs print to System.out at the same time, so each thread gets its own screen. */
  static class SplitOutput extends OutputStream {
    @Override public void write(int b) {
      write(new byte[] {(byte) b}, 0, 1);
    }

    @Override public void write(byte[] bytes, int from, int count) {
      ByteArrayOutputStream mine = (ByteArrayOutputStream) screen.get();
      if (mine != null && mine.size() < 100_000) mine.write(bytes, from, count);
    }
  }

  static class SplitInput extends InputStream {
    @Override public int read() throws java.io.IOException {
      return keys.get().read();
    }

    @Override public int read(byte[] bytes, int from, int count) throws java.io.IOException {
      return keys.get().read(bytes, from, count);
    }

    @Override public int available() throws java.io.IOException {
      return keys.get().available();
    }
  }

  static class Source extends SimpleJavaFileObject {
    final String text;

    Source(String name, String text) {
      super(URI.create("string:///" + name + ".java"), Kind.SOURCE);
      this.text = text;
    }

    @Override public CharSequence getCharContent(boolean ignore) {
      return text;
    }
  }

  static class Compiled extends SimpleJavaFileObject {
    final ByteArrayOutputStream bytes = new ByteArrayOutputStream();

    Compiled(String name) {
      super(URI.create("memory:///" + name.replace('.', '/') + ".class"), Kind.CLASS);
    }

    @Override public OutputStream openOutputStream() {
      return bytes;
    }
  }

  /** Keeps the compiled classes in memory and loads them again from there. */
  static class Memory extends ClassLoader {
    final Map<String, Compiled> classes = new HashMap<>();

    Memory() {
      super(ClassLoader.getPlatformClassLoader());
    }

    JavaFileManager over(JavaFileManager real) {
      return new ForwardingJavaFileManager<>(real) {
        @Override public JavaFileObject getJavaFileForOutput(Location to, String name, JavaFileObject.Kind kind, FileObject near) {
          Compiled made = new Compiled(name);
          classes.put(name, made);
          return made;
        }
      };
    }

    @Override protected Class<?> findClass(String name) throws ClassNotFoundException {
      Compiled made = classes.get(name);
      if (made == null) throw new ClassNotFoundException(name);
      byte[] code = made.bytes.toByteArray();
      return defineClass(name, code, 0, code.length);
    }
  }

  static String encode(byte[] bytes) {
    return bytes.length == 0 ? "-" : Base64.getEncoder().encodeToString(bytes);
  }

  static String decode(String text) {
    return text.equals("-") ? "" : new String(Base64.getDecoder().decode(text), StandardCharsets.UTF_8);
  }

  static void answer(PrintStream out, String program, int run, String kind, byte[] printed, String words) {
    out.println(program + " " + run + " " + kind + " " + encode(printed) + " " + encode(words.getBytes(StandardCharsets.UTF_8)));
  }

  static void work(String line, JavaCompiler compiler, PrintStream out) {
    String[] part = line.split(" ");
    var troubles = new DiagnosticCollector<JavaFileObject>();
    var memory = new Memory();
    var files = memory.over(compiler.getStandardFileManager(troubles, null, StandardCharsets.UTF_8));
    boolean built = compiler.getTask(null, files, troubles, List.of("-proc:none", "-Xlint:none"), null,
        List.of(new Source(part[1], decode(part[2])))).call();
    if (!built) {
      answer(out, part[0], 0, "BUILD", new byte[0], troubles.getDiagnostics().get(0).getMessage(null));
      return;
    }
    for (int run = 0; run < part.length - 3; run++) {
      // A fresh loader for each run, so static fields start over.
      var fresh = new Memory();
      fresh.classes.putAll(memory.classes);
      var printed = new ByteArrayOutputStream();
      var input = new ByteArrayInputStream(decode(part[run + 3]).getBytes(StandardCharsets.UTF_8));
      String[] end = {"DONE", ""};
      Thread thread = new Thread(() -> {
        screen.set(printed);
        keys.set(input);
        try {
          var main = fresh.loadClass(part[1]).getMethod("main", String[].class);
          main.invoke(null, (Object) new String[0]);
        } catch (InvocationTargetException error) {
          end[0] = "THREW";
          end[1] = error.getCause().toString();
        } catch (ReflectiveOperationException | LinkageError error) {
          end[0] = "THREW";
          end[1] = error.toString();
        }
      });
      thread.setDaemon(true);
      thread.start();
      try {
        thread.join(SECONDS * 1000L);
      } catch (InterruptedException error) {
        throw new IllegalStateException(error);
      }
      boolean late = thread.isAlive();
      answer(out, part[0], run, late ? "LATE" : end[0], late ? new byte[0] : printed.toByteArray(), end[1]);
    }
  }

  public static void main(String[] args) throws Exception {
    PrintStream out = System.out;
    var in = new Scanner(System.in, StandardCharsets.UTF_8);
    System.setOut(new PrintStream(new SplitOutput(), true, StandardCharsets.UTF_8));
    System.setIn(new SplitInput());
    JavaCompiler compiler = ToolProvider.getSystemJavaCompiler();
    ExecutorService workers = Executors.newFixedThreadPool(Math.max(2, Runtime.getRuntime().availableProcessors() - 2));
    while (in.hasNextLine()) {
      String line = in.nextLine();
      workers.execute(() -> work(line, compiler, out));
    }
    workers.shutdown();
    workers.awaitTermination(30, TimeUnit.MINUTES);
    out.flush();
    System.exit(0);
  }
}
