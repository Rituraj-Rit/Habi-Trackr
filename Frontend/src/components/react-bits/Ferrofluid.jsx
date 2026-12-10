import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Ferrofluid: High-performance WebGL Ferrofluid magnetic liquid simulation.
 * Includes IntersectionObserver viewport pausing, capped pixel ratio, and zero memory leaks.
 */
export default function Ferrofluid({
  colors = ["#9BF272", "#7ABF5A", "#193940"],
  spikeHeight = 1,
  sharpness = 2.5,
  tilt = 48,
  magnets = 2,
  mouseInteraction = true,
  clickPulse = true,
  brightness = 1,
  scale = 1.6,
  turbulence = 1,
  fluidity = 0.5,
  speed = 0.5,
  magnetism = 1,
  variation = 0,
  flowDirection = "down",
  mouseStrength = 1,
  mouseRadius = 0.22,
  intro = true,
  lightMode = false,
  className = "",
  style = {},
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        powerPreference: "high-performance",
        alpha: true,
        antialias: false,
        stencil: false,
        depth: false,
      });
      renderer.setSize(width, height);
      // Cap at 1.0 for high framerate consistency across displays
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.2));
      container.appendChild(renderer.domElement);
    } catch {
      return;
    }

    const mouse = new THREE.Vector2(0.5, 0.5);
    const targetMouse = new THREE.Vector2(0.5, 0.5);
    let pulseTime = -10.0;
    let isVisible = true;
    let animId = null;

    const uniforms = {
      u_resolution: { value: new THREE.Vector2(width, height) },
      u_time: { value: 0 },
      u_mouse: { value: mouse },
      u_spikeHeight: { value: spikeHeight },
      u_sharpness: { value: sharpness },
      u_tilt: { value: tilt * (Math.PI / 180) },
      u_brightness: { value: brightness },
      u_scale: { value: scale },
      u_turbulence: { value: turbulence },
      u_fluidity: { value: fluidity },
      u_speed: { value: speed },
      u_magnetism: { value: magnetism },
      u_pulse: { value: 0.0 },
      u_mouseStrength: { value: mouseStrength },
      u_mouseRadius: { value: mouseRadius },
      u_flowDir: { value: flowDirection === "down" ? -1.0 : 1.0 },
    };

    const vertexShader = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position, 1.0);
      }
    `;

    const fragmentShader = `
      uniform vec2 u_resolution;
      uniform float u_time;
      uniform vec2 u_mouse;
      uniform float u_spikeHeight;
      uniform float u_sharpness;
      uniform float u_tilt;
      uniform float u_brightness;
      uniform float u_scale;
      uniform float u_turbulence;
      uniform float u_fluidity;
      uniform float u_speed;
      uniform float u_magnetism;
      uniform float u_pulse;
      uniform float u_mouseStrength;
      uniform float u_mouseRadius;
      uniform float u_flowDir;
      varying vec2 vUv;

      vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

      float snoise(vec2 v) {
        const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
        vec2 i  = floor(v + dot(v, C.yy) );
        vec2 x0 = v -   i + dot(i, C.xx);
        vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
        vec4 x12 = x0.xyxy + C.xxzz;
        x12.xy -= i1;
        i = mod289(i);
        vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 )) + i.x + vec3(0.0, i1.x, 1.0 ));
        vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
        m = m*m*m*m;
        vec3 x = 2.0 * fract(p * C.www) - 1.0;
        vec3 h = abs(x) - 0.5;
        vec3 ox = floor(x + 0.5);
        vec3 a0 = x - ox;
        m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
        vec3 g;
        g.x  = a0.x  * x0.x  + h.x  * x0.y;
        g.yz = a0.yz * x12.xz + h.yz * x12.yw;
        return 130.0 * dot(m, g);
      }

      void main() {
        vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);
        uv *= u_scale;
        uv.y *= cos(u_tilt);

        float t = u_time * u_speed * 0.7;

        // Magnet centers
        vec2 m1 = vec2(sin(t * 0.4) * 0.45, cos(t * 0.35) * 0.25);
        vec2 m2 = vec2(cos(t * 0.3) * -0.45, sin(t * 0.45) * -0.25);

        // Mouse Magnet
        vec2 mouseUv = (u_mouse - 0.5) * (u_resolution / min(u_resolution.x, u_resolution.y)) * u_scale;
        float dMouse = length(uv - mouseUv);
        float mouseField = smoothstep(u_mouseRadius * 2.5, 0.0, dMouse) * u_mouseStrength * 1.5;

        // Total magnetic field
        float d1 = length(uv - m1);
        float d2 = length(uv - m2);
        float field = (0.28 / (d1 + 0.12)) + (0.28 / (d2 + 0.12)) + mouseField;

        // Spikes
        vec2 spikeCoord = uv * 6.0;
        float n1 = snoise(spikeCoord + vec2(0.0, t * u_flowDir * 0.8));
        float n2 = snoise(spikeCoord * 1.6 - vec2(t * 0.5, 0.0));
        float spikes = pow(abs(n1 * 0.6 + n2 * 0.4), u_sharpness) * u_spikeHeight * 2.0;

        float h = field * u_magnetism + spikes * u_turbulence;

        if (u_pulse > 0.0) {
          float pulseWave = sin((dMouse - u_pulse * 1.5) * 16.0) * exp(-u_pulse * 2.0);
          h += pulseWave * 0.6;
        }

        // Lighting calculation
        float eps = 0.02;
        float hx = snoise((uv + vec2(eps, 0.0)) * 6.0) * u_spikeHeight;
        float hy = snoise((uv + vec2(0.0, eps)) * 6.0) * u_spikeHeight;
        vec3 normal = normalize(vec3((hx - spikes) / eps, (hy - spikes) / eps, 1.0));

        vec3 lightDir = normalize(vec3(0.5, 0.8, 1.0));
        vec3 viewDir = vec3(0.0, 0.0, 1.0);
        vec3 halfDir = normalize(lightDir + viewDir);

        float diff = max(dot(normal, lightDir), 0.0);
        float spec = pow(max(dot(normal, halfDir), 0.0), 28.0);
        float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.0);

        // Official Brand Color Ramp: Deep Teal #193940 base, Natural Green #7ABF5A spikes, Electric Lime #9BF272 specular, Silver Blue #BAC8D9 rim
        vec3 fluidBase = vec3(0.051, 0.125, 0.141); // Deepest Teal #0D2024
        vec3 fluidDeep = vec3(0.098, 0.224, 0.251); // Deep Teal #193940
        vec3 fluidSpike = vec3(0.478, 0.749, 0.353); // Natural Green #7ABF5A
        vec3 fluidGlow = vec3(0.608, 0.949, 0.447);  // Electric Lime #9BF272
        vec3 fluidSilver = vec3(0.729, 0.784, 0.851); // Silver Blue #BAC8D9

        vec3 color = mix(fluidBase, fluidDeep, diff * 0.75);
        color += fluidSpike * spec * 1.25 * u_brightness;
        color += fluidGlow * fresnel * 0.42;
        color += fluidSilver * diff * 0.10;

        float distFromCenter = length(vUv - 0.5);
        float edgeVignette = smoothstep(0.75, 0.2, distFromCenter);
        color *= edgeVignette;

        gl_FragColor = vec4(color, 1.0);
      }
    `;

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      transparent: true,
    });

    const geometry = new THREE.PlaneGeometry(2, 2);
    const quad = new THREE.Mesh(geometry, material);
    scene.add(quad);

    const handleMouseMove = (e) => {
      if (!mouseInteraction) return;
      const rect = container.getBoundingClientRect();
      targetMouse.x = (e.clientX - rect.left) / rect.width;
      targetMouse.y = 1.0 - (e.clientY - rect.top) / rect.height;
    };

    const handleClick = () => {
      if (!clickPulse) return;
      pulseTime = 0.0;
    };

    const handleResize = () => {
      if (!container || !renderer) return;
      width = container.clientWidth;
      height = container.clientHeight;
      renderer.setSize(width, height);
      uniforms.u_resolution.value.set(width, height);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("click", handleClick, { passive: true });
    window.addEventListener("resize", handleResize);

    const timer = new THREE.Timer();
    timer.connect(document);

    const animate = (timestamp) => {
      if (!isVisible) return;
      animId = requestAnimationFrame(animate);
      timer.update(timestamp);
      const elapsed = timer.getElapsed();

      // Smooth mouse damping
      mouse.x += (targetMouse.x - mouse.x) * 0.08;
      mouse.y += (targetMouse.y - mouse.y) * 0.08;

      uniforms.u_time.value = elapsed;
      uniforms.u_mouse.value.copy(mouse);

      if (pulseTime >= 0.0) {
        pulseTime += 0.025;
        uniforms.u_pulse.value = pulseTime;
        if (pulseTime > 2.0) pulseTime = -10.0;
      }

      renderer.render(scene, camera);
    };

    // Viewport IntersectionObserver to pause rendering when offscreen
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (!isVisible) {
              isVisible = true;
              animId = requestAnimationFrame(animate);
            }
          } else {
            isVisible = false;
            if (animId) {
              cancelAnimationFrame(animId);
              animId = null;
            }
          }
        });
      },
      { threshold: 0.05 }
    );

    observer.observe(container);
    animId = requestAnimationFrame(animate);

    return () => {
      observer.disconnect();
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("click", handleClick);
      window.removeEventListener("resize", handleResize);
      timer.dispose();
      if (container && renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [
    spikeHeight,
    sharpness,
    tilt,
    brightness,
    scale,
    turbulence,
    fluidity,
    speed,
    magnetism,
    flowDirection,
    mouseStrength,
    mouseRadius,
    mouseInteraction,
    clickPulse,
  ]);

  return (
    <div
      ref={containerRef}
      className={`ferrofluid-container ${className}`}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        overflow: "hidden",
        pointerEvents: "none",
        ...style,
      }}
      aria-hidden="true"
    />
  );
}
