# Basket Time

Jogo de basquete em pixel art com mundo aberto: ande pela Vila Aro, faça amigos e leve o time para a quadra.

A praça tem um relógio parado às 16h59 há dez anos, um minuto antes da hora de jogar. Faça amigos, vença as turmas e traga de volta as peças do relógio.

Depois vem a Liga: duzentos times, você começa em 200º e sobe até o 1º lugar com os amigos que fizer. O ônibus do Juca leva a nove cidades, cada uma com quadra e física próprias. Há copa, Rei da Quadra, concurso de enterradas, missões e temporadas sem fim.

A segunda parte da história passa por todas as cidades: são oito arcos e mais de noventa etapas, atrás dos cartões-postais da camisa 17. O roteiro está em `js/roteiro.js`, em texto simples, e `node tests/roteiro.js` confere as falas e estima a duração.

Para voltar sempre: o Jogo do dia muda a cada data, e as 33 conquistas dão moedas e bolas novas.

Todo mundo evolui: os amigos ganham nível, pontos de treino e uma segunda habilidade no nível 5. O personagem principal escolhe habilidades especiais nos níveis 3, 6, 9, 13 e 17.

## Comandos

| | Teclado | Celular |
| --- | --- | --- |
| Andar | Setas ou WASD | Direcional |
| Arremessar, pular, conversar | J (segure e solte no verde) | A |
| Passar, roubar | K | B |
| Driblar, trocar de jogador | L | C |
| Correr, enterrar | Shift (com J perto do aro) | Empurre o direcional até o fim |
| Ativar o Basket Time | E | Botão que aparece com a barra cheia |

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
- `js/towns.js` e `js/liga.js`: as cidades, os times com história, o ranking e os eventos.
- `js/cidades.js` e `js/circuito.js`: quatro cidades a mais e os outros 172 times da Liga.
- `js/roteiro.js` e `js/saga.js`: o texto e o motor da segunda parte da história.
- `js/evol.js`: nível, treino e habilidades dos amigos e do personagem principal.
- `js/extra.js`: Jogo do dia, conquistas e bolas.
- `js/story.js`: a história, o treino e as cenas.
- `tools/build_assets.py`: gera as imagens de `assets/`.
- `tests/`: simulações de partidas (`node tests/sim.js`, `node tests/human.js`).
