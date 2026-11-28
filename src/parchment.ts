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
      lockedHero: { value: true },
      anchor: { value: new T.Vector2(0.5, 0.5) },
      texel: { value: new T.Vector2(1 / 1280, 1 / 720) },
      aspect: { value: 1.6 },
      cold: { value: 0 },
      tint: { value: new T.Vector3(1, 1, 1) },
      sourceTint: { value: new T.Vector3(1, 1, 1) },
      memoryRoom: { value: 0 },
      sourceMemoryRoom: { value: 0 },
      grainStrength: { value: .016 },
      dreamClock: { value: 0 },
      dreamDetail: { value: 1 }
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
      uniform float memoryRoom, sourceMemoryRoom, grainStrength, dreamClock, dreamDetail;
      uniform bool reduced, lockedHero;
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
      // A breathing, irregular field of vision: not a sepia LUT or a
      // fixed oval. Only the periphery moves; the object and HUD stay legible.
      float dreamPhase() { return reduced ? 0. : dreamClock * 1.28; }
      float dreamRadius(vec2 uv) {
        vec2 p = (uv - .5) * 2.;
        float t = dreamPhase();
        float r = length(p * vec2(.94, 1.02));
        float waves = .075 * sin(5.1*p.x + 2.8*p.y + t)
                    + .046 * sin(3.7*p.y - 4.2*p.x - t*.71)
                    + .025 * sin(9.1*p.x + 8.3*p.y + t*.53);
        return r + waves * smoothstep(.30,.95,r) + .055*sin(t);
      }
      vec3 remembrance(vec3 colour, float room, vec2 uv) {
        if (room < .5) return colour;
        float luma = dot(colour, vec3(.2126, .7152, .0722));
        vec3 muted = mix(vec3(luma), colour, .55);
        muted += (.94*luma + .023) - luma;
        float shadow = 1. - smoothstep(.10, .68, luma);
        float light = smoothstep(.33, .92, luma);
        vec3 shadowInk = room < 1.5 ? vec3(-.025, .014, .054) : vec3(-.016, .038, .018);
        vec3 paperLight = room < 1.5 ? vec3(.029, .025, .016) : vec3(.052, .029, -.013);
        muted += shadowInk * shadow + paperLight * light;
        float r = dreamRadius(uv);
        // A translucent, luminous haze rolls in just inside the dark edge.
        float veil = smoothstep(.36,.88,r) * (1.-smoothstep(.92,1.30,r));
        float breathe = .83 + .17*sin(dreamPhase()*.71 + .8);
        vec3 mist = room < 1.5 ? vec3(.51,.57,.63) : vec3(.56,.62,.57);
        muted = mix(muted, mist, .24*veil*breathe);
        // Broken, soft black corners. No solid overlay, bars or blackout.
        float rim = smoothstep(.59,1.33,r);
        vec2 p = floor(uv / texel);
        float grain = fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))) - .5;
        muted += grain * grainStrength * (.45 + .55 * (1. - abs(2. * luma - 1.)));
        return clamp(mix(muted, vec3(.008,.011,.014), rim*.94), 0., 1.);
      }
      vec3 grade(vec3 colour, vec3 colourTint, float room) {
        #ifdef TONE_MAPPING
          colour = toneMapping(colour);
        #endif
        return remembrance(linearToOutputTexel(vec4(colour, 1.)).rgb * colourTint, room, coords);
      }
      vec3 readRoom(sampler2D room, vec2 uv, float blur, vec3 roomTint, float memoryStyle, float hero) {
        vec3 light=texture2D(room, uv).rgb;
        if (blur > .12) {
          vec2 d = texel * blur;
          light = light * .30 + .175 * (texture2D(room, uv+d).rgb + texture2D(room, uv-d).rgb
                    + texture2D(room, uv+vec2(d.x,-d.y)).rgb + texture2D(room, uv+vec2(-d.x,d.y)).rgb);
        }
        else if (memoryStyle > .5 && hero < .01) {
          // Two extra reads only in peripheral memory pixels. No additional
          // render targets/passes and no camera displacement. Slow waves in
          // the sampling direction create an optical, watery defocus.
          float edge = smoothstep(.40,.94,dreamRadius(coords));
          if (edge > .015) {
            vec2 p = (coords-.5)*2.;
            float t = dreamPhase();
            vec2 wave = vec2(sin(4.5*p.y + t), cos(4.*p.x - t*.73));
            vec2 d = (p + .42*wave) * edge * (.0015 + .0025*dreamDetail);
            vec3 soft = .5 * (texture2D(room, clamp(uv+d,.001,.999)).rgb
                           + texture2D(room, clamp(uv-d,.001,.999)).rgb);
            light = mix(light, soft, edge*.67);
          }
        }
        return grade(light,roomTint,memoryStyle);
      }
      void main() {
        vec2 uv = coords;
        float hero = melt >= 0. && lockedHero ? texture2D(silhouette, uv).r : 0.;
        float distanceToProp=length((uv-anchor)*vec2(aspect,1.));
        float keepSharp=melt<0. ? 1.-smoothstep(.13,.42,distanceToProp) : hero;
        float blur=focus*(1.-keepSharp)*(1.4+2.3*smoothstep(.07,.56,distanceToProp));
        vec3 colour;
        if (melt<0. || melt>=.99999) colour=readRoom(tDiffuse,uv,blur,tint,memoryRoom,hero);
        else if (melt<=.00001) colour=readRoom(outgoing,uv,blur,sourceTint,sourceMemoryRoom,hero);
        else if (reduced || hero>=.999) {
          colour=mix(readRoom(outgoing,uv,blur,sourceTint,sourceMemoryRoom,hero),readRoom(tDiffuse,uv,blur,tint,memoryRoom,hero),relight);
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
            if (lockedHero) {
              oldUV = mix(oldUV, uv, texture2D(silhouette, oldUV).r);
              newUV = mix(newUV, uv, texture2D(silhouette, newUV).r);
            }
            vec3 oldRoom = readRoom(outgoing, oldUV, blur, sourceTint,sourceMemoryRoom,hero);
            vec3 newRoom = readRoom(tDiffuse, newUV, blur, tint,memoryRoom,hero);
            colour = mix(oldRoom, newRoom, revealed);
            float lip = 1. - smoothstep(0., .012, abs(boundary));
            colour = colour * (1. - edge * .09) + vec3(.23, .18, .12) * lip * edge * (.45 + .25 * drips);
          // Only illumination changes on the real, unwarped silhouette.
          if(hero>.001) {
            vec3 subject=mix(grade(texture2D(outgoing,uv).rgb,sourceTint,sourceMemoryRoom),grade(texture2D(tDiffuse,uv).rgb,tint,memoryRoom),relight);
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
