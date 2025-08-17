import React, { memo } from 'react';
import { OrbitControls } from '@react-three/drei';

/**
 * Golden Tower 3D Model Component
 * 
 * Renders a modern office building with realistic materials and lighting.
 * Optimized for performance with memoization and efficient geometry.
 * 
 * Features:
 * - 92+ windows across multiple floors
 * - Realistic PBR materials
 * - Professional architectural design
 * - Optimized rendering performance
 */
const SimpleTower = memo(() => {
  // Removemos la rotación automática
  return (
    <group>
      {/* Base del edificio - más moderna */}
      <mesh position={[0, 1, 0]} castShadow>
        <boxGeometry args={[4, 2, 4]} />
        <meshStandardMaterial 
          color="#C0C0C0" 
          metalness={0.3} 
          roughness={0.7}
        />
      </mesh>
      
      {/* Torre principal - rascacielos moderno */}
      <mesh position={[0, 8, 0]} castShadow>
        <boxGeometry args={[3, 12, 3]} />
        <meshStandardMaterial 
          color="#B8860B" 
          metalness={0.6} 
          roughness={0.3}
        />
      </mesh>
      
      {/* Sección superior */}
      <mesh position={[0, 16, 0]} castShadow>
        <boxGeometry args={[2.8, 4, 2.8]} />
        <meshStandardMaterial 
          color="#DAA520" 
          metalness={0.7} 
          roughness={0.2}
        />
      </mesh>
      
      {/* Techo moderno */}
      <mesh position={[0, 19, 0]} castShadow>
        <boxGeometry args={[3.2, 1, 3.2]} />
        <meshStandardMaterial 
          color="#FFD700" 
          metalness={0.9} 
          roughness={0.1}
        />
      </mesh>

      {/* VENTANAS MODERNAS - MUCHAS MÁS */}
      {/* Ventanas Torre Principal - Lado Frontal */}
      {[...Array(10)].map((_, floor) => (
        <React.Fragment key={`front-${floor}`}>
          <mesh position={[0.8, 3 + floor * 1.2, 1.51]}>
            <boxGeometry args={[0.6, 1, 0.02]} />
            <meshStandardMaterial color="#E6F3FF" metalness={0.1} roughness={0.1} />
          </mesh>
          <mesh position={[-0.8, 3 + floor * 1.2, 1.51]}>
            <boxGeometry args={[0.6, 1, 0.02]} />
            <meshStandardMaterial color="#E6F3FF" metalness={0.1} roughness={0.1} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Ventanas Torre Principal - Lado Trasero */}
      {[...Array(10)].map((_, floor) => (
        <React.Fragment key={`back-${floor}`}>
          <mesh position={[0.8, 3 + floor * 1.2, -1.51]}>
            <boxGeometry args={[0.6, 1, 0.02]} />
            <meshStandardMaterial color="#E6F3FF" metalness={0.1} roughness={0.1} />
          </mesh>
          <mesh position={[-0.8, 3 + floor * 1.2, -1.51]}>
            <boxGeometry args={[0.6, 1, 0.02]} />
            <meshStandardMaterial color="#E6F3FF" metalness={0.1} roughness={0.1} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Ventanas Torre Principal - Lado Izquierdo */}
      {[...Array(10)].map((_, floor) => (
        <React.Fragment key={`left-${floor}`}>
          <mesh position={[1.51, 3 + floor * 1.2, 0.8]}>
            <boxGeometry args={[0.02, 1, 0.6]} />
            <meshStandardMaterial color="#E6F3FF" metalness={0.1} roughness={0.1} />
          </mesh>
          <mesh position={[1.51, 3 + floor * 1.2, -0.8]}>
            <boxGeometry args={[0.02, 1, 0.6]} />
            <meshStandardMaterial color="#E6F3FF" metalness={0.1} roughness={0.1} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Ventanas Torre Principal - Lado Derecho */}
      {[...Array(10)].map((_, floor) => (
        <React.Fragment key={`right-${floor}`}>
          <mesh position={[-1.51, 3 + floor * 1.2, 0.8]}>
            <boxGeometry args={[0.02, 1, 0.6]} />
            <meshStandardMaterial color="#E6F3FF" metalness={0.1} roughness={0.1} />
          </mesh>
          <mesh position={[-1.51, 3 + floor * 1.2, -0.8]}>
            <boxGeometry args={[0.02, 1, 0.6]} />
            <meshStandardMaterial color="#E6F3FF" metalness={0.1} roughness={0.1} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Ventanas Sección Superior */}
      {[...Array(3)].map((_, floor) => (
        <React.Fragment key={`top-${floor}`}>
          <mesh position={[0.7, 15 + floor * 1.2, 1.41]}>
            <boxGeometry args={[0.5, 1, 0.02]} />
            <meshStandardMaterial color="#E6F3FF" metalness={0.1} roughness={0.1} />
          </mesh>
          <mesh position={[-0.7, 15 + floor * 1.2, 1.41]}>
            <boxGeometry args={[0.5, 1, 0.02]} />
            <meshStandardMaterial color="#E6F3FF" metalness={0.1} roughness={0.1} />
          </mesh>
          <mesh position={[0.7, 15 + floor * 1.2, -1.41]}>
            <boxGeometry args={[0.5, 1, 0.02]} />
            <meshStandardMaterial color="#E6F3FF" metalness={0.1} roughness={0.1} />
          </mesh>
          <mesh position={[-0.7, 15 + floor * 1.2, -1.41]}>
            <boxGeometry args={[0.5, 1, 0.02]} />
            <meshStandardMaterial color="#E6F3FF" metalness={0.1} roughness={0.1} />
          </mesh>
          <mesh position={[1.41, 15 + floor * 1.2, 0.7]}>
            <boxGeometry args={[0.02, 1, 0.5]} />
            <meshStandardMaterial color="#E6F3FF" metalness={0.1} roughness={0.1} />
          </mesh>
          <mesh position={[1.41, 15 + floor * 1.2, -0.7]}>
            <boxGeometry args={[0.02, 1, 0.5]} />
            <meshStandardMaterial color="#E6F3FF" metalness={0.1} roughness={0.1} />
          </mesh>
          <mesh position={[-1.41, 15 + floor * 1.2, 0.7]}>
            <boxGeometry args={[0.02, 1, 0.5]} />
            <meshStandardMaterial color="#E6F3FF" metalness={0.1} roughness={0.1} />
          </mesh>
          <mesh position={[-1.41, 15 + floor * 1.2, -0.7]}>
            <boxGeometry args={[0.02, 1, 0.5]} />
            <meshStandardMaterial color="#E6F3FF" metalness={0.1} roughness={0.1} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Antena en la cima */}
      <mesh position={[0, 12, 0]}>
        <boxGeometry args={[0.1, 2, 0.1]} />
        <meshStandardMaterial 
          color="#FFD700" 
          metalness={1.0} 
          roughness={0.0}
          emissive="#FFD700"
          emissiveIntensity={0.3}
        />
      </mesh>

      {/* Esferas decorativas en las esquinas */}
      <mesh position={[1.3, 10.5, 1.3]}>
        <sphereGeometry args={[0.15]} />
        <meshStandardMaterial 
          color="#FFD700" 
          metalness={1.0} 
          roughness={0.0}
          emissive="#FFD700"
          emissiveIntensity={0.4}
        />
      </mesh>
      <mesh position={[-1.3, 10.5, 1.3]}>
        <sphereGeometry args={[0.15]} />
        <meshStandardMaterial 
          color="#FFD700" 
          metalness={1.0} 
          roughness={0.0}
          emissive="#FFD700"
          emissiveIntensity={0.4}
        />
      </mesh>
      <mesh position={[1.3, 10.5, -1.3]}>
        <sphereGeometry args={[0.15]} />
        <meshStandardMaterial 
          color="#FFD700" 
          metalness={1.0} 
          roughness={0.0}
          emissive="#FFD700"
          emissiveIntensity={0.4}
        />
      </mesh>
      <mesh position={[-1.3, 10.5, -1.3]}>
        <sphereGeometry args={[0.15]} />
        <meshStandardMaterial 
          color="#FFD700" 
          metalness={1.0} 
          roughness={0.0}
          emissive="#FFD700"
          emissiveIntensity={0.4}
        />
      </mesh>
    </group>
  );
});

/**
 * Complete Golden Tower Scene
 * 
 * Includes the tower model, environment, lighting, and controls.
 * Optimized for day-time viewing with realistic urban setting.
 * 
 * Environment features:
 * - Daytime lighting with realistic shadows
 * - Urban environment (trees, buildings, streets)
 * - Professional camera controls
 * - Performance-optimized rendering
 */
export function SimpleGoldenTowerScene() {
  return (
    <>
      {/* Fondo de día - cielo azul claro */}
      <color attach="background" args={["#87CEEB"]} />
      
      {/* Iluminación de día */}
      <ambientLight intensity={0.6} color="#ffffff" />
      
      {/* Sol - luz direccional principal */}
      <directionalLight 
        position={[20, 30, 15]} 
        intensity={1.5} 
        color="#ffffff"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={100}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
      />
      
      {/* Luz de relleno suave */}
      <directionalLight 
        position={[-10, 20, -10]} 
        intensity={0.4} 
        color="#E6F3FF"
      />
      
      {/* Controles de cámara mejorados */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={12}
        maxDistance={35}
        autoRotate={false}
        maxPolarAngle={Math.PI / 2.1}
        minPolarAngle={0.2}
        target={[0, 5, 0]}
      />
      
      <SimpleTower />
      
      {/* Suelo base - césped verde brillante */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial 
          color="#32CD32" 
          roughness={0.9}
        />
      </mesh>

      {/* Calle principal */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.15, -8]} receiveShadow>
        <planeGeometry args={[50, 8]} />
        <meshStandardMaterial 
          color="#333333" 
          roughness={0.9}
        />
      </mesh>

      {/* Líneas de la calle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.14, -8]} receiveShadow>
        <planeGeometry args={[0.3, 8]} />
        <meshStandardMaterial 
          color="#ffff00" 
          emissive="#ffff00"
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Aceras */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.13, -4.5]} receiveShadow>
        <planeGeometry args={[50, 1]} />
        <meshStandardMaterial color="#666666" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.13, -11.5]} receiveShadow>
        <planeGeometry args={[50, 1]} />
        <meshStandardMaterial color="#666666" />
      </mesh>
      
      {/* ÁRBOLES */}
      {/* Árbol 1 */}
      <group position={[8, 0, 2]}>
        <mesh position={[0, 1.5, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 3]} />
          <meshStandardMaterial color="#8B4513" />
        </mesh>
        <mesh position={[0, 3.5, 0]}>
          <sphereGeometry args={[1.2]} />
          <meshStandardMaterial color="#228B22" />
        </mesh>
      </group>

      {/* Árbol 2 */}
      <group position={[-8, 0, 1]}>
        <mesh position={[0, 1.5, 0]}>
          <cylinderGeometry args={[0.25, 0.25, 3]} />
          <meshStandardMaterial color="#8B4513" />
        </mesh>
        <mesh position={[0, 3.2, 0]}>
          <sphereGeometry args={[1]} />
          <meshStandardMaterial color="#32CD32" />
        </mesh>
      </group>

      {/* Árbol 3 */}
      <group position={[6, 0, -2]}>
        <mesh position={[0, 1.8, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 3.5]} />
          <meshStandardMaterial color="#A0522D" />
        </mesh>
        <mesh position={[0, 4, 0]}>
          <sphereGeometry args={[1.1]} />
          <meshStandardMaterial color="#228B22" />
        </mesh>
      </group>

      {/* Árbol 4 */}
      <group position={[-6, 0, -1.5]}>
        <mesh position={[0, 1.2, 0]}>
          <cylinderGeometry args={[0.28, 0.28, 2.5]} />
          <meshStandardMaterial color="#8B4513" />
        </mesh>
        <mesh position={[0, 2.8, 0]}>
          <sphereGeometry args={[0.9]} />
          <meshStandardMaterial color="#32CD32" />
        </mesh>
      </group>

      {/* BANCOS DEL PARQUE */}
      <group position={[5, 0, -3]}>
        <mesh position={[0, 0.4, 0]}>
          <boxGeometry args={[1.5, 0.1, 0.4]} />
          <meshStandardMaterial color="#8B4513" />
        </mesh>
        <mesh position={[0, 0.6, -0.15]}>
          <boxGeometry args={[1.5, 0.4, 0.1]} />
          <meshStandardMaterial color="#8B4513" />
        </mesh>
      </group>

      <group position={[-5, 0, -3]}>
        <mesh position={[0, 0.4, 0]}>
          <boxGeometry args={[1.5, 0.1, 0.4]} />
          <meshStandardMaterial color="#8B4513" />
        </mesh>
        <mesh position={[0, 0.6, -0.15]}>
          <boxGeometry args={[1.5, 0.4, 0.1]} />
          <meshStandardMaterial color="#8B4513" />
        </mesh>
      </group>

      {/* EDIFICIOS DE FONDO */}
      <mesh position={[15, 3, 5]} castShadow>
        <boxGeometry args={[3, 6, 3]} />
        <meshStandardMaterial color="#666666" />
      </mesh>

      <mesh position={[-15, 2.5, 3]} castShadow>
        <boxGeometry args={[2.5, 5, 2.5]} />
        <meshStandardMaterial color="#555555" />
      </mesh>

      <mesh position={[12, 4, -5]} castShadow>
        <boxGeometry args={[2, 8, 2]} />
        <meshStandardMaterial color="#777777" />
      </mesh>

      {/* Nubes decorativas */}
      <mesh position={[12, 18, 8]}>
        <sphereGeometry args={[1.5]} />
        <meshStandardMaterial 
          color="#FFFFFF" 
          transparent
          opacity={0.8}
        />
      </mesh>
      <mesh position={[-10, 20, 12]}>
        <sphereGeometry args={[1.2]} />
        <meshStandardMaterial 
          color="#FFFFFF" 
          transparent
          opacity={0.7}
        />
      </mesh>
    </>
  );
}
