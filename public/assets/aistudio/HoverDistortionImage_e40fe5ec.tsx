import gsap from 'gsap';
import { useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { getSharedDisplacementCanvas } from '../utils/proceduralNoise';
import { ResilientImage } from './ResilientImage';

interface HoverDistortionImageProps {
  image1: string;
  image2: string;
  alt: string;
  fallbackIcon?: string;
  fallbackLabel?: string;
  className?: string;
  intensity?: number;
  angle1?: number;
  angle2?: number;
  speedIn?: number;
  speedOut?: number;
  hoverActive?: boolean;
}

function detectSoftwareGl(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = ext
      ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '')
      : String(gl.getParameter(gl.RENDERER) || '');
    return /SwiftShader|llvmpipe|Software|Microsoft Basic Render/i.test(rendererStr);
  } catch {
    return false;
  }
}

function computeCoverScale(
  containerW: number,
  containerH: number,
  imgW: number,
  imgH: number
): THREE.Vector4 {
  const safeW = Math.max(1, containerW);
  const safeH = Math.max(1, containerH);
  const imageRatio = imgH > 0 && imgW > 0 ? imgH / imgW : 1;
  const containerRatio = safeH / safeW;

  let scaleX = 1;
  let scaleY = 1;
  if (containerRatio < imageRatio) {
    scaleX = 1;
    scaleY = containerRatio / imageRatio;
  } else {
    scaleX = (safeW / safeH) * imageRatio;
    scaleY = 1;
  }

  return new THREE.Vector4(safeW, safeH, scaleX, scaleY);
}

const VERTEX_SHADER = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FRAGMENT_SHADER = `
varying vec2 vUv;

uniform float dispFactor;
uniform sampler2D disp;
uniform sampler2D texture1;
uniform sampler2D texture2;
uniform float angle1;
uniform float angle2;
uniform float intensity1;
uniform float intensity2;
uniform vec4 res1;
uniform vec4 res2;

mat2 getRotM(float angle) {
  float s = sin(angle);
  float c = cos(angle);
  return mat2(c, -s, s, c);
}

void main() {
  vec4 dispTex = texture2D(disp, vUv);
  vec2 dispVec = vec2(dispTex.r, dispTex.g) - vec2(0.5);

  vec2 uv1 = (vUv - vec2(0.5)) * res1.zw + vec2(0.5);
  vec2 uv2 = (vUv - vec2(0.5)) * res2.zw + vec2(0.5);

  vec2 distortedPosition1 = uv1 + getRotM(angle1) * dispVec * intensity1 * dispFactor;
  vec2 distortedPosition2 = uv2 + getRotM(angle2) * dispVec * intensity2 * (1.0 - dispFactor);

  vec4 _texture1 = texture2D(texture1, clamp(distortedPosition1, 0.001, 0.999));
  vec4 _texture2 = texture2D(texture2, clamp(distortedPosition2, 0.001, 0.999));

  gl_FragColor = mix(_texture1, _texture2, dispFactor);
  #include <colorspace_fragment>
}
`;

/**
 * WebGL Liquid Displacement Image Hover Component
 * Combines hover-effect.umd.js ShaderMaterial with procedural Simplex noise displacement,
 * on-demand rendering (renders only while tweening or resizing), and graceful DOM fallback.
 */
export function HoverDistortionImage({
  image1,
  image2,
  alt,
  fallbackIcon = 'image',
  fallbackLabel,
  className = '',
  intensity = 0.38,
  angle1 = Math.PI / 4,
  angle2 = -3 * (Math.PI / 4),
  speedIn = 1.05,
  speedOut = 0.85,
  hoverActive,
}: HoverDistortionImageProps) {
  const prefersReducedMotion = useReducedMotion();
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const [webglReady, setWebglReady] = useState(false);

  const engineRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.OrthographicCamera;
    material: THREE.ShaderMaterial;
    geometry: THREE.PlaneGeometry;
    mesh: THREE.Mesh;
    tex1: THREE.Texture | null;
    tex2: THREE.Texture | null;
    dispTex: THREE.CanvasTexture;
    img1Dim: { w: number; h: number };
    img2Dim: { w: number; h: number };
    renderNow: () => void;
    tweenTo: (target: number) => void;
  } | null>(null);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const mount = canvasMountRef.current;
    const host = hostRef.current;
    if (!mount || !host) return;

    let disposed = false;
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: 'default',
      });
    } catch {
      return;
    }

    const gl = renderer.getContext();
    const isSoftware = detectSoftwareGl(gl);
    const dpr = Math.min(window.devicePixelRatio || 1, isSoftware ? 1 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0xffffff, 0);

    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(
      -width / 2,
      width / 2,
      height / 2,
      -height / 2,
      1,
      1000
    );
    camera.position.z = 1;

    const dispCanvas = getSharedDisplacementCanvas(256);
    const dispTex = new THREE.CanvasTexture(dispCanvas);
    dispTex.colorSpace = THREE.NoColorSpace;
    dispTex.generateMipmaps = false;
    dispTex.minFilter = THREE.LinearFilter;
    dispTex.magFilter = THREE.LinearFilter;
    dispTex.needsUpdate = true;

    const placeholderData = new Uint8Array([10, 34, 64, 255]);
    const placeholderTex = new THREE.DataTexture(placeholderData, 1, 1);
    placeholderTex.needsUpdate = true;

    const material = new THREE.ShaderMaterial({
      uniforms: {
        intensity1: { value: intensity },
        intensity2: { value: intensity },
        dispFactor: { value: 0 },
        angle1: { value: angle1 },
        angle2: { value: angle2 },
        texture1: { value: placeholderTex },
        texture2: { value: placeholderTex },
        disp: { value: dispTex },
        res1: { value: new THREE.Vector4(width, height, 1, 1) },
        res2: { value: new THREE.Vector4(width, height, 1, 1) },
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
    });

    const geometry = new THREE.PlaneGeometry(width, height, 1, 1);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const renderNow = () => {
      if (disposed) return;
      renderer.render(scene, camera);
    };

    let activeTween: gsap.core.Tween | null = null;
    const tweenTo = (target: number) => {
      if (disposed) return;
      activeTween?.kill();
      activeTween = gsap.to(material.uniforms.dispFactor, {
        value: target,
        duration: target > 0.5 ? speedIn : speedOut,
        ease: 'expo.out',
        onUpdate: renderNow,
        onComplete: renderNow,
      });
    };

    engineRef.current = {
      renderer,
      scene,
      camera,
      material,
      geometry,
      mesh,
      tex1: null,
      tex2: null,
      dispTex,
      img1Dim: { w: width, h: height },
      img2Dim: { w: width, h: height },
      renderNow,
      tweenTo,
    };

    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed || !engineRef.current) return;
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(1, Math.round(entry.contentRect.width));
      const h = Math.max(1, Math.round(entry.contentRect.height));

      camera.left = -w / 2;
      camera.right = w / 2;
      camera.top = h / 2;
      camera.bottom = -h / 2;
      camera.updateProjectionMatrix();

      const nextGeo = new THREE.PlaneGeometry(w, h, 1, 1);
      engineRef.current.geometry.dispose();
      engineRef.current.geometry = nextGeo;
      mesh.geometry = nextGeo;

      material.uniforms.res1.value.copy(
        computeCoverScale(w, h, engineRef.current.img1Dim.w, engineRef.current.img1Dim.h)
      );
      material.uniforms.res2.value.copy(
        computeCoverScale(w, h, engineRef.current.img2Dim.w, engineRef.current.img2Dim.h)
      );

      renderer.setSize(w, h, false);
      renderNow();
    });

    resizeObserver.observe(host);

    return () => {
      disposed = true;
      activeTween?.kill();
      resizeObserver.disconnect();
      engineRef.current?.tex1?.dispose();
      engineRef.current?.tex2?.dispose();
      placeholderTex.dispose();
      dispTex.dispose();
      engineRef.current?.geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
      engineRef.current = null;
      setWebglReady(false);
    };
  }, [prefersReducedMotion, intensity, angle1, angle2, speedIn, speedOut]);

  // Load or swap texture1 & texture2 cleanly when image URLs change
  useEffect(() => {
    const engine = engineRef.current;
    const host = hostRef.current;
    if (prefersReducedMotion || !engine || !host) return;

    let cancelled = false;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');

    let loadedCount = 0;
    const checkReady = () => {
      loadedCount += 1;
      if (!cancelled && loadedCount >= 2) {
        setWebglReady(true);
        engine.renderNow();
      }
    };

    loader.load(
      image1,
      (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.generateMipmaps = false;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;

        const img = tex.image as HTMLImageElement | undefined;
        const iw = img?.naturalWidth || img?.width || host.clientWidth || 1;
        const ih = img?.naturalHeight || img?.height || host.clientHeight || 1;
        engine.img1Dim = { w: iw, h: ih };
        engine.material.uniforms.res1.value.copy(
          computeCoverScale(host.clientWidth, host.clientHeight, iw, ih)
        );

        const hadPreviousTex = Boolean(engine.tex1);
        const prevTex = engine.tex1;
        engine.tex1 = tex;
        engine.material.uniforms.texture1.value = tex;
        prevTex?.dispose();
        checkReady();

        if (hadPreviousTex && engine.material.uniforms.dispFactor.value < 0.05) {
          gsap.fromTo(
            engine.material.uniforms.dispFactor,
            { value: 0.34 },
            {
              value: 0,
              duration: 0.65,
              ease: 'expo.out',
              onUpdate: engine.renderNow,
              onComplete: engine.renderNow,
            }
          );
        }
      },
      undefined,
      () => {
        if (!cancelled) setWebglReady(false);
      }
    );

    loader.load(
      image2,
      (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.generateMipmaps = false;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;

        const img = tex.image as HTMLImageElement | undefined;
        const iw = img?.naturalWidth || img?.width || host.clientWidth || 1;
        const ih = img?.naturalHeight || img?.height || host.clientHeight || 1;
        engine.img2Dim = { w: iw, h: ih };
        engine.material.uniforms.res2.value.copy(
          computeCoverScale(host.clientWidth, host.clientHeight, iw, ih)
        );

        const prevTex = engine.tex2;
        engine.tex2 = tex;
        engine.material.uniforms.texture2.value = tex;
        prevTex?.dispose();
        checkReady();
      },
      undefined,
      () => {
        if (!cancelled) setWebglReady(false);
      }
    );

    return () => {
      cancelled = true;
    };
  }, [image1, image2, prefersReducedMotion]);

  // Trigger subtle liquid transition when controlled hoverActive prop changes
  useEffect(() => {
    if (hoverActive === undefined || prefersReducedMotion || !engineRef.current) return;
    engineRef.current.tweenTo(hoverActive ? 1 : 0);
  }, [hoverActive, prefersReducedMotion]);

  const handleEnter = () => {
    if (hoverActive !== undefined || prefersReducedMotion) return;
    engineRef.current?.tweenTo(1);
  };

  const handleLeave = () => {
    if (hoverActive !== undefined || prefersReducedMotion) return;
    engineRef.current?.tweenTo(0);
  };

  return (
    <div
      ref={hostRef}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onTouchStart={handleEnter}
      onTouchEnd={handleLeave}
      className={`relative overflow-hidden ${!webglReady ? 'sot-dual-img-wrap' : ''} ${className}`}
    >
      {/* Underlying crisp DOM fallback / instant first-paint images */}
      {!webglReady ? (
        <>
          <ResilientImage
            src={image2}
            alt={alt}
            fallbackIcon={fallbackIcon}
            fallbackLabel={fallbackLabel}
            className="sot-dual-img-front"
          />
          <ResilientImage
            src={image1}
            alt={alt}
            fallbackIcon={fallbackIcon}
            fallbackLabel={fallbackLabel}
            className="sot-dual-img-back"
          />
        </>
      ) : (
        <img
          src={image1}
          alt={alt}
          className="sr-only"
        />
      )}

      {/* Three.js WebGL Liquid Displacement Canvas */}
      {!prefersReducedMotion && (
        <div
          ref={canvasMountRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[3] transition-opacity duration-300 ${
            webglReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}
