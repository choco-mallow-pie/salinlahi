import * as T from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

// Both room photographs and the silhouette use the same object-relative lock.
export function memoryPass() {
  return new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      outgoing: { value: null },
      silhouette: { value: null },
      melt: { value: -1 },
      relight: { value: 0 },
      focus: { value: 0 },
      reduced: { value: false },
      anchor: { value: new T.Vector2(0.5, 0.5) },
      texel: { value: new T.Vector2(1 / 1280, 1 / 720) },
      aspect: { value: 1.6 },
      cold: { value: 0 },
      tint: { value: new T.Vector3(1, 1, 1) },
      sourceTint: { value: new T.Vector3(1, 1, 1) }
    },
    vertexShader: `
      varying vec2 coords;
      void main() {
        coords = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      uniform sampler2D tDiffuse, outgoing, silhouette;
      uniform float melt, relight, focus, aspect, cold;
      uniform bool reduced;
      uniform vec2 anchor, texel;
      uniform vec3 tint, sourceTint;
      varying vec2 coords;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3. - 2. * f);
        return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x),
                   mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y);
      }
      vec3 grade(vec3 colour, vec3 colourTint) {
        #ifdef TONE_MAPPING
          colour = toneMapping(colour);
        #endif
        return linearToOutputTexel(vec4(colour, 1.)).rgb * colourTint;
      }
      vec3 readRoom(sampler2D room, vec2 uv, float blur, vec3 roomTint) {
        vec3 light=texture2D(room, uv).rgb;
        if (blur > .12) {
          vec2 d = texel * blur;
          light = light * .30 + .175 * (texture2D(room, uv+d).rgb + texture2D(room, uv-d).rgb
                    + texture2D(room, uv+vec2(d.x,-d.y)).rgb + texture2D(room, uv+vec2(-d.x,d.y)).rgb);
        }
        return grade(light,roomTint);
      }
      void main() {
        vec2 uv = coords;
        float hero = melt >= 0. ? texture2D(silhouette, uv).r : 0.;
        float distanceToProp=length((uv-anchor)*vec2(aspect,1.));
        float keepSharp=melt<0. ? 1.-smoothstep(.13,.42,distanceToProp) : hero;
        float blur=focus*(1.-keepSharp)*(1.4+2.3*smoothstep(.07,.56,distanceToProp));
        vec3 colour;
        if (melt<0. || melt>=.99999) colour=readRoom(tDiffuse,uv,blur,tint);
        else if (melt<=.00001) colour=readRoom(outgoing,uv,blur,sourceTint);
        else if (reduced || hero>=.999) {
          colour=mix(readRoom(outgoing,uv,blur,sourceTint),readRoom(tDiffuse,uv,blur,tint),relight);
        } else {
            // The first change touches the desk beneath the lower edge of the prop.
            // Gravity stretches the uneven advancing contour into downward strands.
            vec2 offset = (uv - anchor) * vec2(aspect, 1.);
            vec2 farCorner = max(anchor, 1.-anchor) * vec2(aspect,1.);
            float radius = length(offset) / length(farCorner);
            float drips = noise(vec2(uv.x * 9., uv.y * 2.4))
                        + .30 * noise(vec2(uv.x * 28., uv.y * 7.))
                        + .09 * noise(vec2(uv.x * 91., uv.y * 22.));
            float field = radius + (drips-.68)*.32*smoothstep(0.,.35,radius)*(1.-smoothstep(.75,1.,radius));
            float boundary = 1.06 * melt - field;
            float revealed = smoothstep(-.022, .022, boundary);
            float edge = (1.-smoothstep(.009,.104,abs(boundary))) * smoothstep(0.,.055,melt) * (1.-smoothstep(.94,1.,melt));
            vec2 bend = edge*edge * vec2(.008*sin(uv.y*22.+drips*5.), .049+drips*.022);
            vec2 oldUV = clamp(uv + bend, .001, .999);
            vec2 newUV = clamp(uv - bend * .36, .001, .999);
            // Never pull a second, stretched image of the hero into the melt.
            oldUV = mix(oldUV, uv, texture2D(silhouette, oldUV).r);
            newUV = mix(newUV, uv, texture2D(silhouette, newUV).r);
            vec3 oldRoom = readRoom(outgoing, oldUV, blur, sourceTint);
            vec3 newRoom = readRoom(tDiffuse, newUV, blur, tint);
            colour = mix(oldRoom, newRoom, revealed);
            float lip = 1. - smoothstep(0., .012, abs(boundary));
            colour = colour * (1. - edge * .09) + vec3(.23, .18, .12) * lip * edge * (.45 + .25 * drips);
          // Only illumination changes on the real, unwarped silhouette.
          if(hero>.001) {
            vec3 subject=mix(grade(texture2D(outgoing,uv).rgb,sourceTint),grade(texture2D(tDiffuse,uv).rgb,tint),relight);
            colour=mix(colour,subject,hero);
          }
        }
        float luma = dot(colour, vec3(.22, .69, .09));
        colour = mix(colour, vec3(.065, .085, .112) + luma * vec3(.74, .80, .87), cold * .65);
        float vignette = smoothstep(.29, .81, length((uv - .5) * vec2(.94, 1.02)));
        gl_FragColor = vec4(colour * (1. - vignette * .13), 1.);
      }`
  });
}
