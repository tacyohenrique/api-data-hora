const app = require("./app");
const { lerPorta, explicarErro } = require("./porta");

// Define a porta do servidor.
// Caso a variável de ambiente PORT não exista, utiliza a porta 3000.
let PORT;
try {
  PORT = lerPorta(process.env.PORT);
} catch (erro) {
  console.error(erro.message);
  process.exit(1);
}

// Inicia o servidor. No Express 5, a falha ao abrir a porta chega aqui como erro.
app.listen(PORT, "0.0.0.0", (erro) => {
  if (erro) {
    console.error(explicarErro(erro, PORT));
    process.exit(1);
  }
  console.log(`Servidor iniciado em http://localhost:${PORT}`);
});
