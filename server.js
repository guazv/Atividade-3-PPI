const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const app = express();
const port = 3000;

// Configs
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({
  secret: 'segredo123',
  resave: false,
  saveUninitialized: true
}));


let fornecedores = [];

// verificar login
function verificarLogin(req, res, next) {
  if (req.session.logado) {
    next();
  } else {
    res.redirect('/login');
  }
}

// Rotas
app.get('/', (req, res) => {
  res.render('index', { usuario: req.session.usuario });
});

app.get('/cadastro', verificarLogin, (req, res) => {
  res.render('cadastro', { erros: {}, dados: {} });
});

app.post('/cadastro', verificarLogin, (req, res) => {
  const { cnpj, razao, fantasia, endereco, cidade, uf, cep, email, telefone } = req.body;
  let erros = {};

  // Validar no server
  if (!cnpj) erros.cnpj = 'CNPJ é obrigatório';
  if (!razao) erros.razao = 'Razão Social é obrigatória';
  if (!fantasia) erros.fantasia = 'Nome Fantasia é obrigatório';
  if (!endereco) erros.endereco = 'Endereço é obrigatório';
  if (!cidade) erros.cidade = 'Cidade é obrigatória';
  if (!uf) erros.uf = 'UF é obrigatória';
  if (!cep) erros.cep = 'CEP é obrigatório';
  if (!email) erros.email = 'E-mail é obrigatório';
  if (!telefone) erros.telefone = 'Telefone é obrigatório';

  if (Object.keys(erros).length > 0) {
    res.render('cadastro', { erros, dados: req.body });
  } else {
    fornecedores.push(req.body);
    res.redirect('/lista');
  }
});

app.get('/lista', verificarLogin, (req, res) => {
  res.render('lista', { fornecedores });
});

app.get('/login', (req, res) => {
  res.render('login', { mensagem: '' });
});

app.post('/login', (req, res) => {
  const { usuario, senha } = req.body;
  if (usuario === 'admin' && senha === '123') {
    req.session.logado = true;
    req.session.usuario = usuario;
    res.redirect('/');
  } else {
    res.render('login', { mensagem: 'Usuário ou senha incorretos!' });
  }
});

app.get('/logout', (req, res) => {
  req.session.destroy();
  res.send('<p>Logout efetuado com sucesso! <a href="/">Voltar</a></p>');
});

app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});
