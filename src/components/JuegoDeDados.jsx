import { useState } from "react";

// Función para generar un número aleatorio entero entre 1 y 6 (dado)
const lanzarDado = () => {
    return Math.floor(Math.random() * 6) + 1;
};

const JuegoDeDados = () => {
    // Variables de Entrada (Strings para control de Input)
    const [numJuegos, setNumJuegos] = useState("10");
    const [costoJuego, setCostoJuego] = useState("2");
    const [pagoJugador, setPagoJugador] = useState("5");

    const [error, setError] = useState(null);
    const [resultadosFinales, setResultadosFinales] = useState(null);
    const [detalleDiario, setDetalleDiario] = useState([]);

    // Probabilidad Teórica de sacar 7: 6/36 = 1/6 ≈ 16.67%
    const probTeorica7 = 1 / 6;

    // InputItem corregido: permite cualquier número válido, incluyendo varios dígitos y decimales
    const InputItem = ({ label, value, setter, unit = "", type = "text", disabled = false }) => {
        const handleChange = (e) => {
            const newValue = e.target.value;
            // Permite vacío, dígitos, punto decimal, y no limita la longitud
            // Permite valores como "10", "100", "10.5", "0.1", etc.
            const regex = /^(\d+(\.\d*)?)?$/;
            if (newValue === "" || regex.test(newValue)) {
                setter(newValue);
            }
        };

        return (
            <div>
                <label className="block mb-1 font-semibold text-[#86efac] text-left text-sm">
                    {label} {unit && `(${unit})`}
                </label>
                <input
                    type={type}
                    value={value}
                    onChange={handleChange}
                    disabled={disabled}
                    className="w-full p-3 bg-[#1f2937] border border-[#16a34a] rounded-lg text-[#e2e8f0] focus:outline-none focus:ring-2 focus:ring-[#4ade80] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                    min={0}
                    inputMode="decimal"
                    autoComplete="off"
                />
            </div>
        );
    };

    // --- Lógica de Simulación ---
    const simularJuego = () => {
        // Conversión y validación de parámetros
        const NHJ = parseInt(numJuegos) || 0;
        const PUJ = parseFloat(costoJuego) || 0;
        const CU7 = parseFloat(pagoJugador) || 0;

        if (NHJ <= 0 || PUJ <= 0 || CU7 <= 0) {
            setError("Verifica que el número de juegos, costo y pago sean números positivos.");
            setResultadosFinales(null);
            setDetalleDiario([]);
            return;
        }
        setError(null);

        let NJGC = 0;
        let GNC = 0;
        const resultadosDiarios = [];

        for (let CJ = 1; CJ <= NHJ; CJ++) {
            const DADO1 = lanzarDado();
            const DADO2 = lanzarDado();
            const SDADOS = DADO1 + DADO2;

            let gananciaNetaJuego = PUJ;
            const jugadorGana = (SDADOS === 7);

            if (jugadorGana) {
                NJGC++;
                gananciaNetaJuego -= CU7;
            }

            GNC += gananciaNetaJuego;

            resultadosDiarios.push({
                juego: CJ,
                dado1: DADO1,
                dado2: DADO2,
                suma: SDADOS,
                resultado: jugadorGana ? "Jugador Gana (Suma 7)" : "Jugador Pierde",
                gananciaCasa: gananciaNetaJuego,
            });
        }

        const NJGCasa = NHJ - NJGC;
        const PorcentajeGanadoCasa = (NJGCasa / NHJ) * 100;

        setResultadosFinales({
            NJGC: NJGC,
            NJGCasa: NJGCasa,
            PorcentajeGanadoCasa: PorcentajeGanadoCasa,
            GNC: GNC,
            NHJ: NHJ,
            rentable: GNC > 0,
        });
        setDetalleDiario(resultadosDiarios);
    };

    // --- Análisis Teórico y Conclusión ---
    const analisisTeorico = () => {
        const PUJ = parseFloat(costoJuego) || 0;
        const CU7 = parseFloat(pagoJugador) || 0;

        const P_JUGADOR_GANA = probTeorica7;
        const P_CASA_GANA = 1 - P_JUGADOR_GANA;

        const E_GNC = (P_CASA_GANA * PUJ) + (P_JUGADOR_GANA * (PUJ - CU7));

        return {
            E_GNC: E_GNC,
            rentable: E_GNC > 0
        };
    };

    const analisis = analisisTeorico();

    return (
        <div className="w-full min-h-screen flex flex-col items-center justify-between bg-[#181a20]">
            <div className="w-full max-w-7xl mx-auto p-6 md:p-12 bg-[#1f2937] rounded-3xl shadow-2xl flex flex-col gap-12 border-2 border-[#166534] relative">
                <div
                    className="absolute inset-0 rounded-3xl pointer-events-none"
                    style={{
                        boxShadow: "0 0 40px 10px #16653488, 0 0 0 6px #16653444 inset",
                    }}
                ></div>

                {/* --- SECCIÓN DE TÍTULO Y ENUNCIADO --- */}
                <div className="z-10 text-left">
                    <h2 className="text-5xl font-extrabold text-[#4ade80] drop-shadow-lg mb-4">
                        Simulación de Rentabilidad: Juego de 2 Dados 🎲
                    </h2>
                    <p className="text-[#a1a1aa] text-lg font-medium bg-[#2d3a5a] p-4 rounded-xl border border-[#16a34a]">
                        Parámetros: El apostador paga {costoJuego} Bs por juego. Si obtiene una suma de 7, la casa pierde {pagoJugador} Bs. Simularemos {numJuegos} lanzamientos.
                    </p>
                </div>
                
                {/* ------------------------------------------------------------- */}
                {/* --- PARÁMETROS Y RESULTADOS FINALES --- */}
                {/* ------------------------------------------------------------- */}
                <div className="flex flex-col lg:flex-row gap-12 z-10">
                    
                    {/* Parámetros */}
                    <div className="lg:w-1/3 flex flex-col gap-6">
                        <h3 className="text-3xl font-bold text-[#4ade80] text-left">
                            Variables del Juego
                        </h3>

                        {/* Parámetros de Simulación y Financieros */}
                        <div className="grid grid-cols-1 gap-4 bg-[#2d3a5a] p-6 rounded-xl shadow-lg border border-[#16a34a]">
                            <InputItem label="Número de Juegos a Simular" value={numJuegos} setter={setNumJuegos} unit="Lanzamientos" type="text" />
                            <InputItem label="Costo del Juego (Ingreso Casa)" value={costoJuego} setter={setCostoJuego} unit="Bs" />
                            <InputItem label="Pérdida Casa (Si Jugador Gana)" value={pagoJugador} setter={setPagoJugador} unit="Bs" />
                        </div>
                        
                        {/* Botón de Simulación */}
                        <button
                            onClick={simularJuego}
                            className="w-full bg-gradient-to-r from-[#16a34a] to-[#4ade80] text-[#1f2937] px-10 py-5 rounded-xl font-extrabold text-2xl shadow-xl hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all transform"
                        >
                            INICIAR SIMULACIÓN DE {numJuegos} JUEGOS
                        </button>
                        {error && <p className="text-[#ff6b6b] font-semibold p-3 bg-[#2d3a5a] rounded-lg mt-3">{error}</p>}
                    </div>

                    {/* Resultados Finales (Simulación) */}
                    <div className="lg:w-2/3 flex flex-col gap-6">
                        <h3 className="text-3xl font-bold text-[#4ade80] text-left">
                            Resultados de la Simulación ({resultadosFinales ? resultadosFinales.NHJ : 0} Juegos)
                        </h3>

                        {resultadosFinales ? (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#3a3d5f] p-6 rounded-xl shadow-xl">
                                    <h4 className="col-span-full text-2xl font-bold text-[#86efac] mb-2 text-left">Estadísticas Clave</h4>
                                    <div className="bg-[#4a4e79] p-4 rounded-lg shadow-md">
                                        <p className="text-sm font-semibold text-[#86efac]">Juegos Ganados por la Casa</p>
                                        <p className="text-2xl font-extrabold text-[#e2e8f0]">{resultadosFinales.NJGCasa}</p>
                                    </div>
                                    <div className="bg-[#4a4e79] p-4 rounded-lg shadow-md">
                                        <p className="text-sm font-semibold text-[#86efac]">Porcentaje de Victorias de la Casa</p>
                                        <p className="text-2xl font-extrabold text-[#e2e8f0]">{resultadosFinales.PorcentajeGanadoCasa.toFixed(2)} %</p>
                                    </div>
                                    <div className={`p-4 rounded-lg shadow-md font-extrabold ${resultadosFinales.rentable ? 'bg-[#4ade80] text-[#1f2937]' : 'bg-[#dc3545] text-white'}`}>
                                        <p className="text-sm font-semibold">GANANCIA NETA TOTAL DE LA CASA</p>
                                        <p className="text-3xl font-extrabold">{resultadosFinales.GNC.toFixed(2)} Bs.</p>
                                    </div>
                                </div>
                                <div className={`p-4 rounded-lg shadow-md font-extrabold ${analisis.rentable ? 'bg-[#166534] text-[#4ade80]' : 'bg-[#dc3545] text-white'}`}>
                                    <p className="text-sm font-semibold">CONVENIENCIA DEL JUEGO</p>
                                    <p className="text-2xl font-extrabold">
                                        {resultadosFinales.rentable ? "✅ LA SIMULACIÓN INDICA QUE CONVIENE" : "❌ LA SIMULACIÓN INDICA QUE NO CONVIENE"}
                                    </p>
                                </div>
                            </>
                        ) : (
                            <div className="bg-[#3a3d5f] p-8 rounded-xl text-center">
                                <p className="text-xl text-[#4ade80]">
                                    Presiona INICIAR SIMULACIÓN para obtener los resultados de los {numJuegos} juegos. 🎲
                                </p>
                            </div>
                        )}
                    </div>
                </div>
                
                {/* ------------------------------------------------------------- */}
                {/* --- TABLA DE DETALLE POR LANZAMIENTO (JUEGO) --- */}
                {/* ------------------------------------------------------------- */}
                {detalleDiario.length > 0 && (
                    <div className="z-10 overflow-x-auto">
                        <h3 className="text-3xl font-extrabold text-[#4ade80] mb-4 text-left">
                            Detalle de los {detalleDiario.length} Lanzamientos
                        </h3>
                        <table className="w-full border-collapse rounded-xl overflow-hidden shadow-2xl text-sm">
                            <thead className="bg-[#16a34a]">
                                <tr>
                                    <th className="p-3 text-white font-bold text-center">Juego #</th>
                                    <th className="p-3 text-white font-bold text-center">Dado 1</th>
                                    <th className="p-3 text-white font-bold text-center">Dado 2</th>
                                    <th className="p-3 text-white font-bold text-center">Suma</th>
                                    <th className="p-3 text-white font-bold text-center">Resultado</th>
                                    <th className="p-3 text-white font-bold text-center">Ganancia Neta Casa (Bs)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {detalleDiario.map((fila) => (
                                    <tr 
                                        key={fila.juego}
                                        className={`text-center transition-colors duration-200 ${
                                            fila.juego % 2 === 0 ? "bg-[#1f2937] hover:bg-[#2d3a5a]" : "bg-[#2d3a5a] hover:bg-[#1f2937]"
                                        } ${fila.suma === 7 ? 'border-l-4 border-[#dc3545]' : 'border-l-4 border-transparent'}`}
                                    >
                                        <td className="p-3 font-bold text-[#86efac]">{fila.juego}</td>
                                        <td className="p-3 text-[#e2e8f0]">{fila.dado1}</td>
                                        <td className="p-3 text-[#e2e8f0]">{fila.dado2}</td>
                                        <td className={`p-3 font-bold ${fila.suma === 7 ? 'text-[#dc3545]' : 'text-[#fde047]'}`}>{fila.suma}</td>
                                        <td className={`p-3 font-semibold ${fila.suma === 7 ? 'text-[#dc3545]' : 'text-[#86efac]'}`}>{fila.resultado}</td>
                                        <td className={`p-3 font-bold ${fila.gananciaCasa >= 0 ? 'text-[#86efac]' : 'text-[#dc3545]'}`}>
                                            {fila.gananciaCasa.toFixed(2)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

            </div>
            <footer className="w-full mt-12 py-6 bg-gradient-to-r from-[#16a34a] to-[#4ade80] text-center rounded-b-3xl shadow-xl">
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

export default JuegoDeDados;