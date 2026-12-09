import * as THREE from "three";

/**
 * GLSL Shader chuyển mượt giữa tượng giải phẫu đặc 3D (khi độ mờ ~100%)
 * và kính mờ Hologram xuyên thấu (khi độ mờ thấp).
 */
export function createHologramMaterial(opacity = 0.45): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: opacity },
      uColorSolid: { value: new THREE.Color("#cbd5e1") },
      uColorCore: { value: new THREE.Color("#0ea5e9") },
      uColorRim: { value: new THREE.Color("#67e8f9") },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormalWorld;
      varying vec3 vViewDir;
      varying vec3 vWorldPos;

      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPosition.xyz;
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPosition.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uColorSolid;
      uniform vec3 uColorCore;
      uniform vec3 uColorRim;

      varying vec3 vNormalWorld;
      varying vec3 vViewDir;
      varying vec3 vWorldPos;

      void main() {
        vec3 n = normalize(vNormalWorld);
        vec3 v = normalize(vViewDir);
        float ndotv = clamp(dot(n, v), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 2.2);

        // Ánh sáng studio 3 chiều giúp khối cơ, mắt, mũi nổi rõ khi ở chế độ đặc
        vec3 keyLight = normalize(vec3(0.5, 0.7, 0.8));
        vec3 fillLight = normalize(vec3(-0.6, 0.2, 0.4));
        float diff = 0.32 + 0.55 * max(dot(n, keyLight), 0.0) + 0.22 * max(dot(n, fillLight), 0.0);

        float solidMix = smoothstep(0.65, 0.98, uOpacity);
        float scanline = mix(0.92 + 0.08 * sin(vWorldPos.y * 42.0 - uTime * 2.2), 1.0, solidMix);

        vec3 holoColor = mix(uColorCore, uColorRim, fresnel) * (0.55 + 0.45 * diff);
        vec3 solidColor = uColorSolid * diff;
        vec3 finalColor = mix(holoColor, solidColor, solidMix) * scanline;

        float holoAlpha = (0.18 + fresnel * 0.82) * uOpacity;
        float finalAlpha = clamp(mix(holoAlpha, uOpacity, solidMix), 0.0, 1.0);

        gl_FragColor = vec4(finalColor, finalAlpha);
      }
    `,
    transparent: true,
    depthWrite: opacity >= 0.95,
    side: THREE.FrontSide,
    blending: THREE.NormalBlending,
  });
}
