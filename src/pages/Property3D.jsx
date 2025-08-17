import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Canvas } from "@react-three/fiber";
import { Leva } from "leva";
import { Experience } from "../components/property/Experience";
import { Overlay } from "../components/property/Overlay";
import { SimpleGoldenTowerScene } from "../components/property/SimpleGoldenTower";
import { GoldenTowerOverlay } from "../components/property/GoldenTowerOverlay";

function App() {
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const propertyId = searchParams.get('id');
  
  useEffect(() => {
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  }, []);

  // Si es la Golden Tower (ID 4), mostrar escena especial
  const isGoldenTower = propertyId === '4';

  return (
    <div className="absolute z-50 inset-0 bg-white">
      {loading ? 
        <div className="absolute z-50 inset-0 w-full h-full flex justify-center items-center text-primary-700 text-xl md:text-3xl text-center font-bold ">
          {isGoldenTower ? 'Loading Golden Tower...' : 'Please wait...'}
        </div> 
      : null}
      <Leva hidden />
      
      {/* Overlay apropiado según el tipo */}
      {isGoldenTower ? <GoldenTowerOverlay /> : <Overlay />}
      
      <Canvas shadows camera={{ position: [15, 8, 15], fov: 45 }}>
        <color attach="background" args={["#232323"]} />
        {isGoldenTower ? (
          <SimpleGoldenTowerScene />
        ) : (
          <Experience />
        )}
      </Canvas>
    </div>
  );
}

export default App;
