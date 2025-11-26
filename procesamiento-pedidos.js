// ======================================================
// 1) SIMULACIÓN DE APIs
// ======================================================
const api = {
  fuente1: () =>
    new Promise((res, rej) => {
      setTimeout(
        () =>
          Math.random() > 0.2
            ? res("Datos de fuente 1")
            : rej("Error en fuente 1"),
        400
      );
    }),

  fuente2: () =>
    new Promise((res, rej) => {
      setTimeout(
        () =>
          Math.random() > 0.3
            ? res("Datos de fuente 2")
            : rej("Error en fuente 2"),
        500
      );
    }),

  fuente3: () =>
    new Promise((res, rej) => {
      setTimeout(
        () =>
          Math.random() > 0.4
            ? res("Datos de fuente 3")
            : rej("Error en fuente 3"),
        300
      );
    }),
};

// ======================================================
// 2) TIMEOUT SIMPLE
// ======================================================
const timeout = (ms) =>
  new Promise((_, reject) =>
    setTimeout(() => reject("⏰ Timeout excedido"), ms)
  );

// ======================================================
// 3) FUNCIÓN DE REINTENTOS (RETRY)
// ======================================================
async function retry(fn, intentos = 2) {
  for (let i = 1; i <= intentos; i++) {
    try {
      console.log(`🔄 Intento ${i}/${intentos}`);
      return await fn();
    } catch (error) {
      console.log("⚠️ Error:", error);
      if (i === intentos) throw error;
    }
  }
}

// ======================================================
// 4) ALMACENAMIENTO LOCAL (SIMULADO)
// ======================================================
const localStore = {
  data: [],
  save(info) {
    this.data.push(info);
    console.log("💾 Guardando en local:", info);
  },
};

// ======================================================
// 5) MÉTODO PRINCIPAL CON ASYNC/AWAIT (EL IDEAL)
// ======================================================
async function sincronizarAsync() {
  console.log(" SINCRONIZACIÓN ASYNC/AWAIT ");
  console.log("===========================\n");

  const fuentes = [api.fuente1, api.fuente2, api.fuente3];
  const resultados = [];

  try {
    for (const fuente of fuentes) {
      const data = await retry(() => Promise.race([fuente(), timeout(1000)]));
      console.log("📥 Recibido:", data);
      resultados.push(data);
    }

    localStore.save(resultados);
    return { exito: true, datos: resultados };
  } catch (error) {
    return { exito: false, error };
  }
}

// ======================================================
// 6) MÉTODO CON PROMISES
// ======================================================
function sincronizarPromises() {
  console.log(" SINCRONIZACIÓN PROMISES ");
  console.log("======================\n");

  const fuentes = [api.fuente1, api.fuente2, api.fuente3];
  const resultados = [];

  let cadena = Promise.resolve();

  fuentes.forEach((fuente) => {
    cadena = cadena
      .then(() => retry(() => Promise.race([fuente(), timeout(1000)])))
      .then((data) => {
        console.log("📥 Recibido:", data);
        resultados.push(data);
      });
  });

  return cadena
    .then(() => {
      localStore.save(resultados);
      return { exito: true, datos: resultados };
    })
    .catch((error) => ({ exito: false, error }));
}

// ======================================================
// 7) MÉTODO CON CALLBACK (VERSIÓN SIMPLE)
// ======================================================
function sincronizarCallback(callback) {
  console.log(" SINCRONIZACIÓN CALLBACK ");
  console.log("========================\n");

  const fuentes = [api.fuente1, api.fuente2, api.fuente3];
  const resultados = [];
  let i = 0;

  function procesar() {
    if (i === fuentes.length) {
      localStore.save(resultados);
      return callback(null, resultados);
    }

    retry(() => Promise.race([fuentes[i](), timeout(1000)]))
      .then((data) => {
        console.log("📥 Recibido:", data);
        resultados.push(data);
        i++;
        procesar();
      })
      .catch((error) => callback(error));
  }

  procesar();
}

// ======================================================
// 8) PRUEBA
// ======================================================

// ASYNC/AWAIT
sincronizarAsync().then((r) => console.log("Resultado Async/Await:", r));

// PROMISES
setTimeout(() => {
  sincronizarPromises().then((r) => console.log("Resultado Promises:", r));
}, 2000);

// CALLBACK
setTimeout(() => {
  sincronizarCallback((err, data) => {
    if (err) console.log("❌ Error Callback:", err);
    else console.log("🎉 Datos Callback:", data);
  });
}, 4000);
