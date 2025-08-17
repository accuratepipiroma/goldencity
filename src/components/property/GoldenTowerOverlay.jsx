import { useEffect, useState } from "react";
import { FaWallet, FaArrowLeft } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";

export const GoldenTowerOverlay = () => {
  const [visible, setVisible] = useState(false);
  const navigate = useNavigate();
  
  useEffect(() => {
    setTimeout(() => {
      setVisible(true);
    }, 1000);
  }, []);

  const handleBackClick = () => {
    // Navegar específicamente a Golden Tower (ID 4)
    navigate('/properties/4');
  };

  // Datos específicos de Golden Tower
  const goldenTowerData = {
    name: "Golden Tower - Premium Office Building",
    description: "A spectacular golden office tower with premium amenities and cutting-edge design for the modern business world.",
    targetProfitability: 12.8,
    roi: 8.2,
    valuation: "1750 ETH"
  };

  return (
    <>
      <div
        className={`fixed z-10 top-0 left-0 bottom-0 right-0 flex flex-col justify-between pointer-events-none text-black ${
          visible ? "" : "opacity-0"
        } transition-opacity duration-1000`}
      >
        {/* Header con logo */}
        <div className="flex items-center justify-between mx-auto mt-8 w-full max-w-6xl px-4">
          {/* Botón de regreso */}
          <button 
            onClick={handleBackClick}
            className="pointer-events-auto bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg shadow-lg transition-colors flex items-center"
          >
            <FaArrowLeft className="mr-2" />
            Back to Golden Tower
          </button>

          {/* Logo centrado */}
          <Link to='/' className="flex items-center justify-center pointer-events-auto">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="goldGradientOverlay1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" style={{stopColor:"#FFD700", stopOpacity:1}} />
                  <stop offset="100%" style={{stopColor:"#B8860B", stopOpacity:1}} />
                </linearGradient>
                <linearGradient id="goldGradientOverlay2" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" style={{stopColor:"#FFA500", stopOpacity:1}} />
                  <stop offset="100%" style={{stopColor:"#FF8C00", stopOpacity:1}} />
                </linearGradient>
                <linearGradient id="goldGradientOverlay3" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" style={{stopColor:"#DAA520", stopOpacity:1}} />
                  <stop offset="100%" style={{stopColor:"#B8860B", stopOpacity:1}} />
                </linearGradient>
              </defs>
              
              {/* Lingote/Edificio 1 - Centro (más alto) */}
              <rect x="12" y="6" width="8" height="24" rx="1" fill="url(#goldGradientOverlay1)"/>
              <rect x="12" y="6" width="8" height="2" rx="1" fill="#fde68a" opacity="0.8"/>
              
              {/* Lingote/Edificio 2 - Izquierda (mediano) */}
              <rect x="3" y="12" width="7" height="18" rx="1" fill="url(#goldGradientOverlay2)"/>
              <rect x="3" y="12" width="7" height="2" rx="1" fill="#fcd34d" opacity="0.8"/>
              
              {/* Lingote/Edificio 3 - Derecha (más bajo) */}
              <rect x="22" y="16" width="7" height="14" rx="1" fill="url(#goldGradientOverlay3)"/>
              <rect x="22" y="16" width="7" height="2" rx="1" fill="#f59e0b" opacity="0.8"/>
              
              {/* Detalles de brillo en los lingotes */}
              <rect x="13" y="8" width="1" height="20" fill="#fde68a" opacity="0.4"/>
              <rect x="4" y="14" width="1" height="14" fill="#fde68a" opacity="0.4"/>
              <rect x="23" y="18" width="1" height="10" fill="#fcd34d" opacity="0.4"/>
            </svg>   
            <span className="text-2xl font-bold bg-gradient-to-r from-primary-500 to-primary-700 bg-clip-text text-transparent ml-2">GoldenCity</span>             
          </Link>

          {/* Espacio para equilibrar */}
          <div className="w-32"></div>
        </div>

        {/* Overlay inferior con información */}
        <div className="bg-gradient-to-t from-white/95 via-white/90 to-transparent pt-20 pb-10 p-4 flex items-center flex-col text-center">
          <h1 className="text-2xl lg:text-5xl font-extrabold text-gray-800 mb-2">
            {goldenTowerData.name}
          </h1>
          <p className="text-xs lg:text-sm text-gray-600 italic mb-6 max-w-2xl">
            {goldenTowerData.description}
          </p>
          
          {/* Métricas */}
          <div className="flex items-center gap-8 lg:gap-12 mt-4">
            <div className="flex flex-col items-center">
              <div className="flex items-center gap-2">
                <p className="font-bold text-sm lg:text-2xl text-gray-800">
                  {goldenTowerData.targetProfitability} %
                </p>
              </div>
              <p className="text-xs opacity-80 text-gray-600">Total Return</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="flex items-center gap-2">
                <p className="font-bold text-sm lg:text-2xl text-gray-800">
                  {goldenTowerData.roi} %
                </p>
              </div>
              <p className="text-xs opacity-80 text-gray-600">ROI</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="flex gap-2 items-center">
                <p className="font-bold text-sm lg:text-2xl text-gray-800">
                  {goldenTowerData.valuation}
                </p>
              </div>
              <p className="text-xs opacity-80 text-gray-600">Valuation</p>
            </div>
          </div>
          
          {/* Botón de inversión */}
          <button className="btn w-full lg:w-1/2 mt-6 flex items-center justify-center text-xl pointer-events-auto hover:bg-primary-700 transition-colors">
            <FaWallet className="mr-2" />
            Invest
          </button>
        </div> 
      </div>
    </>
  );
};
