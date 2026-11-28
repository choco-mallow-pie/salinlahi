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
      grainStrength: { value: .026 }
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
      uniform float memoryRoom, sourceMemoryRoom, grainStrength;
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
      // A memory is a living photograph, not an old-film overlay. Keep
      // enough colour and shadow detail to identify the actual objects.
      // This runs on the existing texture sample, with no additional pass.
      vec3 remembrance(vec3 colour, float room, vec2 uv) {
        if (room < .5) return colour;
        float luma = dot(colour, vec3(.2126, .7152, .0722));
        vec3 muted = mix(vec3(luma), colour, .38);
        // Silver-print toe and shoulder: lifted blacks, softer highlights,
        // a readable midtone curve without crushing the darker props.
        float silver = luma * .90 + .038;
        muted += silver - luma;
        float shadow = 1. - smoothstep(.10, .68, luma);
        float light = smoothstep(.33, .92, luma);
        vec3 shadowInk = room < 1.5 ? vec3(-.025, .014, .054) : vec3(-.016, .038, .018);
        vec3 paperLight = room < 1.5 ? vec3(.029, .025, .016) : vec3(.052, .029, -.013);
        muted += shadowInk * shadow + paperLight * light;
        // Static, fine-grained texture avoids distracting flicker and
        // keeps a matched prop's silhouette stable throughout a transition.
        vec2 p = floor(uv / texel);
        float grain = fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))) - .5;
        muted += grain * grainStrength * (.45 + .55 * (1. - abs(2. * luma - 1.)));
        float edge = smoothstep(.23, .73, length((uv - .5) * vec2(1., 1.06)));
        // Soft optical falloff, not a heavy black border or letterbox.
        return clamp(muted * (1. - .21 * edge), 0., 1.);
      }
      vec3 grade(vec3 colour, vec3 colourTint, float room) {
        #ifdef TONE_MAPPING
          colour = toneMapping(colour);
        #endif
        return remembrance(linearToOutputTexel(vec4(colour, 1.)).rgb * colourTint, room, coords);
      }
      vec3 readRoom(sampler2D room, vec2 uv, float blur, vec3 roomTint, float memoryStyle) {
        vec3 light=texture2D(room, uv).rgb;
        if (blur > .12) {
          vec2 d = texel * blur;
          light = light * .30 + .175 * (texture2D(room, uv+d).rgb + texture2D(room, uv-d).rgb
                    + texture2D(room, uv+vec2(d.x,-d.y)).rgb + texture2D(room, uv+vec2(-d.x,d.y)).rgb);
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
        if (melt<0. || melt>=.99999) colour=readRoom(tDiffuse,uv,blur,tint,memoryRoom);
        else if (melt<=.00001) colour=readRoom(outgoing,uv,blur,sourceTint,sourceMemoryRoom);
        else if (reduced || hero>=.999) {
          colour=mix(readRoom(outgoing,uv,blur,sourceTint,sourceMemoryRoom),readRoom(tDiffuse,uv,blur,tint,memoryRoom),relight);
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
            vec3 oldRoom = readRoom(outgoing, oldUV, blur, sourceTint,sourceMemoryRoom);
            vec3 newRoom = readRoom(tDiffuse, newUV, blur, tint,memoryRoom);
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
