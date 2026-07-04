import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const CargoVisualizer3D = ({ 
  packedItems = [], 
  truckDimensions = { length: 13.6, width: 2.45, height: 2.7 },
  highlightIndex = -1,
  showOnlyLoadedAndActive = false
}) => {
  const mountRef = useRef(null);
  const [activeView, setActiveView] = useState('free');
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);

  // Helper to create canvas texture for item labels
  const createTextTexture = (label, color, isHighlighted = false) => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    // Solid background
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle border
    ctx.strokeStyle = isHighlighted ? '#22c55e' : '#ffffff';
    ctx.lineWidth = isHighlighted ? 20 : 12;
    ctx.strokeRect(0, 0, 256, 256);

    // Box Label text
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 128, 128);

    return new THREE.CanvasTexture(canvas);
  };

  useEffect(() => {
    if (!mountRef.current) return;

    // Dimensions
    const containerL = truckDimensions.length || 13.6;
    const containerW = truckDimensions.width || 2.45;
    const containerH = truckDimensions.height || 2.7;

    const width = mountRef.current.clientWidth || 800;
    const height = 450;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0f172a'); // Dark theme for worker visualizer

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(containerW * 1.5, containerH * 1.8, containerL * 1.2);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    mountRef.current.innerHTML = '';
    mountRef.current.appendChild(renderer.domElement);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 - 0.05; // don't go below floor
    controlsRef.current = controls;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.9);
    dirLight.position.set(containerW * 2, containerH * 3, containerL * 2);
    dirLight.castShadow = true;
    scene.add(dirLight);

    const helperLight = new THREE.DirectionalLight(0xffffff, 0.4);
    helperLight.position.set(-containerW * 2, containerH * 1.5, -containerL * 2);
    scene.add(helperLight);

    // --- Draw Truck Container Wireframe Outline ---
    const truckGeo = new THREE.BoxGeometry(containerW, containerH, containerL);
    
    // Wireframe helper
    const wireframe = new THREE.EdgesGeometry(truckGeo);
    const lineMat = new THREE.LineBasicMaterial({ color: '#475569', linewidth: 2 });
    const truckOutline = new THREE.LineSegments(wireframe, lineMat);
    
    // Shift so bottom-back-left is at (0,0,0) in our local math coordinate space
    truckOutline.position.set(containerW / 2, containerH / 2, containerL / 2);
    scene.add(truckOutline);

    // Semitransparent floor
    const floorGeo = new THREE.PlaneGeometry(containerW, containerL);
    const floorMat = new THREE.MeshStandardMaterial({
      color: '#1e293b',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = Math.PI / 2;
    floor.position.set(containerW / 2, 0, containerL / 2);
    scene.add(floor);

    // List of active pointer indicators
    const activeCones = [];

    // --- Draw Packed Cargo Items ---
    packedItems.forEach((item, index) => {
      // If showing only loaded and active, skip items placed AFTER active index
      if (showOnlyLoadedAndActive && highlightIndex !== -1 && index > highlightIndex) {
        return;
      }

      const { length, width, height, fragile, priority, weight, sku } = item;
      const isActive = index === highlightIndex;
      
      // Determine Box Color based on type
      let boxColor = '#10b981'; // Normal: Emerald
      if (isActive) {
        boxColor = '#06b6d4';   // Scanning Active: Cyan glowing
      } else if (fragile) {
        boxColor = '#f43f5e';   // Fragile: Rose
      } else if (priority === 'High') {
        boxColor = '#f59e0b';   // High Priority: Amber
      } else if (weight > 60) {
        boxColor = '#3b82f6';   // Heavy Cargo: Blue
      }

      // Generate Box geometry
      const boxGeo = new THREE.BoxGeometry(length, height, width);

      // Create textures for all 6 faces printing SKU label
      const texture = createTextTexture(`${sku}`, boxColor, isActive);
      const opacityVal = (showOnlyLoadedAndActive && index < highlightIndex) ? 0.6 : 1.0;
      
      const boxMat = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.4,
        metalness: 0.1,
        transparent: opacityVal < 1.0,
        opacity: opacityVal
      });

      const boxMesh = new THREE.Mesh(boxGeo, boxMat);

      // Shift position so that the corner aligns with item x, y, z
      const posX = item.x + length / 2;
      const posY = item.z + height / 2; // Height maps to Y axis in ThreeJS
      const posZ = item.y + width / 2;  // Length maps to Z axis in ThreeJS

      boxMesh.position.set(posX, posY, posZ);
      scene.add(boxMesh);

      // Add a bouncing arrow indicator above the active item
      if (isActive) {
        const coneGeo = new THREE.ConeGeometry(0.12, 0.35, 12);
        const coneMat = new THREE.MeshBasicMaterial({ color: '#22c55e' });
        const cone = new THREE.Mesh(coneGeo, coneMat);
        cone.rotation.x = Math.PI; // point down
        cone.position.set(posX, posY + height / 2 + 0.5, posZ);
        scene.add(cone);
        activeCones.push(cone);

        // Highlight Wireframe outline for extra glow
        const outlineEdges = new THREE.EdgesGeometry(boxGeo);
        const outlineMat = new THREE.LineBasicMaterial({ color: '#22c55e', linewidth: 3 });
        const outline = new THREE.LineSegments(outlineEdges, outlineMat);
        outline.position.set(posX, posY, posZ);
        scene.add(outline);
      }
    });

    // Animation Loop
    let animationFrameId;
    let clock = new THREE.Clock();
    
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      controls.update();

      // Bounce pointer cone
      const time = clock.getElapsedTime();
      activeCones.forEach(cone => {
        cone.position.y += Math.sin(time * 6) * 0.005;
      });

      renderer.render(scene, camera);
    };
    animate();

    // Clean up
    return () => {
      cancelAnimationFrame(animationFrameId);
      controls.dispose();
      renderer.dispose();
    };
  }, [packedItems, truckDimensions, highlightIndex, showOnlyLoadedAndActive]);

  // Set preset views
  const setCameraView = (view) => {
    setActiveView(view);
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;

    const containerL = truckDimensions.length || 13.6;
    const containerW = truckDimensions.width || 2.45;
    const containerH = truckDimensions.height || 2.7;

    const centerX = containerW / 2;
    const centerY = containerH / 2;
    const centerZ = containerL / 2;

    controls.target.set(centerX, centerY, centerZ);

    if (view === 'top') {
      camera.position.set(centerX, containerH * 3.5, centerZ);
    } else if (view === 'side') {
      camera.position.set(containerW * 3.5, centerY, centerZ);
    } else if (view === 'front') {
      camera.position.set(centerX, centerY, containerL * 2.2);
    } else {
      // Free Camera
      camera.position.set(containerW * 1.5, containerH * 1.8, containerL * 1.2);
    }
    controls.update();
  };

  return (
    <div className="bg-slate-100 p-4 rounded-2xl border border-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h4 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse"></span>
          Interactive 3D Load View
        </h4>

        {/* Preset View Controls */}
        <div className="flex bg-white rounded-lg p-0.5 border border-slate-200 text-xs font-semibold overflow-hidden shadow-sm">
          {['free', 'top', 'side', 'front'].map((view) => (
            <button
              key={view}
              onClick={() => setCameraView(view)}
              className={`px-3 py-1.5 rounded-md capitalize transition-smooth ${
                activeView === view
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              {view === 'free' ? 'Free Orbit' : `${view} View`}
            </button>
          ))}
        </div>
      </div>

      {/* Mounting Canvas */}
      <div ref={mountRef} className="w-full h-[450px] rounded-xl overflow-hidden shadow-inner bg-slate-900 border border-slate-200 relative">
        {packedItems.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900/90 text-slate-400 text-sm font-medium">
            No items loaded in 3D container. Run loading plan generator first.
          </div>
        )}
      </div>

      {/* Color Legend */}
      <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold justify-center text-slate-600">
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-[#f43f5e] border border-white shadow-sm"></span>
          <span>Fragile</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-[#f59e0b] border border-white shadow-sm"></span>
          <span>High Priority</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-[#3b82f6] border border-white shadow-sm"></span>
          <span>Heavy (&gt;60kg)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-[#10b981] border border-white shadow-sm"></span>
          <span>Normal Cargo</span>
        </div>
      </div>
    </div>
  );
};

export default CargoVisualizer3D;
