const mongodb = require('mongodb');
const MongoClient = mongodb.MongoClient;
const uri = 'mongodb://localhost:27017';
const client = new MongoClient(uri);
const banco = client.db('blog');
const posts = banco.collection('posts');
const usuariosBD = banco.collection('Usuarios');
const carros = banco.collection('Carros');

const express = require('express');
const app = express();
app.set('view engine', 'ejs');
app.set('views', './views');
const usuarios = [];
app.use(express.urlencoded({ extended: false }));
const http = require('http');

app.use(express.urlencoded({ extended: false }));

app.get('/', (req, res) => {
    res.redirect('/Projetos/projects.html');
});

app.get('/cadastra', (req, res) => {
    res.sendFile(__dirname + '/public/Cadastro.html');
});

app.post('/cadastra', (req, res) => {
    const novoUsuario = {
        Nome: req.body.nome,
        Login: req.body.usuario,
        Senha: req.body.senha
    };

    usuariosBD.insertOne(novoUsuario, (erro) => {
        if (erro) {
            console.log(erro);
            return res.status(500).send('Erro ao cadastrar usuário.');
        }

        res.redirect('/login');
    });
});

app.get('/login', (req, res) => {
    res.sendFile(__dirname + '/public/Login.html');
});

app.post('/login', (req, res) => {
    const filtro = {
        Login: req.body.usuario,
        Senha: req.body.senha
    };

    usuariosBD.find(filtro).toArray((erro, listaUsuarios) => {
        if (erro) {
            console.log(erro);
            return res.status(500).send('Erro ao consultar usuário.');
        }

        if (listaUsuarios.length === 0) {
            return res.render('resposta', {
                mensagem: 'Usuário ou senha inválidos.'
            });
        }

        res.render('resposta', {
            mensagem: `Login realizado com sucesso, ${listaUsuarios[0].Nome}!`
        });
    });
});

app.post('/cadastrar_post', (req, res) => {
    const novoPost = {
        titulo: req.body.titulo,
        resumo: req.body.resumo,
        conteudo: req.body.conteudo
    };

    posts.insertOne(novoPost, (erro) => {
        if (erro) {
            console.log(erro);
            return res.status(500).send('Erro ao cadastrar o post.');
        }

        res.redirect('/blog');
    });
});

app.get('/blog', (req, res) => {
    posts.find({}).toArray((erro, listaPosts) => {
        if (erro) {
            console.log(erro);
            return res.status(500).send('Erro ao buscar posts.');
        }

        res.render('blog', { posts: listaPosts });
    });
});

app.post('/cadastrar_carro', (req, res) => {
    const novoCarro = {
        Marca: req.body.Marca,
        Modelo: req.body.Modelo,
        Ano: Number(req.body.Ano),
        Qtde_disponivel: Number(req.body.Qtde_disponivel)
    };

    carros.insertOne(novoCarro, (erro) => {
        if (erro) {
            console.log(erro);
            return res.status(500).send('Erro ao cadastrar carro.');
        }

        res.redirect('/carros');
    });
});

app.get('/carros', (req, res) => {
    carros.find({}).toArray((erro, listaCarros) => {
        if (erro) {
            console.log(erro);
            return res.status(500).send('Erro ao buscar carros.');
        }

        res.render('carros', { carros: listaCarros });
    });
});

app.post('/atualizar_carro', async (req, res) => {
    try {
        const filtro = {
            _id: new mongodb.ObjectId(req.body.id)
        };

        const novosDados = {
            $set: {
                Marca: req.body.Marca,
                Modelo: req.body.Modelo,
                Ano: Number(req.body.Ano),
                Qtde_disponivel: Number(req.body.Qtde_disponivel)
            }
        };

        const resultado = await carros.updateOne(filtro, novosDados);

        if (resultado.matchedCount === 0) {
            return res.status(404).send('Carro não encontrado.');
        }

        res.redirect('/carros');
    } catch (erro) {
        console.log(erro);
        res.status(500).send('Erro ao atualizar carro.');
    }
});

app.post('/remover_carro', async (req, res) => {
    try {
        const filtro = {
            _id: new mongodb.ObjectId(req.body.id)
        };

        const resultado = await carros.deleteOne(filtro);

        if (resultado.deletedCount === 0) {
            return res.status(404).send('Carro não encontrado.');
        }

        res.redirect('/carros');
    } catch (erro) {
        console.log(erro);
        res.status(500).send('Erro ao remover carro.');
    }
});

app.post('/vender_carro', async (req, res) => {
    try {
        const idCarro = new mongodb.ObjectId(req.body.id);

        const resultado = await carros.updateOne(
            {
                _id: idCarro,
                Qtde_disponivel: { $gt: 0 }
            },
            {
                $inc: { Qtde_disponivel: -1 }
            }
        );

        if (resultado.matchedCount === 0) {
            const carro = await carros.findOne({ _id: idCarro });

            if (!carro) {
                return res.status(404).send('Carro não encontrado.');
            }

            return res.send('Esgotado');
        }

        res.redirect('/carros');
    } catch (erro) {
        console.log(erro);
        res.status(500).send('Erro ao vender carro.');
    }
});

app.use(express.static('public'));

let server = http.createServer(app);
server.listen(80);

