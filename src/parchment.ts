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
      // A memory is an unstable patch of vision. The border is deliberately
      // off-axis: unrelated spatial waves pull ink into lobes and filaments,
      // with a second layer of drifting mist inside the broken contour.
      // Evaluate the field once, shared by the two rooms during a match.
      vec4 dreamField; // distance, warped contour, mist density, ink coverage
      vec2 dreamFlow;
      float dreamPhase() { return reduced ? 0. : dreamClock * .78; }
      void shapeDream(vec2 uv) {
        vec2 p = (uv-.5)*2.;
        float t = dreamPhase();
        float r = length(p*vec2(.94,1.02));
        float guard = smoothstep(.28,.72,r);
        float swell = .135*sin(t*1.07 + .6) + .07*sin(t*.47-1.1);
        vec2 q = p + guard*vec2(
          .13*sin(4.1*p.y+1.1*t) + .07*sin(9.2*p.y-.63*t+1.7),
          .16*sin(3.9*p.x-.79*t+2.1) + .065*cos(10.3*p.x+.92*t));
        // Large asymmetric tongues; smaller scallops ride on those tongues.
        // No angular seam and no uniform radial pulse.
        float large = sin(3.8*q.x + 5.2*q.y + .82*t)
                    + .68*cos(7.4*q.x - 2.8*q.y - .61*t+1.7);
        float tear = sin(13.5*q.x+9.2*q.y+.8*large-.53*t)
                   + .43*cos(23.*q.y-12.*q.x+.73*t);
        float boxy = max(abs(q.x)*.94, abs(q.y)*1.04);
        float contour = mix(length(q*vec2(.94,1.02)),boxy,.32)
                      + guard*(.21*large+.058*tear+swell);
        // A few long ink fingers approach the middle, but never obscure
        // the reticle or readable evidence in the central protected area.
        float ink = smoothstep(.65,1.20,contour)*guard;
        float vein = sin(14.*q.x - 10.*q.y + 1.9*large + .55*t);
        float mist = smoothstep(.33,.72,contour)*(1.-smoothstep(.82,1.18,contour));
        mist *= guard*(.57+.43*smoothstep(-.65,.8,vein));
        dreamField = vec4(r,contour,mist,ink);
        dreamFlow = vec2(sin(8.2*q.y+3.7*q.x+1.31*t)+.44*cos(17.*q.x-9.*q.y-.79*t),
                         cos(6.8*q.x-4.2*q.y-.87*t)+.37*sin(14.*q.y+5.*q.x+.63*t));
      }
      vec3 remembrance(vec3 colour, float room, vec2 uv) {
        if (room < .5) return colour;
        float luma = dot(colour, vec3(.2126, .7152, .0722));
        vec3 muted = mix(vec3(luma), colour, .55);
        muted += (.94*luma + .023) - luma;
        float shadow = 1. - smoothstep(.10,.68,luma);
        float light = smoothstep(.33,.92,luma);
        vec3 shadowInk = room < 1.5 ? vec3(-.025,.014,.054) : vec3(-.016,.038,.018);
        vec3 paperLight = room < 1.5 ? vec3(.029,.025,.016) : vec3(.052,.029,-.013);
        muted += shadowInk*shadow + paperLight*light;
        float mist = dreamField.z;
        float ink = dreamField.w;
        vec3 haze = room < 1.5 ? vec3(.60,.66,.73) : vec3(.64,.70,.61);
        // Haze is patchy and rolls independently of the black boundary.
        // A narrow smoky fringe separates the dark lobes from the image.
        float fringe = smoothstep(.24,.58,ink)*(1.-smoothstep(.64,.94,ink));
        muted = mix(muted,haze,.30*mist+.065*fringe);
        vec2 p = floor(uv / texel);
        float grain = fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))) - .5;
        muted += grain * grainStrength * (.45 + .55 * (1. - abs(2. * luma - 1.)));
        return clamp(mix(muted,vec3(.003,.005,.008),ink*.76),0.,1.);
      }
      vec3 grade(vec3 colour, vec3 colourTint, float room) {
        #ifdef TONE_MAPPING
          colour = toneMapping(colour);
        #endif
        return remembrance(linearToOutputTexel(vec4(colour, 1.)).rgb * colourTint, room, coords);
      }
      vec3 readRoom(sampler2D room, vec2 uv, float blur, vec3 roomTint, float memoryStyle, float hero) {
        // Peripheral refraction and two smeared echoes in a single pass.
        // Protect the matched object, the centre, and the original camera.
        float edge = memoryStyle > .5 && hero < .01
          ? smoothstep(.32,.83,dreamField.x) * (.38+.62*smoothstep(.25,.90,dreamField.y)) : 0.;
        float motion = reduced ? .28 : 1.;
        float strength = (.0045+.007*dreamDetail)*edge*motion;
        vec2 shift = dreamFlow*strength;
        // The transition mask owns the motion of the matched photograph.
        // Suppress extra refraction at the silhouette, including its samples.
        vec2 sampleUV = edge > .001 ? clamp(uv+shift,.001,.999) : uv;
        if (edge > .001 && melt >= 0. && lockedHero) {
          float hit = max(hero,texture2D(silhouette,sampleUV).r);
          edge *= 1.-hit;
          shift *= 1.-hit;
          sampleUV = clamp(uv+shift,.001,.999);
        }
        vec3 light=texture2D(room,sampleUV).rgb;
        if (blur > .12) {
          vec2 d = texel * blur;
          light = light * .30 + .175 * (texture2D(room, uv+d).rgb + texture2D(room, uv-d).rgb
                    + texture2D(room, uv+vec2(d.x,-d.y)).rgb + texture2D(room, uv+vec2(-d.x,d.y)).rgb);
        } else if (edge > .015) {
          vec2 smear = (vec2(-dreamFlow.y,dreamFlow.x)*.55+vec2(.38,-.24))*strength;
          vec2 a = clamp(sampleUV+smear*1.40,.001,.999);
          vec2 b = clamp(sampleUV-smear*.85-shift*.42,.001,.999);
          if (melt >= 0. && lockedHero) {
            a = mix(a,sampleUV,texture2D(silhouette,a).r);
            b = mix(b,sampleUV,texture2D(silhouette,b).r);
          }
          vec3 soft = texture2D(room,a).rgb*.58+texture2D(room,b).rgb*.42;
          light = mix(light,soft,edge*.46);
        }
        return grade(light,roomTint,memoryStyle);
      }
      void main() {
        vec2 uv = coords;
        dreamField = vec4(0.);
        dreamFlow = vec2(0.);
        if (memoryRoom > .5 || (melt >= 0. && sourceMemoryRoom > .5)) shapeDream(uv);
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
