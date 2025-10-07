import { useState } from "react";

// Función para generar un número real uniforme en el rango [min, max]
const generarUniformeReal = (min, max) => {
    return Math.random() * (max - min) + min;
};

// Función para generar un número discreto basado en una distribución de probabilidad
// Se basa en el método de la ruleta (transformada inversa)
const generarDiscreta = (probs) => {
    const r = Math.random();
    let acumulada = 0;
    
    // El índice del array de probabilidades es el valor del artículo (0, 1, 2, 3)
    for (let i = 0; i < probs.length; i++) {
        acumulada += probs[i];
        if (r < acumulada) {
            return i;
        }
    }
    // Caso de seguridad, debería retornar el último valor si r es 1.0
    return probs.length - 1; 
};


const SimulacionTienda = () => {
    // Variables de Entrada (Strings para control de Input)
    const [horasOperacion, setHorasOperacion] = useState("10"); // NMH
    const [costoFijo, setCostoFijo] = useState("300"); // CF
    const [costoUnitario, setCostoUnitario] = useState("50"); // CUA
    const [precioVenta, setPrecioVenta] = useState("75"); // PVU
    const [llegadasMedia, setLlegadasMedia] = useState("2"); // Centro de la uniforme (2 +- 2)
    const [llegadasVariacion, setLlegadasVariacion] = useState("2"); // Variación (2 +- 2)

    // Variables de Distribución de Compra (Artículos: 0, 1, 2, 3)
    const [p0, setP0] = useState("0.2");
    const [p1, setP1] = useState("0.3");
    const [p2, setP2] = useState("0.4");
    const [p3, setP3] = useState("0.1");

    const [error, setError] = useState(null);
    const [resultados, setResultados] = useState(null);

    // --- Componente de Input (Reutilizado y estilizado) ---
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
                <label className="block mb-1 font-semibold text-[#fde047] text-left text-sm">
                    {label} {unit && `(${unit})`}
                </label>
                <input
                    type={type} 
                    value={value}
                    onChange={handleChange} 
                    disabled={disabled}
                    className="w-full p-3 bg-[#2d3a5a] border border-[#f59e0b] rounded-lg text-[#e2e8f0] focus:outline-none focus:ring-2 focus:ring-[#fde047] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                    min={0}
                />
            </div>
        );
    };

    // --- Lógica de Simulación ---
    const simularDia = () => {
        // Conversión y validación de parámetros
        const NMH = parseInt(horasOperacion) || 0;
        const CF = parseFloat(costoFijo) || 0;
        const CUA = parseFloat(costoUnitario) || 0;
        const PVU = parseFloat(precioVenta) || 0;
        const LLEGADA_MEDIA = parseFloat(llegadasMedia) || 0;
        const LLEGADA_VAR = parseFloat(llegadasVariacion) || 0;
        const P = [
            parseFloat(p0) || 0,
            parseFloat(p1) || 0,
            parseFloat(p2) || 0,
            parseFloat(p3) || 0
        ];
        
        // Validación de parámetros
        if (NMH <= 0 || LLEGADA_MEDIA < LLEGADA_VAR || P.reduce((a, b) => a + b, 0).toFixed(2) !== '1.00') {
            setError("Verifica que las horas sean válidas, la llegada media sea >= variación, y la suma de probabilidades sea 1.0.");
            setResultados(null);
            return;
        }
        setError(null);

        // Determinación de los límites de la Uniforme: 2 ± 2 -> [0, 4]
        const llegadas_min = Math.max(0, LLEGADA_MEDIA - LLEGADA_VAR);
        const llegadas_max = LLEGADA_MEDIA + LLEGADA_VAR;

        // Variables de la simulación
        let clientesTotales = 0;
        let TARTCC = 0; // Total Artículos Comprados
        const detalleHoras = [];

        // Bucle de simulación por horas
        for (let CH = 0; CH < NMH; ++CH) {
            // 1. Clientes que llegan: Uniforme [min, max]
            const LLECLI_real = generarUniformeReal(llegadas_min, llegadas_max);
            const clientesHora = Math.max(0, Math.round(LLECLI_real)); // Redondear y asegurar >= 0

            clientesTotales += clientesHora;
            let articulosHora = 0;

            // 2. Compra de artículos por cada cliente (Discreta)
            for (let c = 0; c < clientesHora; ++c) {
                const ARTCC = generarDiscreta(P);
                articulosHora += ARTCC;
                TARTCC += ARTCC;
            }

            detalleHoras.push({
                hora: CH + 1,
                clientes: clientesHora,
                articulos: articulosHora,
            });
        }

        // 3. Cálculos Financieros Finales
        const ingresos = TARTCC * PVU;
        const costoTotal = (TARTCC * CUA) + CF;
        const GNETA = ingresos - costoTotal;

        setResultados({
            clientesTotales: clientesTotales,
            TARTCC: TARTCC,
            ingresos: ingresos,
            costoTotal: costoTotal,
            GNETA: GNETA,
            NMH: NMH
        });
        setDetalleHoras(detalleHoras);
    };

    // Para mostrar las probabilidades en la tabla
    const tablaArticulos = [
        { articulos: 0, prob: p0 },
        { articulos: 1, prob: p1 },
        { articulos: 2, prob: p2 },
        { articulos: 3, prob: p3 },
    ];
    
    // Estado para el detalle de horas
    const [detalleHoras, setDetalleHoras] = useState([]);


    return (
        <div className="w-full min-h-screen flex flex-col items-center justify-between bg-[#181a20]">
            <div className="w-full max-w-7xl mx-auto p-6 md:p-12 bg-[#1f2937] rounded-3xl shadow-2xl flex flex-col gap-12 border-2 border-[#f59e0b] relative">
                <div
                    className="absolute inset-0 rounded-3xl pointer-events-none"
                    style={{
                        boxShadow: "0 0 40px 10px #f59e0b88, 0 0 0 6px #f59e0b44 inset",
                    }}
                ></div>

                {/* --- SECCIÓN DE ENUNCIADO Y TÍTULO --- */}
                <div className="z-10 text-left">
                    <h2 className="text-5xl font-extrabold text-[#fde047] drop-shadow-lg mb-4">
                        Simulación de Flujo de Clientes y Ventas
                    </h2>
                    <p className="text-[#a1a1aa] text-lg font-medium bg-[#2d3a5a] p-4 rounded-xl border border-[#f59e0b]">
                        Problema: Determinar la Ganancia Neta y la Cantidad de Artículos Vendidos en un día de operación, simulando la llegada de clientes (Uniforme) y la cantidad de artículos que compran (Discreta).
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

                        {/* Parámetros de Operación */}
                        <div className="grid grid-cols-2 gap-4 bg-[#2d3a5a] p-6 rounded-xl shadow-lg border border-[#f59e0b]">
                            <h4 className="col-span-2 text-xl font-bold text-[#fde047] mb-2 text-left">Operación Diaria</h4>
                            <InputItem label="Horas de Operación (NMH)" value={horasOperacion} setter={setHorasOperacion} unit="Horas" />
                            <InputItem label="Llegadas Media (Clientes/h)" value={llegadasMedia} setter={setLlegadasMedia} unit="λ ± δ" />
                            <InputItem label="Variación (± Clientes/h)" value={llegadasVariacion} setter={setLlegadasVariacion} unit="λ ± δ" />
                        </div>

                        {/* Parámetros Financieros */}
                        <div className="grid grid-cols-2 gap-4 bg-[#2d3a5a] p-6 rounded-xl shadow-lg border border-[#f59e0b]">
                            <h4 className="col-span-2 text-xl font-bold text-[#fde047] mb-2 text-left">Costos y Precios</h4>
                            <InputItem label="Costo Fijo (CF)" value={costoFijo} setter={setCostoFijo} unit="Bs/día" />
                            <InputItem label="Costo Unitario (CUA)" value={costoUnitario} setter={setCostoUnitario} unit="Bs" />
                            <InputItem label="Precio Venta (PVU)" value={precioVenta} setter={setPrecioVenta} unit="Bs" />
                        </div>
                        
                        {/* Distribución de Compra */}
                        <div className="grid grid-cols-4 gap-4 bg-[#2d3a5a] p-6 rounded-xl shadow-lg border border-[#f59e0b]">
                            <h4 className="col-span-4 text-xl font-bold text-[#fde047] mb-2 text-left">Distribución de Compra (P)</h4>
                            <InputItem label="P(0 Artículos)" value={p0} setter={setP0} unit="" />
                            <InputItem label="P(1 Artículo)" value={p1} setter={setP1} unit="" />
                            <InputItem label="P(2 Artículos)" value={p2} setter={setP2} unit="" />
                            <InputItem label="P(3 Artículos)" value={p3} setter={setP3} unit="" />
                        </div>

                        {/* Botón de Simulación */}
                        <button
                            onClick={simularDia}
                            className="w-full bg-gradient-to-r from-[#f59e0b] to-[#dc3545] text-white px-10 py-5 rounded-xl font-extrabold text-2xl shadow-xl hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all transform animate-pulse-slow"
                        >
                            SIMULAR
                        </button>
                        {error && <p className="text-[#ff6b6b] font-semibold p-3 bg-[#2d3a5a] rounded-lg mt-3">{error}</p>}
                    </div>

                    {/* Resultados Finales */}
                    <div className="lg:w-2/3 flex flex-col gap-6">
                        <h3 className="text-3xl font-bold text-[#f59e0b] text-left">
                            Resultados del Día Simulado
                        </h3>

                        {resultados ? (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#3a3d5f] p-6 rounded-xl shadow-xl">
                                    <h4 className="col-span-full text-2xl font-bold text-[#fde047] mb-2 text-left">Resumen Operacional</h4>
                                    <div className="bg-[#4a4e79] p-4 rounded-lg shadow-md">
                                        <p className="text-sm font-semibold text-[#f59e0b]">Horas Simulación</p>
                                        <p className="text-2xl font-extrabold text-[#e2e8f0]">{resultados.NMH}</p>
                                    </div>
                                    <div className="bg-[#4a4e79] p-4 rounded-lg shadow-md">
                                        <p className="text-sm font-semibold text-[#f59e0b]">Clientes Totales</p>
                                        <p className="text-2xl font-extrabold text-[#e2e8f0]">{resultados.clientesTotales}</p>
                                    </div>
                                    <div className="bg-[#4a4e79] p-4 rounded-lg shadow-md">
                                        <p className="text-sm font-semibold text-[#f59e0b]">Artículos Vendidos (TARTCC)</p>
                                        <p className="text-2xl font-extrabold text-[#e2e8f0]">{resultados.TARTCC}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#3a3d5f] p-6 rounded-xl shadow-xl">
                                    <h4 className="col-span-full text-2xl font-bold text-[#fde047] mb-2 text-left">Análisis Financiero</h4>
                                    <div className="bg-[#4a4e79] p-4 rounded-lg shadow-md">
                                        <p className="text-sm font-semibold text-[#f59e0b]">Ingresos Totales</p>
                                        <p className="text-2xl font-extrabold text-[#84cc16]">{resultados.ingresos.toFixed(2)} Bs.</p>
                                    </div>
                                    <div className="bg-[#4a4e79] p-4 rounded-lg shadow-md">
                                        <p className="text-sm font-semibold text-[#f59e0b]">Costo Total (CTOT)</p>
                                        <p className="text-2xl font-extrabold text-[#ff6b6b]">{resultados.costoTotal.toFixed(2)} Bs.</p>
                                    </div>
                                    <div className={`p-4 rounded-lg shadow-md font-extrabold ${resultados.GNETA >= 0 ? 'bg-[#fde047] text-[#1f2937]' : 'bg-[#dc3545] text-white'}`}>
                                        <p className="text-sm font-semibold">GANANCIA NETA (GNETA)</p>
                                        <p className="text-3xl font-extrabold">{resultados.GNETA.toFixed(2)} Bs.</p>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="bg-[#3a3d5f] p-8 rounded-xl text-center">
                                <p className="text-xl text-[#f59e0b]">
                                    Presiona SIMULAR DÍA ÚNICO para ejecutar la simulación. 🛒
                                </p>
                            </div>
                        )}
                    </div>
                </div>
                
                {/* ------------------------------------------------------------- */}
                {/* --- TABLA DE DETALLE POR HORA --- */}
                {/* ------------------------------------------------------------- */}
                {resultados && (
                    <div className="z-10 overflow-x-auto">
                        <h3 className="text-3xl font-extrabold text-[#fde047] mb-4 text-left">
                            Detalle de la Operación por Hora
                        </h3>
                        <table className="w-full border-collapse rounded-xl overflow-hidden shadow-2xl">
                            <thead className="bg-[#f59e0b]">
                                <tr>
                                    <th className="p-3 text-[#1f2937] font-bold text-center">Hora</th>
                                    <th className="p-3 text-[#1f2937] font-bold text-center">Clientes (Llegada Uniforme)</th>
                                    <th className="p-3 text-[#1f2937] font-bold text-center">Artículos Vendidos (Discreta)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {detalleHoras.map((fila) => (
                                    <tr 
                                        key={fila.hora}
                                        className={`text-center transition-colors duration-200 ${
                                            fila.hora % 2 === 0 ? "bg-[#1f2937] hover:bg-[#2d3a5a]" : "bg-[#2d3a5a] hover:bg-[#1f2937]"
                                        }`}
                                    >
                                        <td className="p-3 font-bold text-[#fde047]">{fila.hora}</td>
                                        <td className="p-3 text-[#e2e8f0]">{fila.clientes}</td>
                                        <td className="p-3 text-[#e2e8f0]">{fila.articulos}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Footer fuera del contenedor principal */}
            <footer className="w-full mt-12 py-6 bg-gradient-to-r from-[#f59e0b] to-[#dc3545] text-center rounded-b-3xl shadow-xl">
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

export default SimulacionTienda;