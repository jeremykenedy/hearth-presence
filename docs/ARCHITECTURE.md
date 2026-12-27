# Architecture

HearthSceneView owns one OpenGL ES 2 renderer shared by PreviewActivity and HearthDreamService. It reads saved preferences into a session snapshot. The settings schema preserves existing keys and rejects unsupported writes through the provider.

The fragment shader samples a deterministic tiled noise texture through a three-dimensional interpolation function. Twelve, eighteen or twenty-four depth samples integrate the flame density along each ray. Flame motion uses continuous elapsed time. Shaded capsule surfaces provide wood logs, and the firebox is lit independently from the outer surround. Material diffuse and normal maps shade the brick, plaster, timber, slate and marble surfaces. Gothic and castle surrounds use the corresponding original Grand Hearth scene images.

The Java view requests frames at 24, 30 or 60 FPS while active. Its stop method removes the scheduled tick and releases optional crackle audio on the GL thread before pausing the surface. There is no MediaPlayer video source or SurfaceTexture. Audio is synthesized and silent by default.

Visual appearance and frame time still require native review. Host settings coverage does not verify graphics drivers, GPU cost or owner acceptance.
