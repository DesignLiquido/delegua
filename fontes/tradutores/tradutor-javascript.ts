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
    ImportarComoConstruto,
    Isto,
    Leia,
    Literal,
    Logico,
    ReferenciaFuncao,
    Separador,
    SeTernario,
    TipoDe,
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
    Falhar,
    Fazer,
    FuncaoDeclaracao,
    Importar,
    Para,
    ParaCada,
    Retorna,
    Se,
    Sustar,
    Tente,
    Var,
} from '../declaracoes';
import { SimboloInterface, TradutorInterface } from '../interfaces';
import { CaminhoEscolha, ConstrutoInterface } from '../interfaces/construtos';

import tiposDeSimbolos from '../tipos-de-simbolos/delegua';

/**
 * Esse tradutor traduz para JavaScript sem módulos, o que significa que
 * instruções em Delégua como `leia()` e `importar()` não são suportadas.
 * O tradutor levantará mensagem de alerta toda vez que essas instruções são encontradas.
 */
// O `%` de JavaScript tem o sinal do dividendo; o de Delégua, o do divisor.
const FUNCAO_RESTO =
    'function restoDelegua(a, b) {\n' +
    '    const resto = a % b;\n' +
    '    return resto && resto < 0 !== b < 0 ? resto + b : resto;\n' +
    '}\n\n';

export class TradutorJavaScript implements TradutorInterface<Declaracao> {
    indentacao: number = 0;
    declaracoesDeClasses: Classe[];
    // Indica que o código traduzido usa a função auxiliar de resto (`FUNCAO_RESTO`).
    protected usaFuncaoResto: boolean = false;

    traduzirSimboloOperador(operador: SimboloInterface): string {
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
                return '!==';
            case tiposDeSimbolos.DIVISAO:
                return '/';
            case tiposDeSimbolos.E:
                return '&&';
            case tiposDeSimbolos.EXPONENCIACAO:
                return '**';
            case tiposDeSimbolos.IGUAL:
                return '=';
            case tiposDeSimbolos.IGUAL_IGUAL:
                return '===';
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
                return '||';
            case tiposDeSimbolos.MENOR_MENOR:
                return '<<';
            case tiposDeSimbolos.MAIOR_MAIOR:
                return '>>';
            case tiposDeSimbolos.NEGACAO:
                return '!';
            case tiposDeSimbolos.SUBTRACAO:
                return '-';
        }
    }

    traduzirFuncaoOuMetodo(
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
                return `${objetoResolvido}.push(${textoArgumentos})`;
            case 'concatenar':
                return `${objetoResolvido}.concat(${argumentosResolvidos[0]})`;
            case 'encaixar':
                return `${objetoResolvido}.splice(${textoArgumentos})`;
            case 'fatiar':
                return `${objetoResolvido}.slice(${textoArgumentos})`;
            case 'filtrarPor':
                return `${objetoResolvido}.filter(${this.traduzirFuncaoAnonimaParaLambda(argumentos[0])})`;
            case 'inclui':
                return `${objetoResolvido}.includes(${argumentosResolvidos[0]})`;
            case 'inverter':
                return `${objetoResolvido}.toReversed()`;
            case 'juntar':
                return argumentosResolvidos.length > 0
                    ? `${objetoResolvido}.join(${argumentosResolvidos[0]})`
                    : `${objetoResolvido}.join()`;
            case 'maiusculo':
                return `${objetoResolvido}.toUpperCase()`;
            case 'mapear':
                return `${objetoResolvido}.map(${this.traduzirFuncaoAnonimaParaLambda(argumentos[0])})`;
            case 'minusculo':
                return `${objetoResolvido}.toLowerCase()`;
            case 'ordenar':
                return argumentosResolvidos.length > 0
                    ? `${objetoResolvido}.sort(${argumentosResolvidos[0]})`
                    : `${objetoResolvido}.sort()`;
            case 'remover':
                return `${objetoResolvido}.splice(${objetoResolvido}.indexOf(${argumentosResolvidos[0]}), 1)`;
            case 'removerPrimeiro':
                return `${objetoResolvido}.shift()`;
            case 'removerUltimo':
                return `${objetoResolvido}.pop()`;
            case 'somar':
                return `${objetoResolvido}.reduce((acumulador, valorAtual) => acumulador + valorAtual, 0)`;
            case 'tamanho':
                return `${objetoResolvido}.length`;
        }

        return `${objetoResolvido}.${nomeMetodo}(${textoArgumentos})`;
    }

    traduzirConstrutoAgrupamento(agrupamento: Agrupamento): string {
        return this.dicionarioConstrutos.get(agrupamento.constructor)(
            agrupamento.expressao || agrupamento
        );
    }

    /** Resto com o sinal do divisor. Entre literais (nunca negativos), o `%` já serve. */
    protected traduzirResto(esquerda: string, direita: string, entreLiterais: boolean): string {
        if (entreLiterais) return `${esquerda} % ${direita}`;
        this.usaFuncaoResto = true;
        return `restoDelegua(${esquerda}, ${direita})`;
    }

    /**
     * Atribuição múltipla: `a, b = b, a` vira `;[a, b] = [b, a]`. A
     * desestruturação de JavaScript também avalia todo o lado direito antes
     * das atribuições. O `;` inicial evita que a linha se junte à anterior.
     */
    traduzirConstrutoAtribuicaoMultipla(atribuicao: AtribuicaoMultipla): string {
        const alvos = atribuicao.alvos.map((alvo) => this.dicionarioConstrutos.get(alvo.constructor)(alvo));
        const valores = atribuicao.valores.map((valor) => this.dicionarioConstrutos.get(valor.constructor)(valor));
        return `;[${alvos.join(', ')}] = [${valores.join(', ')}]`;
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

            switch (atribuir.simboloOperador.tipo) {
                case tiposDeSimbolos.MODULO_IGUAL:
                    return `${alvo} = ${this.traduzirResto(alvo, direita, false)}`;
                case tiposDeSimbolos.DIVISAO_INTEIRA_IGUAL:
                    return `${alvo} = Math.floor(${alvo} / (${direita}))`;
                default:
                    return `${alvo} ${atribuir.simboloOperador.lexema} ${direita}`;
            }
        }

        const alvo = this.dicionarioConstrutos.get(atribuir.alvo.constructor)(atribuir.alvo);
        const valor = this.dicionarioConstrutos.get(atribuir.valor.constructor)(atribuir.valor);
        return `${alvo} = ${valor}`;
    }

    traduzirConstrutoBinario(binario: Binario): string {
        const traduzirLado = (lado: ConstrutoInterface): string => {
            const traducao = this.dicionarioConstrutos.get(lado.constructor)(lado);
            return lado.constructor === Agrupamento ? `(${traducao})` : traducao;
        };
        const esquerda = traduzirLado(binario.esquerda);
        const direita = traduzirLado(binario.direita);

        switch (binario.operador.tipo) {
            case tiposDeSimbolos.DIVISAO_INTEIRA:
                return `Math.floor(${esquerda} / ${direita})`;
            case tiposDeSimbolos.MODULO:
                return this.traduzirResto(
                    esquerda,
                    direita,
                    binario.esquerda instanceof Literal && binario.direita instanceof Literal
                );
            default:
                return `${esquerda} ${this.traduzirSimboloOperador(binario.operador)} ${direita}`;
        }
    }

    traduzirConstrutoChamada(chamada: Chamada): string {
        let resultado = '';

        const retorno = `${this.dicionarioConstrutos.get(chamada.entidadeChamada.constructor)(
            chamada.entidadeChamada,
            chamada.argumentos
        )}`;

        resultado += retorno;
        return resultado;
    }

    traduzirDeclaracaoComentario(comentario: Comentario): string {
        let resultado = '';
        if (comentario.multilinha) {
            resultado += `/*`;
            for (let linhaComentario of comentario.conteudo as string[]) {
                resultado += `${linhaComentario}\n`;
            }
            resultado += `*/`;
        } else {
            resultado += `// ${comentario.conteudo as string}`;
        }

        return resultado;
    }

    traduzirConstrutoDefinirValor(definirValor: DefinirValor): string {
        const objeto =
            definirValor.objeto instanceof Isto
                ? 'this'
                : this.dicionarioConstrutos.get(definirValor.objeto.constructor)(definirValor.objeto);
        const valor = this.dicionarioConstrutos.get(definirValor.valor.constructor)(definirValor.valor);
        return `${objeto}.${definirValor.nome.lexema} = ${valor}`;
    }

    traduzirConstrutoDicionario(dicionario: Dicionario): string {
        let resultado = '{';

        for (let i = 0; i < dicionario.chaves.length; i++) {
            if (dicionario.esSpread && dicionario.esSpread[i]) {
                resultado += '...';
                resultado +=
                    this.dicionarioConstrutos.get(dicionario.valores[i].constructor)(
                        dicionario.valores[i]
                    ) + ',';
            } else {
                resultado += this.dicionarioConstrutos.get(dicionario.chaves[i].constructor)(
                    dicionario.chaves[i]
                );
                resultado += ':';
                resultado +=
                    this.dicionarioConstrutos.get(dicionario.valores[i].constructor)(
                        dicionario.valores[i]
                    ) + ',';
            }
        }
        resultado += '}';

        return resultado;
    }

    traduzirConstrutoLiteral(literal: Literal): string {
        if (typeof literal.valor === 'string') {
            const possuiInterpolacao = /\$\{(verdadeiro|falso|nulo)\}/.test(literal.valor);

            const valor = literal.valor.replace(/\$\{(verdadeiro|falso|nulo)\}/g, (_, match) => {
                switch (match) {
                    case 'verdadeiro':
                        return '${true}';
                    case 'falso':
                        return '${false}';
                    case 'nulo':
                        return '${null}';
                    default:
                        return match;
                }
            });

            return possuiInterpolacao ? `\`${valor}\`` : `'${literal.valor}'`;
        }

        if (typeof literal.valor === 'number' && literal.tipo === 'real' && Number.isInteger(literal.valor)) {
            return `${literal.valor}.0`;
        }

        return String(literal.valor);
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
                return `String(${textoArgumentos})`;
            case 'real':
                return `Number(${textoArgumentos})`;
            default:
                const buscaClasseCorrespondente = this.declaracoesDeClasses.filter(
                    (d) => d.simbolo.lexema === variavel.simbolo.lexema
                );

                if (buscaClasseCorrespondente.length === 0 && argumentosValidados.length === 0) {
                    return `${variavel.simbolo.lexema}`;
                }

                if (buscaClasseCorrespondente.length > 0) {
                    return `new ${variavel.simbolo.lexema}(${textoArgumentos})`;
                }

                return `${variavel.simbolo.lexema}(${textoArgumentos})`;
        }
    }

    protected logicaComumBlocoEscopo(declaracoes: Declaracao[]): string {
        let resultado = '{\n';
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
        resultado += ' '.repeat(this.indentacao) + '}\n';
        return resultado;
    }

    traduzirDeclaracaoBloco(declaracaoBloco: Bloco): string {
        return this.logicaComumBlocoEscopo(declaracaoBloco.declaracoes);
    }

    logicaTraducaoMetodoClasse(metodoClasse: FuncaoDeclaracao): string {
        this.indentacao += 4;
        let resultado = ' '.repeat(this.indentacao);
        resultado +=
            metodoClasse.simbolo.lexema === 'construtor'
                ? 'constructor('
                : metodoClasse.simbolo.lexema + '(';

        for (let parametro of metodoClasse.funcao.parametros) {
            resultado += parametro.nome.lexema + ', ';
        }
        if (metodoClasse.funcao.parametros.length > 0) {
            resultado = resultado.slice(0, -2);
        }

        resultado += ') ';
        resultado += this.logicaComumBlocoEscopo(metodoClasse.funcao.corpo);
        resultado += ' '.repeat(this.indentacao) + '\n';

        this.indentacao -= 4;
        return resultado;
    }

    traduzirDeclaracaoClasse(declaracaoClasse: Classe): string {
        let resultado = 'export class ';

        if (declaracaoClasse.superClasse)
            resultado += `${declaracaoClasse.simbolo.lexema} extends ${declaracaoClasse.superClasse.simbolo.lexema} {\n`;
        else resultado += declaracaoClasse.simbolo.lexema + ' {\n';

        for (let metodo of declaracaoClasse.metodos) {
            resultado += this.logicaTraducaoMetodoClasse(metodo);
        }

        resultado += '}';
        return resultado;
    }

    traduzirDeclaracaoEnquanto(declaracaoEnquanto: Enquanto): string {
        let resultado = 'while (';
        resultado +=
            this.dicionarioConstrutos.get(declaracaoEnquanto.condicao.constructor)(
                declaracaoEnquanto.condicao
            ) + ') ';
        resultado += this.dicionarioDeclaracoes.get(declaracaoEnquanto.corpo.constructor)(
            declaracaoEnquanto.corpo
        );
        return resultado;
    }

    logicaComumCaminhosEscolha(caminho: CaminhoEscolha): string {
        let resultado = '';
        this.indentacao += 4;
        resultado += ' '.repeat(this.indentacao);

        if (caminho.condicoes && caminho.condicoes.length > 0) {
            for (let condicao of caminho.condicoes) {
                resultado +=
                    'case ' +
                    this.dicionarioConstrutos.get(condicao.constructor)(condicao) +
                    ':\n';
                resultado += ' '.repeat(this.indentacao);
            }
        } else {
            resultado += 'default:\n';
            resultado += ' '.repeat(this.indentacao);
        }

        for (let declaracao of caminho.declaracoes) {
            resultado += ' '.repeat(this.indentacao + 4);
            switch (declaracao.constructor) {
                case Retorna:
                    const declaracaoRetorna = declaracao as Retorna;
                    resultado += declaracaoRetorna.valor
                        ? 'return ' +
                          this.dicionarioConstrutos.get(declaracaoRetorna.valor.constructor)(
                              declaracaoRetorna.valor
                          ) +
                          '\n'
                        : 'return\n';
                    break;
                default:
                    resultado +=
                        this.dicionarioDeclaracoes.get(declaracao.constructor)(declaracao) + '\n';
                    break;
            }
        }

        resultado += ' '.repeat(this.indentacao + 4);
        resultado += 'break' + '\n';

        this.indentacao -= 4;
        return resultado;
    }

    traduzirDeclaracaoEscolha(declaracaoEscolha: Escolha): string {
        let resultado = 'switch (';
        resultado +=
            this.dicionarioConstrutos.get(declaracaoEscolha.identificadorOuLiteral.constructor)(
                declaracaoEscolha.identificadorOuLiteral
            ) + ') {\n';

        for (let caminho of declaracaoEscolha.caminhos) {
            resultado += this.logicaComumCaminhosEscolha(caminho);
        }

        if (declaracaoEscolha.caminhoPadrao) {
            // `logicaComumCaminhosEscolha` já escreve `default:` para caminhos sem condições.
            resultado += this.logicaComumCaminhosEscolha(declaracaoEscolha.caminhoPadrao);
        }

        resultado += '}\n';
        return resultado;
    }

    traduzirDeclaracaoEscreva(declaracaoEscreva: Escreva): string {
        let resultado = 'console.log(';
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

    traduzirDeclaracaoFazer(declaracaoFazer: Fazer): string {
        let resultado = 'do ';
        resultado += this.dicionarioDeclaracoes.get(declaracaoFazer.caminhoFazer.constructor)(
            declaracaoFazer.caminhoFazer
        );
        resultado +=
            'while (' +
            this.dicionarioConstrutos.get(declaracaoFazer.condicaoEnquanto.constructor)(
                declaracaoFazer.condicaoEnquanto
            ) +
            ') ';
        return resultado;
    }

    traduzirDeclaracaoFuncao(declaracaoFuncao: FuncaoDeclaracao): string {
        let resultado = 'function ';
        resultado += declaracaoFuncao.simbolo.lexema + ' (';

        for (const parametro of declaracaoFuncao.funcao.parametros) {
            resultado += parametro.nome.lexema + ', ';
        }

        if (declaracaoFuncao.funcao.parametros.length > 0) {
            resultado = resultado.slice(0, -2);
        }

        resultado += ') ';

        resultado += this.logicaComumBlocoEscopo(declaracaoFuncao.funcao.corpo);
        return resultado;
    }

    traduzirDeclaracaoImportar(declaracaoImportar: Importar) {
        return `'importar() não é suportado por este padrão de JavaScript'`;
    }

    traduzirExpressaoLeia(declaracaoLeia: Leia) {
        return `'leia() não é suportado por este padrão de JavaScript.'`;
    }

    traduzirDeclaracaoParaCada(declaracaoParaCada: ParaCada): string {
        const variavelIteracao = this.dicionarioConstrutos.get(declaracaoParaCada.variavelIteracao.constructor)(declaracaoParaCada.variavelIteracao);
        let resultado = `for (let ${variavelIteracao} of `;
        resultado +=
            this.dicionarioConstrutos.get(declaracaoParaCada.vetorOuDicionario.constructor)(
                declaracaoParaCada.vetorOuDicionario
            ) + ') ';

        resultado += this.dicionarioDeclaracoes.get(declaracaoParaCada.corpo.constructor)(
            declaracaoParaCada.corpo
        );
        return resultado;
    }

    traduzirDeclaracaoPara(declaracaoPara: Para): string {
        let resultado = 'for (';
        if (Array.isArray(declaracaoPara.inicializador)) {
            resultado +=
                this.dicionarioDeclaracoes.get(declaracaoPara.inicializador[0].constructor)(
                    declaracaoPara.inicializador[0],
                    false
                ) + '; ';
        } else {
            resultado +=
                this.dicionarioDeclaracoes.get(declaracaoPara.inicializador.constructor)(
                    declaracaoPara.inicializador,
                    false
                ) + '; ';
        }

        resultado +=
            this.dicionarioConstrutos.get(declaracaoPara.condicao.constructor)(
                declaracaoPara.condicao
            ) + '; ';
        resultado +=
            this.dicionarioConstrutos.get(declaracaoPara.incrementar.constructor)(
                declaracaoPara.incrementar
            ) + ') ';

        resultado += this.dicionarioDeclaracoes.get(declaracaoPara.corpo.constructor)(
            declaracaoPara.corpo
        );
        return resultado;
    }

    traduzirDeclaracaoRetorna(declaracaoRetorna: Retorna): string {
        let resultado = 'return ';
        const construtor = declaracaoRetorna.valor.constructor;
        return (resultado += this.dicionarioConstrutos.get(construtor)(declaracaoRetorna?.valor));
    }

    traduzirDeclaracaoSe(declaracaoSe: Se): string {
        let resultado = 'if (';

        const condicao = this.dicionarioConstrutos.get(declaracaoSe.condicao.constructor)(
            declaracaoSe.condicao
        );

        resultado += condicao;

        resultado += ')';
        resultado += this.dicionarioDeclaracoes.get(declaracaoSe.caminhoEntao.constructor)(
            declaracaoSe.caminhoEntao
        );

        if (declaracaoSe.caminhoSenao != null) {
            // Se o caminho senão for outro `Se`, a tradução recursiva produz `else if (...)`.
            resultado += ' '.repeat(this.indentacao);
            resultado += 'else ';
            resultado += this.dicionarioDeclaracoes.get(declaracaoSe.caminhoSenao.constructor)(
                declaracaoSe.caminhoSenao
            );
        }

        return resultado;
    }

    traduzirDeclaracaoTente(declaracaoTente: Tente): string {
        let resultado = 'try {\n';
        this.indentacao += 4;
        resultado += ' '.repeat(this.indentacao);

        for (let condicao of declaracaoTente.caminhoTente) {
            resultado += this.dicionarioDeclaracoes.get(condicao.constructor)(condicao) + '\n';
            resultado += ' '.repeat(this.indentacao);
        }
        resultado += '}';

        if (declaracaoTente.caminhoPegue.length > 0) {
            resultado += '\ncatch {\n';
            resultado += ' '.repeat(this.indentacao);
            for (const bloco of declaracaoTente.caminhoPegue) {
                for (let declaracao of bloco.corpo) {
                    resultado +=
                        this.dicionarioDeclaracoes.get(declaracao.constructor)(declaracao) + '\n';
                }
            }

            resultado += ' '.repeat(this.indentacao);
            resultado += '}';
        }
        if (declaracaoTente.caminhoFinalmente !== null) {
            resultado += '\nfinally {\n';
            for (let finalmente of declaracaoTente.caminhoFinalmente) {
                resultado +=
                    this.dicionarioDeclaracoes.get(finalmente.constructor)(finalmente) + '\n';
            }
            resultado += ' '.repeat(this.indentacao);
            resultado += '}';
        }

        return resultado;
    }

    traduzirDeclaracaoConst(declaracaoConst: Const): string {
        let resultado = 'const ';
        resultado += declaracaoConst.simbolo.lexema;
        if (!declaracaoConst?.inicializador) resultado += ';';
        else {
            resultado += ' = ';
            if (this.dicionarioConstrutos.get(declaracaoConst.inicializador.constructor)) {
                resultado += this.dicionarioConstrutos.get(declaracaoConst.inicializador.constructor)(declaracaoConst.inicializador);
            } else {
                resultado += this.dicionarioDeclaracoes.get(declaracaoConst.inicializador.constructor)(declaracaoConst.inicializador);
            }
            resultado += ';';
        }
        return resultado;
    }

    traduzirDeclaracaoVar(declaracaoVar: Var, adicionarPontoEVirgula: boolean = true): string {
        let resultado = 'let ';
        resultado += declaracaoVar.simbolo.lexema;
        if (!declaracaoVar?.inicializador && adicionarPontoEVirgula) resultado += ';';
        else {
            resultado += ' = ';

            resultado += this.dicionarioConstrutos.get(declaracaoVar.inicializador.constructor)(
                declaracaoVar.inicializador
            );

            if (adicionarPontoEVirgula) resultado += ';';
        }

        return resultado;
    }

    traduzirFuncaoAnonimaParaLambda(argumento: ConstrutoInterface): string {
        if (argumento instanceof FuncaoConstruto) {
            const params = argumento.parametros.map((p) => p.nome.lexema).join(', ');

            // Retorno de um valor → retorno conciso
            if (argumento.corpo.length === 1 && argumento.corpo[0] instanceof Retorna) {
                const retorna = argumento.corpo[0] as Retorna;
                const expr = this.dicionarioConstrutos.get(retorna.valor.constructor)(
                    retorna.valor
                );
                return `(${params}) => ${expr}`;
            }

            // O JavaScript não tem suporte nativo para blocos de função anônimos, então usamos uma função de seta com corpo de bloco.
            return `(${params}) => ${this.logicaComumBlocoEscopo(argumento.corpo)}`;
        }

        if (argumento instanceof Variavel) {
            return argumento.simbolo.lexema;
        }

        if (
            argumento instanceof ReferenciaFuncao ||
            argumento instanceof ArgumentoReferenciaFuncao
        ) {
            return argumento.simboloFuncao.lexema;
        }

        return this.dicionarioConstrutos.get(argumento.constructor)?.(argumento) ?? '';
    }

    traduzirExpressaoAcessoMetodoVetor(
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

        const textoArgumentos = argumentosResolvidos.join(', ');

        switch (nomeMetodo) {
            case 'adicionar':
            case 'empilhar':
                return `${objetoResolvido}.push(${textoArgumentos})`;
            case 'concatenar':
                return `${objetoResolvido}.concat(${argumentosResolvidos[0]})`;
            case 'encaixar':
                return `${objetoResolvido}.splice(${textoArgumentos})`;
            case 'fatiar':
                return `${objetoResolvido}.slice(${textoArgumentos})`;
            case 'filtrarPor':
                return `${objetoResolvido}.filter(${this.traduzirFuncaoAnonimaParaLambda(argumentos[0])})`;
            case 'inclui':
                return `${objetoResolvido}.includes(${argumentosResolvidos[0]})`;
            case 'inverter':
                return `${objetoResolvido}.toReversed()`;
            case 'juntar':
                return argumentosResolvidos.length > 0
                    ? `${objetoResolvido}.join(${argumentosResolvidos[0]})`
                    : `${objetoResolvido}.join()`;
            case 'mapear':
                return `${objetoResolvido}.map(${this.traduzirFuncaoAnonimaParaLambda(argumentos[0])})`;
            case 'ordenar':
                return argumentosResolvidos.length > 0
                    ? `${objetoResolvido}.sort(${argumentosResolvidos[0]})`
                    : `${objetoResolvido}.sort()`;
            case 'remover':
                return `${objetoResolvido}.splice(${objetoResolvido}.indexOf(${argumentosResolvidos[0]}), 1)`;
            case 'removerPrimeiro':
                return `${objetoResolvido}.shift()`;
            case 'removerUltimo':
                return `${objetoResolvido}.pop()`;
            case 'somar':
                return `${objetoResolvido}.reduce((acumulador, valorAtual) => acumulador + valorAtual, 0)`;
            case 'tamanho':
                return `${objetoResolvido}.length`;
        }
    }

    traduzirExpressaoAcessoMetodo(acessoMetodo: AcessoMetodo, argumentos: ConstrutoInterface[]): string {
        switch (acessoMetodo.objeto.constructor) {
            case Isto:
                return `this.${acessoMetodo.nomeMetodo}`;
            case Variavel:
                let objetoVariavel = acessoMetodo.objeto as Variavel;
                return this.traduzirFuncaoOuMetodo(
                    acessoMetodo.nomeMetodo,
                    objetoVariavel.simbolo.lexema,
                    argumentos
                );
            case Vetor:
                return this.traduzirExpressaoAcessoMetodoVetor(
                    acessoMetodo.objeto,
                    acessoMetodo.nomeMetodo,
                    argumentos
                );
            default:
                const objetoResolvido = this.dicionarioConstrutos.get(acessoMetodo.objeto.constructor)(acessoMetodo.objeto);
                return `${objetoResolvido}.${acessoMetodo.nomeMetodo}`;
        }
    }

    traduzirExpressaoAcessoMetodoOuPropriedade(
        acessoMetodo: AcessoMetodoOuPropriedade,
        argumentos?: ConstrutoInterface[]
    ): string {
        if (acessoMetodo.objeto instanceof Variavel) {
            let objetoVariavel = acessoMetodo.objeto as Variavel;

            // Quando `argumentos` não é passado, não estamos dentro de uma
            // `Chamada` (ex: `obj.metodo()`), e sim um simples acesso de
            // propriedade (ex: `obj.propriedade`), então não deve ser
            // traduzido como chamada de método.
            if (!argumentos) {
                return `${objetoVariavel.simbolo.lexema}.${acessoMetodo.simbolo.lexema}`;
            }

            return `${this.traduzirFuncaoOuMetodo(acessoMetodo.simbolo.lexema, objetoVariavel.simbolo.lexema, argumentos)}`;
        }

        return `this.${acessoMetodo.simbolo.lexema}`;
    }

    traduzirExpressaoAcessoPropriedade(
        acessoMetodo: AcessoPropriedade,
        argumentos: ConstrutoInterface[]
    ): string {
        if (acessoMetodo.objeto instanceof Variavel) {
            let objetoVariavel = acessoMetodo.objeto as Variavel;
            return `${this.traduzirFuncaoOuMetodo(objetoVariavel.simbolo.lexema, acessoMetodo.nomePropriedade, argumentos)}`;
        }

        return `this.${acessoMetodo.nomePropriedade}`;
    }

    traduzirFuncaoConstruto(funcaoConstruto: FuncaoConstruto): string {
        let resultado = 'function(';
        for (const parametro of funcaoConstruto.parametros) {
            resultado += parametro.nome.lexema + ', ';
        }

        if (funcaoConstruto.parametros.length > 0) {
            resultado = resultado.slice(0, -2);
        }

        resultado += ') ';

        resultado += this.logicaComumBlocoEscopo(funcaoConstruto.corpo);
        return resultado;
    }

    traduzirExpressaoLogica(logico: Logico): string {
        let direita = this.dicionarioConstrutos.get(logico.direita.constructor)(logico.direita);
        let operador = this.traduzirSimboloOperador(logico.operador);
        let esquerda = this.dicionarioConstrutos.get(logico.esquerda.constructor)(logico.esquerda);

        return `${direita} ${operador} ${esquerda}`;
    }

    traduzirExpressaoAtribuicaoPorIndice(AtribuicaoPorIndice: AtribuicaoPorIndice): string {
        let resultado = '';

        resultado += (AtribuicaoPorIndice.objeto as Variavel).simbolo.lexema + '[';
        resultado +=
            this.dicionarioConstrutos.get(AtribuicaoPorIndice.indice.constructor)(
                AtribuicaoPorIndice.indice
            ) + ']';
        resultado += ' = ';

        if (AtribuicaoPorIndice.valor instanceof Variavel) {
            resultado += AtribuicaoPorIndice.valor.simbolo.lexema;
        } else {
            resultado += this.dicionarioConstrutos.get(AtribuicaoPorIndice.valor.constructor)(
                AtribuicaoPorIndice.valor
            );
        }

        return resultado;
    }

    traduzirExpressaoAcessoIndiceVariavel(acessoIndiceVariavel: AcessoIndiceVariavel): string {
        let resultado = '';

        resultado += this.dicionarioConstrutos.get(acessoIndiceVariavel.entidadeChamada.constructor)(acessoIndiceVariavel.entidadeChamada);
        resultado += `[${this.dicionarioConstrutos.get(acessoIndiceVariavel.indice.constructor)(
            acessoIndiceVariavel.indice
        )}]`;

        return resultado;
    }

    traduzirExpressaoArgumentoReferenciaFuncao(
        argumentoReferenciaFuncao: ArgumentoReferenciaFuncao,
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

        return `${argumentoReferenciaFuncao.simboloFuncao.lexema}(${textoArgumentos})`;
    }

    traduzirExpressaoImportar(_: ImportarComoConstruto) {
        return `'importar() não é suportado por este padrão de JavaScript'`;
    }

    traduzirExpressaoReferenciaFuncao(
        referenciaFuncao: ReferenciaFuncao,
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

        return `${referenciaFuncao.simboloFuncao.lexema}(${textoArgumentos})`;
    }

    traduzirConstrutoSeparador(separador: Separador): string {
        return `${separador.conteudo} `;
    }

    traduzirConstrutoSeTernario(seTernario: SeTernario): string {
        let resultado = '';
        resultado += this.dicionarioConstrutos.get(seTernario.condicao.constructor)(
            seTernario.condicao
        );
        resultado += ' ? ';
        resultado += this.dicionarioConstrutos.get(seTernario.expressaoSe.constructor)(
            seTernario.expressaoSe
        );
        resultado += ' : ';
        resultado += this.dicionarioConstrutos.get(seTernario.expressaoSenao.constructor)(
            seTernario.expressaoSenao
        );

        return resultado;
    }

    traduzirConstrutoTipoDe(tipoDe: TipoDe): string {
        let resultado = 'typeof ';

        if (!tipoDe.valor)
            resultado += tipoDe.valor; // Qual o sentido disso?
        else if (typeof tipoDe.valor === 'string') resultado += `'${tipoDe.valor}'`;
        else if (typeof tipoDe.valor === 'number') resultado += tipoDe.valor;
        else {
            // Talvez isso seja uma péssima ideia.
            // Pensar em algo melhor.
            let alvoTipoDe = String(
                this.dicionarioConstrutos.get(tipoDe.valor.constructor)(tipoDe.valor)
            );
            if (alvoTipoDe.startsWith('new')) {
                alvoTipoDe = alvoTipoDe.slice(4, -2);
            }

            resultado += `${alvoTipoDe}`;
        }

        return resultado;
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

    traduzirConstrutoUnario(unario: Unario): string {
        let resultado = '';
        if (
            [tiposDeSimbolos.INCREMENTAR, tiposDeSimbolos.DECREMENTAR].includes(
                unario.operador.tipo
            )
        ) {
            resultado += unario.operando.valor ?? (unario.operando as any).simbolo.lexema;
            resultado += unario.operador.tipo === tiposDeSimbolos.INCREMENTAR ? '++' : '--';
        } else {
            resultado += this.traduzirSimboloOperador(unario.operador);
            resultado += unario.operando.valor ?? (unario.operando as any).simbolo.lexema;
        }
        return resultado;
    }

    traduzirDeclaracaoFalhar(falhar: Falhar) {
        const explicacao = this.dicionarioConstrutos.get(falhar.explicacao.constructor)(
            falhar.explicacao
        );
        return `throw ${explicacao}`;
    }

    dicionarioConstrutos = new Map<unknown, (...argumentos: any[]) => any>([
        [AcessoIndiceVariavel, this.traduzirExpressaoAcessoIndiceVariavel.bind(this)],
        [AcessoMetodo, this.traduzirExpressaoAcessoMetodo.bind(this)],
        [AcessoMetodoOuPropriedade, this.traduzirExpressaoAcessoMetodoOuPropriedade.bind(this)],
        [AcessoPropriedade, this.traduzirExpressaoAcessoPropriedade.bind(this)],
        [Agrupamento, this.traduzirConstrutoAgrupamento.bind(this)],
        [ArgumentoReferenciaFuncao, this.traduzirExpressaoArgumentoReferenciaFuncao.bind(this)],
        [AtribuicaoPorIndice, this.traduzirExpressaoAtribuicaoPorIndice.bind(this)],
        [AtribuicaoMultipla, this.traduzirConstrutoAtribuicaoMultipla.bind(this)],
        [Atribuir, this.traduzirConstrutoAtribuir.bind(this)],
        [Binario, this.traduzirConstrutoBinario.bind(this)],
        [ComentarioComoConstruto, this.traduzirDeclaracaoComentario.bind(this)],
        [Chamada, this.traduzirConstrutoChamada.bind(this)],
        [DefinirValor, this.traduzirConstrutoDefinirValor.bind(this)],
        [Dicionario, this.traduzirConstrutoDicionario.bind(this)],
        [FuncaoConstruto, this.traduzirFuncaoConstruto.bind(this)],
        [ImportarComoConstruto, this.traduzirExpressaoImportar.bind(this)],
        [Isto, () => 'this'],
        [Leia, this.traduzirExpressaoLeia.bind(this)],
        [Literal, this.traduzirConstrutoLiteral.bind(this)],
        [Logico, this.traduzirExpressaoLogica.bind(this)],
        [ReferenciaFuncao, this.traduzirExpressaoReferenciaFuncao.bind(this)],
        [Separador, this.traduzirConstrutoSeparador.bind(this)],
        [SeTernario, this.traduzirConstrutoSeTernario.bind(this)],
        [TipoDe, this.traduzirConstrutoTipoDe.bind(this)],
        [Unario, this.traduzirConstrutoUnario.bind(this)],
        [Variavel, this.traduzirConstrutoVariavel.bind(this)],
        [Vetor, this.traduzirConstrutoVetor.bind(this)],
    ]);

    dicionarioDeclaracoes = new Map<unknown, (...argumentos: any[]) => any>([
        [Bloco, this.traduzirDeclaracaoBloco.bind(this)],
        [Classe, this.traduzirDeclaracaoClasse.bind(this)],
        [Const, this.traduzirDeclaracaoConst.bind(this)],
        [Comentario, this.traduzirDeclaracaoComentario.bind(this)],
        [Continua, () => 'continue'],
        [Enquanto, this.traduzirDeclaracaoEnquanto.bind(this)],
        [Escolha, this.traduzirDeclaracaoEscolha.bind(this)],
        [Escreva, this.traduzirDeclaracaoEscreva.bind(this)],
        [Expressao, this.traduzirDeclaracaoExpressao.bind(this)],
        [Fazer, this.traduzirDeclaracaoFazer.bind(this)],
        [Falhar, this.traduzirDeclaracaoFalhar.bind(this)],
        [FuncaoDeclaracao, this.traduzirDeclaracaoFuncao.bind(this)],
        [Importar, this.traduzirDeclaracaoImportar.bind(this)],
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
        this.usaFuncaoResto = false;

        this.declaracoesDeClasses = declaracoes.filter(
            (declaracao) => declaracao instanceof Classe
        ) as Classe[];

        for (const declaracao of declaracoes) {
            resultado += `${this.dicionarioDeclaracoes.get(declaracao.constructor)(declaracao)} \n`;
        }

        return this.usaFuncaoResto ? FUNCAO_RESTO + resultado : resultado;
    }
}
