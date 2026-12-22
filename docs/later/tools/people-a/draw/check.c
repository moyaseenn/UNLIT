// compiles and links a vertex and a fragment shader with the Mac's own OpenGL, without a window: cc check.c -framework OpenGL -o check; ./check a.vert a.frag
#define GL_SILENCE_DEPRECATION
#include <OpenGL/OpenGL.h>
#include <OpenGL/gl3.h>
#include <stdio.h>
#include <stdlib.h>
static char *text(const char *f) { FILE *h = fopen(f, "rb"); if (!h) { printf("no file %s\n", f); exit(1); } fseek(h, 0, SEEK_END); long n = ftell(h); rewind(h); char *s = malloc(n + 1); fread(s, 1, n, h); s[n] = 0; fclose(h); return s; }
static GLuint make(GLenum kind, const char *f) { GLuint s = glCreateShader(kind); const char *t = text(f); glShaderSource(s, 1, &t, 0); glCompileShader(s); GLint ok; glGetShaderiv(s, GL_COMPILE_STATUS, &ok); char log[8000] = ""; glGetShaderInfoLog(s, 8000, 0, log); printf("%s %s\n%s", f, ok ? "compiles" : "DOES NOT COMPILE", log); return s; }
int main(int n, char **a) {
  CGLPixelFormatAttribute want[] = { kCGLPFAOpenGLProfile, (CGLPixelFormatAttribute)kCGLOGLPVersion_GL4_Core, kCGLPFAAccelerated, 0 }; CGLPixelFormatObj p; GLint many; CGLContextObj c;
  if (CGLChoosePixelFormat(want, &p, &many) || !p) { want[2] = 0; CGLChoosePixelFormat(want, &p, &many); } if (!p) { printf("no format\n"); return 1; } if (CGLCreateContext(p, 0, &c)) { printf("no context\n"); return 1; } CGLSetCurrentContext(c); printf("%s\n", glGetString(GL_SHADING_LANGUAGE_VERSION));
  GLuint v = make(GL_VERTEX_SHADER, a[1]), f = make(GL_FRAGMENT_SHADER, a[2]), g = glCreateProgram(); glAttachShader(g, v); glAttachShader(g, f); glLinkProgram(g); GLint ok; glGetProgramiv(g, GL_LINK_STATUS, &ok); char log[8000] = ""; glGetProgramInfoLog(g, 8000, 0, log); printf("%s\n%s", ok ? "links" : "DOES NOT LINK", log); return 0; }
