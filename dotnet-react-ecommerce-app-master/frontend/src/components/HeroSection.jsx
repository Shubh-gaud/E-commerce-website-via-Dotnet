import { Link } from 'react-router-dom';
import { Canvas, useLoader, useFrame } from '@react-three/fiber';
import { OrbitControls, Float, Environment, Sparkles } from '@react-three/drei';
import { TextureLoader } from 'three';
import { useEffect, useState, useRef } from 'react';
import * as THREE from 'three';

// Import Orbitron font from Google Fonts
import '@fontsource/orbitron/700.css';

// Enhanced 3D Gum Packet with proper box geometry and animations
function Enhanced3DGumPacket() {
  const frontTexture = useLoader(TextureLoader, '/CREAX-frontlabel.png');
  const backTexture = useLoader(TextureLoader, '/CREAX-backlabel.png');
  const meshRef = useRef();
  const groupRef = useRef();

  // Subtle animation for professional look
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.05;
    }
  });

  useEffect(() => {
    // Configure textures
    [frontTexture, backTexture].forEach(texture => {
      texture.flipY = true;
      texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
    });
  }, [frontTexture, backTexture]);

  // Professional materials - clean black surfaces
  const materials = [
    new THREE.MeshStandardMaterial({ color: '#1a1a1a', metalness: 0.2, roughness: 0.4 }), // Right
    new THREE.MeshStandardMaterial({ color: '#1a1a1a', metalness: 0.2, roughness: 0.4 }), // Left
    new THREE.MeshStandardMaterial({ color: '#1a1a1a', metalness: 0.2, roughness: 0.4 }), // Top
    new THREE.MeshStandardMaterial({ color: '#1a1a1a', metalness: 0.2, roughness: 0.4 }), // Bottom
    new THREE.MeshStandardMaterial({ map: frontTexture, metalness: 0.1, roughness: 0.2 }), // Front
    new THREE.MeshStandardMaterial({ map: backTexture, metalness: 0.1, roughness: 0.2 }), // Back
  ];

  return (
    <Float
      speed={0.8}
      rotationIntensity={0.1}
      floatIntensity={0.2}
    >
      <group ref={groupRef}>
        {/* Main gum packet box */}
        <mesh ref={meshRef} receiveShadow castShadow>
          <boxGeometry args={[2.5, 1.5, 0.3]} />
          {materials.map((material, index) => (
            <primitive key={index} object={material} attach={`material-${index}`} />
          ))}
        </mesh>

        {/* Subtle ambient glow */}
        <mesh scale={[2.8, 1.8, 0.6]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial 
            color="#2563eb" 
            transparent 
            opacity={0.05} 
            side={THREE.BackSide}
          />
        </mesh>

        {/* Professional shadow plane */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]} receiveShadow>
          <planeGeometry args={[4, 3]} />
          <meshStandardMaterial 
            color="#000000" 
            opacity={0.2} 
            transparent 
            roughness={1}
          />
        </mesh>
      </group>
    </Float>
  );
}

// Professional lighting setup
function ProfessionalLighting() {
  return (
    <>
      {/* Soft ambient light */}
      <ambientLight intensity={0.3} color="#f8fafc" />
      
      {/* Main key light */}
      <directionalLight 
        position={[4, 6, 4]} 
        intensity={0.8} 
        color="#ffffff"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-far={30}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
      />
      
      {/* Subtle fill light */}
      <directionalLight 
        position={[-2, 3, -3]} 
        intensity={0.3} 
        color="#e2e8f0"
      />
      
      {/* Rim light for definition */}
      <directionalLight 
        position={[0, -2, -4]} 
        intensity={0.2} 
        color="#cbd5e1"
      />
    </>
  );
}

const HeroSection = () => {
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(true);
  }, []);

  return (
    <div className="relative w-full min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 pt-24">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-40" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
      }}></div>
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Column - Content */}
          <div className={`text-center lg:text-left transition-all duration-1000 ${show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-green-600/20 to-emerald-600/20 text-green-300 text-sm font-medium mb-6">
              <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
              ⚡ BREAKTHROUGH FORMULA
            </div>
            
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white mb-6 leading-tight" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              CREAX
            </h1>
            
            <h2 className="text-3xl sm:text-4xl text-gray-200 font-bold mb-6">
              Skip The Shaker Bottle Forever
            </h2>
            
            <p className="text-xl text-gray-300 mb-8 max-w-lg mx-auto lg:mx-0 font-medium">
              Get your creatine boost instantly. <span className="text-blue-300 font-bold">Just chew and go.</span>
            </p>

            {/* Key Benefits - Simplified */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-6 mb-8">
              <div className="flex items-center text-base text-white font-medium">
                <span className="text-green-400 mr-2 text-lg">⚡</span>
                Instant Energy
              </div>
              <div className="flex items-center text-base text-white font-medium">
                <span className="text-green-400 mr-2 text-lg">🚀</span>
                No Mixing
              </div>
              <div className="flex items-center text-base text-white font-medium">
                <span className="text-green-400 mr-2 text-lg">🎯</span>
                Perfect Dose
              </div>
            </div>

            {/* Pricing Information */}
            <div className="bg-gradient-to-r from-blue-500/20 to-indigo-500/20 rounded-2xl p-6 mb-8 border border-blue-400/30">
              <div className="flex items-center justify-center lg:justify-start gap-4 mb-4">
                <div className="text-4xl font-bold text-white">$1.99</div>
                <div className="text-gray-300">
                  <div className="text-sm font-medium">Pack of 10</div>
                  <div className="text-xs">Complimentary shipping</div>
                </div>
              </div>
              <div className="text-center lg:text-left">
                <div className="text-blue-300 font-medium text-sm mb-2">✦ Special Introductory Pricing</div>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-8">
              <Link
                to="/products"
                className="px-10 py-5 rounded-xl font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1 text-xl border-2 border-blue-500/50"
              >
                Shop All Products
              </Link>
              <Link
                to="/checkout?product=1"
                className="px-10 py-5 rounded-xl font-bold text-white bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1 text-xl border-2 border-green-500/50"
              >
                Order CREAX Today
              </Link>
            </div>

            {/* Customer Assurance */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-8 text-sm text-gray-300">
              <div className="flex items-center font-medium">
                <span className="text-yellow-400 mr-2">⭐⭐⭐⭐⭐</span>
                4.9/5 (2000+ customer reviews)
              </div>
              <div className="flex items-center font-medium">
                <span className="text-green-400 mr-2">✅</span>
                30-Day Satisfaction Guarantee
              </div>
            </div>
          </div>

          {/* Right Column - Professional 3D Product Display */}
          <div className={`flex justify-center transition-all duration-1000 delay-300 ${show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <div className="relative">
              {/* Subtle professional glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-slate-600/10 to-blue-600/10 rounded-3xl blur-xl transform scale-110"></div>
              
              {/* 3D Canvas Container */}
              <div className="relative w-80 h-96 sm:w-96 sm:h-[28rem] rounded-2xl overflow-hidden border border-slate-700/50 bg-slate-900/40 backdrop-blur-sm shadow-xl">
                <Canvas 
                  camera={{ position: [0, 0, 6], fov: 45 }} 
                  shadows
                  gl={{ 
                    antialias: true, 
                    alpha: true,
                    powerPreference: "high-performance"
                  }}
                >
                  {/* Professional Lighting */}
                  <ProfessionalLighting />
                  
                  {/* Environment for reflections */}
                  <Environment preset="studio" />
                  
                  {/* Enhanced 3D Gum Packet */}
                  <Enhanced3DGumPacket />
                  
                  {/* Professional Controls */}
                  <OrbitControls 
                    enablePan={false} 
                    enableZoom={true}
                    autoRotate
                    autoRotateSpeed={0.3}
                    minPolarAngle={Math.PI / 3}
                    maxPolarAngle={Math.PI / 1.5}
                    minDistance={4}
                    maxDistance={10}
                  />
                </Canvas>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default HeroSection; 