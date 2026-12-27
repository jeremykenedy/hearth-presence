package com.jeremykenedy.hearthpresence;

import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.media.MediaPlayer;
import android.opengl.GLES20;
import android.opengl.GLSurfaceView;
import android.opengl.GLUtils;
import android.preference.PreferenceManager;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.FloatBuffer;
import java.util.HashMap;
import java.util.Random;
import javax.microedition.khronos.egl.EGLConfig;
import javax.microedition.khronos.opengles.GL10;

public final class HearthSceneView extends GLSurfaceView implements GLSurfaceView.Renderer {
  private final HashMap<String, String> settings = new HashMap<>();
  private static final float[][] OPENINGS = {
    {301, 303, 1371, 884},
    {300, 416, 1371, 862},
    {320, 307, 1349, 852},
    {148, 414, 1528, 655},
    {535, 347, 1137, 721}
  };
  private final FloatBuffer vertices =
      ByteBuffer.allocateDirect(32).order(ByteOrder.nativeOrder()).asFloatBuffer();
  private final HashMap<String, Integer> uniforms = new HashMap<>();
  private int position;
  private volatile boolean active;

  private final Runnable tick =
      new Runnable() {
        @Override
        public void run() {
          if (!active) return;
          requestRender();
          postDelayed(this, 1000 / SettingsValues.frameRate(settings.get("frame_rate")));
        }
      };
  private MediaPlayer sound;
  private boolean soundStarted;
  private int program, noise, frame;
  private int width, height;
  private final int[] materialTextures = new int[2];
  private long started;

  public HearthSceneView(Context context) {
    super(context);
    SharedPreferences prefs = PreferenceManager.getDefaultSharedPreferences(context);
    Random random = new Random();
    boolean all = "true".equals(prefs.getString("randomize_all", "false"));
    for (String[] row : SettingsValues.OPTIONS)
      settings.put(
          row[0], SettingsValues.resolve(row[0], prefs.getString(row[0], row[2]), all, random));
    vertices.put(new float[] {-1, -1, 1, -1, -1, 1, 1, 1}).position(0);
    setEGLContextClientVersion(2);
    setRenderer(this);
    setRenderMode(RENDERMODE_WHEN_DIRTY);
  }

  public void start() {
    if (active) return;
    active = true;
    onResume();
    post(tick);
  }

  public void stop() {
    if (!active) return;
    active = false;
    removeCallbacks(tick);
    queueEvent(
        new Runnable() {
          @Override
          public void run() {
            dispose();
          }
        });
    onPause();
  }

  public void release() {
    stop();
  }

  private void dispose() {
    soundStarted = false;
    if (sound != null) {
      sound.release();
      sound = null;
    }
  }

  private String readShader() {
    try (java.io.InputStream input = getContext().getAssets().open("hearth.frag")) {
      java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
      byte[] bytes = new byte[4096];
      int count;
      while ((count = input.read(bytes)) != -1) out.write(bytes, 0, count);
      return out.toString("UTF-8");
    } catch (java.io.IOException e) {
      throw new IllegalStateException(e);
    }
  }

  private int shader(int type, String source) {
    int shader = GLES20.glCreateShader(type);
    GLES20.glShaderSource(shader, source);
    GLES20.glCompileShader(shader);
    int[] ok = new int[1];
    GLES20.glGetShaderiv(shader, GLES20.GL_COMPILE_STATUS, ok, 0);
    if (ok[0] == 0) throw new IllegalStateException(GLES20.glGetShaderInfoLog(shader));
    return shader;
  }

  @Override
  public void onSurfaceCreated(GL10 gl, EGLConfig config) {
    dispose();
    int vertex =
        shader(
            GLES20.GL_VERTEX_SHADER,
            "attribute vec2 position; varying vec2 uv; void"
                + " main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}");
    int fragment = shader(GLES20.GL_FRAGMENT_SHADER, readShader());
    program = GLES20.glCreateProgram();
    GLES20.glAttachShader(program, vertex);
    GLES20.glAttachShader(program, fragment);
    GLES20.glLinkProgram(program);
    int[] ok = new int[1];
    GLES20.glGetProgramiv(program, GLES20.GL_LINK_STATUS, ok, 0);
    if (ok[0] == 0) throw new IllegalStateException(GLES20.glGetProgramInfoLog(program));
    uniforms.clear();
    for (String name :
        new String[] {
          "frame",
          "noiseMap",
          "resolution",
          "time",
          "opening",
          "mode",
          "color",
          "brightness",
          "thickness",
          "size",
          "interior",
          "fuel",
          "turbulence",
          "embers",
          "logStyle",
          "detail",
          "modernFinish",
          "modernShape",
          "drift",
          "material",
          "diffuseMap",
          "normalMap",
          "frameMode"
        }) {
      uniforms.put(name, GLES20.glGetUniformLocation(program, name));
    }
    position = GLES20.glGetAttribLocation(program, "position");
    GLES20.glDeleteShader(vertex);
    GLES20.glDeleteShader(fragment);
    int[] textures = new int[1];
    GLES20.glGenTextures(1, textures, 0);
    noise = textures[0];
    loadTexture(noise, "flame-noise.png", true);
    GLES20.glGenTextures(1, textures, 0);
    frame = textures[0];
    String surround = settings.get("surround");
    loadTexture(
        frame,
        "campfire".equals(settings.get("fuel"))
            ? "campfire.png"
            : "castle".equals(surround) ? "castle.png" : "gothic.png",
        false);
    String material =
        ("gothic".equals(surround)
                || "castle".equals(surround)
                || "frameless".equals(surround)
                || "concrete".equals(surround))
            ? "slate"
            : surround;
    GLES20.glGenTextures(2, materialTextures, 0);
    loadTexture(materialTextures[0], "materials/" + material + "_diff.jpg", true);
    loadTexture(materialTextures[1], "materials/" + material + "_normal.jpg", true);
    started = System.nanoTime();
    if (!"off".equals(settings.get("crackle"))) {
      sound = MediaPlayer.create(getContext(), R.raw.crackle);
      sound.setLooping(true);
      float volume = "quiet".equals(settings.get("crackle")) ? .15f : .45f;
      sound.setVolume(volume, volume);
    }
  }

  private float choice(String key, String... choices) {
    for (int i = 0; i < choices.length; i++) if (choices[i].equals(settings.get(key))) return i;
    return 0;
  }

  private void loadTexture(int textureId, String filename, boolean repeat) {
    try (java.io.InputStream stream = getContext().getAssets().open(filename)) {
      Bitmap bitmap = BitmapFactory.decodeStream(stream);
      GLES20.glBindTexture(GLES20.GL_TEXTURE_2D, textureId);
      GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_MIN_FILTER, GLES20.GL_LINEAR);
      GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_MAG_FILTER, GLES20.GL_LINEAR);
      GLES20.glTexParameteri(
          GLES20.GL_TEXTURE_2D,
          GLES20.GL_TEXTURE_WRAP_S,
          repeat ? GLES20.GL_REPEAT : GLES20.GL_CLAMP_TO_EDGE);
      GLES20.glTexParameteri(
          GLES20.GL_TEXTURE_2D,
          GLES20.GL_TEXTURE_WRAP_T,
          repeat ? GLES20.GL_REPEAT : GLES20.GL_CLAMP_TO_EDGE);
      GLUtils.texImage2D(GLES20.GL_TEXTURE_2D, 0, bitmap, 0);
      bitmap.recycle();
    } catch (java.io.IOException error) {
      throw new IllegalStateException("The bundled material could not load", error);
    }
  }

  @Override
  public void onSurfaceChanged(GL10 gl, int w, int h) {

    width = w;
    height = h;
    GLES20.glViewport(0, 0, w, h);
  }

  private void uniform(String name, float value) {
    GLES20.glUniform1f(uniforms.get(name), value);
  }

  @Override
  public void onDrawFrame(GL10 gl) {
    GLES20.glClearColor(0, 0, 0, 1);
    GLES20.glClear(GLES20.GL_COLOR_BUFFER_BIT);
    if (!active) return;
    if (sound != null && !soundStarted) {
      sound.start();
      soundStarted = true;
    }
    GLES20.glUseProgram(program);
    GLES20.glActiveTexture(GLES20.GL_TEXTURE1);
    GLES20.glBindTexture(GLES20.GL_TEXTURE_2D, frame);
    GLES20.glUniform1i(uniforms.get("frame"), 1);
    GLES20.glActiveTexture(GLES20.GL_TEXTURE0);
    GLES20.glBindTexture(GLES20.GL_TEXTURE_2D, noise);
    GLES20.glUniform1i(uniforms.get("noiseMap"), 0);
    GLES20.glUniform2f(uniforms.get("resolution"), width, height);
    for (int i = 0; i < materialTextures.length; i++) {
      GLES20.glActiveTexture(GLES20.GL_TEXTURE2 + i);
      GLES20.glBindTexture(GLES20.GL_TEXTURE_2D, materialTextures[i]);
      GLES20.glUniform1i(uniforms.get(i == 0 ? "diffuseMap" : "normalMap"), i + 2);
    }
    int scene =
        "campfire".equals(settings.get("fuel"))
            ? 4
            : "linear".equals(settings.get("fuel"))
                ? 3
                : "castle".equals(settings.get("surround")) ? 1 : 0;
    GLES20.glUniform4fv(uniforms.get("opening"), 1, OPENINGS[scene], 0);
    uniform(
        "time",
        (System.nanoTime() - started)
            * 1e-9f
            * SettingsValues.playbackSpeed(settings.get("burn_speed")));
    uniform("mode", scene);
    uniform("color", choice("color", "natural", "amber", "blue", "violet"));
    uniform("brightness", .66f + choice("brightness", "night", "warm", "bright") * .34f);
    uniform(
        "thickness",
        "frameless".equals(settings.get("surround"))
            ? 0f
            : SettingsValues.frameWidth(settings.get("frame_width")));
    uniform("size", SettingsValues.flameScale(settings.get("flame_size")));
    uniform(
        "interior",
        choice("interior", "charcoal", "herringbone", "brick", "slate", "steel", "ceramic"));
    float fuel = choice("fuel_bed", "scene", "wood", "embers", "gas", "glass", "stones");
    if (fuel == 0) fuel = scene == 3 ? 3 : "gas".equals(settings.get("fuel")) ? 2 : 0;
    else fuel--;
    uniform("fuel", fuel);
    uniform("turbulence", .5f + choice("turbulence", "calm", "natural", "lively") * .5f);
    uniform("embers", choice("ash", "off", "subtle", "lively") * .5f);
    uniform("logStyle", choice("log_style", "stacked", "crossed", "single"));
    uniform("detail", 12f + choice("detail", "efficient", "balanced", "high") * 6f);
    uniform("drift", "off".equals(settings.get("motion")) ? 0f : 1f);
    uniform(
        "modernFinish",
        choice("modern_finish", "limestone", "travertine", "concrete", "white", "oak", "graphite"));
    uniform("modernShape", choice("modern_shape", "ultrawide", "cinema", "classic"));
    uniform(
        "material", choice("surround", "brick", "white", "classic", "slate", "marble", "concrete"));
    uniform(
        "frameMode",
        "gothic".equals(settings.get("surround")) || "castle".equals(settings.get("surround"))
            ? 1f
            : 0f);
    GLES20.glEnableVertexAttribArray(position);
    GLES20.glVertexAttribPointer(position, 2, GLES20.GL_FLOAT, false, 0, vertices);
    GLES20.glDrawArrays(GLES20.GL_TRIANGLE_STRIP, 0, 4);
  }
}
