/** Whether this browser can draw in 3D. Asked first, so a browser without it gets a clear message. */
export function canDraw3D(): boolean {
  const gl = document.createElement("canvas").getContext("webgl2");
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return !!gl;
}
