import * as THREE from "three";

/**
 * GLSL Shader kính mờ Hologram cho vỏ cơ thể (dung lượng 0 KB texture, chạy 100% trên GPU).
 * Hiệu ứng Fresnel viền sáng + dải quét sinh học nhẹ nhàng.
 */
export function createHologramMaterial(opacity = 0.45): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: opacity },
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
      uniform vec3 uColorCore;
      uniform vec3 uColorRim;

      varying vec3 vNormalWorld;
      varying vec3 vViewDir;
      varying vec3 vWorldPos;

      void main() {
        // Hiệu ứng Fresnel tạo viền kính mờ giải phẫu
        float ndotv = clamp(dot(normalize(vNormalWorld), normalize(vViewDir)), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 2.2);

        // Đường quét sinh học ngang nhẹ nhàng chạy dọc chiều cao 1.75m
        float scanline = 0.92 + 0.08 * sin(vWorldPos.y * 42.0 - uTime * 2.2);

        vec3 color = mix(uColorCore, uColorRim, fresnel) * scanline;
        float alpha = clamp((0.18 + fresnel * 0.82) * uOpacity, 0.0, 1.0);

        gl_FragColor = vec4(color, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    blending: THREE.NormalBlending,
  });
}
