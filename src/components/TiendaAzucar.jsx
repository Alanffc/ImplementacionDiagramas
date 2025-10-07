import { useState } from "react";

// Función para generar una variable aleatoria exponencial
const generarExponencial = (media) => {
    const u = Math.random();
    return -media * Math.log(u);
};

// Función para generar variable aleatoria uniforme [a,b]
const generarUniforme = (a, b) => {
    return Math.floor(Math.random() * (b - a + 1)) + a;
};

const TiendaAzucar = () => {
    // Los estados se mantienen como cadenas (Strings) para un control de input óptimo.
    const [horizonteDias, setHorizonteDias] = useState("27");
    const [capacidadBodega, setCapacidadBodega] = useState("700");
    const [inventarioInicial, setInventarioInicial] = useState("700");
    const [mediaDemanda, setMediaDemanda] = useState("100");
    const [costoOrdenar, setCostoOrdenar] = useState("100");
    const [costoInventario, setCostoInventario] = useState("0.1");
    const [costoAdquisicion, setCostoAdquisicion] = useState("3.5");
    const [precioVenta, setPrecioVenta] = useState("5.0");
    const [diasRevision, setDiasRevision] = useState("7");
    const [tiempoEntregaMin] = useState(1);
    const [tiempoEntregaMax] = useState(3);

    const [error, setError] = useState(null);

    // --- Estados para Resultados ---
    const [detalleSimulacion, setDetalleSimulacion] = useState([]);
    const [resultadosFinales, setResultadosFinales] = useState(null);

    // --- Lógica de Simulación ---
    const simularModelo = () => {
        // Conversión y validación de TODOS los estados a Número antes de la simulación
        const H_Dias = parseFloat(horizonteDias) || 0;
        const C_Bodega = parseFloat(capacidadBodega) || 0;
        const I_Inicial = parseFloat(inventarioInicial) || 0;
        const M_Demanda = parseFloat(mediaDemanda) || 0;
        const C_Ordenar = parseFloat(costoOrdenar) || 0;
        const C_Inventario = parseFloat(costoInventario) || 0;
        const C_Adquisicion = parseFloat(costoAdquisicion) || 0;
        const P_Venta = parseFloat(precioVenta) || 0;
        const D_Revision = parseFloat(diasRevision) || 0;

        // Validaciones: verificar si son números válidos y positivos
        if (H_Dias <= 0 || C_Bodega <= 0 || M_Demanda <= 0 || D_Revision <= 0) {
            setError("Los días, capacidad, media de demanda y días de revisión deben ser números válidos y positivos.");
            return;
        }
        setError(null); // Limpiar errores anteriores

        // Reinicio de variables acumuladas
        let IAZU = I_Inicial;
        let DIT = 0; // Demanda Insatisfecha Total
        let CORDT = 0; // Costo Total Reorden
        let CTIN = 0; // Costo Total Inventario
        let CTAD = 0; // Costo Total Adquisición
        let IBRU = 0; // Ingreso Bruto Diario (Acumulado)

        let diasEntrega = 0;
        let pedidoPendiente = 0;

        const detalle = [];

        for (let CD = 1; CD <= H_Dias; CD++) {
            let log = {
                dia: CD,
                IAZU_inicio: parseFloat(IAZU.toFixed(2)),
                DAZU: 0,
                TENT: 0,
                PAZU: 0,
                IAZU_final: 0,
                DIT_dia: 0,
                Nuevo_Pedido: false,
                Llego_Pedido: false,
            };

            // 1. Generar demanda diaria
            const DAZU = Math.round(generarExponencial(M_Demanda));
            log.DAZU = DAZU;

            // 2. Atender la demanda
            if (IAZU >= DAZU) {
                // Demanda cubierta
                IAZU -= DAZU;
                IBRU += DAZU * P_Venta;
            } else {
                // Demanda no satisfecha
                const ventas = IAZU;
                const demandaInsatisfechaDia = DAZU - IAZU;

                IBRU += ventas * P_Venta;
                DIT += demandaInsatisfechaDia;
                IAZU = 0;

                log.DIT_dia = parseFloat(demandaInsatisfechaDia.toFixed(2));
            }

            // 3. Costos de inventario
            CTIN += IAZU * C_Inventario;

            // 4. Revisar inventario cada 'D_Revision' días
            if (CD % D_Revision === 0 && pedidoPendiente === 0) {
                const PAZU = C_Bodega - IAZU;
                log.PAZU = parseFloat(PAZU.toFixed(2));

                if (PAZU > 0) {
                    diasEntrega = generarUniforme(tiempoEntregaMin, tiempoEntregaMax);
                    pedidoPendiente = PAZU;
                    log.TENT = diasEntrega;
                    log.Nuevo_Pedido = true;

                    CORDT += C_Ordenar;
                    CTAD += PAZU * C_Adquisicion;
                }
            }

            // 5. Si hay pedido pendiente, verificar si llega hoy
            if (pedidoPendiente > 0) {
                if (diasEntrega === 1) {
                    IAZU += pedidoPendiente;
                    if (IAZU > C_Bodega) {
                        IAZU = C_Bodega;
                    }
                    log.Llego_Pedido = true;
                    pedidoPendiente = 0;
                    diasEntrega = 0;
                } else if (diasEntrega > 1) {
                    diasEntrega--;
                }
                log.TENT = diasEntrega;
            }

            log.IAZU_final = parseFloat(IAZU.toFixed(2));
            detalle.push(log);
        }

        // 6. Cálculo final de costos y ganancias
        const CTOT = CORDT + CTIN + CTAD;
        const GNETA = IBRU - CTOT;

        // Almacenar el detalle de la simulación
        setDetalleSimulacion(detalle);
        setResultadosFinales({
            DIT: parseFloat(DIT.toFixed(2)),
            CORDT: parseFloat(CORDT.toFixed(2)),
            CTIN: parseFloat(CTIN.toFixed(2)),
            CTAD: parseFloat(CTAD.toFixed(2)),
            CTOT: parseFloat(CTOT.toFixed(2)),
            IBRU: parseFloat(IBRU.toFixed(2)),
            GNETA: parseFloat(GNETA.toFixed(2)),
            IAZU_FINAL: parseFloat(IAZU.toFixed(2)),
            suficiente: DIT === 0,
        });
    };

    // CAMBIO CLAVE: Cambiamos 'type = "number"' por 'type = "text"' en la definición
    const InputItem = ({ label, value, setter, unit = "Kg", type = "text" }) => {
        const handleChange = (e) => {
            const newValue = e.target.value;

            // Expresión regular para validar números: permite dígitos, un punto decimal opcional, y no al inicio.
            // Permite cadena vacía o valores como "10", "10.", "10.5"
            // El patrón se mantiene, pero ahora el input ES DE TIPO TEXTO.
            const regex = /^\d*\.?\d*$/;

            if (newValue === "") {
                setter("");
                return;
            }

            if (regex.test(newValue)) {
                // Como es 'type="text"', React tiene control total, y no pierde el foco.
                setter(newValue);
            }
        };

        return (
            <div>
                <label className="block mb-1 font-semibold text-[#a78bfa] text-left text-sm">
                    {label} {unit && `(${unit})`}
                </label>
                <input
                    // CAMBIO CLAVE: Usamos type={type}, que por defecto ahora es "text"
                    type={type}
                    value={value}
                    onChange={handleChange}
                    className="w-full p-3 bg-[#2d2f47] border border-[#a78bfa] rounded-lg text-[#e2e8f0] focus:outline-none focus:ring-2 focus:ring-[#c4b5fd] transition-all"
                    min={0}
                />
            </div>
        );
    };

    return (
        <div className="w-full min-h-screen flex flex-col items-center justify-between bg-[#181a20]">
            <div className="w-full max-w-7xl mx-auto p-6 md:p-12 bg-[#1f1d36] rounded-3xl shadow-2xl flex flex-col gap-12 border-2 border-[#6f42c1] relative">
                <div
                    className="absolute inset-0 rounded-3xl pointer-events-none"
                    style={{
                        boxShadow: "0 0 40px 10px #6f42c188, 0 0 0 6px #6f42c144 inset",
                    }}
                ></div>

                {/* --- SECCIÓN DE ENUNCIADO Y TÍTULO --- */}
                <div className="z-10 text-left">
                    <h2 className="text-5xl font-extrabold text-[#c4b5fd] drop-shadow-lg mb-4">
                        Simulación de Inventario (Tienda de Azúcar)
                    </h2>
                    <p className="text-[#a1a1aa] text-lg font-medium bg-[#2d2f47] p-4 rounded-xl border border-[#a78bfa]">
                        Problema: La demanda de azúcar en una tienda sigue una distribución exponencial con media de 100 Kg/día. El dueño de la tienda revisa el inventario cada 7 días y hace un pedido a la planta igual a la capacidad de la bodega menos la cantidad de azúcar que tiene disponible en ese momento: la entrega no es inmediata y sigue una distribución uniforme entre 1 y 3 días. La demanda no surtida por falta de existencias representa ventas perdidas. La capacidad de almacenamiento de la bodega es de 700 Kgrs. El costo de ordenar es de 100 Bs./orden. El costo de llevar el inventario es igual a 0.1 Bs./Kg, el costo de adquisición es igual a 3.5 Bs/Kgr y el precio de venta igual 5 Bs/Kgr. Determinar el comportamiento del inventario a lo largo del tiempo, el costo y la ganancia neta, la demanda insatisfecha para un horizonte de 27 días. ¿Será la capacidad del almacén suficiente?
                    </p>
                </div>

                {/* --- SECCIÓN DE PARÁMETROS Y RESULTADOS --- */}
                <div className="flex flex-col lg:flex-row gap-12 z-10">
                    {/* Parámetros */}
                    <div className="lg:w-1/3 flex flex-col gap-6">
                        <h3 className="text-3xl font-bold text-[#a78bfa] text-left">
                            Variables del Modelo
                        </h3>

                        <div className="grid grid-cols-2 gap-4 bg-[#2d2f47] p-6 rounded-xl shadow-lg border border-[#a78bfa]">
                            <h4 className="col-span-2 text-xl font-bold text-[#c4b5fd] mb-2 text-left">Variables de Operación</h4>
                            <InputItem label="Días a simular (NMD)" value={horizonteDias} setter={setHorizonteDias} unit="Días" />
                            <InputItem label="Capacidad Bodega (CBOD)" value={capacidadBodega} setter={setCapacidadBodega} unit="Kg" />
                            <InputItem label="Inv. Inicial (IAZU)" value={inventarioInicial} setter={setInventarioInicial} unit="Kg" />
                            <InputItem label="Media Demanda (Exp.)" value={mediaDemanda} setter={setMediaDemanda} unit="Kg/día" />
                            <InputItem label="Revisión cada" value={diasRevision} setter={setDiasRevision} unit="Días" />
                            <InputItem label="Entrega (1 a 3)" value={`${tiempoEntregaMin} a ${tiempoEntregaMax}`} setter={() => {}} type="text" unit="Días" />
                        </div>

                        <div className="grid grid-cols-2 gap-4 bg-[#2d2f47] p-6 rounded-xl shadow-lg border border-[#a78bfa]">
                            <h4 className="col-span-2 text-xl font-bold text-[#c4b5fd] mb-2 text-left">Variables de Costo y Venta</h4>
                            <InputItem label="Costo Orden (CORD)" value={costoOrdenar} setter={setCostoOrdenar} unit="Bs" />
                            <InputItem label="Costo Inventario (CUI)" value={costoInventario} setter={setCostoInventario} unit="Bs/Kg" />
                            <InputItem label="Costo Adquisición (CUA)" value={costoAdquisicion} setter={setCostoAdquisicion} unit="Bs/Kg" />
                            <InputItem label="Precio Venta (PUV)" value={precioVenta} setter={setPrecioVenta} unit="Bs/Kg" />
                        </div>

                        {/* Botón de Simulación */}
                        <button
                            onClick={simularModelo}
                            className="w-full bg-gradient-to-r from-[#6f42c1] to-[#a78bfa] text-white px-10 py-5 rounded-xl font-extrabold text-2xl shadow-xl hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all transform animate-pulse-slow"
                        >
                            SIMULAR
                        </button>
                        {error && <p className="text-red-500 font-semibold">{error}</p>}
                    </div>

                    {/* Resultados Finales */}
                    <div className="lg:w-2/3 flex flex-col gap-6">
                        <h3 className="text-3xl font-bold text-[#a78bfa] text-left">
                            Resultados Acumulados
                        </h3>

                        {resultadosFinales ? (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#3a3d5f] p-6 rounded-xl shadow-xl">
                                    <h4 className="col-span-full text-2xl font-bold text-[#c4b5fd] mb-2 text-left">Rendimiento Financiero</h4>
                                    <div className="bg-[#4a4e79] p-4 rounded-lg shadow-md">
                                        <p className="text-sm font-semibold text-[#a78bfa]">Ingreso Bruto Total</p>
                                        <p className="text-2xl font-extrabold text-[#84cc16]">{resultadosFinales.IBRU.toFixed(2)} Bs.</p>
                                    </div>
                                    <div className="bg-[#4a4e79] p-4 rounded-lg shadow-md">
                                        <p className="text-sm font-semibold text-[#a78bfa]">Costo Total (CTOT)</p>
                                        <p className="text-2xl font-extrabold text-[#ff6b6b]">{resultadosFinales.CTOT.toFixed(2)} Bs.</p>
                                    </div>
                                    <div className="bg-gradient-to-r from-[#84cc16] to-[#a78bfa] p-4 rounded-lg shadow-md text-[#1f1d36]">
                                        <p className="text-sm font-semibold">Ganancia Neta (GNETA)</p>
                                        <p className="text-3xl font-extrabold">{resultadosFinales.GNETA.toFixed(2)} Bs.</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#3a3d5f] p-6 rounded-xl shadow-xl">
                                    <h4 className="col-span-full text-2xl font-bold text-[#c4b5fd] mb-2 text-left">Análisis de Operación</h4>
                                    <div className="bg-[#4a4e79] p-4 rounded-lg shadow-md">
                                        <p className="text-sm font-semibold text-[#a78bfa]">Demanda Insatisfecha (DIT)</p>
                                        <p className="text-2xl font-extrabold text-[#ff3b86]">{resultadosFinales.DIT.toFixed(2)} Kg.</p>
                                    </div>
                                    <div className={`p-4 rounded-lg shadow-md text-[#1f1d36] font-extrabold ${resultadosFinales.suficiente ? 'bg-[#84cc16]' : 'bg-[#fde047]'}`}>
                                        <p className="text-sm font-semibold">Suficiencia de Almacén</p>
                                        <p className="text-2xl font-extrabold">
                                            {resultadosFinales.suficiente ? "✅ SUFICIENTE" : "❌ INSUFICIENTE"}
                                        </p>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="bg-[#3a3d5f] p-8 rounded-xl text-center">
                                <p className="text-xl text-[#a78bfa]">
                                    Presiona SIMULAR para ejecutar la simulación y ver los resultados. 📊
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* --- TABLA DE DETALLE DÍA A DÍA (Solo visible con resultados) --- */}
                {resultadosFinales && (
                    <div className="z-10 overflow-x-auto">
                        <h3 className="text-3xl font-extrabold text-[#c4b5fd] mb-4 text-left">
                            Comportamiento del Inventario (Día a Día)
                        </h3>
                        <table className="w-full border-collapse rounded-xl overflow-hidden shadow-2xl">
                            <thead className="bg-[#4a4e79]">
                                <tr>
                                    <th className="p-3 text-[#c4b5fd] font-bold text-center">Día</th>
                                    <th className="p-3 text-[#c4b5fd] font-bold text-center">Inv. Inicio (Kg)</th>
                                    <th className="p-3 text-[#c4b5fd] font-bold text-center">Demanda (Kg)</th>
                                    <th className="p-3 text-[#c4b5fd] font-bold text-center">D. Insatisfecha (Kg)</th>
                                    <th className="p-3 text-[#c4b5fd] font-bold text-center">Pedido Hoy?</th>
                                    <th className="p-3 text-[#c4b5fd] font-bold text-center">Llegó Pedido?</th>
                                    <th className="p-3 text-[#c4b5fd] font-bold text-center">Inv. Final (Kg)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {detalleSimulacion.map((fila) => (
                                    <tr
                                        key={fila.dia}
                                        className={`text-center transition-colors duration-200 ${
                                            fila.dia % 2 === 0 ? "bg-[#1f1d36] hover:bg-[#2d2f47]" : "bg-[#2d2f47] hover:bg-[#1f1d36]"
                                        } ${fila.DIT_dia > 0 ? 'border-l-4 border-[#ff6b6b]' : ''}`}
                                    >
                                        <td className="p-3 font-bold text-[#a78bfa]">{fila.dia}</td>
                                        <td className="p-3 text-[#e2e8f0]">{fila.IAZU_inicio}</td>
                                        <td className="p-3 font-bold text-[#c4b5fd]">{fila.DAZU}</td>
                                        <td className="p-3 font-bold text-[#ff6b6b]">{fila.DIT_dia.toFixed(2)}</td>
                                        <td className="p-3 text-[#84cc16]">{fila.Nuevo_Pedido ? `SÍ (${fila.PAZU.toFixed(2)})` : 'NO'}</td>
                                        <td className="p-3 text-[#fde047]">{fila.Llego_Pedido ? 'SÍ' : 'NO'}</td>
                                        <td className="p-3 font-extrabold text-[#84cc16]">{fila.IAZU_final}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Footer fuera del contenedor principal */}
            <footer className="w-full mt-12 py-6 bg-gradient-to-r from-[#6f42c1] to-[#a78bfa] text-center rounded-b-3xl shadow-xl">
                <span className="block text-lg md:text-xl font-bold text-[#1f1d36] tracking-wide">
                    MODELADO, DINÁMICA DE SISTEMAS Y SIMULACIÓN SIS-216
                </span>
                <span className="block text-md text-[#23283b] font-semibold mt-2">
                    Alan Franz Flores Campos
                </span>
            </footer>
        </div>
    );
};

export default TiendaAzucar;