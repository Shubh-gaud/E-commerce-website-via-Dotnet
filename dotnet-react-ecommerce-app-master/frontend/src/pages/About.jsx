import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float, Environment, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import Footer from '../components/Footer';
import '@fontsource/orbitron/700.css';

// 3D DNA Helix Component representing innovation
function InnovationHelix() {
  const groupRef = useRef();
  const particlesRef = useRef();

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.01;
    }
    if (particlesRef.current) {
      particlesRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });

  // Create helix structure
  const helixPoints = [];
  for (let i = 0; i < 50; i++) {
    const y = (i / 50) * 6 - 3;
    const angle = i * 0.3;
    const radius = 1.5;
    
    helixPoints.push({
      x: Math.cos(angle) * radius,
      y: y,
      z: Math.sin(angle) * radius,
      color: i % 2 === 0 ? '#3b82f6' : '#10b981'
    });
  }

  return (
    <Float
      speed={1.5}
      rotationIntensity={0.1}
      floatIntensity={0.2}
    >
      <group ref={groupRef}>
        {/* Helix spheres */}
        {helixPoints.map((point, index) => (
          <mesh key={index} position={[point.x, point.y, point.z]}>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshStandardMaterial
              color={point.color}
              emissive={point.color}
              emissiveIntensity={0.3}
              metalness={0.5}
              roughness={0.3}
            />
          </mesh>
        ))}

        {/* Central core */}
        <mesh>
          <cylinderGeometry args={[0.1, 0.1, 6, 32]} />
          <meshStandardMaterial
            color="#60a5fa"
            transparent
            opacity={0.3}
            emissive="#3b82f6"
            emissiveIntensity={0.2}
          />
        </mesh>

        {/* Energy field */}
        <group ref={particlesRef}>
          <Sparkles
            count={30}
            scale={[4, 8, 4]}
            size={2}
            speed={0.3}
            color="#60a5fa"
          />
        </group>

        {/* Orbital rings */}
        <mesh rotation={[0, 0, Math.PI / 6]}>
          <torusGeometry args={[2.5, 0.03, 16, 100]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.4} />
        </mesh>

        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.2, 0.02, 16, 100]} />
          <meshBasicMaterial color="#10b981" transparent opacity={0.3} />
        </mesh>
      </group>
    </Float>
  );
}

// Enhanced lighting setup
function AboutLighting() {
  return (
    <>
      <ambientLight intensity={0.4} color="#ffffff" />
      <directionalLight 
        position={[5, 5, 5]} 
        intensity={0.8} 
        color="#ffffff"
      />
      <pointLight 
        position={[2, 3, 2]} 
        intensity={0.5} 
        color="#3b82f6"
        distance={10}
      />
      <pointLight 
        position={[-2, -1, 3]} 
        intensity={0.3} 
        color="#10b981"
        distance={8}
      />
    </>
  );
}

const About = () => {
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(true);
  }, []);

  return (
    <div className="flex flex-col min-h-screen overflow-x-hidden">
      <div className="relative w-full min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 pt-20 lg:pt-24">
        {/* Background Pattern - Same as main page */}
        <div className="absolute inset-0 opacity-40" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}></div>
        
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-10 items-center">
            
            {/* Left Column - Content */}
            <div className={`text-center lg:text-left transition-all duration-1000 ${show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-green-600/20 to-blue-600/20 text-green-300 text-sm font-medium mb-6">
                <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
                🧬 REVOLUTIONARY SCIENCE
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white mb-6 leading-tight" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                About CREAX
              </h1>
              
              <h2 className="text-2xl sm:text-3xl lg:text-4xl text-gray-200 font-bold mb-6">
                The Future of Creatine Supplementation
              </h2>
              
              <p className="text-lg lg:text-xl text-gray-300 mb-8 max-w-lg mx-auto lg:mx-0 font-medium">
                CREAX is a <span className="text-blue-300 font-bold">breakthrough innovation</span> in sports nutrition for athletes and fitness enthusiasts.
              </p>

              {/* What is CREAX */}
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 mb-8 border border-white/10">
                <h3 className="text-2xl font-bold text-white mb-4" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                  What is CREAX?
                </h3>
                <p className="text-lg text-gray-300 leading-relaxed">
                  The world's first chewable creatine gum delivering precise creatine monohydrate. 
                  No mixing, no mess - just pure performance enhancement.
                </p>
              </div>

              {/* Key Features */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:gap-4 mb-8">
                <div className="bg-gradient-to-r from-blue-500/10 to-indigo-500/10 rounded-xl p-4 border border-blue-400/20">
                  <div className="text-blue-300 text-2xl mb-2">⚡</div>
                  <h4 className="text-white font-semibold text-lg mb-2">Instant Absorption</h4>
                  <p className="text-gray-300 text-sm">Faster uptake than traditional powders</p>
                </div>
                
                <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-xl p-4 border border-green-400/20">
                  <div className="text-green-300 text-2xl mb-2">🎯</div>
                  <h4 className="text-white font-semibold text-lg mb-2">Precise Dosing</h4>
                  <p className="text-gray-300 text-sm">Exactly 3g pure creatine per piece</p>
                </div>
                
                <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-xl p-4 border border-purple-400/20">
                  <div className="text-purple-300 text-2xl mb-2">🚀</div>
                  <h4 className="text-white font-semibold text-lg mb-2">Ultra Portable</h4>
                  <p className="text-gray-300 text-sm">Take anywhere - gym, office, travel</p>
                </div>
                
                <div className="bg-gradient-to-r from-orange-500/10 to-red-500/10 rounded-xl p-4 border border-orange-400/20">
                  <div className="text-orange-300 text-2xl mb-2">✨</div>
                  <h4 className="text-white font-semibold text-lg mb-2">Great Taste</h4>
                  <p className="text-gray-300 text-sm">Refreshing mint flavor</p>
                </div>
              </div>

              {/* The Science */}
              <div className="bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-2xl p-6 mb-8 border border-indigo-400/30">
                <h3 className="text-2xl font-bold text-white mb-4" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                  The Science Behind CREAX
                </h3>
                <div className="space-y-4 text-gray-300">
                  <p className="leading-relaxed">
                    <span className="text-blue-300 font-semibold">Creatine Monohydrate</span> increases muscle 
                    phosphocreatine stores, rapidly regenerating ATP during high-intensity exercise.
                  </p>
                  <p className="leading-relaxed">
                    Our chewable format enables <span className="text-green-300 font-semibold">sublingual absorption</span> 
                    for faster uptake and reduced gastric distress.
                  </p>
                </div>
              </div>


            </div>

            {/* Right Column - 3D Innovation Display */}
            <div className={`flex justify-center transition-all duration-1000 delay-300 ${show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <div className="relative">
                {/* Enhanced glow effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-green-500/30 to-blue-500/30 rounded-3xl blur-3xl transform scale-125 animate-pulse"></div>
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/20 to-green-600/20 rounded-3xl blur-2xl transform scale-110"></div>
                
                {/* 3D Canvas Container */}
                <div className="relative w-64 h-80 sm:w-72 sm:h-96 lg:w-80 lg:h-[26rem] rounded-3xl overflow-hidden border border-white/30 bg-black/20 backdrop-blur-sm shadow-2xl">
                  <Canvas 
                    camera={{ position: [0, 0, 8], fov: 45 }} 
                    gl={{ 
                      antialias: true, 
                      alpha: true,
                      powerPreference: "high-performance"
                    }}
                  >
                    {/* Enhanced Lighting */}
                    <AboutLighting />
                    
                    {/* Environment for reflections */}
                    <Environment preset="studio" />
                    
                    {/* Innovation Helix */}
                    <InnovationHelix />
                    
                    {/* Enhanced Controls */}
                    <OrbitControls 
                      enablePan={false} 
                      enableZoom={true}
                      autoRotate
                      autoRotateSpeed={0.5}
                      minPolarAngle={Math.PI / 4}
                      maxPolarAngle={Math.PI / 1.3}
                      minDistance={4}
                      maxDistance={12}
                    />
                  </Canvas>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>



      <Footer />
    </div>
  );
};

export default About; 