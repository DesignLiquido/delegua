import { DeleguaModulo, FuncaoPadrao } from '../../../interpretador/estruturas';

// Variáveis passadas como argumento, ou usadas como elementos de um vetor, podem
// chegar aqui ainda como a variável em si, e não como o seu valor.
const resolverVariavel = (valor: any) =>
    valor !== null && valor !== undefined && Object.prototype.hasOwnProperty.call(valor, 'valor')
        ? valor.valor
        : valor;

const resolverArgumento = (argumento: any) => {
    const valor = resolverVariavel(argumento);
    // Sem variáveis entre os elementos, o vetor original é mantido.
    return Array.isArray(valor) && valor.some((v) => resolverVariavel(v) !== v)
        ? valor.map(resolverVariavel)
        : valor;
};

const carregarModulo = function (nomeModulo: string, caminhoModulo: string) {
    let dadosDoModulo = require(caminhoModulo);
    let novoModulo = new DeleguaModulo(nomeModulo);

    let keys = Object.keys(dadosDoModulo);
    for (let i = 0; i < keys.length; i++) {
        let itemAtual = dadosDoModulo[keys[i]];

        if (typeof itemAtual === 'function') {
            // `FuncaoPadrao` passa o visitante como primeiro argumento, mas, como no Égua
            // original, as funções dos módulos recebem apenas os argumentos da chamada.
            novoModulo[keys[i]] = new FuncaoPadrao(itemAtual.length, function (
                _visitante: any,
                ...argumentos: any[]
            ) {
                return itemAtual.apply(this, argumentos.map(resolverArgumento));
            });
        } else {
            novoModulo[keys[i]] = itemAtual;
        }
    }

    return novoModulo;
};

export const carregarModuloPorNome = function (nome: string) {
    switch (nome) {
        case 'tempo':
            return carregarModulo('tempo', './tempo');
        case 'matematica':
            return carregarModulo('matematica', './matematica');
        case 'textos':
            return carregarModulo('textos', './textos');
    }

    return null;
};
