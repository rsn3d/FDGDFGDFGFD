OPTIONAL: studio.glb
====================

The hero studio (workstation, cinema camera, timeline, floating screens) is built in
code, so the site works without any model file.

If you want to add your own 3D set dressing, export a Blender scene as a compressed
glTF binary and save it here as:

  public/assets/models/studio.glb

It is detected automatically and added to the hero scene (centred, scaled to ~6 units).
Keep it under ~5 MB: apply Draco compression in Blender's glTF exporter and use
1k-2k WebP/JPG textures.
