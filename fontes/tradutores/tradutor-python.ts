import {
    AcessoIndiceVariavel,
    AcessoMetodo,
    AcessoMetodoOuPropriedade,
    AcessoPropriedade,
    Agrupamento,
    ArgumentoReferenciaFuncao,
    AtribuicaoPorIndice,
    AtribuicaoMultipla,
    Atribuir,
    Binario,
    Chamada,
    ComentarioComoConstruto,
    DefinirValor,
    Dicionario,
    FuncaoConstruto,
    Isto,
    Leia,
    Literal,
    Logico,
    ReferenciaFuncao,
    Separador,
    SeTernario,
    Unario,
    Variavel,
    Vetor,
} from '../construtos';
import {
    Bloco,
    Classe,
    Comentario,
    Const,
    Continua,
    Declaracao,
    Enquanto,
    Escolha,
    Escreva,
    Expressao,
    FuncaoDeclaracao,
    Para,
    ParaCada,
    Retorna,
    Se,
    Sustar,
    Tente,
    Var,
} from '../declaracoes';
import { ConstrutoInterface, SimboloInterface, TradutorInterface } from '../interfaces';

import tiposDeSimbolos from '../tipos-de-simbolos/delegua';

export class TradutorPython implements TradutorInterface<Declaracao> {
    indentacao: number = 0;
    classesConhecidas: string[] = [];

    protected traduzirSimboloOperador(operador: SimboloInterface): string {
        switch (operador.tipo) {
            case tiposDeSimbolos.ADICAO:
                return '+';
            case tiposDeSimbolos.BIT_AND:
                return '&';
            case tiposDeSimbolos.BIT_OR:
                return '|';
            case tiposDeSimbolos.CIRCUMFLEXO:
                return '^';
            case tiposDeSimbolos.BIT_NOT:
                return '~';
            case tiposDeSimbolos.DIFERENTE:
                return '!=';
            case tiposDeSimbolos.DIVISAO:
                return '/';
            case tiposDeSimbolos.DIVISAO_INTEIRA:
                return '//';
            case tiposDeSimbolos.E:
                return 'and';
            case tiposDeSimbolos.EXPONENCIACAO:
                return '**';
            case tiposDeSimbolos.IGUAL:
                return '=';
            case tiposDeSimbolos.IGUAL_IGUAL:
                return '==';
            case tiposDeSimbolos.MAIOR:
                return '>';
            case tiposDeSimbolos.MAIOR_IGUAL:
                return '>=';
            case tiposDeSimbolos.MENOR:
                return '<';
            case tiposDeSimbolos.MENOR_IGUAL:
                return '<=';
            case tiposDeSimbolos.MODULO:
                return '%';
            case tiposDeSimbolos.MULTIPLICACAO:
                return '*';
            case tiposDeSimbolos.OU:
                return 'or';
            case tiposDeSimbolos.MENOR_MENOR:
                return '<<';
            case tiposDeSimbolos.MAIOR_MAIOR:
                return '>>';
            case tiposDeSimbolos.NEGACAO:
                return 'not ';
            case tiposDeSimbolos.SUBTRACAO:
                return '-';
        }
    }

    protected traduzirFuncaoOuMetodo(
        nomeMetodo: string,
        objetoResolvido: string,
        argumentos: ConstrutoInterface[]
    ): string {
        const argumentosResolvidos: string[] = [];
        for (const argumento of argumentos) {
            const argumentoResolvido =
                this.dicionarioConstrutos.get(argumento.constructor)(argumento);
            argumentosResolvidos.push(argumentoResolvido);
        }

        let textoArgumentos = argumentosResolvidos.reduce(
            (atual, proximo) => (atual += proximo + ', '),
            ''
        );
        textoArgumentos = textoArgumentos.slice(0, -2);

        switch (nomeMetodo) {
            case 'adicionar':
            case 'empilhar':
                return `${objetoResolvido}.append(${textoArgumentos})`;
            case 'fatiar':
                return `${objetoResolvido}[${argumentosResolvidos[0]}:${argumentosResolvidos[1]}]`;
            case 'inclui':
                return `${argumentosResolvidos[0]} in ${objetoResolvido}`;
            case 'inverter':
                return `reversed(${objetoResolvido})`;
            case 'juntar':
                return `${argumentosResolvidos[0]}.join(${objetoResolvido})`;
            case 'maiusculo':
                return `${objetoResolvido}.upper()`;
            case 'mapear':
                return `list(map(${this.traduzirFuncaoAnonimaParaLambda(argumentos[0])}, ${objetoResolvido}))`;
            case 'minusculo':
                return `${objetoResolvido}.lower()`;
            case 'ordenar':
                return `${objetoResolvido}.sort()`;
            case 'remover':
                return `del ${objetoResolvido}[${argumentosResolvidos[0]}]`;
            case 'removerPrimeiro':
                return `${objetoResolvido}.pop(0)`;
            case 'removerUltimo':
                return `${objetoResolvido}.pop()`;
            case 'somar':
                return `sum(${objetoResolvido})`;
            case 'tamanho':
                return `len(${objetoResolvido})`;
        }

        return `${objetoResolvido}.${nomeMetodo}(${textoArgumentos})`;
    }

    protected logicaComumBlocoEscopo(declaracoes: Declaracao[]): string {
        let resultado = '';
        this.indentacao += 4;

        if (typeof declaracoes[Symbol.iterator] === 'function') {
            for (const declaracaoOuConstruto of declaracoes) {
                resultado += ' '.repeat(this.indentacao);
                const construtor = declaracaoOuConstruto.constructor;
                if (this.dicionarioConstrutos.has(construtor)) {
                    resultado += this.dicionarioConstrutos.get(construtor)(declaracaoOuConstruto);
                } else {
                    resultado += this.dicionarioDeclaracoes.get(construtor)(declaracaoOuConstruto);
                }

                resultado += '\n';
            }
        }

        this.indentacao -= 4;
        resultado += ' '.repeat(this.indentacao) + '\n';
        return resultado;
    }

    traduzirConstrutoAcessoIndiceVariavel(acessoIndiceVariavel: AcessoIndiceVariavel): string {
        const entidade = this.dicionarioConstrutos.get(acessoIndiceVariavel.entidadeChamada.constructor)(acessoIndiceVariavel.entidadeChamada);
        const indice = this.dicionarioConstrutos.get(acessoIndiceVariavel.indice.constructor)(
            acessoIndiceVariavel.indice
        );
        return `${entidade}[${indice}]`;
    }

    /**
     * Traduz uma função anônima de Delégua para uma lambda do Python.
     * Em Delégua: funcao(x) { retorna x * 2 }
     * Em Python: lambda x: x * 2
     *
     * Limitação: Python lambdas suportam apenas uma expressão, então apenas funções
     * simples com um único retorno podem ser traduzidas adequadamente.
     * @param argumento O construto da função anônima
     * @returns String com a lambda do Python
     */
    traduzirFuncaoAnonimaParaLambda(argumento: ConstrutoInterface): string {
        if (!(argumento instanceof FuncaoConstruto)) {
            return '';
        }

        const funcao = argumento as FuncaoConstruto;

        // Extrai os nomes dos parâmetros
        const parametros = funcao.parametros.map((param) => param.nome.lexema).join(', ');

        // Python lambdas suportam apenas uma expressão
        // Assumimos que a função tem um corpo simples com uma declaração de retorno
        let expressao = '';
        if (funcao.corpo.length > 0) {
            const primeiraDeclaracao = funcao.corpo[0];

            // Se for uma declaração de retorno, extraímos a expressão
            if (primeiraDeclaracao instanceof Retorna) {
                const retorna = primeiraDeclaracao;
                if (retorna.valor) {
                    expressao = this.dicionarioConstrutos.get(retorna.valor.constructor)(
                        retorna.valor
                    );
                }
            }
        }

        // Retorna a lambda formatada
        return `lambda ${parametros}: ${expressao}`;
    }

    traduzirAcessoMetodoVetor(
        objeto: ConstrutoInterface,
        nomeMetodo: string,
        argumentos: ConstrutoInterface[]
    ): string {
        const objetoResolvido = this.dicionarioConstrutos.get(objeto.constructor)(objeto);

        const argumentosResolvidos: string[] = [];
        for (const argumento of argumentos) {
            const argumentoResolvido =
                this.dicionarioConstrutos.get(argumento.constructor)(argumento);
            argumentosResolvidos.push(argumentoResolvido);
        }

        switch (nomeMetodo) {
            case 'adicionar':
            case 'empilhar':
                let textoArgumentos = argumentosResolvidos.reduce(
                    (atual, proximo) => (atual += proximo + ', '),
                    ''
                );
                textoArgumentos = textoArgumentos.slice(0, -2);
                return `${objetoResolvido}.append(${textoArgumentos})`;
            case 'fatiar':
                return `${objetoResolvido}[${argumentosResolvidos[0]}:${argumentosResolvidos[1]}]`;
            case 'inclui':
                return `${argumentosResolvidos[0]} in ${objetoResolvido}`;
            case 'inverter':
                return `reversed(${objetoResolvido})`;
            case 'juntar':
                return `${argumentosResolvidos[0]}.join(${objetoResolvido})`;
            case 'mapear':
                return `list(map(${this.traduzirFuncaoAnonimaParaLambda(argumentos[0])}, ${objetoResolvido}))`;
            case 'ordenar':
                return `${objetoResolvido}.sort()`;
            case 'remover':
                return `del ${objetoResolvido}[${argumentosResolvidos[0]}]`;
            case 'removerPrimeiro':
                return `del ${objetoResolvido}[0]`;
            case 'removerUltimo':
                return `del ${objetoResolvido}[-1]`;
            case 'somar':
                return `sum(${objetoResolvido})`;
            case 'tamanho':
                return `len(${objetoResolvido})`;
        }
    }

    traduzirConstrutoAcessoMetodo(acessoMetodo: AcessoMetodo, argumentos: ConstrutoInterface[]): string {
        switch (acessoMetodo.objeto.constructor) {
            case Isto:
                return `self.${acessoMetodo.nomeMetodo}`;
            case Variavel:
                let objetoVariavel = acessoMetodo.objeto as Variavel;
                return this.traduzirFuncaoOuMetodo(
                    acessoMetodo.nomeMetodo,
                    objetoVariavel.simbolo.lexema,
                    argumentos
                );
            case Vetor:
                return this.traduzirAcessoMetodoVetor(
                    acessoMetodo.objeto,
                    acessoMetodo.nomeMetodo,
                    argumentos
                );
            default:
                const objetoResolvido = this.dicionarioConstrutos.get(acessoMetodo.objeto.constructor)(acessoMetodo.objeto);
                return `${objetoResolvido}.${acessoMetodo.nomeMetodo}`;
        }
    }

    traduzirConstrutoAcessoMetodoOuPropriedade(
        acessoMetodo: AcessoMetodoOuPropriedade,
        argumentos: ConstrutoInterface[]
    ): string {
        if (acessoMetodo.objeto instanceof Variavel) {
            let objetoVariavel = acessoMetodo.objeto as Variavel;
            return this.traduzirFuncaoOuMetodo(
                acessoMetodo.simbolo.lexema,
                objetoVariavel.simbolo.lexema,
                argumentos
            );
        }

        return `self.${acessoMetodo.simbolo.lexema}`;
    }

    traduzirConstrutoAcessoPropriedade(
        acessoPropriedade: AcessoPropriedade,
        argumentos: ConstrutoInterface[]
    ): string {
        if (acessoPropriedade.objeto instanceof Variavel) {
            let objetoVariavel = acessoPropriedade.objeto as Variavel;
            return this.traduzirFuncaoOuMetodo(
                objetoVariavel.simbolo.lexema,
                acessoPropriedade.nomePropriedade,
                argumentos
            );
        }

        return `self.${acessoPropriedade.nomePropriedade}`;
    }

    traduzirConstrutoAgrupamento(agrupamento: Agrupamento): string {
        return this.dicionarioConstrutos.get(agrupamento.constructor)(
            agrupamento.expressao || agrupamento
        );
    }

    traduzirConstrutoArgumentoReferenciaFuncao(
        argumentoReferenciaFuncao: ArgumentoReferenciaFuncao,
        argumentos: ConstrutoInterface[]
    ): string {
        const argumentosResolvidos: string[] = [];
        const argumentosValidados = argumentos || [];
        for (const argumento of argumentosValidados) {
            const argumentoResolvido =
                this.dicionarioConstrutos.get(argumento.constructor)(argumento);
            argumentosResolvidos.push(argumentoResolvido);
        }

        let textoArgumentos = argumentosResolvidos.reduce(
            (atual, proximo) => (atual += proximo + ', '),
            ''
        );
        textoArgumentos = textoArgumentos.slice(0, -2);

        return `${argumentoReferenciaFuncao.simboloFuncao.lexema}(${textoArgumentos})`;
    }

    traduzirConstrutoAtribuicaoPorIndice(atribuicaoPorIndice: AtribuicaoPorIndice): string {
        const objeto = this.dicionarioConstrutos.get(atribuicaoPorIndice.objeto.constructor)(
            atribuicaoPorIndice.objeto
        );
        const indice = this.dicionarioConstrutos.get(atribuicaoPorIndice.indice.constructor)(
            atribuicaoPorIndice.indice
        );
        const valor = this.dicionarioConstrutos.get(atribuicaoPorIndice.valor.constructor)(
            atribuicaoPorIndice.valor
        );
        return `${objeto}[${indice}] = ${valor}`;
    }

    /**
     * Atribuição múltipla: `a, b = b, a`, com a mesma semântica de Delégua
     * (Python avalia todo o lado direito antes das atribuições).
     */
    traduzirConstrutoAtribuicaoMultipla(atribuicao: AtribuicaoMultipla): string {
        const alvos = atribuicao.alvos.map((alvo) => this.dicionarioConstrutos.get(alvo.constructor)(alvo));
        const valores = atribuicao.valores.map((valor) => this.dicionarioConstrutos.get(valor.constructor)(valor));
        return `${alvos.join(', ')} = ${valores.join(', ')}`;
    }

    traduzirConstrutoAtribuir(atribuir: Atribuir): string {
        // Em Delégua, atribuições com operações embutidas devolvem um construto `Binario` no valor
        // por várias razões, sendo a mais importante delas a lógica de interpretação.
        // O lado esquerdo do `Binario` é o alvo completo, inclusive com o índice, se houver.
        if (atribuir.simboloOperador && atribuir.valor.constructor === Binario) {
            const binario = atribuir.valor as Binario;
            const alvo = this.dicionarioConstrutos.get(binario.esquerda.constructor)(
                binario.esquerda
            );
            const direita = this.dicionarioConstrutos.get(binario.direita.constructor)(
                binario.direita
            );

            if (atribuir.simboloOperador.tipo === tiposDeSimbolos.DIVISAO_INTEIRA_IGUAL) {
                return `${alvo} //= ${direita}`;
            }
            return `${alvo} ${atribuir.simboloOperador.lexema} ${direita}`;
        }

        const alvo = this.dicionarioConstrutos.get(atribuir.alvo.constructor)(atribuir.alvo);
        const valor = this.dicionarioConstrutos.get(atribuir.valor.constructor)(atribuir.valor);
        return `${alvo} = ${valor}`;
    }

    traduzirConstrutoBinario(binario: Binario): string {
        let resultado = '';
        const valorEsquerdo = this.dicionarioConstrutos.get(binario.esquerda.constructor)(
            binario.esquerda
        );
        if (binario.esquerda instanceof Agrupamento)
            resultado += '(' + valorEsquerdo + ')';
        else resultado += valorEsquerdo;

        let operador = this.traduzirSimboloOperador(binario.operador);
        resultado += ` ${operador} `;

        const valorDireito = this.dicionarioConstrutos.get(binario.direita.constructor)(
            binario.direita
        );
        if (binario.direita instanceof Agrupamento)
            resultado += '(' + valorDireito + ')';
        else resultado += valorDireito;

        return resultado;
    }

    traduzirConstrutoChamada(chamada: Chamada): string {
        return `${this.dicionarioConstrutos.get(chamada.entidadeChamada.constructor)(
            chamada.entidadeChamada,
            chamada.argumentos
        )}`;
    }

    traduzirConstrutoComentario(comentario: Comentario): string {
        let resultado = '';
        if (comentario.multilinha) {
            resultado += `'''`;
            for (let linhaComentario of comentario.conteudo as string[]) {
                resultado += `${linhaComentario}\n`;
            }
            resultado += `'''`;
        } else {
            resultado += `# ${comentario.conteudo as string}`;
        }

        return resultado;
    }

    traduzirConstrutoDefinirValor(definirValor: DefinirValor): string {
        const objeto =
            definirValor.objeto instanceof Isto
                ? 'self'
                : this.dicionarioConstrutos.get(definirValor.objeto.constructor)(definirValor.objeto);
        const valor = this.dicionarioConstrutos.get(definirValor.valor.constructor)(definirValor.valor);
        return `${objeto}.${definirValor.nome.lexema} = ${valor}`;
    }

    traduzirConstrutoDicionario(dicionario: Dicionario): string {
        let resultado = `{${dicionario.chaves.length > 0 ? '\n' : ''}`;
        for (let indice = 0; indice < dicionario.chaves.length; indice++) {
            resultado += ' '.repeat(this.indentacao + 4);

            if (dicionario.esSpread && dicionario.esSpread[indice]) {
                resultado += '**';
                const valor = dicionario.valores[indice];
                resultado += `${this.dicionarioConstrutos.get(valor.constructor)(valor)},\n`;
            } else {
                const chave = dicionario.chaves[indice];
                resultado += `${this.dicionarioConstrutos.get(chave.constructor)(chave)}: `;
                const valor = dicionario.valores[indice];
                resultado += `${this.dicionarioConstrutos.get(valor.constructor)(valor)},\n`;
            }
        }

        resultado += '}';
        return resultado;
    }

    traduzirConstrutoLiteral(literal: Literal): string {
        if (typeof literal.valor === 'string') return `'${literal.valor}'`;
        if (typeof literal.valor === 'boolean') {
            return literal.valor ? 'True' : 'False';
        }
        if (typeof literal.valor === 'number') {
            if (literal.tipo === 'real' && Number.isInteger(literal.valor)) {
                return `${literal.valor}.0`;
            }
            return String(literal.valor);
        }
        if (!literal.valor) return 'None';
        return String(literal.valor);
    }

    traduzirConstrutoLogico(logico: Logico): string {
        const direita = this.dicionarioConstrutos.get(logico.direita.constructor)(logico.direita);
        const operador = this.traduzirSimboloOperador(logico.operador);
        const esquerda = this.dicionarioConstrutos.get(logico.esquerda.constructor)(
            logico.esquerda
        );

        return `${esquerda} ${operador} ${direita}`;
    }

    traduzirConstrutoReferenciaFuncao(
        referenciaFuncao: ReferenciaFuncao,
        argumentos: ConstrutoInterface[]
    ): string {
        const argumentosResolvidos: string[] = [];
        const argumentosValidados = argumentos || [];
        for (const argumento of argumentosValidados) {
            const argumentoResolvido =
                this.dicionarioConstrutos.get(argumento.constructor)(argumento);
            argumentosResolvidos.push(argumentoResolvido);
        }

        let textoArgumentos = argumentosResolvidos.reduce(
            (atual, proximo) => (atual += proximo + ', '),
            ''
        );
        textoArgumentos = textoArgumentos.slice(0, -2);

        return `${referenciaFuncao.simboloFuncao.lexema}(${textoArgumentos})`;
    }

    traduzirConstrutoSeparador(separador: Separador): string {
        return `${separador.conteudo} `;
    }

    traduzirConstrutoSeTernario(seTernario: SeTernario): string {
        const condicao = this.dicionarioConstrutos.get(seTernario.condicao.constructor)(
            seTernario.condicao
        );
        const expressaoSe = this.dicionarioConstrutos.get(seTernario.expressaoSe.constructor)(
            seTernario.expressaoSe
        );
        const expressaoSenao = this.dicionarioConstrutos.get(seTernario.expressaoSenao.constructor)(seTernario.expressaoSenao);
        return `${expressaoSe} if ${condicao} else ${expressaoSenao}`;
    }

    traduzirConstrutoUnario(unario: Unario) {
        const operador = this.traduzirSimboloOperador(unario.operador);
        const operando = this.dicionarioConstrutos.get(unario.operando.constructor)(
            unario.operando
        );
        switch (unario.incidenciaOperador) {
            case 'ANTES':
                return `${operador}${operando}`;
            case 'DEPOIS':
                return `${operando}${operador}`;
        }
    }

    traduzirConstrutoVariavel(variavel: Variavel, argumentos: ConstrutoInterface[]): string {
        const argumentosResolvidos: string[] = [];
        const argumentosValidados = argumentos || [];
        for (const argumento of argumentosValidados) {
            const argumentoResolvido =
                this.dicionarioConstrutos.get(argumento.constructor)(argumento);
            argumentosResolvidos.push(argumentoResolvido);
        }

        let textoArgumentos = argumentosResolvidos.reduce(
            (atual, proximo) => (atual += proximo + ', '),
            ''
        );
        textoArgumentos = textoArgumentos.slice(0, -2);

        switch (variavel.simbolo.lexema) {
            // Caractere (issue #1537).
            case 'caractere':
            case 'texto':
                return `str(${textoArgumentos})`;
            case 'real':
                return `float(${textoArgumentos})`;
            default:
                if (
                    argumentosValidados.length === 0 &&
                    !this.classesConhecidas.includes(variavel.simbolo.lexema)
                ) {
                    return `${variavel.simbolo.lexema}`;
                }

                return `${variavel.simbolo.lexema}(${textoArgumentos})`;
        }
    }

    traduzirConstrutoVetor(vetor: Vetor): string {
        if (!vetor.valores.length) {
            return '[]';
        }

        let resultado = '[';

        for (let valor of vetor.valores) {
            resultado += `${this.dicionarioConstrutos.get(valor.constructor)(valor)}`;
        }

        resultado += ']';

        return resultado;
    }

    protected logicaTraducaoMetodoClasse(metodoClasse: FuncaoDeclaracao): string {
        this.indentacao += 4;
        let resultado = ' '.repeat(this.indentacao);
        let temContrutor = metodoClasse.simbolo.lexema === 'construtor';
        resultado += temContrutor ? 'def __init__(' : 'def ' + metodoClasse.simbolo.lexema + '(';

        let temParametros = metodoClasse.funcao.parametros.length;
        resultado += temParametros ? 'self, ' : 'self';

        for (let parametro of metodoClasse.funcao.parametros) {
            resultado += parametro.nome.lexema + ', ';
        }
        if (metodoClasse.funcao.parametros.length > 0) {
            resultado = resultado.slice(0, -2);
        }

        resultado += '):\n';
        if (metodoClasse.funcao.corpo.length === 0) {
            resultado += ' '.repeat(this.indentacao + 4);
            resultado += 'pass\n';
            this.indentacao -= 4;
            return resultado;
        }

        resultado += this.logicaComumBlocoEscopo(metodoClasse.funcao.corpo);
        resultado += ' '.repeat(this.indentacao) + '\n';
        this.indentacao -= 4;
        return resultado;
    }

    traduzirDeclaracaoBloco(declaracaoBloco: Bloco): string {
        return this.logicaComumBlocoEscopo(declaracaoBloco.declaracoes);
    }

    traduzirDeclaracaoClasse(declaracaoClasse: Classe): string {
        let resultado = 'class ';

        if (declaracaoClasse.superClasse)
            resultado += `${declaracaoClasse.simbolo.lexema}(${declaracaoClasse.superClasse.simbolo.lexema}):\n`;
        else resultado += declaracaoClasse.simbolo.lexema + ':\n';

        if (declaracaoClasse.metodos.length === 0) {
            this.classesConhecidas.push(declaracaoClasse.simbolo.lexema);
            return (resultado += '    pass\n');
        }

        for (let metodo of declaracaoClasse.metodos) {
            resultado += this.logicaTraducaoMetodoClasse(metodo);
        }

        this.classesConhecidas.push(declaracaoClasse.simbolo.lexema);
        return resultado;
    }

    traduzirDeclaracaoConst(declaracaoConst: Const): string {
        let resultado = declaracaoConst.simbolo.lexema + ' = ';
        const inicializador = declaracaoConst.inicializador;
        if (inicializador) {
            if (this.dicionarioConstrutos.get(inicializador.constructor)) {
                resultado += this.dicionarioConstrutos.get(declaracaoConst.inicializador.constructor)(declaracaoConst.inicializador);
            } else {
                resultado += this.dicionarioDeclaracoes.get(declaracaoConst.inicializador.constructor)(declaracaoConst.inicializador);
            }
        } else {
            resultado += 'None';
        }

        return resultado;
    }

    /**
     * `escolha` é traduzido para `match` (Python 3.10+).
     */
    traduzirDeclaracaoEscolha(declaracaoEscolha: Escolha): string {
        const traduzir = (construto: ConstrutoInterface) =>
            this.dicionarioConstrutos.get(construto.constructor)(construto);

        let resultado = `match ${traduzir(declaracaoEscolha.identificadorOuLiteral)}:\n`;
        this.indentacao += 4;
        for (const caminho of declaracaoEscolha.caminhos) {
            const condicoes = caminho.condicoes.map((condicao) => traduzir(condicao)).join(' | ');
            resultado += `${' '.repeat(this.indentacao)}case ${condicoes}:\n`;
            resultado += this.logicaComumBlocoEscopo(caminho.declaracoes);
        }

        if (declaracaoEscolha.caminhoPadrao) {
            resultado += `${' '.repeat(this.indentacao)}case _:\n`;
            resultado += this.logicaComumBlocoEscopo(declaracaoEscolha.caminhoPadrao.declaracoes);
        }

        this.indentacao -= 4;
        return resultado;
    }

    traduzirDeclaracaoEnquanto(declaracaoEnquanto: Enquanto): string {
        let resultado = ' '.repeat(this.indentacao) + 'while ';
        const condicao = this.dicionarioConstrutos.get(declaracaoEnquanto.condicao.constructor)(
            declaracaoEnquanto.condicao
        );
        resultado += condicao + ':\n';
        resultado += this.dicionarioDeclaracoes.get(declaracaoEnquanto.corpo.constructor)(
            declaracaoEnquanto.corpo
        );
        return resultado;
    }

    traduzirDeclaracaoEscreva(declaracaoEscreva: Escreva): string {
        let resultado = 'print(';
        for (const argumento of declaracaoEscreva.argumentos) {
            const valor = this.dicionarioConstrutos.get(argumento.constructor)(argumento);
            resultado += valor + ', ';
        }

        resultado = resultado.slice(0, -2);
        resultado += ')';
        return resultado;
    }

    traduzirDeclaracaoExpressao(declaracaoExpressao: Expressao): string {
        return this.dicionarioConstrutos.get(declaracaoExpressao.expressao.constructor)(
            declaracaoExpressao.expressao
        );
    }

    traduzirDeclaracaoFuncao(declaracaoFuncao: FuncaoDeclaracao): string {
        let resultado = 'def ';
        resultado += declaracaoFuncao.simbolo.lexema + '(';

        for (const parametro of declaracaoFuncao.funcao.parametros) {
            resultado += parametro.nome.lexema + ', ';
        }

        if (declaracaoFuncao.funcao.parametros.length > 0) {
            resultado = resultado.slice(0, -2);
        }

        resultado += '):\n';

        resultado += this.logicaComumBlocoEscopo(declaracaoFuncao.funcao.corpo);
        return resultado;
    }

    traduzirDeclaracaoLeia(declaracaoLeia: Leia) {
        let resultado = 'input(';
        for (const argumento of declaracaoLeia.argumentos) {
            const valor = this.dicionarioConstrutos.get(argumento.constructor)(argumento);
            resultado += valor + ', ';
        }

        resultado = resultado.slice(0, -2);
        resultado += ')';

        return resultado;
    }

    /**
     * Como não existe declaração `para` com variáveis de controle em Python, o
     * que tentamos aqui é criar a mesma coisa usando `while()`.
     * @param declaracaoPara A declaração `Para`.
     * @returns Um bloco equivalente ao que seria um bloco `for` com variáveis de controle em Python.
     */
    traduzirDeclaracaoPara(declaracaoPara: Para): string {
        let resultado = '';

        // Em uma declaração `Para` em Delégua, são obrigatórios a condição e o incremento.
        if (declaracaoPara.inicializador) {
            if (Array.isArray(declaracaoPara.inicializador)) {
                for (const declaracaoInicializador of declaracaoPara.inicializador) {
                    resultado +=
                        this.dicionarioDeclaracoes.get(declaracaoInicializador.constructor)(
                            declaracaoInicializador
                        ) + `\n`;
                }
            } else {
                resultado +=
                    this.dicionarioDeclaracoes.get(declaracaoPara.inicializador.constructor)(
                        declaracaoPara.inicializador
                    ) + `\n`;
            }
        }

        const condicao = this.dicionarioConstrutos.get(declaracaoPara.condicao.constructor)(
            declaracaoPara.condicao
        );
        resultado += ' '.repeat(this.indentacao) + `while ${condicao}:\n`;

        // O incremento passa a ser a última instrução do bloco.
        declaracaoPara.corpo.declaracoes.push(new Expressao(declaracaoPara.incrementar));
        resultado += this.dicionarioDeclaracoes.get(declaracaoPara.corpo.constructor)(
            declaracaoPara.corpo
        );
        return resultado;
    }

    traduzirDeclaracaoParaCada(declaracaoParaCada: ParaCada): string {
        const variavelIteracao = this.dicionarioConstrutos.get(declaracaoParaCada.variavelIteracao.constructor)(declaracaoParaCada.variavelIteracao);
        let resultado = `for ${variavelIteracao} in `;
        resultado +=
            this.dicionarioConstrutos.get(declaracaoParaCada.vetorOuDicionario.constructor)(
                declaracaoParaCada.vetorOuDicionario
            ) + ':\n';

        resultado += this.dicionarioDeclaracoes.get(declaracaoParaCada.corpo.constructor)(
            declaracaoParaCada.corpo
        );
        return resultado;
    }

    traduzirDeclaracaoRetorna(declaracaoRetorna: Retorna): string {
        let resultado = 'return ';
        const construtor = declaracaoRetorna.valor.constructor;
        return (resultado += this.dicionarioConstrutos.get(construtor)(declaracaoRetorna?.valor));
    }

    /**
     * Traduz o corpo de uma declaração `se` / `senão`. Quando o corpo é um `Bloco`
     * (delimitado por `{}`), a indentação já é resolvida por `logicaComumBlocoEscopo`.
     * Quando o corpo é uma declaração única sem chaves (ex.: `se x <= 1 retorne x`),
     * a indentação e a quebra de linha precisam ser adicionadas aqui, já que as
     * traduções de declaração isolada (`traduzirDeclaracaoRetorna`, etc.) não o fazem.
     */
    protected traduzirCorpoSe(corpo: Declaracao): string {
        if (corpo instanceof Bloco) {
            return this.dicionarioDeclaracoes.get(corpo.constructor)(corpo);
        }

        this.indentacao += 4;
        const construtor = corpo.constructor;
        let resultado = ' '.repeat(this.indentacao);
        if (this.dicionarioConstrutos.has(construtor)) {
            resultado += this.dicionarioConstrutos.get(construtor)(corpo);
        } else {
            resultado += this.dicionarioDeclaracoes.get(construtor)(corpo);
        }
        resultado += '\n';
        this.indentacao -= 4;
        return resultado;
    }

    traduzirDeclaracaoSe(declaracaoSe: Se, iniciarComIf: boolean = true): string {
        let resultado = '';
        if (iniciarComIf) {
            resultado += 'if ';
        } else {
            resultado += 'elif ';
        }

        const condicao = this.dicionarioConstrutos.get(declaracaoSe.condicao.constructor)(
            declaracaoSe.condicao
        );
        resultado += condicao;
        resultado += ':\n';
        resultado += this.traduzirCorpoSe(declaracaoSe.caminhoEntao);

        if (declaracaoSe.caminhoSenao) {
            resultado += ' '.repeat(this.indentacao);
            const senao = declaracaoSe.caminhoSenao as Se;
            if (senao?.caminhoEntao) {
                resultado += 'elif ';
                resultado += this.dicionarioConstrutos.get(senao.condicao.constructor)(
                    senao.condicao,
                    false
                );
                resultado += ':\n';
                resultado += this.traduzirCorpoSe(senao.caminhoEntao);
                resultado += ' '.repeat(this.indentacao);

                if (senao?.caminhoSenao) {
                    if (senao.caminhoSenao instanceof Bloco) {
                        resultado += 'else:\n';
                        resultado += this.dicionarioDeclaracoes.get(senao.caminhoSenao.constructor)(senao.caminhoSenao, false);
                        return resultado;
                    }

                    if (senao.caminhoSenao instanceof Se) {
                        // Continuação da cadeia 'senão se': a própria recursão
                        // resolve seu prefixo ('elif') e indentação.
                        resultado += this.dicionarioDeclaracoes.get(senao.caminhoSenao.constructor)(senao.caminhoSenao, false);
                        return resultado;
                    }

                    resultado += 'else:\n';
                    resultado += this.traduzirCorpoSe(senao.caminhoSenao);
                    return resultado;
                }

                // Cadeia 'senão se' sem 'senão' final.
                return resultado;
            }

            resultado += 'else:\n';
            resultado += this.traduzirCorpoSe(declaracaoSe.caminhoSenao);
        }

        return resultado;
    }

    traduzirDeclaracaoTente(declaracaoTente: Tente): string {
        let resultado = 'try:\n';
        this.indentacao += 4;
        resultado += ' '.repeat(this.indentacao);

        for (let condicao of declaracaoTente.caminhoTente) {
            resultado += this.dicionarioDeclaracoes.get(condicao.constructor)(condicao) + '\n';
            resultado += ' '.repeat(this.indentacao);
        }

        if (declaracaoTente.caminhoPegue.length > 0) {
            resultado += '\nexcept:\n';
            resultado += ' '.repeat(this.indentacao);
            for (const bloco of declaracaoTente.caminhoPegue) {
                for (let declaracao of bloco.corpo) {
                    resultado +=
                        this.dicionarioDeclaracoes.get(declaracao.constructor)(declaracao) + '\n';
                }
            }

            resultado += ' '.repeat(this.indentacao);
        }
        if (declaracaoTente.caminhoFinalmente !== null) {
            resultado += '\nfinally:\n';
            resultado += ' '.repeat(this.indentacao);
            for (let finalmente of declaracaoTente.caminhoFinalmente) {
                resultado +=
                    this.dicionarioDeclaracoes.get(finalmente.constructor)(finalmente) + '\n';
            }
        }

        return resultado;
    }

    traduzirDeclaracaoVar(declaracaoVar: Var): string {
        let resultado = declaracaoVar.simbolo.lexema + ' = ';
        const inicializador = declaracaoVar.inicializador;
        if (inicializador) {
            if (this.dicionarioConstrutos.has(inicializador.constructor)) {
                resultado += this.dicionarioConstrutos.get(declaracaoVar.inicializador.constructor)(declaracaoVar.inicializador);
            } else {
                resultado += this.dicionarioDeclaracoes.get(declaracaoVar.inicializador.constructor)(declaracaoVar.inicializador);
            }
        } else {
            resultado += 'None';
        }

        return resultado;
    }

    dicionarioConstrutos = new Map<unknown, (...argumentos: any[]) => any>([
        [AcessoMetodo, this.traduzirConstrutoAcessoMetodo.bind(this)],
        [AcessoMetodoOuPropriedade, this.traduzirConstrutoAcessoMetodoOuPropriedade.bind(this)],
        [AcessoPropriedade, this.traduzirConstrutoAcessoPropriedade.bind(this)],
        [AcessoIndiceVariavel, this.traduzirConstrutoAcessoIndiceVariavel.bind(this)],
        [Agrupamento, this.traduzirConstrutoAgrupamento.bind(this)],
        [ArgumentoReferenciaFuncao, this.traduzirConstrutoArgumentoReferenciaFuncao.bind(this)],
        [AtribuicaoPorIndice, this.traduzirConstrutoAtribuicaoPorIndice.bind(this)],
        [AtribuicaoMultipla, this.traduzirConstrutoAtribuicaoMultipla.bind(this)],
        [Atribuir, this.traduzirConstrutoAtribuir.bind(this)],
        [Binario, this.traduzirConstrutoBinario.bind(this)],
        [Chamada, this.traduzirConstrutoChamada.bind(this)],
        [ComentarioComoConstruto, this.traduzirConstrutoComentario.bind(this)],
        [DefinirValor, this.traduzirConstrutoDefinirValor.bind(this)],
        [Dicionario, this.traduzirConstrutoDicionario.bind(this)],
        [FuncaoConstruto, this.traduzirFuncaoAnonimaParaLambda.bind(this)],
        [Literal, this.traduzirConstrutoLiteral.bind(this)],
        [Logico, this.traduzirConstrutoLogico.bind(this)],
        [ReferenciaFuncao, this.traduzirConstrutoReferenciaFuncao.bind(this)],
        [Separador, this.traduzirConstrutoSeparador.bind(this)],
        [SeTernario, this.traduzirConstrutoSeTernario.bind(this)],
        [Unario, this.traduzirConstrutoUnario.bind(this)],
        [Variavel, this.traduzirConstrutoVariavel.bind(this)],
        [Vetor, this.traduzirConstrutoVetor.bind(this)],
    ]);

    dicionarioDeclaracoes = new Map<unknown, (...argumentos: any[]) => any>([
        [Bloco, this.traduzirDeclaracaoBloco.bind(this)],
        [Classe, this.traduzirDeclaracaoClasse.bind(this)],
        [Comentario, this.traduzirConstrutoComentario.bind(this)],
        [Const, this.traduzirDeclaracaoConst.bind(this)],
        [Continua, () => 'continue'],
        [Enquanto, this.traduzirDeclaracaoEnquanto.bind(this)],
        [Escolha, this.traduzirDeclaracaoEscolha.bind(this)],
        [Escreva, this.traduzirDeclaracaoEscreva.bind(this)],
        [Expressao, this.traduzirDeclaracaoExpressao.bind(this)],
        [FuncaoDeclaracao, this.traduzirDeclaracaoFuncao.bind(this)],
        [Leia, this.traduzirDeclaracaoLeia.bind(this)],
        [Para, this.traduzirDeclaracaoPara.bind(this)],
        [ParaCada, this.traduzirDeclaracaoParaCada.bind(this)],
        [Retorna, this.traduzirDeclaracaoRetorna.bind(this)],
        [Se, this.traduzirDeclaracaoSe.bind(this)],
        [Sustar, () => 'break'],
        [Tente, this.traduzirDeclaracaoTente.bind(this)],
        [Var, this.traduzirDeclaracaoVar.bind(this)],
    ]);

    traduzir(declaracoes: Declaracao[]): string {
        let resultado = '';
        this.classesConhecidas = [];

        try {
            for (const declaracao of declaracoes) {
                resultado += `${this.dicionarioDeclaracoes.get(declaracao.constructor)(declaracao)} \n`;
            }
        } catch (erro) {
            console.error(`Erro em tradução para Python: ${erro}`);
        }

        return resultado.replace(/\n{2,}/g, '\n');
    }
}
