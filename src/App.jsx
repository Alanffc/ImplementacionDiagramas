import { useState } from "react";
// Importa tus componentes si los tienes, si no, puedes mantener o comentar estos
import DepositoPlazoFijo from "./components/DepositoPlazoFijo"; // Nuevo componente (simulado)
import JuegoDeDados from "./components/JuegoDeDados"; // Nuevo componente (simulado)
import SimulacionTienda from "./components/SimulacionTienda"; // Nuevo componente (simulado)
import GranjaGallinas from "./components/GranjaGallinas"; // Nuevo componente (simulado)
import TiendaAzucar from "./components/TiendaAzucar"; // Nuevo componente (simulado)

const App = () => {
  // Cambiamos el estado inicial a 'deposito', y el nombre para que sea más descriptivo
  const [diagramaActivo, setDiagramaActivo] = useState("deposito");

  // Definición de los botones y sus propiedades para mantener el código limpio
  const botones = [
    {
      id: "deposito",
      nombre: "1. Deposito a Plazo Fijo",
      clase: "from-[#007bff] to-[#00cfff] hover:from-[#0056b3] hover:to-[#007bff]", // Azul claro/oscuro
      componente: <DepositoPlazoFijo />,
    },
    {
      id: "dados",
      nombre: "2. Juego de Dados",
      clase: "from-[#28a745] to-[#4caf50] hover:from-[#1e7e34] hover:to-[#28a745]", // Verde
      componente: <JuegoDeDados />,
    },
    {
      id: "tienda",
      nombre: "3. Simulacion de Tienda",
      clase: "from-[#ffc107] to-[#ffa000] text-gray-900 hover:from-[#e0a800] hover:to-[#ffc107]", // Amarillo/Naranja (Texto oscuro para contraste)
      componente: <SimulacionTienda />,
    },
    {
      id: "gallinas",
      nombre: "4. Granja de Gallinas",
      clase: "from-[#dc3545] to-[#ff6b6b] hover:from-[#c82333] hover:to-[#dc3545]", // Rojo/Rosa
      componente: <GranjaGallinas />,
    },
    {
      id: "azucar",
      nombre: "5. Tienda de Azucar",
      clase: "from-[#6f42c1] to-[#9c27b0] hover:from-[#5a3597] hover:to-[#6f42c1]", // Púrpura/Violeta
      componente: <TiendaAzucar />,
    },
  ];

  return (
    <div className="min-h-screen w-full flex flex-col bg-gradient-to-br from-[#181c23] via-[#23283b] to-[#1a2233] text-center font-inter text-white">
      {/* Encabezado y navegación */}
      <header className="w-full py-6 bg-[#23283b] shadow-lg flex flex-col items-center justify-center z-20">
        <h1 className="text-4xl md:text-6xl font-extrabold text-[#00cfff] tracking-wider drop-shadow-lg mb-2 animate-fadeInUp">
          Implementacion de Diagramas de Flujo 
        </h1>
        <span className="text-lg text-[#e2e8f0] font-semibold mb-4">
          Selecciona un Diagrama para ver su simulación
        </span>
        
        {/* Contenedor de los 5 botones */}
        <nav className="w-full flex flex-wrap justify-center gap-4 py-0 px-4">
          {botones.map((boton) => (
            <button
              key={boton.id}
              onClick={() => setDiagramaActivo(boton.id)}
              className={`
                px-4 py-2 rounded-lg font-semibold text-base md:text-lg transition-all duration-200 whitespace-nowrap
                ${
                  diagramaActivo === boton.id
                    ? `bg-gradient-to-r ${boton.clase} text-white shadow-lg scale-105`
                    : `bg-[#23283b] hover:bg-gradient-to-r ${boton.clase} hover:text-white`
                }
              `}
            >
              {boton.nombre}
            </button>
          ))}
        </nav>
      </header>
      
      {/* Contenido dinámico */}
      <main className="flex-1 flex items-center justify-center p-8 w-full h-full">
        {/* Renderiza el componente activo */}
        {botones.find(b => b.id === diagramaActivo)?.componente || (
          <p className="text-xl text-gray-400">Selecciona un diagrama para comenzar.</p>
        )}
      </main>
    </div>
  );
};

export default App;