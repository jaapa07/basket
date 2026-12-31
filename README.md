# Basket Time

Jogo de basquete em pixel art com mundo aberto: ande pela Vila Aro, faça amigos e leve o time para a quadra.

A praça tem um relógio parado às 16h59 há dez anos, um minuto antes da hora de jogar. Faça amigos, vença as turmas e traga de volta as peças do relógio.

## Rodar

É um site estático, sem instalação. Na pasta do projeto:

```
python3 -m http.server 8000
```

Depois abra `http://localhost:8000`.

## Pastas

- `js/match.js`: motor da partida (regras, física da bola, jogadas e adversários). Não desenha nada, então também roda no Node.
- `js/moves.js` e `js/rig.js`: todos os movimentos e o corpo dos personagens, pintado pixel a pixel.
- `js/court.js` e `js/world.js`: desenho da quadra e da vila.
- `js/data.js`: personagens, turmas, golpes, itens e falas.
- `tools/build_assets.py`: gera as imagens de `assets/`.
- `tests/`: simulações de partidas (`node tests/sim.js`, `node tests/human.js`).
