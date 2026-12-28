# Mi rutina de gimnasio

App web instalable para armar rutinas, anotar pesos y repeticiones y ver el progreso semana a semana. Funciona sin internet y guarda los datos solo en el dispositivo.

- `app/`: la app. `instalable/`: ícono, instalación y modo sin conexión.
- `docs/`: lo que se publica. Se genera con `node instalable/preparar.js`; no se edita a mano.
- Pruebas: `node --test --test-force-exit pruebas/motor.test.js pruebas/guardado.test.js`
