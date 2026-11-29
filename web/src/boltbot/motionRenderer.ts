// Bend a textured grid around the joints in each authored pose. Coordinates are
// relative to one atlas cell, with the origin at the upper left.
const vertex = `
attribute vec2 point;
uniform float cell, time;
varying vec2 uv;
varying float glow;
float joint(vec2 pivot, vec2 radius) {
  vec2 distance = (point - pivot) / radius;
  return exp(-dot(distance, distance));
}
vec2 turn(vec2 pivot, float angle) {
  vec2 r = (point - pivot) * vec2(.75, 1.);
  float c = cos(angle), s = sin(angle);
  return (vec2(c*r.x-s*r.y, s*r.x+c*r.y) - r) / vec2(.75,1.);
}
void main() {
  vec2 p = point;
  float beat = sin(time*7.);
  float feet = 1.-smoothstep(.55,.79,point.y);
  glow = 0.;
  if (cell < .5) {
    p.y -= .007 * feet * sin(time*2.5);
  } else if (cell < 1.5) {
    // Wrist and forearm swing around the raised elbow; boots stay planted.
    p += joint(vec2(.245,.34),vec2(.12,.16))*turn(vec2(.29,.435),.59*sin(time*13.));
    p += joint(vec2(.50,.31),vec2(.15,.14))*turn(vec2(.5,.41),.055*beat);
  } else if (cell < 2.5) {
    float lift = smoothstep(.12,.56,time)*(1.-smoothstep(1.35,1.78,time));
    float crouch = .034*(exp(-pow(abs(time-.13)/.09,2.))+exp(-pow(abs(time-1.62)/.10,2.)));
    p.y += crouch*feet - lift*(.115+.011*sin(time*11.));
    p.x += lift*.027;
    p += lift*joint(vec2(.29,.70),vec2(.15,.15))*turn(vec2(.41,.60),.35);
    p += lift*joint(vec2(.60,.76),vec2(.14,.15))*turn(vec2(.52,.62),-.22);
  } else if (cell < 3.5) {
    float sweep = sin(time*4.8);
    p += joint(vec2(.43,.32),vec2(.18,.14))*vec2(.027*sweep,0.);
    p += smoothstep(.53,.76,point.x)*turn(vec2(.53,.46),.30*sweep);
    glow = .25*max(0.,sweep)*smoothstep(.61,.80,point.x);
  } else if (cell < 4.5) {
    // Tip the diagnostic display toward the viewer as the chest core pulses.
    p += joint(vec2(.68,.42),vec2(.15,.17))*turn(vec2(.60,.51),.19*beat);
    glow = (.35+.32*beat)*(joint(vec2(.50,.46),vec2(.08,.07))+joint(vec2(.69,.41),vec2(.13,.11)));
  } else if (cell < 5.5) {
    float stroke = sin(time*13.);
    p += joint(vec2(.62,.47),vec2(.22,.12))*turn(vec2(.39,.52),.28*stroke);
    p += joint(vec2(.52,.32),vec2(.17,.15))*vec2(.005,.013)*stroke;
  } else {
    float jump = max(0.,sin(time*8.));
    p.y -= .082*jump;
    p.y += .033*feet*(1.-jump);
    p += joint(vec2(.23,.27),vec2(.14,.18))*turn(vec2(.39,.42),-.27*beat);
    p += joint(vec2(.74,.27),vec2(.15,.18))*turn(vec2(.59,.42),.27*beat);
    p += joint(vec2(.57,.72),vec2(.13,.13))*turn(vec2(.55,.56),-.16*jump);
  }
  uv = (clamp(point,vec2(.001),vec2(.999))+vec2(mod(cell,4.),floor(cell/4.)))/vec2(4.,2.);
  gl_Position = vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);
}`;
const fragment = `
precision mediump float;
uniform sampler2D art;
uniform float opacity;
varying vec2 uv;
varying float glow;
void main() {
  vec4 pixel = texture2D(art,uv);
  gl_FragColor = vec4(pixel.rgb*(1.+glow),pixel.a)*opacity;
}`;

export function makeMotionRenderer(surface: HTMLCanvasElement, picture: HTMLImageElement) {
  const gl = surface.getContext("webgl", { alpha: true, antialias: false, depth: false });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { gl.deleteProgram(program); return; }
  gl.useProgram(program);
  const coords: number[] = [];
  const triangles: number[] = [];
  const cols = 40, rows = 52;
  for (let y = 0; y <= rows; y++) {
    for (let x = 0; x <= cols; x++) {
      coords.push(x/cols,y/rows);
      const a = y*(cols+1)+x;
      if (x < cols && y < rows) triangles.push(a,a+1,a+cols+1,a+1,a+cols+2,a+cols+1);
    }
  }
  const points = gl.createBuffer(), indices = gl.createBuffer(), texture = gl.createTexture();
  gl.bindBuffer(gl.ARRAY_BUFFER,points);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(coords),gl.STATIC_DRAW);
  const attribute = gl.getAttribLocation(program,"point");
  gl.enableVertexAttribArray(attribute);
  gl.vertexAttribPointer(attribute,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(triangles),gl.STATIC_DRAW);
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,picture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const cell = gl.getUniformLocation(program,"cell"), time = gl.getUniformLocation(program,"time"), opacity = gl.getUniformLocation(program,"opacity");
  return {
    clear() { gl.clear(gl.COLOR_BUFFER_BIT); },
    draw(index: number, seconds: number, alpha: number) {
      gl.uniform1f(cell,index);
      gl.uniform1f(time,seconds);
      gl.uniform1f(opacity,alpha);
      gl.drawElements(gl.TRIANGLES,triangles.length,gl.UNSIGNED_SHORT,0);
    },
    dispose() { gl.deleteBuffer(points); gl.deleteBuffer(indices); gl.deleteTexture(texture); gl.deleteProgram(program); },
  };
}
