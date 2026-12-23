// p는 점의 자리, z는 (난수, 난수, 0이면 망점이고 1이면 반짝이)다.
// A와 B는 두 형태의 중심, Q는 점이 작아져야 하는 글자 영역이다.
export const VERTEX_SHADER = `#version 300 es
in vec2 p;
in vec3 z;
uniform vec2 R, A, B;
uniform vec4 Q[6];
uniform float D, T, ra, rb, gap;
uniform vec3 ink, bg, ca, cb, cc;
out vec3 col;
out float px, star, al;

void main() {
  vec2 w = p + vec2(sin(p.y * .012 + T * .8) + sin(p.y * .021 - T * .5),
                    cos(p.x * .011 - T * .7) + sin(p.x * .019 + T * .6)) * ra * .07;
  vec2 a = (w - A) / ra, b = (w - B) / rb, to = normalize(B - A + 1e-4);
  float fa = exp(-dot(a, a) * 1.25), fb = exp(-dot(b, b) * 1.25), f = fa + fb;
  float close = 1. - smoothstep(1.2, 3.2, distance(A, B) / ra);
  float la = smoothstep(-1.05, .75, dot(a, to)), lb = smoothstep(-1.05, .75, -dot(b, to));
  float l = (la * fa + lb * fb) / max(f, 1e-4);
  float tone = smoothstep(.16, 1.02, f) * mix(.2, 1., l) * mix(.86, 1.12, close)
             * (1. + .1 * sin(length(p - A) * .045 - T * 1.9));

  float k = 1.;
  for (int i = 0; i < 6; i++) {
    vec2 e = abs(p - Q[i].xy) - Q[i].zw;
    float sd = length(max(e, 0.)) + min(max(e.x, e.y), 0.);
    k = min(k, smoothstep(-4., gap * 8.5, sd));
  }
  tone *= mix(.05, 1., k);

  float v = smoothstep(.0, .07, tone);
  float band = pow(.5 + .5 * sin(dot(p - A, vec2(.0125, .0085)) + sin(p.y * .009 + T * .6) * 1.6 - T * .9), 3.);
  float m = smoothstep(.26, .74, fb / max(f, 1e-4));
  vec3 hue = mix(ca, cb, m);
  hue = mix(hue, mix(cc, mix(cb, vec3(1), .5), smoothstep(.1, .6, m)), band * .6);
  float lit = pow(.5 + .5 * cos(z.x * 6.2832 + dot(p - A, vec2(.021, .013)) + T * (.7 + z.y * 1.1)), 60.);

  al = 1.;
  star = 0.;
  float s;
  if (z.z < .5) {
    s = max(1.3, gap * 1.36 * sqrt(clamp(tone, 0., 1.))) * (1. - .12 * z.x);
    col = mix(mix(bg, ink, .2), mix(hue, vec3(1), .16 * z.y * z.y + .14 * lit), v);
  } else {
    float on = smoothstep(.1, .45, tone);
    star = lit;
    s = on * (1.1 + 1.5 * z.y + lit * (14. + z.y * z.y * 34.));
    al = on * mix(.5, 1., lit);
    col = mix(mix(vec3(1), cc, z.y * .55), mix(vec3(1), cb, .25), step(.6, z.x));
  }

  px = s < .2 ? 0. : s * D + 2.;
  gl_Position = px == 0. ? vec4(9) : vec4(p.x / R.x * 2. - 1., 1. - p.y / R.y * 2., 0, 1);
  gl_PointSize = px;
}`;

export const FRAGMENT_SHADER = `#version 300 es
precision highp float;
in vec3 col;
in float px, star, al;
out vec4 o;

void main() {
  vec2 u = abs(gl_PointCoord - .5) * 2.;
  float r = length(u), f = clamp(px * .5 - .5 - r * px * .5, 0., 1.);
  if (star > .06) {
    float ray = pow(max(0., 1. - max(u.x, u.y)), 1.3) * (.028 / (u.x * u.y + .028));
    f = clamp(ray + smoothstep(.34, .0, r), 0., 1.);
  }
  f *= al;
  if (f < .01) discard;
  o = vec4(col, f);
}`;
