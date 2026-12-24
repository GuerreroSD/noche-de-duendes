# 🎄 Noche de Duendes

Ajedrez navideño a lo loco, en 3D y en el navegador. Krampus y sus trasgos han robado la Navidad: aguanta nueve noches encadenando capturas, desatando el frenesí y cambiando las reglas del ajedrez.

### ▶️ [Jugar ahora](https://guerrerosd.github.io/noche-de-duendes/)

[![Portada de Noche de Duendes](public/portada.jpg)](https://guerrerosd.github.io/noche-de-duendes/)

No hay que instalar nada. Funciona en ordenador y en móvil, y la aventura se guarda sola en tu navegador.

## Cómo se juega

Toca un personaje y después una de las casillas marcadas. Se mueven como en el ajedrez, pero aquí no gana quien da mate: **cada noche hay que reunir cierta cantidad de magia antes de quedarse sin turnos**.

- ✨ **Capturar da magia**, según el valor de la pieza y multiplicada por tu combo.
- 🔥 **Cada captura sube el combo.** Un turno sin capturar lo baja en uno.
- 💪 **Quien captura crece** y da más magia. Los enemigos también.
- ⚡ **Con cinco capturas se carga el frenesí:** tres jugadas seguidas.
- 🎁 **Los regalos del tablero** traen caramelos, turnos, combo, hielo, bombas, renos o un duende gigante.
- 😈 **Cazar a Krampus** (capturarlo o darle jaque mate) vale 100 × combo. Cada tres noches viene más enfadado.
- 🕯️ **Si te dan mate o se acaban los turnos, pierdes una vela** y repites la noche. Tienes tres.
- 😱 **Mira las caras:** quien está asustado puede ser capturado.
- 👻 **Nadie se esconde:** quien queda detrás de otro asoma como un holograma, y se puede tocar ahí mismo.

![Una partida en plena avalancha](docs/partida.jpg)

### Los personajes

| Pieza | Tu bando | Los de Krampus |
| --- | --- | --- |
| Peón | Duende | Trasgo |
| Caballo | Reno | Cabra |
| Alfil | Bastonero | Brujo |
| Torre | Caja sorpresa | Caja tragona |
| Dama | Mamá Noel | Reina de la Escarcha |
| Rey | Papá Noel | Krampus |

Todos hablan, gruñen, se asustan, se aburren si tardas y se enfadan si los molestas demasiado.

### Reglas que cambian

- **Cada noche**, desde la segunda, trae una locura para los dos bandos: estampida de renos, capturas que estallan, un tablero que da la vuelta, lluvia de regalos…
- **En el taller**, entre noche y noche, gastas caramelos en fichar personajes o en 21 regalos permanentes: renos con doble salto, cajas que explotan, duendes que se mueven de lado, una Mamá Noel que galopa…

## Ajustes

Calidad gráfica alta, media o baja, y voces, música y efectos por separado. Si el navegador no usa la tarjeta gráfica, el juego empieza en calidad baja; activar la aceleración por hardware lo hace mucho más fluido.

## Desarrollo

Hace falta [Node.js](https://nodejs.org) 24 o posterior.

```sh
npm install
npm run dev      # servidor local
npm test         # reglas, puntuación, voces, música y guion
npm run build    # versión final en dist/
npm run deploy   # publica dist/ en GitHub Pages
```

| Carpeta | Contenido |
| --- | --- |
| `src/game` | Reglas, puntuación, taller e IA. No sabe nada de gráficos. |
| `src/scene` | Tablero, personajes y efectos en 3D. |
| `src/audio` | Voces, música y efectos. |
| `src/ui` | Marcador, menús y textos que saltan. |
| `src/show.ts` | Representa cada jugada: une escena, sonido y marcador. |

No hay modelos, imágenes ni sonidos descargados: los personajes se modelan por código, y las voces y la música se sintetizan en el navegador.

## Licencia

Copyright © 2026 Luis. Software libre, sin garantía, bajo la licencia [GPL-3.0](LICENSE).

Usa [Three.js](https://threejs.org) (MIT). Las melodías («Jingle Bells», «Deck the Halls» y «Shchedryk») son de dominio público.
