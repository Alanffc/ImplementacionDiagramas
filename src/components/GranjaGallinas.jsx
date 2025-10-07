import { useState, useMemo } from "react";
// Asumiendo que existe CustomNotification para manejar errores

// 1. Función para generar variable aleatoria de POISSON
// Utilizaremos la función Box-Muller o alguna librería de terceros
// Dado que estamos en un entorno React/JavaScript, usaremos una aproximación simple
// ya que la distribución de Poisson no es trivial en JS nativo, pero aquí
// implementaremos un generador basado en el método de inversión para fines educativos.
const generarPoisson = (lambda) => {
    if (lambda <= 0) return 0;
    let L = Math.exp(-lambda);
    let k = 0;
    let p = 1;
    do {
        k++;
        p *= Math.random();
    } while (p > L);
    return k - 1;
};

const GranjaGallinas = () => {
    // Variables de Entrada (Se mantienen como Strings para control de Input)
    const [horizonteDias, setHorizonteDias] = useState("30");
    const [mediaHuevos, setMediaHuevos] = useState("1"); // lambda
    const [probRota, setProbRota] = useState("0.20");
    const [probNace, setProbNace] = useState("0.30");
    const [probPolloMuere, setProbPolloMuere] = useState("0.20");
    const [precioHuevo, setPrecioHuevo] = useState("1.5");
    const [precioPollo, setPrecioPollo] = useState("5.0");

    const [error, setError] = useState(null);
    
    // --- Estados para Resultados ---
    const [detalleSimulacion, setDetalleSimulacion] = useState([]);
    const [resultadosFinales, setResultadosFinales] = useState(null);

    // --- Input Component (Reutilizado del ejemplo anterior, con type="text") ---
    const InputItem = ({ label, value, setter, unit = "", type = "text", disabled = false }) => { 
        const handleChange = (e) => {
            const newValue = e.target.value;
            // Permite dígitos, un punto decimal opcional, y no al inicio. También permite cadena vacía.
            const regex = /^\d*\.?\d*$/; 

            if (newValue === "") {
                setter("");
                return;
            }
            
            if (regex.test(newValue)) {
                setter(newValue);
            }
        };

        return (
            <div>
                <label className="block mb-1 font-semibold text-[#ff6b6b] text-left text-sm">
                    {label} {unit && `(${unit})`}
                </label>
                <input
                    type={type} 
                    value={value}
                    onChange={handleChange} 
                    disabled={disabled}
                    className="w-full p-3 bg-[#2d3a5a] border border-[#dc3545] rounded-lg text-[#e2e8f0] focus:outline-none focus:ring-2 focus:ring-[#ff6b6b] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                    min={0}
                />
            </div>
        );
    };

    // --- Lógica de Simulación ---
    const simularModelo = () => {
        // Conversión y validación de TODOS los estados a Número
        const NMD = parseInt(horizonteDias) || 0;
        const LAMBDA = parseFloat(mediaHuevos) || 0;
        const P_ROTA = parseFloat(probRota) || 0;
        const P_NACE = parseFloat(probNace) || 0;
        const P_HUEVO = 1 - P_ROTA - P_NACE; // Resto permanece como huevo
        const P_MUERE_POLLO = parseFloat(probPolloMuere) || 0;
        const PVUH = parseFloat(precioHuevo) || 0;
        const PVUP = parseFloat(precioPollo) || 0;
        
        // Validación de probabilidad y días
        if (NMD <= 0 || LAMBDA <= 0 || P_ROTA + P_NACE > 1) {
            setError("Verifica que los días, media, y la suma de probabilidades de Rota + Nace no exceda 1.");
            setResultadosFinales(null);
            return;
        }
        setError(null);

        // Variables Acumuladas
        let THR_total = 0; // Total Huevos Rotos
        let TPS_total = 0; // Total Pollos Sobreviven
        let TH_total = 0;  // Total Huevos (para vender)
        
        const detalle = [];

        for (let CD = 1; CD <= NMD; CD++) {
            // Huevos que pone la gallina en el día (Poisson)
            const HPG = generarPoisson(LAMBDA);
            
            let H_Rotos_dia = 0;
            let P_Nacidos_dia = 0;
            let P_Vivos_dia = 0;
            let H_Vendidos_dia = 0;

            for (let i = 0; i < HPG; i++) {
                const r_huevo = Math.random(); // Probabilidad del estado del huevo

                if (r_huevo < P_ROTA) {
                    // 1. Se rompe (P_ROTA)
                    H_Rotos_dia++;
                } else if (r_huevo < P_ROTA + P_NACE) {
                    // 2. Nace pollito (P_NACE)
                    P_Nacidos_dia++;
                    const r_pollo = Math.random(); // Probabilidad del estado del pollo
                    
                    if (r_pollo < P_MUERE_POLLO) {
                        // 20% muere (no se cuenta)
                    } else {
                        // 80% sobrevive
                        P_Vivos_dia++;
                    }
                } else {
                    // 3. Permanece como huevo (P_HUEVO)
                    H_Vendidos_dia++;
                }
            }
            
            // Acumular totales
            THR_total += H_Rotos_dia;
            TPS_total += P_Vivos_dia;
            TH_total += H_Vendidos_dia;

            // Log del día
            detalle.push({
                dia: CD,
                HPG,
                H_Rotos: H_Rotos_dia,
                P_Vivos: P_Vivos_dia,
                H_Vendidos: H_Vendidos_dia,
            });
        }

        // Cálculo de ingresos
        const IGT = (TH_total * PVUH) + (TPS_total * PVUP);
        const IDP = IGT / NMD;
        
        // Almacenar el detalle y los resultados finales
        setDetalleSimulacion(detalle);
        setResultadosFinales({
            THR: THR_total,
            TH: TH_total,
            TPS: TPS_total,
            IGT: IGT,
            IDP: IDP,
            NMD: NMD
        });
    };

    return (
        <div className="w-full min-h-screen flex flex-col items-center justify-between bg-[#181a20]">
            <div className="w-full max-w-7xl mx-auto p-6 md:p-12 bg-[#1f2937] rounded-3xl shadow-2xl flex flex-col gap-12 border-2 border-[#dc3545] relative">
                <div
                    className="absolute inset-0 rounded-3xl pointer-events-none"
                    style={{
                        boxShadow: "0 0 40px 10px #dc354588, 0 0 0 6px #dc354544 inset",
                    }}
                ></div>

                {/* --- SECCIÓN DE ENUNCIADO Y TÍTULO --- */}
                <div className="z-10 text-left">
                    <h2 className="text-5xl font-extrabold text-[#ff6b6b] drop-shadow-lg mb-4">
                        Simulación: Granja de Gallinas
                    </h2>
                    <p className="text-[#a1a1aa] text-lg font-medium bg-[#2d3a5a] p-4 rounded-xl border border-[#dc3545]">
                        Problema: Simular la producción y destino de huevos durante {horizonteDias} días, considerando una producción Poisson (media de {mediaHuevos} huevos/día). Determinar el ingreso neto y el ingreso promedio diario basado en las probabilidades de destino (Roto, Pollo, Huevo) y las tasas de supervivencia/venta.
                    </p>
                </div>
                
                {/* ------------------------------------------------------------- */}
                {/* --- SECCIÓN DE PARÁMETROS Y RESULTADOS --- */}
                {/* ------------------------------------------------------------- */}
                <div className="flex flex-col lg:flex-row gap-12 z-10">
                    
                    {/* Parámetros */}
                    <div className="lg:w-1/3 flex flex-col gap-6">
                        <h3 className="text-3xl font-bold text-[#f59e0b] text-left">
                            Variables del Modelo
                        </h3>

                        <div className="grid grid-cols-2 gap-4 bg-[#2d3a5a] p-6 rounded-xl shadow-lg border border-[#f59e0b]">
                            <h4 className="col-span-2 text-xl font-bold text-[#ff6b6b] mb-2 text-left">Variables de Simulación</h4>
                            <InputItem label="Días a simular" value={horizonteDias} setter={setHorizonteDias} unit="Días" />
                            <InputItem label="Media Huevos (λ)" value={mediaHuevos} setter={setMediaHuevos} unit="Huevos/día" />
                            
                            <h4 className="col-span-2 text-xl font-bold text-[#ff6b6b] mt-4 mb-2 text-left">Probabilidades (%)</h4>
                            <InputItem label="Prob. Huevo Roto" value={probRota} setter={setProbRota} unit="0.0 - 1.0" />
                            <InputItem label="Prob. Huevo Nace" value={probNace} setter={setProbNace} unit="0.0 - 1.0" />
                            <InputItem label="Prob. Huevo Venta" 
                                value={(1 - (parseFloat(probRota) || 0) - (parseFloat(probNace) || 0)).toFixed(2)} 
                                setter={() => {}} 
                                unit="Resto" 
                                disabled
                            />
                            <InputItem label="Prob. Pollo Muere" value={probPolloMuere} setter={setProbPolloMuere} unit="0.0 - 1.0" />
                        </div>

                        <div className="grid grid-cols-2 gap-4 bg-[#2d3a5a] p-6 rounded-xl shadow-lg border border-[#f59e0b]">
                            <h4 className="col-span-2 text-xl font-bold text-[#ff6b6b] mb-2 text-left">Precios de Venta</h4>
                            <InputItem label="Precio Unitario Huevo" value={precioHuevo} setter={setPrecioHuevo} unit="Bs." />
                            <InputItem label="Precio Unitario Pollo" value={precioPollo} setter={setPrecioPollo} unit="Bs." />
                        </div>
                        
                        {/* Botón de Simulación */}
                        <button
                            onClick={simularModelo}
                            className="w-full bg-gradient-to-r from-[#dc3545] to-[#f59e0b] text-white px-10 py-5 rounded-xl font-extrabold text-2xl shadow-xl hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all transform animate-pulse-slow"
                        >
                            SIMULAR
                        </button>
                        {error && <p className="text-[#ff6b6b] font-semibold p-3 bg-[#2d3a5a] rounded-lg mt-3">{error}</p>}
                    </div>

                    {/* Resultados Finales */}
                    <div className="lg:w-2/3 flex flex-col gap-6">
                        <h3 className="text-3xl font-bold text-[#f59e0b] text-left">
                            Resultados Acumulados
                        </h3>

                        {resultadosFinales ? (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#3a3d5f] p-6 rounded-xl shadow-xl">
                                    <h4 className="col-span-full text-2xl font-bold text-[#ff6b6b] mb-2 text-left">Totales al Día {resultadosFinales.NMD}</h4>
                                    <div className="bg-[#4a4e79] p-4 rounded-lg shadow-md">
                                        <p className="text-sm font-semibold text-[#f59e0b]">Huevos Rotos (THR)</p>
                                        <p className="text-2xl font-extrabold text-[#e2e8f0]">{resultadosFinales.THR}</p>
                                    </div>
                                    <div className="bg-[#4a4e79] p-4 rounded-lg shadow-md">
                                        <p className="text-sm font-semibold text-[#f59e0b]">Huevos para Venta (TH)</p>
                                        <p className="text-2xl font-extrabold text-[#e2e8f0]">{resultadosFinales.TH}</p>
                                    </div>
                                    <div className="bg-[#4a4e79] p-4 rounded-lg shadow-md">
                                        <p className="text-sm font-semibold text-[#f59e0b]">Pollos Sobrevivientes (TPS)</p>
                                        <p className="text-2xl font-extrabold text-[#e2e8f0]">{resultadosFinales.TPS}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#3a3d5f] p-6 rounded-xl shadow-xl">
                                    <h4 className="col-span-full text-2xl font-bold text-[#ff6b6b] mb-2 text-left">Análisis Financiero</h4>
                                    <div className="bg-gradient-to-r from-[#fde047] to-[#f59e0b] p-4 rounded-lg shadow-md text-[#1f2937] font-extrabold">
                                        <p className="text-sm font-semibold">INGRESO NETO TOTAL (IGT)</p>
                                        <p className="text-3xl font-extrabold text-[#dc3545]">{resultadosFinales.IGT.toFixed(2)} Bs.</p>
                                    </div>
                                    <div className="bg-gradient-to-r from-[#fde047] to-[#f59e0b] p-4 rounded-lg shadow-md text-[#1f2937] font-extrabold">
                                        <p className="text-sm font-semibold">INGRESO PROMEDIO DIARIO (IDP)</p>
                                        <p className="text-3xl font-extrabold text-[#dc3545]">{resultadosFinales.IDP.toFixed(4)} Bs/día</p>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="bg-[#3a3d5f] p-8 rounded-xl text-center">
                                <p className="text-xl text-[#f59e0b]">
                                    Presiona SIMULAR para ejecutar la simulación de {horizonteDias} días. 🐔
                                </p>
                            </div>
                        )}
                    </div>
                </div>
                
                {/* ------------------------------------------------------------- */}
                {/* --- TABLA DE DETALLE DÍA A DÍA --- */}
                {/* ------------------------------------------------------------- */}
                {resultadosFinales && (
                    <div className="z-10 overflow-x-auto">
                        <h3 className="text-3xl font-extrabold text-[#f59e0b] mb-4 text-left">
                            Detalle de la Producción (Día a Día)
                        </h3>
                        <table className="w-full border-collapse rounded-xl overflow-hidden shadow-2xl">
                            <thead className="bg-[#dc3545]">
                                <tr>
                                    <th className="p-3 text-white font-bold text-center">Día</th>
                                    <th className="p-3 text-white font-bold text-center">Huevos Puestos</th>
                                    <th className="p-3 text-white font-bold text-center">Rotos (20%)</th>
                                    <th className="p-3 text-white font-bold text-center">Vendidos (Huevo)</th>
                                    <th className="p-3 text-white font-bold text-center">Sobreviven (Pollo)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {detalleSimulacion.map((fila) => (
                                    <tr 
                                        key={fila.dia}
                                        className={`text-center transition-colors duration-200 ${
                                            fila.dia % 2 === 0 ? "bg-[#1f2937] hover:bg-[#2d3a5a]" : "bg-[#2d3a5a] hover:bg-[#1f2937]"
                                        }`}
                                    >
                                        <td className="p-3 font-bold text-[#f59e0b]">{fila.dia}</td>
                                        <td className="p-3 text-[#e2e8f0]">{fila.HPG}</td>
                                        <td className="p-3 text-[#ff6b6b]">{fila.H_Rotos}</td>
                                        <td className="p-3 text-[#84cc16]">{fila.H_Vendidos}</td>
                                        <td className="p-3 text-[#fde047]">{fila.P_Vivos}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Footer fuera del contenedor principal */}
            <footer className="w-full mt-12 py-6 bg-gradient-to-r from-[#dc3545] to-[#ff6b6b] text-center rounded-b-3xl shadow-xl">
                <span className="block text-lg md:text-xl font-bold text-[#1f2937] tracking-wide">
                    MODELADO, DINÁMICA DE SISTEMAS Y SIMULACIÓN SIS-216
                </span>
                <span className="block text-md text-[#23283b] font-semibold mt-2">
                    Alan Franz Flores Campos
                </span>
            </footer>
        </div>
    );
};

export default GranjaGallinas;