# AI Practitioner · Repaso AIF-C01

Web personal para preparar el examen AWS Certified AI Practitioner (AIF-C01). No es oficial ni está afiliada a AWS. Funciona en el navegador, sin registro: el progreso se guarda en `localStorage`.

- **Repaso:** preguntas por tema con explicación al momento.
- **Simulacro:** 20 o 65 preguntas de todos los temas, con tiempo y nota.
- **Tarjetas:** toca para girar, desliza a la derecha para pasar.
- **Pasar a otro dispositivo:** exporta el progreso a un archivo desde Inicio e impórtalo en el otro. Sustituye al que hubiera allí.
- **Sin conexión:** tras abrirla una vez con internet, la web queda guardada en el dispositivo. Inicio lo indica con «Lista para usar sin conexión».

```bash
npm install
npm run dev     # http://localhost:5180
npm test
```

El contenido está en `src/content/`. Añade las preguntas nuevas al final de cada lista: su posición es su identificador.
