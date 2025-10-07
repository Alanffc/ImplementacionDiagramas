import { useState } from "react";

const DepositoPlazoFijo = () => {
  const [capitalInicial, setCapitalInicial] = useState("0");
  const [tiempo, setTiempo] = useState("1");

  const [error, setError] = useState(null);
  const [resultados, setResultados] = useState([]);
  const [totales, setTotales] = useState(null);

  // --- Componente Input Genérico ---
  const InputItem = ({ label, value, setter, type = "text", unit = "" }) => {
    const handleChange = (e) => {
      const newValue = e.target.value;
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
        <label className="block mb-1 font-semibold text-[#38bdf8] text-left text-sm">
          {label} {unit && `(${unit})`}
        </label>
        <input
          type={type}
          value={value}
          onChange={handleChange}
          className="w-full p-3 bg-[#0f172a] border border-[#38bdf8] rounded-lg text-[#e2e8f0] focus:outline-none focus:ring-2 focus:ring-[#38bdf8] transition-all"
          min={0}
        />
      </div>
    );
  };

  // --- Función Calcular ---
  const calcular = () => {
    const K = parseFloat(capitalInicial) || 0;
    const T = parseInt(tiempo) || 0;

    if (K < 0) {
      setError("El capital inicial debe ser mayor o igual a 0.");
      setResultados([]);
      setTotales(null);
      return;
    }
    if (T < 1) {
      setError("El tiempo de depósito debe ser al menos 1 año.");
      setResultados([]);
      setTotales(null);
      return;
    }

    setError(null);

    let k = K;
    let c = 0;
    const res = [];

    while (c < T) {
      let tasa = 0;
      if (k >= 0 && k <= 10000) tasa = 0.035;
      else if (k > 10000 && k <= 100000) tasa = 0.037;
      else tasa = 0.04;

      const interes = k * tasa;
      const capitalFinal = k + interes;

      res.push({
        anio: c + 1,
        capitalInicial: k,
        interes: interes,
        capitalFinal: capitalFinal,
        tasa: tasa,
      });

      k = capitalFinal;
      c++;
    }

    setResultados(res);

    setTotales({
      capitalTotal: res[res.length - 1].capitalFinal,
      interesTotal: res.reduce((acc, r) => acc + r.interes, 0),
    });
  };

  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-between bg-[#0f172a]">
      <div className="w-full max-w-7xl mx-auto p-6 md:p-12 bg-[#1e293b] rounded-3xl shadow-2xl flex flex-col gap-12 border-2 border-[#38bdf8] relative">
        <div
          className="absolute inset-0 rounded-3xl pointer-events-none"
          style={{
            boxShadow: "0 0 40px 10px #38bdf888, 0 0 0 6px #38bdf844 inset",
          }}
        ></div>

        {/* --- TÍTULO --- */}
        <div className="z-10 text-left">
          <h2 className="text-5xl font-extrabold text-[#38bdf8] drop-shadow-lg mb-4">
            Simulación Depósito a Plazo Fijo
          </h2>
          <p className="text-[#cbd5e1] text-lg font-medium bg-[#0f172a] p-4 rounded-xl border border-[#38bdf8]">
            Calcula el capital final y los intereses año por año según la tasa aplicable.
          </p>
        </div>

        {/* --- PARÁMETROS Y RESULTADOS --- */}
        <div className="flex flex-col lg:flex-row gap-12 z-10">
          {/* Parámetros */}
          <div className="lg:w-1/3 flex flex-col gap-6">
            <h3 className="text-3xl font-bold text-[#38bdf8] text-left">
              Parámetros de la Simulación
            </h3>

            <div className="flex flex-col gap-4 bg-[#0f172a] p-6 rounded-xl shadow-lg border border-[#38bdf8]">
              <InputItem
                label="Capital inicial"
                value={capitalInicial}
                setter={setCapitalInicial}
                unit="Bs"
              />
              <InputItem
                label="Tiempo de depósito"
                value={tiempo}
                setter={setTiempo}
                unit="Años"
              />
            </div>

            {/* Reglas de interés */}
            <div className="bg-[#0f172a] p-6 rounded-xl border border-[#38bdf8] mt-4">
              <h4 className="text-xl font-bold text-[#38bdf8] mb-2">
                Reglas de interés:
              </h4>
              <ul className="list-disc list-inside text-[#cbd5e1] space-y-1">
                <li>0 ≤ capital ≤ 10,000 → tasa = 3.5%</li>
                <li>10,000 &lt; capital ≤ 100,000 → tasa = 3.7%</li>
                <li>capital &gt; 100,000 → tasa = 4%</li>
              </ul>
            </div>

            {/* Botón Calcular */}
            <button
              onClick={calcular}
              className="w-full mt-4 bg-gradient-to-r from-[#38bdf8] to-[#2563eb] text-white px-10 py-5 rounded-xl font-extrabold text-2xl shadow-xl hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              CALCULAR
            </button>
            {error && (
              <p className="text-[#f87171] font-semibold p-3 bg-[#0f172a] rounded-lg mt-3">
                {error}
              </p>
            )}
          </div>

          {/* Resultados */}
          <div className="lg:w-2/3 flex flex-col gap-6">
            <h3 className="text-3xl font-bold text-[#38bdf8] text-left">
              Resultados de la Simulación
            </h3>

            {resultados.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#1e3a8a] p-6 rounded-xl shadow-xl">
                  <h4 className="col-span-full text-2xl font-bold text-[#38bdf8] mb-2 text-left">
                    Totales
                  </h4>
                  <div className="bg-[#0f172a] p-4 rounded-lg shadow-md">
                    <p className="text-sm font-semibold text-[#38bdf8]">
                      Capital Total
                    </p>
                    <p className="text-2xl font-extrabold text-[#e2e8f0]">
                      {totales.capitalTotal.toFixed(2)} Bs
                    </p>
                  </div>
                  <div className="bg-[#0f172a] p-4 rounded-lg shadow-md">
                    <p className="text-sm font-semibold text-[#38bdf8]">
                      Interés Total
                    </p>
                    <p className="text-2xl font-extrabold text-[#22d3ee]">
                      {totales.interesTotal.toFixed(2)} Bs
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-[#1e293b] p-8 rounded-xl text-center">
                <p className="text-xl text-[#38bdf8]">
                  Ingresa los datos y presiona CALCULAR. 💰
                </p>
              </div>
            )}
          </div>
        </div>

        {/* TABLA DETALLE */}
        {resultados.length > 0 && (
          <div className="z-10 overflow-x-auto">
            <h3 className="text-3xl font-extrabold text-[#38bdf8] mb-4 text-left">
              Detalle Año por Año
            </h3>
            <table className="w-full border-collapse rounded-xl overflow-hidden shadow-2xl">
              <thead className="bg-[#38bdf8]">
                <tr>
                  <th className="p-3 text-[#0f172a] font-bold text-center">Año</th>
                  <th className="p-3 text-[#0f172a] font-bold text-center">Capital Inicial</th>
                  <th className="p-3 text-[#0f172a] font-bold text-center">Interés Ganado</th>
                  <th className="p-3 text-[#0f172a] font-bold text-center">Capital Final</th>
                  <th className="p-3 text-[#0f172a] font-bold text-center">Tasa</th>
                </tr>
              </thead>
              <tbody>
                {resultados.map((fila) => (
                  <tr
                    key={fila.anio}
                    className={`text-center transition-colors duration-200 ${
                      fila.anio % 2 === 0
                        ? "bg-[#0f172a] hover:bg-[#1e293b]"
                        : "bg-[#1e293b] hover:bg-[#0f172a]"
                    }`}
                  >
                    <td className="p-3 font-bold text-[#38bdf8]">{fila.anio}</td>
                    <td className="p-3 text-[#e2e8f0]">
                      {fila.capitalInicial.toFixed(2)}
                    </td>
                    <td className="p-3 text-[#22d3ee]">
                      {fila.interes.toFixed(2)}
                    </td>
                    <td className="p-3 text-[#e2e8f0]">
                      {fila.capitalFinal.toFixed(2)}
                    </td>
                    <td className="p-3 text-[#38bdf8]">
                      {(fila.tasa * 100).toFixed(2)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="w-full mt-12 py-6 bg-gradient-to-r from-[#38bdf8] to-[#2563eb] text-center rounded-b-3xl shadow-xl">
        <span className="block text-lg md:text-xl font-bold text-[#0f172a] tracking-wide">
          MODELADO, DINÁMICA DE SISTEMAS Y SIMULACIÓN SIS-216
        </span>
        <span className="block text-md text-[#1e293b] font-semibold mt-2">
          Alan Franz Flores Campos
        </span>
      </footer>
    </div>
  );
};

export default DepositoPlazoFijo;
