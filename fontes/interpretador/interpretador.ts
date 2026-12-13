import { resolverIndiceEscritaVetor } from './indices-vetor';
import { ehTipoEscalarNaoAnulavel, tiposCompativeis, valorPadraoParaTipo } from './conversao-tipos';
import { construtosDaTupla, ehTupla, elementosDaTupla, posicaoElementoNomeadoTupla } from './tuplas';
import { ehDicionario, elementosDoPar, paresDoDicionario } from './pares-dicionario';
import {
    AcessoIndiceVariavel,
    AcessoIntervaloVariavel,
    AcessoMetodo,
    AcessoMetodoOuPropriedade,
    AcessoPropriedade,
    Agrupamento,
    AtribuicaoPorIndice,
    Atribuir,
    Binario,
    Chamada,
    ComentarioComoConstruto,
    DefinirValor,
    Dicionario,
    Dupla,
    EnquantoComoConstruto,
    FazerComoConstruto,
    ListaCompreensao,
    Leia,
    Literal,
    ParaCadaComoConstruto,
    ParaComoConstruto,
    Separador,
    Super,
    TipoDe,
    Unario,
    Variavel,
    Vetor,
    ImportarComoConstruto,
    Elvis,
    SeTernario,
    Tupla,
    TuplaN,
    AjudaComoConstruto,
} from '../construtos';
import {
    DeleguaFuncao,
    DeleguaModulo,
    DescritorTipoClasse,
    FuncaoPadrao,
    MetodoPrimitiva,
    ObjetoDeleguaClasse,
    ObjetoPadrao,
    Caractere,
    caractereParaTexto,
    OBJETO_BASE,
    ReferenciaMontao,
    SuperProxy,
} from './estruturas';
import {
    ConstrutoInterface,
    ResultadoParcialInterpretadorInterface,
    RetornoInterpretadorInterface,
    SimboloInterface,
    VariavelInterface,
    VisitanteDeleguaInterface,
} from '../interfaces';
import { InterpretadorBase } from './interpretador-base';
import { inferirTipoVariavel } from '../inferenciador';
import { ErroEmTempoDeExecucao } from '../excecoes';
import { encadear } from './encadear';
import {
    Ajuda,
    Classe,
    Const,
    ConstMultiplo,
    Declaracao,
    Enquanto,
    Escreva,
    Fazer,
    FuncaoDeclaracao,
    Importar,
    InterfaceDeclaracao,
    Para,
    ParaCada,
    Retorna,
    TendoComo,
    Var,
    VarMultiplo,
} from '../declaracoes';
import { ContinuarQuebra, obterQuebra, Quebra, RetornoQuebra, SustarQuebra } from '../quebras';
import { Montao } from './montao';
import {
    EnquantoInterface,
    FazerInterface,
    ParaCadaInterface,
    ParaInterface,
} from '../interfaces/delegua';

import {
    carregarBibliotecasGlobais,
    pontoEntradaAjuda,
    visitarExpressaoAcessoIntervaloVariavel,
} from './comum';
import { construirModuloDeTestes } from '../bibliotecas/testes/modulo-testes';
import { RegistroTestes } from '../bibliotecas/testes/registro-testes';

import primitivasDicionario from '../bibliotecas/primitivas-dicionario';
import primitivasNumero from '../bibliotecas/primitivas-numero';
import primitivasTexto from '../bibliotecas/primitivas-texto';
import primitivasVetor from '../bibliotecas/primitivas-vetor';
import primitivasTupla from '../bibliotecas/primitivas-tupla';

import tipoDeDadosPrimitivos from '../tipos-de-dados/primitivos';
import tipoDeDadosDelegua from '../tipos-de-dados/delegua';
import tiposDeSimbolos from '../tipos-de-simbolos/delegua';
import { ArgumentoInterface } from './argumento-interface';

/**
 * O interpretador de Delégua, usado também por Pituguês usando herança.
 * @see InterpretadorPitugues
 */
export class Interpretador extends InterpretadorBase implements VisitanteDeleguaInterface {
    montao: Montao;
    acumularRetornos = false;
    registroTestes: RegistroTestes = new RegistroTestes();

    /**
     * Aspas usadas na escrita de textos dentro de vetores. Delégua usa aspas
     * duplas, como em tuplas e dicionários (issue #1533). Dialetos que seguem
     * a escrita do Python (Pituguês) usam aspas simples.
     */
    protected delimitadorTextoEmVetor: string = '"';

    constructor(
        diretorioBase: string,
        performance = false,
        funcaoDeRetorno: Function | undefined = undefined,
        funcaoDeRetornoMesmaLinha: Function | undefined = undefined
    ) {
        super(diretorioBase, performance, funcaoDeRetorno, funcaoDeRetornoMesmaLinha);
        this.montao = new Montao();
        this.pontoInicializacaoBibliotecasGlobais();
    }

    /**
     * Cada dialeto que deriva deste interpretador conhece este ponto de inicialização.
     * A partir daqui, cada dialeto pode carregar as bibliotecas globais específicas do seu dialeto.
     */
    protected pontoInicializacaoBibliotecasGlobais() {
        carregarBibliotecasGlobais(this.pilhaEscoposExecucao);
    }

    protected override atribuirVariavel(
        alvoVariavel: Variavel,
        valorResolvido: any,
        indice: any
    ): void {
        const variavelResolvida = this.pilhaEscoposExecucao.obterValorVariavel(
            alvoVariavel.simbolo
        );

        // Sem índice, a variável recebe um novo valor por inteiro.
        if (indice === null || indice === undefined) {
            super.atribuirVariavel(alvoVariavel, valorResolvido, indice);
            return;
        }

        const ehReferenciaMontao = variavelResolvida.valor instanceof ReferenciaMontao;
        const conteiner = ehReferenciaMontao
            ? this.montao.obterReferencia(
                  this.hashArquivoDeclaracaoAtual,
                  this.linhaDeclaracaoAtual,
                  variavelResolvida.valor.endereco
              )
            : variavelResolvida.valor;

        // Vetores: mesmas regras da leitura, inclusive índices negativos em
        // atribuições compostas como `v[-1] += 5` (issue #1502).
        let indiceEscrita = indice;
        if (Array.isArray(conteiner)) {
            const indiceResolvido = resolverIndiceEscritaVetor(conteiner.length, indice);
            if (typeof indiceResolvido === 'string') {
                throw new ErroEmTempoDeExecucao(alvoVariavel.simbolo, indiceResolvido, alvoVariavel.linha);
            }

            indiceEscrita = indiceResolvido;
        }

        if (ehReferenciaMontao) {
            conteiner[indiceEscrita] = valorResolvido;
        } else {
            super.atribuirVariavel(alvoVariavel, valorResolvido, indiceEscrita);
        }
    }

    protected override async avaliarArgumentosEscreva(argumentos: ConstrutoInterface[]): Promise<string> {
        if (this.constructor !== Interpretador) {
            return await super.avaliarArgumentosEscreva(argumentos);
        }

        const textos: string[] = [];

        for (const argumento of argumentos) {
            let resultadoAvaliacao = await this.avaliar(argumento);
            if (
                resultadoAvaliacao &&
                resultadoAvaliacao.hasOwnProperty &&
                resultadoAvaliacao.hasOwnProperty('valorRetornado')
            ) {
                resultadoAvaliacao = resultadoAvaliacao.valorRetornado;
            }

            if (argumento instanceof Atribuir || argumento instanceof AtribuicaoPorIndice) {
                textos.push(argumento.paraTexto());
                continue;
            }

            // Objetos de classes são escritos pelo `paraTexto()` da classe, se
            // existir (issue #1509).
            const valor = this.resolverValor(resultadoAvaliacao);
            textos.push(await this.paraTextoComMetodoDeClasse(valor));
        }

        // Os argumentos são separados por um espaço. Espaços no fim do
        // último argumento são preservados (issue #1509).
        return textos.join(' ');
    }

    protected resolverReferenciaMontao(referenciaMontao: ReferenciaMontao) {
        const valorMontao = this.montao.obterReferencia(
            this.hashArquivoDeclaracaoAtual,
            this.linhaDeclaracaoAtual,
            referenciaMontao.endereco
        );

        return valorMontao;
    }

    override resolverValor(objeto: any, referencia: boolean = false): any {
        if (objeto === null || objeto === undefined) {
            return objeto;
        }

        if (Array.isArray(objeto)) {
            return objeto;
        }

        if (objeto instanceof ReferenciaMontao) {
            return this.resolverReferenciaMontao(objeto);
        }

        if (objeto instanceof RetornoQuebra) {
            return this.resolverValor(objeto.valor);
        }

        if (objeto.hasOwnProperty) {
            if (objeto.hasOwnProperty('valorRetornado')) {
                return this.resolverValor(objeto.valorRetornado);
            }

            if (objeto.hasOwnProperty('valor')) {
                if (Array.isArray(objeto.valor)) {
                    return this.resolverValor(objeto.valor);
                }

                if (objeto.valor instanceof ReferenciaMontao) {
                    return this.resolverReferenciaMontao(objeto.valor);
                }

                return objeto.valor;
            }
        }

        return objeto;
    }

    /**
     * Escreve uma tupla, qualquer que seja sua espécie (`TuplaN`, `Dupla`,
     * `Trio` etc.). Textos são escritos entre aspas, como em `("a", 1)` (issue #1509).
     * @param {Tupla} tupla A tupla.
     * @param {Set<unknown>} visitados Estruturas já em escrita, para a guarda de recursão.
     * @returns {string} A tupla como texto.
     */
    private paraTextoTupla(tupla: Tupla, visitados: Set<unknown>): string {
        const elementosTexto = elementosDaTupla(tupla).map((elemento) =>
            typeof elemento === 'string'
                ? `"${elemento}"`
                : elemento instanceof Caractere
                  ? `'${elemento.conteudo}'`
                  : this.paraTexto(elemento, visitados)
        );
        return `(${elementosTexto.join(', ')})`;
    }

    /**
     * Formata um dicionário com espaço após `:` e `,`, coerente com vetores e
     * tuplas (issue #1557), mantendo tuplas em sua forma de escrita `(1, 2)`.
     * @param {Record<string, unknown>} objeto O dicionário.
     * @param {Set<unknown>} visitados Estruturas já em escrita, para a guarda de recursão.
     * @returns {string} O dicionário como texto.
     */
    protected override paraTextoDicionario(
        objeto: Record<string, unknown>,
        visitados: Set<unknown> = new Set()
    ): string {
        if (visitados.has(objeto)) {
            return '{...}';
        }
        visitados.add(objeto);

        const entradas: string[] = [];
        for (const propriedade in objeto) {
            let valor: unknown = objeto[propriedade];
            if (valor === undefined) {
                continue;
            }
            if (typeof valor === tipoDeDadosPrimitivos.BOOLEANO) {
                valor = valor ? 'verdadeiro' : 'falso';
            }

            if (
                valor instanceof ReferenciaMontao ||
                (valor !== null &&
                    typeof valor === 'object' &&
                    Object.prototype.hasOwnProperty.call(valor, 'tipo'))
            ) {
                valor = this.resolverValor(valor);
            }

            entradas.push(
                `${JSON.stringify(propriedade)}: ${this.paraTextoValorDicionario(valor, visitados)}`
            );
        }

        visitados.delete(objeto);
        return `{${entradas.join(', ')}}`;
    }

    protected override paraTextoValorDicionario(
        valor: unknown,
        visitados: Set<unknown>
    ): string {
        if (valor === null) {
            return 'null';
        }
        if (ehTupla(valor)) {
            return this.paraTextoTupla(valor, visitados);
        }
        if (valor instanceof Caractere) {
            return JSON.stringify(valor.conteudo);
        }
        if (Array.isArray(valor)) {
            return this.paraTexto(valor, visitados);
        }
        if (typeof valor === 'object') {
            if (typeof (valor as { toJSON?: unknown }).toJSON === 'function') {
                return JSON.stringify(valor);
            }
            return this.paraTextoDicionario(valor as Record<string, unknown>, visitados);
        }
        return JSON.stringify(valor);
    }

    override paraTexto(objeto: any, visitados: Set<any> = new Set()): string {
        if (objeto === null || objeto === undefined) return tipoDeDadosDelegua.NULO;
        if (typeof objeto === tipoDeDadosPrimitivos.BOOLEANO) {
            return objeto ? 'verdadeiro' : 'falso';
        }

        if (objeto instanceof ReferenciaMontao) {
            objeto = this.resolverReferenciaMontao(objeto);
        }

        if (objeto.valor instanceof ObjetoPadrao) return objeto.valor.paraTexto();
        if (objeto instanceof Literal) return objeto.paraTextoSaida();
        if (objeto instanceof Tupla) return this.paraTextoTupla(objeto, visitados);
        if (objeto instanceof Caractere) return objeto.conteudo;
        if (
            objeto instanceof ObjetoDeleguaClasse ||
            objeto instanceof DeleguaFuncao ||
            objeto instanceof DescritorTipoClasse
        )
            return objeto.paraTexto();

        if (objeto instanceof RetornoQuebra) {
            if (typeof objeto.valor === 'boolean') return objeto.valor ? 'verdadeiro' : 'falso';
        }

        if (objeto instanceof MetodoPrimitiva || objeto instanceof FuncaoPadrao) {
            return objeto.paraTexto();
        }

        if (objeto instanceof Date) {
            const formato = Intl.DateTimeFormat('pt', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
            });
            return formato.format(objeto);
        }

        if (Array.isArray(objeto)) {
            // Guarda de recursão: um vetor que se contém (direta ou indiretamente)
            // levaria a uma recursão infinita. Ao encontrar um vetor já presente
            // na pilha de ancestrais sendo processados, imprime um marcador de
            // referência circular em vez de descer novamente nele.
            if (visitados.has(objeto)) {
                return '[...]';
            }
            visitados.add(objeto);

            let retornoVetor: string = '[';
            for (let elemento of objeto) {
                // Resolve referências ao montão antes de processar
                if (elemento instanceof ReferenciaMontao) {
                    elemento = this.resolverValor(elemento);
                }

                if (elemento instanceof Tupla) {
                    retornoVetor += this.paraTextoTupla(elemento, visitados) + ', ';
                    continue;
                }

                // Caracteres dentro de estruturas são escritos entre aspas simples (issue #1537).
                if (elemento instanceof Caractere) {
                    retornoVetor += `'${elemento.conteudo}', `;
                    continue;
                }

                // Se o elemento é um array (incluindo arrays resolvidos de referências),
                // chama paraTexto recursivamente para processá-lo corretamente
                if (Array.isArray(elemento)) {
                    retornoVetor += this.paraTexto(elemento, visitados) + ', ';
                    continue;
                }

                if (
                    elemento instanceof ObjetoDeleguaClasse ||
                    elemento instanceof DeleguaFuncao ||
                    elemento instanceof DescritorTipoClasse ||
                    elemento instanceof MetodoPrimitiva ||
                    elemento instanceof FuncaoPadrao ||
                    elemento instanceof ObjetoPadrao
                ) {
                    retornoVetor += `${elemento.paraTexto()}, `;
                    continue;
                }

                if (typeof elemento === 'object') {
                    retornoVetor +=
                        elemento === null
                            ? 'null, '
                            : `${this.paraTextoDicionario(elemento, visitados)}, `;
                    continue;
                }
                retornoVetor +=
                    typeof elemento === 'string'
                        ? `${this.delimitadorTextoEmVetor}${elemento}${this.delimitadorTextoEmVetor}, `
                        : `${this.paraTexto(elemento, visitados)}, `;
            }

            if (retornoVetor.length > 1) {
                retornoVetor = retornoVetor.slice(0, -2);
            }
            retornoVetor += ']';

            visitados.delete(objeto);

            return retornoVetor;
        }

        if (typeof objeto === tipoDeDadosPrimitivos.OBJETO) {
            return this.paraTextoDicionario(objeto, visitados);
        }

        switch (objeto.constructor) {
            case Object:
                if ('tipo' in objeto) {
                    switch (objeto.tipo) {
                        case 'dicionário':
                            return this.paraTextoDicionario(objeto.valor, visitados);
                        default:
                            return objeto.valor;
                    }
                }
        }

        return objeto.toString();
    }

    override avaliacaoDeclaracaoVarOuConst(
        declaracao: Const | ConstMultiplo | Var | VarMultiplo
    ): any {
        if (declaracao.inicializador == null) {
            if (
                declaracao instanceof Var &&
                declaracao.tipoExplicito &&
                ehTipoEscalarNaoAnulavel(declaracao.tipo)
            ) {
                return valorPadraoParaTipo(declaracao.tipo);
            }
            return null;
        }

        return encadear(this.avaliar(declaracao.inicializador), (valorOuOutraVariavel: any) => {
            if (valorOuOutraVariavel !== null && valorOuOutraVariavel !== undefined) {
                return this.resolverValor(valorOuOutraVariavel);
            }
            return null;
        });
    }

    /**
     * Declaração de ajuda.
     * Neste interpretador básico, a ajuda apenas retorna texto sobre um determinado
     * tópico, ou ainda sobre a ajuda em si.
     * Outros ambientes implementam mecanismos mais sofisticados, como o modo de ajuda.
     * @param declaracao A declaração de ajuda.
     */
    visitarDeclaracaoInterface(_declaracao: InterfaceDeclaracao): Promise<any> {
        // Interfaces não possuem comportamento em tempo de execução.
        return Promise.resolve();
    }

    override async visitarDeclaracaoImportar(declaracao: Importar): Promise<DeleguaModulo> {
        const resultadoCaminho = await this.avaliar(declaracao.caminho);
        const caminho: string = this.resolverValor(resultadoCaminho);

        if (caminho === 'testes') {
            this.registroTestes = new RegistroTestes();
            const modulo = construirModuloDeTestes(this, this.registroTestes);

            if (declaracao.simboloTudo !== null) {
                this.pilhaEscoposExecucao.definirVariavel(
                    (declaracao.simboloTudo as any).lexema,
                    modulo
                );
            } else {
                for (const elemento of declaracao.elementosImportacao) {
                    const componente = modulo.componentes[(elemento as any).lexema];
                    if (componente !== undefined) {
                        this.pilhaEscoposExecucao.definirVariavel(
                            (elemento as any).lexema,
                            componente
                        );
                    }
                }
            }

            return modulo;
        }

        return Promise.reject(
            'Importação de arquivos não suportada neste interpretador. Use delegua-node para importações de arquivos.'
        );
    }

    async visitarDeclaracaoAjuda(declaracao: Ajuda): Promise<any> {
        if (declaracao.funcao && declaracao.elemento) {
            try {
                const resultado = await this.avaliar(declaracao.elemento);
                const valorAvaliado = this.resolverValor(resultado);
                if (
                    typeof valorAvaliado === 'string' ||
                    valorAvaliado instanceof DeleguaFuncao ||
                    valorAvaliado instanceof ObjetoDeleguaClasse ||
                    valorAvaliado instanceof DescritorTipoClasse
                ) {
                    return Promise.resolve(pontoEntradaAjuda(declaracao.funcao, valorAvaliado));
                }
            } catch {
                // Se a avaliação falhar, usa o comportamento padrão
            }
        }
        return Promise.resolve(pontoEntradaAjuda(declaracao.funcao, declaracao.elemento));
    }

    private criarSimboloDecorador(
        lexema: string,
        linha: number,
        hashArquivo: number
    ): SimboloInterface {
        return {
            lexema,
            tipo: 'IDENTIFICADOR',
            literal: null,
            linha,
            hashArquivo,
        };
    }

    protected async resolverFuncaoDecoradora(
        nomeDecorador: string,
        linha: number,
        hashArquivo: number
    ): Promise<DeleguaFuncao> {
        const partesNome = nomeDecorador.split('.');

        if (partesNome.length === 1) {
            const variavelDecoradora =
                this.pilhaEscoposExecucao.obterVariavelPorNome(nomeDecorador);
            return variavelDecoradora.valor as DeleguaFuncao;
        }

        let expressaoDecoradora: ConstrutoInterface = new Variavel(
            hashArquivo,
            this.criarSimboloDecorador(partesNome[0], linha, hashArquivo)
        );

        for (const parteNome of partesNome.slice(1)) {
            expressaoDecoradora = new AcessoMetodoOuPropriedade(
                hashArquivo,
                expressaoDecoradora,
                this.criarSimboloDecorador(parteNome, linha, hashArquivo)
            );
        }

        return this.resolverValor(await this.avaliar(expressaoDecoradora), true) as DeleguaFuncao;
    }

    override async visitarDeclaracaoDefinicaoFuncao(
        declaracao: FuncaoDeclaracao
    ): Promise<any> {
        let funcao: any = new DeleguaFuncao(
            declaracao.simbolo.lexema,
            declaracao.funcao
        ).capturarEscopo(this.pilhaEscoposExecucao);
        funcao.documentacao = declaracao.documentacao;

        if (declaracao.decoradores && declaracao.decoradores.length > 0) {
            for (const decorador of [...declaracao.decoradores].reverse()) {
                const nomeDecorador = decorador.nome.slice(1);
                const funcaoDecoradora = await this.resolverFuncaoDecoradora(
                    nomeDecorador,
                    decorador.linha,
                    decorador.hashArquivo
                );
                const argumentosDecorador: ArgumentoInterface[] = [
                    { nome: '', valor: funcao }
                ];

                if (decorador.atributos) {
                    const chaves = Object.keys(decorador.atributos)
                        .map(Number)
                        .sort((a, b) => a - b);

                    for (const chave of chaves) {
                        let valorArg = decorador.atributos[chave];

                        if (typeof valorArg?.aceitar === 'function') {
                            valorArg = await this.avaliar(valorArg);
                        } else if (valorArg?.hasOwnProperty('valor')) {
                            valorArg = this.resolverValor(valorArg);
                        } else {
                            return Promise.reject(
                                new ErroEmTempoDeExecucao(
                                    declaracao.simbolo,
                                    `Não foi possível resolver o argumento do decorador '@${nomeDecorador}'. O tipo de dado ou expressão não é suportado.`
                                )
                            );
                        }

                        argumentosDecorador.push({ nome: '', valor: valorArg });
                    }
                }

                const resultado = await funcaoDecoradora.chamar(
                    this,
                    argumentosDecorador
                );

                funcao = this.resolverValorRecursivo(resultado);
            }
        }

        // TODO: Depreciar essa abordagem a favor do uso por referências?
        this.pilhaEscoposExecucao.definirVariavel(
            declaracao.simbolo.lexema,
            funcao
        );
        this.pilhaEscoposExecucao.registrarReferenciaFuncao(
            declaracao.id,
            funcao
        );

        return Promise.resolve({
            tipo: `função<${funcao.declaracao?.tipo || 'qualquer'}>`,
            tipoExplicito: funcao.declaracao?.tipoExplicito,
            declaracao: funcao,
        });
    }

    protected logicaComumExecucaoEnquanto(
        enquanto: EnquantoInterface,
        acumularRetornos: boolean
    ): any {
        const retornos = [];
        let retornoExecucao: ResultadoParcialInterpretadorInterface | undefined = undefined;
        let iteracoes = 0;

        const finalizarNormal = (): any => {
            if (acumularRetornos) {
                return {
                    valorRetornado: retornos,
                    tipo: 'vetor',
                };
            }
            return retornoExecucao;
        };

        const tratarErro = (erro: any): any => {
            this.registrarErro(erro, enquanto.linha, enquanto.hashArquivo);
            return Promise.reject(erro);
        };

        const proximaIteracao = (): any => {
            // Curto-circuito: espelha `(acumularRetornos || !(...Quebra)) && eVerdadeiro(...)` —
            // se a primeira parte já é falsa, nem avalia a condição do laço.
            if (
                !acumularRetornos &&
                retornoExecucao &&
                retornoExecucao.valorRetornado instanceof Quebra
            ) {
                return finalizarNormal();
            }

            return encadear(this.avaliar(enquanto.condicao), (condicaoBruta: any) => {
                if (!this.eVerdadeiro(condicaoBruta)) {
                    return finalizarNormal();
                }

                const corpoIteracao = (): any =>
                    encadear(this.cederControle(++iteracoes), () =>
                        encadear(this.executar(enquanto.corpo), (resultado: any) => {
                            retornoExecucao = resultado;

                            if (
                                retornoExecucao &&
                                retornoExecucao.valorRetornado instanceof SustarQuebra
                            ) {
                                if (acumularRetornos) {
                                    return {
                                        valorRetornado: retornos,
                                        tipo: 'vetor',
                                    };
                                }
                                return null;
                            }

                            if (
                                retornoExecucao &&
                                retornoExecucao.valorRetornado instanceof ContinuarQuebra
                            ) {
                                retornoExecucao = undefined;
                            }

                            if (acumularRetornos) {
                                retornos.push(this.resolverValor(retornoExecucao));
                            }

                            return proximaIteracao();
                        })
                    );

                try {
                    const resultadoOuPromise = this.funcaoVerificarIteracao
                        ? encadear(this.funcaoVerificarIteracao(), () => corpoIteracao())
                        : corpoIteracao();
                    return resultadoOuPromise instanceof Promise
                        ? resultadoOuPromise.catch(tratarErro)
                        : resultadoOuPromise;
                } catch (erro: any) {
                    return tratarErro(erro);
                }
            });
        };

        return proximaIteracao();
    }

    override visitarDeclaracaoEnquanto(declaracao: Enquanto): any {
        return this.logicaComumExecucaoEnquanto(declaracao, false);
    }

    protected async logicaComumExecucaoFazer(fazer: FazerInterface, acumularRetornos: boolean) {
        const retornos = [];
        let retornoExecucao: ResultadoParcialInterpretadorInterface | undefined = undefined;
        let iteracoes = 0;

        do {
            try {
                if (this.funcaoVerificarIteracao) {
                    await this.funcaoVerificarIteracao();
                }

                await this.cederControle(++iteracoes);
                retornoExecucao = await this.executar(fazer.caminhoFazer);

                if (retornoExecucao && retornoExecucao.valorRetornado instanceof SustarQuebra) {
                    if (acumularRetornos) {
                        return {
                            valorRetornado: retornos,
                            tipo: 'vetor',
                        };
                    }

                    return null;
                }

                if (retornoExecucao && retornoExecucao.valorRetornado instanceof ContinuarQuebra) {
                    retornoExecucao = undefined;
                }

                if (acumularRetornos) {
                    retornos.push(this.resolverValor(retornoExecucao));
                }
            } catch (erro: any) {
                this.registrarErro(erro, fazer.linha, fazer.hashArquivo);
                return Promise.reject(erro);
            }
        } while (
            (acumularRetornos ||
                !(retornoExecucao && retornoExecucao.valorRetornado instanceof Quebra)) &&
            this.eVerdadeiro(await this.avaliar(fazer.condicaoEnquanto))
        );

        if (acumularRetornos) {
            return {
                valorRetornado: retornos,
                tipo: 'vetor',
            };
        }

        // Propaga `retorna` executado dentro do laço para a função que o contém.
        if (retornoExecucao && retornoExecucao.valorRetornado instanceof RetornoQuebra) {
            return retornoExecucao;
        }

        return null;
    }

    override async visitarDeclaracaoFazer(declaracao: Fazer): Promise<any> {
        return this.logicaComumExecucaoFazer(declaracao, false);
    }

    protected logicaComumExecucaoPara(para: ParaInterface, acumularRetornos: boolean): any {
        // Com declaração múltipla, como em `para (var i, j = 0, 10; ...)`,
        // o inicializador é uma lista, e todas as declarações são executadas (issue #1508).
        const declaracoesInicializador = (
            Array.isArray(para.inicializador) ? para.inicializador : [para.inicializador]
        ).filter((declaracao) => declaracao !== null && declaracao !== undefined);

        const retornos = [];
        let retornoExecucao: ResultadoParcialInterpretadorInterface | undefined = undefined;
        let iteracoes = 0;

        const finalizarAcumulado = (): any => ({
            valorRetornado: retornos,
            tipo: 'vetor',
        });

        const proximaIteracao = (): any => {
            if (
                !(
                    acumularRetornos ||
                    !(retornoExecucao && retornoExecucao.valorRetornado instanceof Quebra)
                )
            ) {
                return acumularRetornos ? finalizarAcumulado() : retornoExecucao;
            }

            const continuarAposCondicao = (): any => {
                const corpoIteracao = (): any =>
                    encadear(this.cederControle(++iteracoes), () =>
                        encadear(this.executar(para.corpo), (resultado: any) => {
                            retornoExecucao = resultado;

                            if (
                                retornoExecucao &&
                                retornoExecucao.valorRetornado instanceof SustarQuebra
                            ) {
                                if (acumularRetornos) return finalizarAcumulado();
                                return undefined;
                            }

                            if (
                                retornoExecucao &&
                                retornoExecucao.valorRetornado instanceof ContinuarQuebra
                            ) {
                                retornoExecucao = undefined;
                            }

                            if (acumularRetornos) {
                                retornos.push(this.resolverValor(retornoExecucao));
                            }

                            if (para.incrementar !== null) {
                                return encadear(this.avaliar(para.incrementar), () =>
                                    proximaIteracao()
                                );
                            }

                            return proximaIteracao();
                        })
                    );

                return this.funcaoVerificarIteracao
                    ? encadear(this.funcaoVerificarIteracao(), () => corpoIteracao())
                    : corpoIteracao();
            };

            if (para.condicao !== null) {
                return encadear(this.avaliar(para.condicao), (condicaoBruta: any) => {
                    if (!this.eVerdadeiro(condicaoBruta)) {
                        return acumularRetornos ? finalizarAcumulado() : retornoExecucao;
                    }
                    return continuarAposCondicao();
                });
            }

            return continuarAposCondicao();
        };

        const avaliarInicializadores = (indice: number): ReturnType<typeof proximaIteracao> => {
            if (indice >= declaracoesInicializador.length) {
                return proximaIteracao();
            }

            return encadear(this.avaliar(declaracoesInicializador[indice]), () =>
                avaliarInicializadores(indice + 1)
            );
        };

        if (declaracoesInicializador.length > 0) {
            return avaliarInicializadores(0);
        }

        return proximaIteracao();
    }

    override visitarDeclaracaoPara(declaracao: Para): any {
        return this.logicaComumExecucaoPara(declaracao, false);
    }

    /**
    * Define a variável de iteração de um laço 'para cada' (ou compreensão de lista) SEM coerção de tipo. A iteração sempre preserva o valor original do elemento, independentemente do tipo inferido para a variável.
    */
    private definirVariavelIteracao(
        variavelIteracao: Variavel | Dupla,
        valorElemento: any
    ): void {
        if (variavelIteracao instanceof Variavel) {
            this.pilhaEscoposExecucao.definirVariavel(
                variavelIteracao.simbolo.lexema,
                valorElemento,
                'qualquer'
            );
        } else if (variavelIteracao instanceof Dupla) {
            const nomePrimeiro = (variavelIteracao.primeiro as Literal)?.valor?.toString?.() ?? (variavelIteracao.primeiro as any)?.lexema;
            const nomeSegundo = (variavelIteracao.segundo as Literal)?.valor?.toString?.() ?? (variavelIteracao.segundo as any)?.lexema;
            const [valorPrimeiro, valorSegundo] = elementosDoPar(valorElemento);

            if (nomePrimeiro) {
                this.pilhaEscoposExecucao.definirVariavel(nomePrimeiro, valorPrimeiro, 'qualquer');
            }
            if (nomeSegundo) {
                this.pilhaEscoposExecucao.definirVariavel(nomeSegundo, valorSegundo, 'qualquer');
            }
        }
    }

    protected async logicaComumExecucaoParaCada(
        paraCada: ParaCadaInterface,
        acumularRetornos: boolean
    ): Promise<any> {
        let retornoExecucao: ResultadoParcialInterpretadorInterface | undefined = undefined;
        // Posição atual precisa ser reiniciada, pois pode estar dentro de outro
        // laço de repetição. A exceção é a retomada pelo depurador depois de um
        // ponto de parada dentro do corpo: nesse caso, o laço continua de onde parou.
        if ((paraCada as any).retomarDepuracao === true) {
            (paraCada as any).retomarDepuracao = false;
        } else {
            paraCada.posicaoAtual = 0;
        }
        const vetorOuDicionarioResolvido = await this.avaliar(paraCada.vetorOuDicionario);
        let valorVetorOuDicionarioResolvido: any = this.resolverValor(vetorOuDicionarioResolvido);

        // Se até aqui vetor resolvido é um dicionário, converte dicionário
        // para vetor de pares. A verificação é feita pelo valor, e não pelo tipo
        // inferido pelo avaliador sintático, para que dicionários vindos de
        // funções ou de propriedades também funcionem (issue #1511).
        if (ehDicionario(valorVetorOuDicionarioResolvido)) {
            valorVetorOuDicionarioResolvido = paresDoDicionario(
                valorVetorOuDicionarioResolvido,
                paraCada.hashArquivo,
                paraCada.linha
            );
        }

        // Tuplas são percorridas elemento a elemento (issue #1510).
        if (ehTupla(valorVetorOuDicionarioResolvido)) {
            valorVetorOuDicionarioResolvido = elementosDaTupla(valorVetorOuDicionarioResolvido);
        }

        if (
            paraCada.vetorOuDicionario.tipo === 'texto' ||
            typeof valorVetorOuDicionarioResolvido === 'string'
        ) {
            // Cada elemento de um texto é um caractere (issue #1537).
            valorVetorOuDicionarioResolvido = valorVetorOuDicionarioResolvido
                .split('')
                .map((letra: string) => new Caractere(letra));
        }

        if (!Array.isArray(valorVetorOuDicionarioResolvido)) {
            return Promise.reject(
                "Variável ou literal provida em instrução 'para cada' não é um vetor."
            );
        }

        const retornos = [];
        let iteracoes = 0;
        const escoposAntes = this.pilhaEscoposExecucao.elementos();

        while (
            (acumularRetornos ||
                !obterQuebra(retornoExecucao)) &&
            paraCada.posicaoAtual < valorVetorOuDicionarioResolvido.length &&
            !this.deveInterromperLacoParaDepuracao(escoposAntes)
        ) {
            try {
                if (this.funcaoVerificarIteracao) {
                    await this.funcaoVerificarIteracao();
                }

                await this.cederControle(++iteracoes);

                this.definirVariavelIteracao(
                    paraCada.variavelIteracao,
                    valorVetorOuDicionarioResolvido[paraCada.posicaoAtual],
                );

                retornoExecucao = await this.executar(paraCada.corpo);
                if (obterQuebra(retornoExecucao) instanceof SustarQuebra) {
                    if (acumularRetornos) {
                        return {
                            valorRetornado: retornos,
                            tipo: 'vetor',
                        };
                    }

                    return null;
                }

                if (obterQuebra(retornoExecucao) instanceof ContinuarQuebra) {
                    retornoExecucao = undefined;
                }

                if (acumularRetornos) {
                    retornos.push(this.resolverValor(retornoExecucao));
                }

                paraCada.posicaoAtual++;
            } catch (erro: any) {
                this.registrarErro(erro, paraCada.linha, paraCada.hashArquivo);
                return Promise.reject(erro);
            }
        }

        if (acumularRetornos) {
            return {
                valorRetornado: retornos,
                tipo: 'vetor',
            };
        }

        return retornoExecucao;
    }

    async visitarDeclaracaoParaCada(declaracao: ParaCada): Promise<any> {
        return this.logicaComumExecucaoParaCada(declaracao, false);
    }

    override async visitarDeclaracaoTendoComo(declaracao: TendoComo): Promise<any> {
        const retornoInicializacao = await this.avaliar(declaracao.inicializacaoVariavel);
        const retornoInicializacaoResolvido = this.resolverValor(retornoInicializacao);
        this.pilhaEscoposExecucao.definirConstante(
            declaracao.simboloVariavel.lexema,
            retornoInicializacaoResolvido
        );
        await this.executar(declaracao.corpo);

        if (retornoInicializacaoResolvido instanceof ObjetoDeleguaClasse) {
            const metodoFinalizar =
                retornoInicializacaoResolvido.classe.encontrarMetodo('finalizar');
            if (metodoFinalizar) {
                const chamavel = metodoFinalizar.funcaoPorMetodoDeClasse(
                    retornoInicializacaoResolvido
                );
                await chamavel.chamar(this, []);
            }
        }

        return null;
    }

    override async visitarExpressaoAcessoIndiceVariavel(
        expressao: AcessoIndiceVariavel
    ): Promise<any> {
        const promises = await Promise.all([
            this.avaliar(expressao.entidadeChamada),
            this.avaliar(expressao.indice),
        ]);

        return this.lerElementoPorIndice(promises[0], promises[1], expressao);
    }

    protected override usaLeituraUnicaDeElemento(): boolean {
        // Dialetos que estendem este interpretador e têm a própria leitura por
        // índice mantêm a avaliação anterior (issue #1501).
        return (
            this.visitarExpressaoAcessoIndiceVariavel ===
            Interpretador.prototype.visitarExpressaoAcessoIndiceVariavel
        );
    }

    protected override async lerElementoPorIndice(
        objetoAvaliado: unknown,
        indiceAvaliado: unknown,
        expressao: AcessoIndiceVariavel
    ): Promise<unknown> {
        const objeto = this.resolverValor(objetoAvaliado);
        let valorIndice = this.resolverValor(indiceAvaliado);

        if (Array.isArray(objeto)) {
            if (!Number.isInteger(valorIndice)) {
                return Promise.reject(
                    new ErroEmTempoDeExecucao(
                        expressao.simboloFechamento,
                        'Somente inteiros podem ser usados para indexar um vetor.',
                        expressao.linha
                    )
                );
            }

            if (valorIndice < 0 && objeto.length !== 0) {
                valorIndice += objeto.length;
            }

            if (valorIndice >= objeto.length || valorIndice < 0) {
                return Promise.reject(
                    new ErroEmTempoDeExecucao(
                        expressao.simboloFechamento,
                        'Índice do vetor fora do intervalo.',
                        expressao.linha
                    )
                );
            }

            return objeto[valorIndice];
        }

        // Qualquer tupla pode ser indexada: as de tamanho fixo (`Dupla`, `Trio` etc.,
        // criadas pela sintaxe `[(...)]` e por `paraTupla()`) e `TuplaN` (issue #1510).
        if (ehTupla(objeto)) {
            const construtos = construtosDaTupla(objeto);
            if (!Number.isInteger(valorIndice)) {
                return Promise.reject(
                    new ErroEmTempoDeExecucao(
                        expressao.simboloFechamento,
                        'Somente inteiros podem ser usados para indexar uma tupla.',
                        expressao.linha
                    )
                );
            }

            if (valorIndice < 0 && construtos.length !== 0) {
                valorIndice += construtos.length;
            }

            if (valorIndice >= construtos.length || valorIndice < 0) {
                return Promise.reject(
                    new ErroEmTempoDeExecucao(
                        expressao.simboloFechamento,
                        'Índice da tupla fora de intervalo.',
                        expressao.linha
                    )
                );
            }

            const elemento = construtos[valorIndice];
            if (elemento instanceof Literal) {
                return elemento.valor;
            }

            return elemento;
        }

        if (objeto instanceof Vetor) {
            return objeto.valores[valorIndice];
        }

        // Dicionário: chave ausente resulta em nulo (e não em `undefined`), e
        // somente as chaves do próprio dicionário são consideradas (issue #1511).
        if (ehDicionario(objeto)) {
            return Object.prototype.hasOwnProperty.call(objeto, valorIndice)
                ? objeto[valorIndice]
                : null;
        }

        if (
            objeto instanceof ObjetoDeleguaClasse ||
            objeto instanceof DeleguaFuncao ||
            objeto instanceof DescritorTipoClasse ||
            objeto instanceof DeleguaModulo
        ) {
            const valor = objeto[valorIndice];
            return valor === undefined ? null : valor;
        }

        if (typeof objeto === tipoDeDadosPrimitivos.TEXTO) {
            if (!Number.isInteger(valorIndice)) {
                return Promise.reject(
                    new ErroEmTempoDeExecucao(
                        expressao.simboloFechamento,
                        'Somente inteiros podem ser usados para indexar um vetor.',
                        expressao.linha
                    )
                );
            }

            if (valorIndice < 0 && objeto.length !== 0) {
                valorIndice += objeto.length;
            }

            if (valorIndice >= objeto.length || valorIndice < 0) {
                return Promise.reject(
                    new ErroEmTempoDeExecucao(
                        expressao.simboloFechamento,
                        'Índice fora do tamanho.',
                        expressao.linha
                    )
                );
            }

            // O elemento de um texto é um caractere (issue #1537).
            return new Caractere(objeto.charAt(valorIndice));
        }

        return Promise.reject(
            new ErroEmTempoDeExecucao(
                {
                    hashArquivo: this.hashArquivoDeclaracaoAtual,
                    linha: this.linhaDeclaracaoAtual,
                } as SimboloInterface,
                'Somente listas, dicionários, classes e objetos podem ter seus valores indexados.',
                expressao.linha
            )
        );
    }

    override async visitarExpressaoAcessoIntervaloVariavel(
        expressao: AcessoIntervaloVariavel
    ): Promise<any> {
        return visitarExpressaoAcessoIntervaloVariavel(this, expressao);
    }

    protected logicaPropriedadesEMetodosDeClasse(
        declaracao: Classe,
        superClassesResolvidas: DescritorTipoClasse[],
        mesclaResolvidas: DescritorTipoClasse[]
    ): DescritorTipoClasse {
        const metodos: { [nome: string]: DeleguaFuncao | DeleguaFuncao[] } = {};
        const metodosEstaticos: { [nome: string]: DeleguaFuncao | DeleguaFuncao[] } = {};
        const obtenedores: { [nome: string]: DeleguaFuncao } = {};
        const definidores: { [nome: string]: DeleguaFuncao } = {};
        const obtenedoresEstaticos: { [nome: string]: DeleguaFuncao } = {};
        const definidoresEstaticos: { [nome: string]: DeleguaFuncao } = {};
        const metodosAbstratos: string[] = [];
        const acessoMetodos: { [nome: string]: 'privado' | 'protegido' | 'publico' } = {};
        const acessoPropriedades: { [nome: string]: 'privado' | 'protegido' | 'publico' } = {};

        for (const metodoAtual of declaracao.metodos) {
            const nomeMetodo = metodoAtual.simbolo.lexema;

            if (metodoAtual.acesso && metodoAtual.acesso !== 'publico') {
                acessoMetodos[nomeMetodo] = metodoAtual.acesso;
            }

            if (metodoAtual.abstrato) {
                metodosAbstratos.push(nomeMetodo);
                continue;
            }

            const eInicializador = nomeMetodo === 'construtor';
            const funcao = new DeleguaFuncao(
                nomeMetodo,
                metodoAtual.funcao,
                undefined,
                eInicializador
            ).capturarEscopo(this.pilhaEscoposExecucao);
            funcao.documentacao = metodoAtual.documentacao;

            // Numa classe estática, todos os métodos (exceto construtor) são estáticos.
            const ehEstatico = declaracao.classeEstatica ? !eInicializador : metodoAtual.estatico;

            if (metodoAtual.eObtenedor) {
                if (ehEstatico) {
                    obtenedoresEstaticos[nomeMetodo] = funcao;
                } else {
                    obtenedores[nomeMetodo] = funcao;
                }
                continue;
            }

            if (metodoAtual.eDefinidor) {
                if (ehEstatico) {
                    definidoresEstaticos[nomeMetodo] = funcao;
                } else {
                    definidores[nomeMetodo] = funcao;
                }
                continue;
            }

            const destino = ehEstatico && !eInicializador ? metodosEstaticos : metodos;
            if (destino[nomeMetodo]) {
                if (!Array.isArray(destino[nomeMetodo])) {
                    destino[nomeMetodo] = [destino[nomeMetodo] as DeleguaFuncao];
                }
                (destino[nomeMetodo] as DeleguaFuncao[]).push(funcao);
            } else {
                destino[nomeMetodo] = funcao;
            }
        }

        // Registrar propriedades estáticas no mapa de membros estáticos e níveis de acesso.
        // Numa classe estática, todas as propriedades são tratadas como estáticas.
        const membrosEstaticos: { [nome: string]: any } = {};
        for (const prop of declaracao.propriedades) {
            if (prop.estatico || declaracao.classeEstatica) {
                // Propriedade estática sem valor começa com o valor padrão do tipo (issue #1512).
                membrosEstaticos[prop.nome.lexema] = valorPadraoParaTipo(prop.tipo);
            }
            if (prop.acesso && prop.acesso !== 'publico') {
                acessoPropriedades[prop.nome.lexema] = prop.acesso;
            }
        }

        const descritorTipoClasse = new DescritorTipoClasse(
            declaracao.simbolo,
            superClassesResolvidas,
            metodos,
            declaracao.propriedades
        );

        descritorTipoClasse.metodosEstaticos = metodosEstaticos;
        descritorTipoClasse.membrosEstaticos = membrosEstaticos;
        descritorTipoClasse.obtenedores = obtenedores;
        descritorTipoClasse.definidores = definidores;
        descritorTipoClasse.obtenedoresEstaticos = obtenedoresEstaticos;
        descritorTipoClasse.definidoresEstaticos = definidoresEstaticos;
        descritorTipoClasse.abstrata = declaracao.abstrata;
        descritorTipoClasse.estrangeira = declaracao.estrangeira;
        descritorTipoClasse.classeEstatica = declaracao.classeEstatica;
        descritorTipoClasse.metodosAbstratos = metodosAbstratos;
        descritorTipoClasse.acessoMetodos = acessoMetodos;
        descritorTipoClasse.acessoPropriedades = acessoPropriedades;

        // Toda classe sem superclasse explícita herda implicitamente de `Objeto`.
        if (
            descritorTipoClasse.superClasses.length === 0 &&
            OBJETO_BASE &&
            descritorTipoClasse !== OBJETO_BASE
        ) {
            descritorTipoClasse.superClasses = [OBJETO_BASE];
        }

        // Calcular o OReM (linearização C3) após os pais estarem definidos.
        descritorTipoClasse.orem = DescritorTipoClasse.computarOReM(descritorTipoClasse);

        // Mesclar métodos e propriedades dos misturávels (primeiro misturável ganha se não definido na classe).
        for (const misturável of mesclaResolvidas) {
            for (const [nome, funcao] of Object.entries(misturável.metodos)) {
                if (!descritorTipoClasse.metodos.hasOwnProperty(nome)) {
                    descritorTipoClasse.metodos[nome] = funcao;
                }
            }
            for (const [nome, funcao] of Object.entries(misturável.obtenedores)) {
                if (!descritorTipoClasse.obtenedores.hasOwnProperty(nome)) {
                    descritorTipoClasse.obtenedores[nome] = funcao;
                }
            }
            for (const [nome, funcao] of Object.entries(misturável.definidores)) {
                if (!descritorTipoClasse.definidores.hasOwnProperty(nome)) {
                    descritorTipoClasse.definidores[nome] = funcao;
                }
            }
            for (const prop of misturável.propriedades) {
                const jaDeclarada = descritorTipoClasse.propriedades.some(
                    (p) => p.nome.lexema === prop.nome.lexema
                );
                if (!jaDeclarada) {
                    descritorTipoClasse.propriedades.push(prop);
                }
            }
        }

        // Verifica se a subclasse concreta implementa todos os métodos abstratos
        // da(s) superclasse(s) abstrata(s).
        if (!declaracao.abstrata && !declaracao.estrangeira) {
            for (const superClasse of superClassesResolvidas) {
                if (superClasse.abstrata || superClasse.estrangeira) {
                    superClasse.verificarImplementacaoAbstrata(descritorTipoClasse);
                }
            }
        }

        // Marcar classeDefinidora em todos os métodos para que `super()` funcione.
        for (const funcaoOuSobrecargas of Object.values(descritorTipoClasse.metodos)) {
            const lista = Array.isArray(funcaoOuSobrecargas)
                ? funcaoOuSobrecargas
                : [funcaoOuSobrecargas];
            for (const funcao of lista) {
                funcao.classeDefinidora = descritorTipoClasse;
            }
        }

        return descritorTipoClasse;
    }

    protected override resolverMetodoDeClasse(
        declaracao: Classe,
        superClassesResolvidas: DescritorTipoClasse[],
        mesclaResolvidas: DescritorTipoClasse[]
    ): DescritorTipoClasse {
        if (declaracao.estrangeira && this.despachadorFFI) {
            const descritorFFI = this.despachadorFFI.resolverClasseEstrangeira(declaracao);
            if (descritorFFI) {
                descritorFFI.estrangeira = true;
                descritorFFI.orem = DescritorTipoClasse.computarOReM(descritorFFI);
                return descritorFFI;
            }
        }
        return this.logicaPropriedadesEMetodosDeClasse(
            declaracao,
            superClassesResolvidas,
            mesclaResolvidas
        );
    }

    /**
     * Retorna um `SuperProxy` que aponta para a próxima classe no OReM após a classe
     * atualmente em execução. Se não houver `classeExecutora` no escopo (chamada fora
     * de método de instância), usa o primeiro pai direto como fallback.
     */
    override visitarExpressaoSuper(_expressao: Super): any {
        const variavelIsto = this.pilhaEscoposExecucao.obterVariavelPorNome('isto');
        const instancia: ObjetoDeleguaClasse = variavelIsto?.valor;
        if (!instancia) return null;

        const variavelClasseExecutora =
            this.pilhaEscoposExecucao.obterVariavelPorNome('classeExecutora');
        const classeExecutora: DescritorTipoClasse | null = variavelClasseExecutora?.valor ?? null;

        const orem = instancia.classe.orem;

        if (classeExecutora) {
            const posicao = orem.indexOf(classeExecutora);
            if (posicao >= 0 && posicao + 1 < orem.length) {
                return new SuperProxy(instancia, orem[posicao + 1]);
            }
        }

        // Fallback: primeiro pai direto.
        if (instancia.classe.superClasses.length > 0) {
            return new SuperProxy(instancia, instancia.classe.superClasses[0]);
        }

        return null;
    }

    override async visitarExpressaoAcessoMetodo(
        expressao: AcessoMetodo
    ): Promise<any> {
        const nomeObjeto = this.resolverNomeObjectoAcessado(expressao.objeto);

        let variavelObjeto: VariavelInterface = await this.avaliar(expressao.objeto);

        // Este caso acontece quando há encadeamento de métodos.
        // Por exemplo, `objeto1.metodo1().metodo2()`.
        // Como `RetornoQuebra` também possui `valor`, precisamos extrair o
        // valor dele primeiro.
        if (variavelObjeto && variavelObjeto.constructor === RetornoQuebra) {
            variavelObjeto = (variavelObjeto as any).valor;
        }

        // Métodos de um caractere são os de texto (issue #1537).
        const objeto = caractereParaTexto(this.resolverValor(variavelObjeto));

        if (objeto === null || objeto === undefined) {
            return Promise.reject(
                new ErroEmTempoDeExecucao(
                    undefined,
                    `Não é possível acessar a propriedade '${expressao.nomeMetodo}' de um valor nulo.`,
                    expressao.linha
                )
            );
        }

        if (objeto.constructor && objeto.constructor === ObjetoDeleguaClasse) {
            try {
                return (objeto as ObjetoDeleguaClasse).obterMetodo(expressao.nomeMetodo);
            } catch (e) {
                const nomeClasse =
                    (objeto as ObjetoDeleguaClasse).classe.simboloOriginal?.lexema || 'objeto';
                const funcaoExt = this.encontrarMetodoExtensao(
                    [nomeClasse, 'objeto'],
                    expressao.nomeMetodo,
                    this.hashArquivoDeclaracaoAtual
                );
                if (funcaoExt) return funcaoExt.funcaoPorExtensao(objeto);
                throw e;
            }
        }

        if (objeto instanceof TuplaN || objeto.constructor === TuplaN || objeto instanceof Tupla) {
            const posicaoNomeada = posicaoElementoNomeadoTupla(expressao.nomeMetodo);
            if (posicaoNomeada >= 0) {
                return this.elementoNomeadoDaTupla(objeto, posicaoNomeada, expressao.nomeMetodo, expressao.linha);
            }

            const metodoDePrimitivaTupla = primitivasTupla[expressao.nomeMetodo];
            if (metodoDePrimitivaTupla) {
                return new MetodoPrimitiva(
                    nomeObjeto,
                    objeto,
                    metodoDePrimitivaTupla.implementacao,
                    expressao.nomeMetodo,
                    'tupla'
                );
            }
        }

        // Objeto simples do JavaScript, ou dicionário de Delégua.
        if (objeto.constructor === Object) {
            if (expressao.nomeMetodo in primitivasDicionario) {
                const metodoDePrimitivaDicionario = primitivasDicionario[expressao.nomeMetodo]
                    .implementacao as (...argumentos: any[]) => any;
                return new MetodoPrimitiva(
                    nomeObjeto,
                    objeto,
                    metodoDePrimitivaDicionario,
                    expressao.nomeMetodo,
                    'dicionário'
                );
            }

            return objeto[expressao.nomeMetodo] || null;
        }

        // Casos em que o objeto possui algum outro tipo que não o de objeto simples.
        // Normalmente executam quando uma biblioteca é importada, e estamos tentando
        // obter alguma propriedade ou método desse objeto.

        // Caso 1: Função tradicional do JavaScript.
        if (typeof objeto[expressao.nomeMetodo] === tipoDeDadosPrimitivos.FUNCAO) {
            return objeto[expressao.nomeMetodo];
        }

        // Caso 2: Objeto tradicional do JavaScript.
        if (typeof objeto[expressao.nomeMetodo] === tipoDeDadosPrimitivos.OBJETO) {
            return objeto[expressao.nomeMetodo];
        }

        // Caso 3: Constante de tipo em FuncaoPadrao (ex: inteiro.MAXIMO, longo.MINIMO).
        if (objeto instanceof FuncaoPadrao) {
            const constante = (objeto as any)[expressao.nomeMetodo];
            if (constante !== undefined) return constante;
        }

        // A partir daqui, presume-se que o objeto é uma das estruturas
        // de Delégua.
        if (objeto instanceof DeleguaModulo) {
            return expressao.nomeMetodo in objeto.componentes ? objeto.componentes[expressao.nomeMetodo] : null;
        }

        let tipoObjeto = variavelObjeto.tipo === 'caractere' ? 'texto' : variavelObjeto.tipo;
        // Variáveis de iteração de 'para cada' (e argumentos vindos delas) são
        // definidas como 'qualquer': o tipo real vem do valor.
        if (tipoObjeto === null || tipoObjeto === undefined || tipoObjeto === tipoDeDadosDelegua.QUALQUER) {
            tipoObjeto = inferirTipoVariavel(objeto as any);
        }

        // Trata qualquer tipo terminado em '[]' como vetor
        if (tipoObjeto && tipoObjeto.endsWith('[]')) {
            if (expressao.nomeMetodo in primitivasVetor) {
                const metodo = primitivasVetor[expressao.nomeMetodo].implementacao as (...args: any[]) => any;

                return new MetodoPrimitiva(
                    nomeObjeto,
                    objeto,
                    metodo,
                    expressao.nomeMetodo,
                    tipoObjeto
                );
            } else {
                const funcaoExt = this.encontrarMetodoExtensao(
                    ['vetor', 'objeto'],
                    expressao.nomeMetodo,
                    this.hashArquivoDeclaracaoAtual
                );

                if (funcaoExt) return funcaoExt.funcaoPorExtensao(objeto);

                throw new ErroEmTempoDeExecucao(
                    {
                        hashArquivo: this.hashArquivoDeclaracaoAtual,
                        linha: this.linhaDeclaracaoAtual,
                        lexema: expressao.nomeMetodo
                    } as SimboloInterface,
                    `Método de primitiva '${expressao.nomeMetodo}' não existe para o tipo ${tipoObjeto}.`,
                    expressao.linha
                );
            }
        }

        // Como internamente um dicionário de Delégua é simplesmente um objeto de
        // JavaScript, as primitivas de dicionário, especificamente, são tratadas
        // mais acima.
        switch (tipoObjeto) {
            case tipoDeDadosDelegua.INTEIRO:
            case tipoDeDadosDelegua.NUMERO:
            case tipoDeDadosDelegua.NÚMERO:
                if (expressao.nomeMetodo in primitivasNumero) {
                    const metodoDePrimitivaNumero = primitivasNumero[expressao.nomeMetodo]
                        .implementacao as (...argumentos: any[]) => any;
                    if (metodoDePrimitivaNumero) {
                        return new MetodoPrimitiva(
                            nomeObjeto,
                            objeto,
                            metodoDePrimitivaNumero,
                            expressao.nomeMetodo,
                            tipoObjeto
                        );
                    }
                } else {
                    const funcaoExt = this.encontrarMetodoExtensao(
                        ['número', 'objeto'],
                        expressao.nomeMetodo,
                        this.hashArquivoDeclaracaoAtual
                    );
                    if (funcaoExt) return funcaoExt.funcaoPorExtensao(objeto);
                }
                break;
            case tipoDeDadosDelegua.TEXTO:
                if (expressao.nomeMetodo in primitivasTexto) {
                    const metodoDePrimitivaTexto = primitivasTexto[expressao.nomeMetodo]
                        .implementacao as (...argumentos: any[]) => any;
                    if (metodoDePrimitivaTexto) {
                        return new MetodoPrimitiva(
                            nomeObjeto,
                            objeto,
                            metodoDePrimitivaTexto,
                            expressao.nomeMetodo,
                            'texto'
                        );
                    }
                } else {
                    const funcaoExt = this.encontrarMetodoExtensao(
                        ['texto', 'objeto'],
                        expressao.nomeMetodo,
                        this.hashArquivoDeclaracaoAtual
                    );
                    if (funcaoExt) return funcaoExt.funcaoPorExtensao(objeto);
                }
                break;
            case tipoDeDadosDelegua.VETOR:
            case tipoDeDadosDelegua.VETOR_INTEIRO:
            case tipoDeDadosDelegua.VETOR_LOGICO:
            case tipoDeDadosDelegua.VETOR_LÓGICO:
            case tipoDeDadosDelegua.VETOR_NUMERO:
            case tipoDeDadosDelegua.VETOR_NÚMERO:
            case tipoDeDadosDelegua.VETOR_QUALQUER:
            case tipoDeDadosDelegua.VETOR_TEXTO:
                if (expressao.nomeMetodo in primitivasVetor) {
                    const metodoDePrimitivaVetor = primitivasVetor[expressao.nomeMetodo]
                        .implementacao as (...argumentos: any[]) => any;
                    if (metodoDePrimitivaVetor) {
                        return new MetodoPrimitiva(
                            nomeObjeto,
                            objeto,
                            metodoDePrimitivaVetor,
                            expressao.nomeMetodo,
                            tipoObjeto
                        );
                    }
                } else {
                    const funcaoExt = this.encontrarMetodoExtensao(
                        ['vetor', 'objeto'],
                        expressao.nomeMetodo,
                        this.hashArquivoDeclaracaoAtual
                    );
                    if (funcaoExt) return funcaoExt.funcaoPorExtensao(objeto);
                }
                break;
        }

        return Promise.reject(
            new ErroEmTempoDeExecucao(
                {
                    hashArquivo: this.hashArquivoDeclaracaoAtual,
                    linha: this.linhaDeclaracaoAtual,
                } as SimboloInterface,
                `Método para objeto ou primitiva não encontrado: ${expressao.nomeMetodo}.`,
                expressao.linha
            )
        );
    }

    /**
     * Casos que ocorrem aqui:
     *
     * - Quando o método ou propriedade é ou 'qualquer', ou vetor
     *   de 'qualquer' ('qualquer[]'), e uma primitiva é usada.
     * - Quando o objeto é uma classe definida em código.
     * @param {AcessoMetodoOuPropriedade} expressao A expressão de acesso a método ou propriedade.
     * @returns A primitiva encontrada.
     */
    override async visitarExpressaoAcessoMetodoOuPropriedade(
        expressao: AcessoMetodoOuPropriedade
    ): Promise<any> {
        const nomeObjeto = this.resolverNomeObjectoAcessado(expressao.objeto);
        let variavelObjeto: VariavelInterface = await this.avaliar(expressao.objeto);

        // Este caso acontece quando há encadeamento de métodos.
        // Por exemplo, `objeto1.metodo1().metodo2()`.
        // Como `RetornoQuebra` também possui `valor`, precisamos extrair o
        // valor dele primeiro.
        if (variavelObjeto.constructor === RetornoQuebra) {
            const retornoQuebra = variavelObjeto as RetornoQuebra;
            variavelObjeto = retornoQuebra.valor;
        }

        // Métodos de um caractere são os de texto (issue #1537).
        const objeto = caractereParaTexto(this.resolverValor(variavelObjeto, true));

        if (objeto === null || objeto === undefined) {
            return Promise.reject(
                new ErroEmTempoDeExecucao(
                    undefined,
                    `Não é possível acessar a propriedade '${expressao.simbolo.lexema}' de um valor nulo.`,
                    expressao.linha
                )
            );
        }

        // Acesso a método via `super()`: percorre o OReM a partir de `proximaClasse`,
        // vincula o método encontrado à instância original e registra `classeDefinidora`
        // para que chamadas aninhadas a `super()` avancem corretamente na cadeia.
        if (objeto instanceof SuperProxy) {
            const proxy = objeto as SuperProxy;
            const orem = proxy.instancia.classe.orem;
            const indiceInicio = orem.indexOf(proxy.proximaClasse);

            if (indiceInicio < 0) {
                return Promise.reject(
                    new ErroEmTempoDeExecucao(
                        expressao.simbolo,
                        `Classe '${proxy.proximaClasse.simboloOriginal?.lexema}' não encontrada no OReM.`,
                        expressao.linha
                    )
                );
            }

            const nomeMetodo = expressao.simbolo.lexema;
            for (let i = indiceInicio; i < orem.length; i++) {
                const classe = orem[i];
                if (!Object.prototype.hasOwnProperty.call(classe.metodos, nomeMetodo)) continue;
                const metodoRaw = classe.metodos[nomeMetodo];
                const funcao = Array.isArray(metodoRaw) ? metodoRaw[0] : metodoRaw;
                const funcaoVinculada = funcao.funcaoPorMetodoDeClasse(proxy.instancia);
                funcaoVinculada.classeDefinidora = classe;
                return funcaoVinculada;
            }

            return Promise.reject(
                new ErroEmTempoDeExecucao(
                    expressao.simbolo,
                    `Método '${nomeMetodo}' não encontrado nas superclasses.`,
                    expressao.linha
                )
            );
        }

        let descritorTipoClasse: DescritorTipoClasse | null = null;
        if (objeto instanceof DescritorTipoClasse) {
            descritorTipoClasse = objeto as DescritorTipoClasse;
        } else if (expressao.objeto instanceof Variavel) {
            try {
                const variavelClasse = this.procurarVariavel(
                    (expressao.objeto as Variavel).simbolo
                );
                const valorClasse = this.resolverValor(variavelClasse, true);
                if (valorClasse instanceof DescritorTipoClasse) {
                    descritorTipoClasse = valorClasse as DescritorTipoClasse;
                }
            } catch {
                // Ignora e continua fluxo padrão de resolução abaixo.
            }
        }

        if (descritorTipoClasse) {
            return await descritorTipoClasse.obterEstatico(expressao.simbolo.lexema, this);
        }

        if (objeto.constructor === ObjetoDeleguaClasse) {
            try {
                return await (objeto as ObjetoDeleguaClasse).obter(expressao.simbolo, this);
            } catch {
                const nomeClasse =
                    (objeto as ObjetoDeleguaClasse).classe.simboloOriginal?.lexema || 'objeto';
                const funcaoExt = this.encontrarMetodoExtensao(
                    [nomeClasse, 'objeto'],
                    expressao.simbolo.lexema,
                    this.hashArquivoDeclaracaoAtual
                );
                if (funcaoExt) return funcaoExt.funcaoPorExtensao(objeto);
                throw new ErroEmTempoDeExecucao(
                    expressao.simbolo,
                    `Método ou propriedade '${expressao.simbolo.lexema}' não encontrado em '${nomeClasse}'.`,
                    expressao.linha
                );
            }
        }

        if (objeto instanceof TuplaN || objeto.constructor === TuplaN || objeto instanceof Tupla) {
            const posicaoNomeada = posicaoElementoNomeadoTupla(expressao.simbolo.lexema);
            if (posicaoNomeada >= 0) {
                return this.elementoNomeadoDaTupla(objeto, posicaoNomeada, expressao.simbolo.lexema, expressao.linha);
            }

            const metodoDePrimitivaTupla = primitivasTupla[expressao.simbolo.lexema];
            if (metodoDePrimitivaTupla) {
                return new MetodoPrimitiva(
                    nomeObjeto,
                    objeto,
                    metodoDePrimitivaTupla.implementacao,
                    expressao.simbolo.lexema,
                    'tupla'
                );
            }
        }

        // Objeto simples do JavaScript, ou dicionário de Delégua.
        if (objeto.constructor === Object) {
            if (expressao.simbolo.lexema in primitivasDicionario) {
                const metodoDePrimitivaDicionario = primitivasDicionario[expressao.simbolo.lexema]
                    .implementacao as (...argumentos: any[]) => any;
                return new MetodoPrimitiva(
                    nomeObjeto,
                    objeto,
                    metodoDePrimitivaDicionario,
                    expressao.simbolo.lexema,
                    'dicionário'
                );
            }

            return objeto[expressao.simbolo.lexema];
        }

        // String do JavaScript, ou seja, primitiva de texto.
        if (objeto.constructor === String) {
            if (!(expressao.simbolo.lexema in primitivasTexto)) {
                const funcaoExt = this.encontrarMetodoExtensao(
                    ['texto', 'objeto'],
                    expressao.simbolo.lexema,
                    this.hashArquivoDeclaracaoAtual
                );
                if (funcaoExt) return funcaoExt.funcaoPorExtensao(objeto);
                throw new ErroEmTempoDeExecucao(
                    expressao.simbolo,
                    `Método de primitiva '${expressao.simbolo.lexema}' não existe para o tipo texto.`
                );
            }

            const metodoDePrimitivaTexto = primitivasTexto[expressao.simbolo.lexema]
                .implementacao as (...argumentos: any[]) => any;
            return new MetodoPrimitiva(
                nomeObjeto,
                objeto,
                metodoDePrimitivaTexto,
                expressao.simbolo.lexema,
                'texto'
            );
        }

        // A partir daqui, presume-se que o objeto é uma das estruturas
        // de Delégua.
        if (objeto instanceof DeleguaModulo) {
            return expressao.simbolo.lexema in objeto.componentes ? objeto.componentes[expressao.simbolo.lexema] : null;
        }

        let tipoObjeto = variavelObjeto.tipo === 'caractere' ? 'texto' : variavelObjeto.tipo;
        // Variáveis de iteração de 'para cada' (e argumentos vindos delas) são
        // definidas como 'qualquer': o tipo real vem do valor.
        if (tipoObjeto === null || tipoObjeto === undefined || tipoObjeto === tipoDeDadosDelegua.QUALQUER) {
            tipoObjeto = inferirTipoVariavel(objeto as any);
        }

        // Trata qualquer tipo terminado em '[]' como vetor
        if (tipoObjeto && tipoObjeto.endsWith('[]')) {
            if (expressao.simbolo.lexema in primitivasVetor) {
                const metodo = primitivasVetor[expressao.simbolo.lexema].implementacao as (...args: any[]) => any;

                return new MetodoPrimitiva(
                    nomeObjeto,
                    objeto,
                    metodo,
                    expressao.simbolo.lexema,
                    tipoObjeto
                );
            } else {
                const funcaoExt = this.encontrarMetodoExtensao(
                    ['vetor', 'objeto'],
                    expressao.simbolo.lexema,
                    this.hashArquivoDeclaracaoAtual
                );

                if (funcaoExt) return funcaoExt.funcaoPorExtensao(objeto);

                throw new ErroEmTempoDeExecucao(
                    expressao.simbolo,
                    `Método de primitiva '${expressao.simbolo.lexema}' não existe para o tipo ${tipoObjeto}.`,
                    expressao.linha
                );
            }
        }

        // Como internamente um dicionário de Delégua é simplesmente um objeto de
        // JavaScript, as primitivas de dicionário, especificamente, são tratadas
        // mais acima.
        switch (tipoObjeto) {
            case tipoDeDadosDelegua.INTEIRO:
            case tipoDeDadosDelegua.NUMERO:
            case tipoDeDadosDelegua.NÚMERO: {
                if (!(expressao.simbolo.lexema in primitivasNumero)) {
                    const funcaoExt = this.encontrarMetodoExtensao(
                        ['número', 'objeto'],
                        expressao.simbolo.lexema,
                        this.hashArquivoDeclaracaoAtual
                    );
                    if (funcaoExt) return funcaoExt.funcaoPorExtensao(objeto);
                    throw new ErroEmTempoDeExecucao(
                        expressao.simbolo,
                        `Método de primitiva '${expressao.simbolo.lexema}' não existe para o tipo ${tipoObjeto}.`
                    );
                }

                const metodoDePrimitivaNumero = primitivasNumero[expressao.simbolo.lexema]
                    .implementacao as (...argumentos: any[]) => any;
                if (metodoDePrimitivaNumero) {
                    return new MetodoPrimitiva(
                        nomeObjeto,
                        objeto,
                        metodoDePrimitivaNumero,
                        expressao.simbolo.lexema,
                        'número'
                    );
                }
                break;
            }
            case tipoDeDadosDelegua.TEXTO: {
                if (!(expressao.simbolo.lexema in primitivasTexto)) {
                    const funcaoExt = this.encontrarMetodoExtensao(
                        ['texto', 'objeto'],
                        expressao.simbolo.lexema,
                        this.hashArquivoDeclaracaoAtual
                    );
                    if (funcaoExt) return funcaoExt.funcaoPorExtensao(objeto);
                    throw new ErroEmTempoDeExecucao(
                        expressao.simbolo,
                        `Método de primitiva '${expressao.simbolo.lexema}' não existe para o tipo ${tipoObjeto}.`
                    );
                }

                const metodoDePrimitivaTexto = primitivasTexto[expressao.simbolo.lexema]
                    .implementacao as (...argumentos: any[]) => any;
                if (metodoDePrimitivaTexto) {
                    return new MetodoPrimitiva(
                        nomeObjeto,
                        objeto,
                        metodoDePrimitivaTexto,
                        expressao.simbolo.lexema,
                        'texto'
                    );
                }
                break;
            }
            case tipoDeDadosDelegua.VETOR:
            case tipoDeDadosDelegua.VETOR_INTEIRO:
            case tipoDeDadosDelegua.VETOR_LOGICO:
            case tipoDeDadosDelegua.VETOR_LÓGICO:
            case tipoDeDadosDelegua.VETOR_NUMERO:
            case tipoDeDadosDelegua.VETOR_NÚMERO:
            case tipoDeDadosDelegua.VETOR_QUALQUER:
            case tipoDeDadosDelegua.VETOR_TEXTO: {
                if (!(expressao.simbolo.lexema in primitivasVetor)) {
                    const funcaoExt = this.encontrarMetodoExtensao(
                        ['vetor', 'objeto'],
                        expressao.simbolo.lexema,
                        this.hashArquivoDeclaracaoAtual
                    );
                    if (funcaoExt) return funcaoExt.funcaoPorExtensao(objeto);
                    throw new ErroEmTempoDeExecucao(
                        expressao.simbolo,
                        `Método de primitiva '${expressao.simbolo.lexema}' não existe para o tipo ${tipoObjeto}.`
                    );
                }

                const metodoDePrimitivaVetor = primitivasVetor[expressao.simbolo.lexema]
                    .implementacao as (...argumentos: any[]) => any;
                if (metodoDePrimitivaVetor) {
                    return new MetodoPrimitiva(
                        nomeObjeto,
                        objeto,
                        metodoDePrimitivaVetor,
                        expressao.simbolo.lexema,
                        tipoObjeto
                    );
                }
                break;
            }
        }

        // Objeto de uma classe JavaScript regular (ou seja, com construtor e propriedades)
        // que possua a propriedade.
        // Exemplos: classes de LinConEs, como `RetornoComando`, ou bibliotecas globais com objetos próprios.
        if (objeto.hasOwnProperty && objeto.hasOwnProperty(expressao.simbolo.lexema)) {
            return objeto[expressao.simbolo.lexema];
        }

        // Último caso: objeto simples, sem construtor, sem protótipo. Exemplo: {'a': 1, 'b': 2}
        if (typeof objeto[expressao.simbolo.lexema] !== 'undefined') {
            return objeto[expressao.simbolo.lexema];
        }

        // Último recurso: extensões em 'objeto' (base universal).
        const funcaoExtObjeto = this.encontrarMetodoExtensao(
            ['objeto'],
            expressao.simbolo.lexema,
            this.hashArquivoDeclaracaoAtual
        );
        if (funcaoExtObjeto) return funcaoExtObjeto.funcaoPorExtensao(objeto);

        return Promise.reject(
            new ErroEmTempoDeExecucao(
                undefined,
                `Método ou propriedade para objeto ou primitiva não encontrado: ${expressao.simbolo.lexema}.`,
                expressao.linha
            )
        );
    }

    /**
     * Obtém o elemento de uma tupla pelo nome (`primeiro`, `segundo` etc.), o mesmo
     * que o acesso por índice (issue #1531).
     * @param {Tupla} tupla A tupla.
     * @param {number} posicao A posição correspondente ao nome.
     * @param {string} nome O nome acessado, para a mensagem de erro.
     * @param {number} linha A linha, para a mensagem de erro.
     * @returns {unknown} O elemento.
     */
    private elementoNomeadoDaTupla(tupla: Tupla, posicao: number, nome: string, linha: number): unknown {
        const elementos = elementosDaTupla(tupla);
        if (posicao >= elementos.length) {
            throw new ErroEmTempoDeExecucao(
                undefined,
                `A tupla possui ${elementos.length} elementos e não tem o elemento '${nome}'.`,
                linha
            );
        }

        return elementos[posicao];
    }

    override async visitarExpressaoAcessoPropriedade(
        expressao: AcessoPropriedade
    ): Promise<any> {
        const nomeObjeto = this.resolverNomeObjectoAcessado(expressao.objeto);
        let variavelObjeto: VariavelInterface = await this.avaliar(
            expressao.objeto
        );

        // Este caso acontece quando há encadeamento de métodos.
        // Por exemplo, `objeto1.metodo1().metodo2()`.
        // Como `RetornoQuebra` também possui `valor`, precisamos extrair o
        // valor dele primeiro.
        if (variavelObjeto && variavelObjeto.constructor === RetornoQuebra) {
            variavelObjeto = (variavelObjeto as RetornoQuebra).valor;
        }

        // Métodos de um caractere são os de texto (issue #1537).
        const objeto = caractereParaTexto(this.resolverValor(variavelObjeto));

        if (objeto === null || objeto === undefined) {
            return Promise.reject(
                new ErroEmTempoDeExecucao(
                    undefined,
                    `Não é possível acessar a propriedade '${expressao.nomePropriedade}' de um valor nulo.`,
                    expressao.linha
                )
            );
        }

        // A partir daqui, o interpretador sabe que 'objeto' não é nulo.
        if (objeto.constructor === ObjetoDeleguaClasse) {
            return (objeto as ObjetoDeleguaClasse).obterMetodo(expressao.nomePropriedade) || null;
        }

        if (objeto instanceof TuplaN || objeto.constructor === TuplaN || objeto instanceof Tupla) {
            const posicaoNomeada = posicaoElementoNomeadoTupla(expressao.nomePropriedade);
            if (posicaoNomeada >= 0) {
                return this.elementoNomeadoDaTupla(objeto, posicaoNomeada, expressao.nomePropriedade, expressao.linha);
            }

            const metodoPrimitivaTupla = primitivasTupla[expressao.nomePropriedade];
            if (metodoPrimitivaTupla) {
                return new MetodoPrimitiva(
                    nomeObjeto,
                    objeto,
                    metodoPrimitivaTupla.implementacao,
                    expressao.nomePropriedade,
                    'tupla'
                );
            }
        }

        // Objeto simples do JavaScript, ou dicionário de Delégua.
        if (objeto.constructor === Object) {
            if (expressao.nomePropriedade in primitivasDicionario) {
                const metodoDePrimitivaDicionario = primitivasDicionario[expressao.nomePropriedade]
                    .implementacao as (...argumentos: any[]) => any;
                return new MetodoPrimitiva(
                    nomeObjeto,
                    objeto,
                    metodoDePrimitivaDicionario,
                    expressao.nomePropriedade,
                    'dicionário'
                );
            }

            return objeto[expressao.nomePropriedade] || null;
        }

        // Casos em que o objeto possui algum outro tipo que não o de objeto simples.
        // Normalmente executam quando uma biblioteca é importada, e estamos tentando
        // obter alguma propriedade ou método desse objeto.

        // Caso 1: Função tradicional do JavaScript.
        if (typeof objeto[expressao.nomePropriedade] === tipoDeDadosPrimitivos.FUNCAO) {
            return objeto[expressao.nomePropriedade];
        }

        // Caso 2: Objeto tradicional do JavaScript.
        if (typeof objeto[expressao.nomePropriedade] === tipoDeDadosPrimitivos.OBJETO) {
            return objeto[expressao.nomePropriedade];
        }

        // A partir daqui, presume-se que o objeto é uma das estruturas
        // de Delégua.
        if (objeto instanceof DeleguaModulo) {
            return expressao.nomePropriedade in objeto.componentes ? objeto.componentes[expressao.nomePropriedade] : null;
        }

        let tipoObjeto = variavelObjeto.tipo === 'caractere' ? 'texto' : variavelObjeto.tipo;
        // Variáveis de iteração de 'para cada' (e argumentos vindos delas) são
        // definidas como 'qualquer': o tipo real vem do valor.
        if (tipoObjeto === null || tipoObjeto === undefined || tipoObjeto === tipoDeDadosDelegua.QUALQUER) {
            tipoObjeto = inferirTipoVariavel(objeto as any);
        }

        return Promise.reject(
            new ErroEmTempoDeExecucao(
                undefined,
                `Propriedade para objeto ou primitiva não encontrado: ${expressao.nomePropriedade}.`,
                expressao.linha
            )
        );
    }

    async visitarExpressaoAjuda(expressao: AjudaComoConstruto): Promise<any> {
        if (expressao.funcao && expressao.valor && !(expressao.valor instanceof Leia)) {
            try {
                const resultado = await this.avaliar(expressao.valor);
                const valorAvaliado = this.resolverValor(resultado);
                if (
                    typeof valorAvaliado === 'string' ||
                    valorAvaliado instanceof DeleguaFuncao ||
                    valorAvaliado instanceof ObjetoDeleguaClasse ||
                    valorAvaliado instanceof DescritorTipoClasse
                ) {
                    return pontoEntradaAjuda(expressao.funcao, valorAvaliado);
                }
            } catch {
                // Se a avaliação falhar, usa o comportamento padrão
            }
        }
        return pontoEntradaAjuda(expressao.funcao, expressao.valor);
    }

    override async visitarExpressaoAtribuicaoPorIndice(
        expressao: AtribuicaoPorIndice
    ): Promise<any> {
        const promises = await this.avaliarPartesAtribuicaoPorIndice(expressao);

        let objeto = promises[0];
        let indice = promises[1];
        const valor = promises[2];

        if (objeto.tipo === tipoDeDadosDelegua.TUPLA) {
            return Promise.reject(
                new ErroEmTempoDeExecucao(
                    (expressao.objeto as Variavel).simbolo,
                    'Não é possível modificar uma tupla. As tuplas são estruturas de dados imutáveis.',
                    expressao.linha
                )
            );
        }

        const erroTipoComposto = this.verificarElementoAtribuidoPorIndice(expressao, objeto, indice, valor);
        if (erroTipoComposto !== undefined) {
            return Promise.reject(erroTipoComposto);
        }

        objeto = this.resolverValor(objeto);
        indice = this.resolverValor(indice);

        // Tupla obtida de outra expressão (ex.: `w[0][1] = 7`, com `w` um vetor de tuplas).
        if (ehTupla(objeto)) {
            return Promise.reject(
                new ErroEmTempoDeExecucao(
                    { linha: expressao.linha, hashArquivo: expressao.hashArquivo } as SimboloInterface,
                    'Não é possível modificar uma tupla. As tuplas são estruturas de dados imutáveis.',
                    expressao.linha
                )
            );
        }

        if (objeto && typeof objeto === 'object' && Object.isFrozen(objeto)) {
            return Promise.reject(
                new ErroEmTempoDeExecucao(
                    (expressao.objeto as any).simbolo,
                    'Não é possível mutar um valor fixo.',
                    expressao.linha
                )
            );
        }

        // Se o valor é uma referência ao montão, e o índice que a recebe é
        // de uma variável/constante que vive num escopo superior, a referência
        // precisa ser transferida para o escopo correspondente.
        if (valor instanceof ReferenciaMontao) {
            // TODO: Terminar
            const nomeVariavel = (expressao.objeto as any).simbolo.lexema;
            if (this.pilhaEscoposExecucao.obterVariavelEm(1, nomeVariavel) === undefined) {
                this.pilhaEscoposExecucao.migrarReferenciaMontaoParaEscopoDeVariavel(
                    nomeVariavel,
                    valor.endereco
                );
            }
        }

        if (Array.isArray(objeto)) {
            // Mesmas regras da leitura: índice inteiro, negativos a partir do fim,
            // e só posições existentes (issue #1502).
            const indiceEscrita = resolverIndiceEscritaVetor(objeto.length, indice);
            if (typeof indiceEscrita === 'string') {
                return Promise.reject(
                    new ErroEmTempoDeExecucao(
                        (expressao.objeto as Variavel).simbolo,
                        indiceEscrita,
                        expressao.linha
                    )
                );
            }

            objeto[indiceEscrita] = valor;
        } else if (
            (objeto && objeto.constructor === Object) ||
            objeto instanceof ObjetoDeleguaClasse ||
            objeto instanceof DeleguaFuncao ||
            objeto instanceof DescritorTipoClasse ||
            objeto instanceof DeleguaModulo
        ) {
            objeto[indice] = valor;
        } else {
            return Promise.reject(
                new ErroEmTempoDeExecucao(
                    (expressao.objeto as any).nome,
                    'Somente listas, dicionários, classes e objetos podem ser mudados por índice.',
                    expressao.linha
                )
            );
        }

        // Atribuição por índice usada como valor devolve o valor atribuído (issue #1500).
        return this.resolverValor(valor);
    }

    /**
     * Em Delégua e Pituguês, comentários não são importantes para a interpretação.
     * @param expressao Uma `Promise` sempre resolvida.
     */
    override async visitarExpressaoComentario(expressao: ComentarioComoConstruto): Promise<any> {
        return Promise.resolve();
    }

    async visitarExpressaoDefinirValor(expressao: DefinirValor): Promise<any> {
        const variavelObjeto = await this.avaliar(expressao.objeto);
        const objeto = this.resolverValor(variavelObjeto);

        let descritorTipoClasse: DescritorTipoClasse | null = null;
        if (objeto instanceof DescritorTipoClasse) {
            descritorTipoClasse = objeto as DescritorTipoClasse;
        } else if (expressao.objeto instanceof Variavel) {
            try {
                const variavelClasse = this.procurarVariavel(
                    (expressao.objeto as Variavel).simbolo
                );
                const valorClasse = this.resolverValor(variavelClasse);
                if (valorClasse instanceof DescritorTipoClasse) {
                    descritorTipoClasse = valorClasse as DescritorTipoClasse;
                }
            } catch {
                // Ignora e continua fluxo padrão de definição abaixo.
            }
        }

        if (descritorTipoClasse) {
            const valor = await this.avaliar(expressao.valor);
            const valorResolvido = this.resolverValor(valor);
            await descritorTipoClasse.definirEstatico(expressao.nome.lexema, valorResolvido, this);
            return valorResolvido;
        }

        if (objeto.constructor !== ObjetoDeleguaClasse && objeto.constructor !== Object) {
            return Promise.reject(
                new ErroEmTempoDeExecucao(
                    expressao.nome,
                    'Somente instâncias e dicionários podem possuir campos.',
                    expressao.linha
                )
            );
        }

        const valor = await this.avaliar(expressao.valor);
        const valorResolvido = this.resolverValor(valor);
        if (objeto.constructor === ObjetoDeleguaClasse) {
            await objeto.definir(expressao.nome, valorResolvido, this);
            return valorResolvido;
        }

        if (objeto.constructor === Object) {
            objeto[expressao.nome.lexema] = valorResolvido;
        }
    }

    /**
     * Instâncias de classes em Delégua são passadas por referência, portanto, são
     * armazenadas no montão.
     */
    override async visitarExpressaoDeChamada(expressao: Chamada): Promise<any> {
        const resultado = await super.visitarExpressaoDeChamada(expressao);
        if (resultado instanceof ObjetoDeleguaClasse) {
            const enderecoMontao = this.montao.adicionarReferencia(resultado);
            this.pilhaEscoposExecucao.registrarReferenciaMontao(enderecoMontao);
            return new ReferenciaMontao(enderecoMontao);
        }
        return resultado;
    }

    /**
     * Dicionários em Delégua são passados por referência, portanto, são
     * armazenados no montão.
     */
    override async visitarExpressaoDicionario(expressao: Dicionario): Promise<any> {
        // Delega ao interpretador base para processar o dicionário (incluindo spread)
        const dicionario = await super.visitarExpressaoDicionario(expressao);

        // Adiciona referência no montão (comportamento específico deste interpretador)
        const enderecoDicionarioMontao = this.montao.adicionarReferencia(dicionario);
        this.pilhaEscoposExecucao.registrarReferenciaMontao(enderecoDicionarioMontao);
        return new ReferenciaMontao(enderecoDicionarioMontao);
    }

    async visitarExpressaoElvis(expressao: Elvis): Promise<any> {
        const esquerda: VariavelInterface | any = await this.avaliar(expressao.esquerda);
        const direita: VariavelInterface | any = await this.avaliar(expressao.direita);
        const valorEsquerdo: any = this.resolverValor(esquerda);
        const valorDireito: any = this.resolverValor(direita);

        if (valorEsquerdo === null || valorEsquerdo === undefined) {
            return valorDireito;
        }

        return valorEsquerdo;
    }

    visitarExpressaoEnquanto(expressao: EnquantoComoConstruto): Promise<any> | void {
        return this.logicaComumExecucaoEnquanto(expressao, true);
    }

    visitarExpressaoFazer(expressao: FazerComoConstruto): Promise<any> | void {
        return this.logicaComumExecucaoFazer(expressao, true);
    }

    visitarExpressaoImportar(expressao: ImportarComoConstruto): Promise<any> | void {
        throw new Error('Importações não são suportadas neste interpretador.');
    }

    async visitarExpressaoListaCompreensao(listaCompreensao: ListaCompreensao): Promise<any> {
        const vetorVariavelIteracao = await this.avaliar(
            listaCompreensao.referenciaVariavelIteracao
        );
        let valorVetorVariavelIteracao: any = this.resolverValor(vetorVariavelIteracao);

        if (ehTupla(valorVetorVariavelIteracao)) {
            valorVetorVariavelIteracao = elementosDaTupla(valorVetorVariavelIteracao);
        }

        if (!Array.isArray(valorVetorVariavelIteracao)) {
            return Promise.reject(
                "Variável ou literal provida em instrução 'para cada' não é um vetor."
            );
        }

        const resultadoCompreensao = await this.avaliar(listaCompreensao.paraCada);
        const resultadoCompreensaoResolvido = resultadoCompreensao.valorRetornado
            .filter((r: any) => r !== null)
            .map((r: any) => this.resolverValor(r));

        return resultadoCompreensaoResolvido;
    }

    visitarExpressaoPara(expressao: ParaComoConstruto): Promise<any> | void {
        return this.logicaComumExecucaoPara(expressao, true);
    }

    visitarExpressaoParaCada(expressao: ParaCadaComoConstruto): Promise<any> {
        return this.logicaComumExecucaoParaCada(expressao, true);
    }

    override async visitarExpressaoRetornar(declaracao: Retorna): Promise<RetornoQuebra> {
        let valor = null;
        if (declaracao.valor !== null && declaracao.valor !== undefined) {
            valor = await this.avaliar(declaracao.valor);
        }

        const retornoQuebra = new RetornoQuebra(valor, declaracao.tipo);

        // Se o retorno for uma função anônima ou referência ao montão, o escopo precisa ser preservado.
        // Como quebras matam o topo da pilha de escopos, precisamos dizer
        // para a finalização para copiar valores importantes para o escopo de baixo.
        if (retornoQuebra.valor) {
            const construtorRetorno = retornoQuebra.valor.constructor;
            if (construtorRetorno === DeleguaFuncao || construtorRetorno === ReferenciaMontao) {
                retornoQuebra.preservarEscopo = true; // TODO: Ver se é mesmo o caso de manter isso para referências ao montão.
            }
        }

        return retornoQuebra;
    }

    /**
     * Para Delégua e Pituguês, o separador é apenas um elemento de sintaxe.
     * Não há qualquer avaliação a ser feita.
     * @param expressao
     */
    override async visitarExpressaoSeparador(expressao: Separador): Promise<any> {
        return Promise.resolve(null);
    }

    async visitarExpressaoSeTernario(expressao: SeTernario): Promise<any> {
        const avaliacaoCondicao = await this.avaliar(expressao.condicao);
        const valorAvaliacaoCondicao = this.resolverValor(avaliacaoCondicao);
        if (this.eVerdadeiro(valorAvaliacaoCondicao)) {
            return this.avaliar(expressao.expressaoSe);
        }

        return this.avaliar(expressao.expressaoSenao);
    }

    /**
     * Para `tipo de` em variável sem tipo explícito: se o tipo deduzido na análise
     * é escalar (número, texto ou lógico) e o valor atual é de outro tipo escalar
     * incompatível (por exemplo, `var a = 1` seguido de `a = "x"`), devolve o tipo
     * do valor atual (issue #1505). Nos demais casos, devolve `undefined`.
     */
    private tipoEmExecucaoParaTipoDe(variavel: Variavel): string | undefined {
        const tiposEscalares = ['número', 'numero', 'inteiro', 'real', 'longo', 'texto', 'caractere', 'lógico', 'logico'];
        if (!tiposEscalares.includes(variavel.tipo)) {
            return undefined;
        }

        let registro: VariavelInterface;
        try {
            registro = this.pilhaEscoposExecucao.obterValorVariavel(variavel.simbolo);
        } catch (_erro: unknown) {
            return undefined;
        }

        if (!registro || typeof registro !== 'object' || !('valor' in registro) || registro.tipoExplicito) {
            return undefined;
        }

        if (registro.valor === null || registro.valor === undefined) {
            return undefined;
        }

        const tipoValor = inferirTipoVariavel(registro.valor) as string;
        if (!tiposEscalares.includes(tipoValor) || tiposCompativeis(variavel.tipo, tipoValor)) {
            return undefined;
        }

        return tipoValor;
    }

    override async visitarExpressaoTipoDe(expressao: TipoDe): Promise<string> {
        let valorTipoDe = expressao.valor;

        switch (valorTipoDe.constructor) {
            case AcessoIndiceVariavel:
            case AcessoIntervaloVariavel:
            case Agrupamento:
            case Binario:
            case Chamada:
            case Dicionario:
            case Unario:
                valorTipoDe = await this.avaliar(valorTipoDe);
                if (valorTipoDe instanceof ReferenciaMontao) {
                    valorTipoDe = this.montao.obterReferencia(
                        this.hashArquivoDeclaracaoAtual,
                        this.linhaDeclaracaoAtual,
                        valorTipoDe.endereco
                    );
                }

                return valorTipoDe.tipo || inferirTipoVariavel(valorTipoDe);
            case AcessoMetodo:
                const acessoMetodo = valorTipoDe as AcessoMetodo;
                const tipoRetornoMetodoResolvido = acessoMetodo.tipoRetornoMetodo.replace(
                    '<T>',
                    acessoMetodo.objeto.tipo || 'qualquer'
                );
                return `método<${tipoRetornoMetodoResolvido}>`;
            case AcessoPropriedade:
                const acessoPropriedade = valorTipoDe as AcessoPropriedade;
                return acessoPropriedade.tipoRetornoPropriedade;
            case AcessoMetodoOuPropriedade:
                // TODO: Deve ser removido mais futuramente.
                // Apenas `AcessoMetodo` e `AcessoPropriedade` devem funcionar aqui.
                throw new ErroEmTempoDeExecucao(expressao.simbolo, 'Não deveria cair aqui.');
            case Escreva:
                return 'função<vazio>';
            case Leia:
                return 'função<texto>';
            case Literal:
                const tipoLiteral = valorTipoDe as Literal;
                return tipoLiteral.tipo;
            case TipoDe:
                const alvoTipoDe = await this.avaliar(valorTipoDe);
                return `tipo de<${alvoTipoDe}>`;
            case Variavel:
                // Variáveis sem tipo explícito assumem o tipo de cada novo valor
                // (issue #1505): o tipo em execução prevalece sobre o deduzido na análise.
                const tipoEmExecucao = this.tipoEmExecucaoParaTipoDe(valorTipoDe as Variavel);
                if (tipoEmExecucao !== undefined) {
                    return tipoEmExecucao;
                }

                const tipoEstatico = valorTipoDe.tipo;
                if (tipoEstatico !== 'qualquer') return tipoEstatico;

                const valorAvaliado = await this.avaliar(valorTipoDe);
                const valorResolvido = this.resolverValor(valorAvaliado);

                if (valorResolvido === undefined || valorResolvido === null) {
                    return 'qualquer';
                }

                return inferirTipoVariavel(valorResolvido) as string;
            case Vetor:
                const vetor = valorTipoDe as Vetor;
                const apenasValores = vetor.valores.filter(
                    (v) => v.constructor !== ComentarioComoConstruto && v.constructor !== Separador
                );
                return inferirTipoVariavel(apenasValores);
            default:
                return inferirTipoVariavel(valorTipoDe);
        }
    }

    override visitarExpressaoUnaria(expressao: Unario): any {
        // Tratamento especial para expressões unárias aplicadas a chamadas de método em literais numéricos.
        // Por exemplo: -5.absoluto() deve ser avaliado como (-5).absoluto(), não como -(5.absoluto())
        // Isso garante que o operador unário seja aplicado ao literal antes de chamar o método.
        if (
            (expressao.operador.tipo === tiposDeSimbolos.SUBTRACAO ||
                expressao.operador.tipo === tiposDeSimbolos.ADICAO) &&
            expressao.operando instanceof Chamada
        ) {
            const entidadeChamada = expressao.operando.entidadeChamada;

            // Verifica se é AcessoMetodo ou AcessoMetodoOuPropriedade
            if (
                entidadeChamada instanceof AcessoMetodo ||
                entidadeChamada instanceof AcessoMetodoOuPropriedade
            ) {
                const objetoAcesso = entidadeChamada.objeto;

                // Verifica se o objeto do método é um literal numérico
                if (objetoAcesso instanceof Literal && typeof objetoAcesso.valor === 'number') {
                    // Cria um novo literal com o sinal aplicado
                    const novoLiteral = new Literal(
                        objetoAcesso.hashArquivo,
                        objetoAcesso.linha,
                        expressao.operador.tipo === tiposDeSimbolos.SUBTRACAO
                            ? -objetoAcesso.valor
                            : +objetoAcesso.valor
                    );

                    // Cria um novo acesso com o literal modificado
                    let novoAcesso: AcessoMetodo | AcessoMetodoOuPropriedade;
                    if (entidadeChamada instanceof AcessoMetodo) {
                        novoAcesso = new AcessoMetodo(
                            entidadeChamada.hashArquivo,
                            novoLiteral,
                            entidadeChamada.nomeMetodo,
                            entidadeChamada.tipoRetornoMetodo
                        );
                    } else {
                        novoAcesso = new AcessoMetodoOuPropriedade(
                            entidadeChamada.hashArquivo,
                            novoLiteral,
                            entidadeChamada.simbolo
                        );
                    }

                    // Cria uma nova Chamada com o acesso modificado
                    const novaChamada = new Chamada(
                        expressao.operando.hashArquivo,
                        novoAcesso,
                        expressao.operando.argumentos
                    );

                    // Avalia a nova chamada
                    return this.avaliar(novaChamada);
                }
            }
        }

        // Para outros casos, usa o comportamento padrão
        return super.visitarExpressaoUnaria(expressao);
    }

    override async visitarExpressaoVetor(expressao: Vetor): Promise<any> {
        // Delega ao interpretador base para processar o vetor
        const vetor = await super.visitarExpressaoVetor(expressao);

        // Adiciona referência no montão (comportamento específico deste interpretador)
        const enderecoVetorMontao = this.montao.adicionarReferencia(vetor);
        this.pilhaEscoposExecucao.registrarReferenciaMontao(enderecoVetorMontao);
        return new ReferenciaMontao(enderecoVetorMontao);
    }

    /**
     * Executa o último escopo empilhado no topo na pilha de escopos do interpretador.
     * Esse método pega exceções, mas apenas as devolve.
     *
     * O tratamento das exceções é feito de acordo com o bloco chamador.
     * Por exemplo, em `tente ... pegue ... finalmente`, a exceção é capturada e tratada.
     * Em outros blocos, pode ser desejável ter o erro em tela.
     * @param manterAmbiente Se verdadeiro, ambiente do topo da pilha de escopo é copiado para o ambiente imediatamente abaixo.
     * @returns O resultado da execução do escopo, se houver.
     */
    override executarUltimoEscopo(manterAmbiente = false): any {
        const ultimoEscopo = this.pilhaEscoposExecucao.topoDaPilha();
        // O escopo de nível superior fica logo acima do escopo global.
        const ehEscopoRaiz = this.pilhaEscoposExecucao.elementos() <= 2;
        let retornoExecucao: ResultadoParcialInterpretadorInterface | undefined = undefined;

        // Substitui o `finally` original: precisa rodar em toda saída (sucesso, erro síncrono
        // ou rejeição assíncrona), então é chamado explicitamente em cada um desses três casos
        // abaixo, nunca implicitamente — não há `finally` de verdade quando não se usa `await`.
        const finalizar = (): void => {
            const escopoFinalizado = this.pilhaEscoposExecucao.removerUltimo();
            const escopoAnterior = this.pilhaEscoposExecucao.topoDaPilha();

            if (
                manterAmbiente ||
                (retornoExecucao && retornoExecucao.valorRetornado.preservarEscopo === true)
            ) {
                escopoAnterior.espacoMemoria.valores = Object.assign(
                    escopoAnterior.espacoMemoria.valores,
                    ultimoEscopo.espacoMemoria.valores
                );

                escopoAnterior.espacoMemoria.enderecosMontao = new Set([
                    ...escopoAnterior.espacoMemoria.enderecosMontao,
                    ...ultimoEscopo.espacoMemoria.enderecosMontao,
                ]);
            } else {
                this.montao.excluirReferencias(...escopoFinalizado.espacoMemoria.enderecosMontao);
            }
        };

        const tratarErro = (erro: any): any => {
            try {
                const declaracaoAtual = ultimoEscopo.declaracoes[ultimoEscopo.declaracaoAtual];
                this.registrarErro(erro, declaracaoAtual?.linha, declaracaoAtual?.hashArquivo, ehEscopoRaiz);
                // Apenas o escopo raiz encerra a execução com o erro registrado.
                // Escopos internos (blocos, laços, corpos de funções) propagam o erro,
                // para que a execução não continue após a falha.
                if (ehEscopoRaiz && !this.emDeclaracaoTente) {
                    return undefined;
                }
                return Promise.reject(erro);
            } finally {
                finalizar();
            }
        };

        const proximaDeclaracao = (): any => {
            if (
                (retornoExecucao && retornoExecucao.valorRetornado instanceof Quebra) ||
                ultimoEscopo.declaracaoAtual >= ultimoEscopo.declaracoes.length
            ) {
                finalizar();
                return retornoExecucao;
            }

            const declaracaoAtual = ultimoEscopo.declaracoes[ultimoEscopo.declaracaoAtual];
            this.linhaDeclaracaoAtual = declaracaoAtual.linha;
            this.hashArquivoDeclaracaoAtual = declaracaoAtual.hashArquivo;

            return encadear(this.executar(declaracaoAtual), (resultado: any) => {
                retornoExecucao = resultado;
                ultimoEscopo.declaracaoAtual++;
                return proximaDeclaracao();
            });
        };

        try {
            const resultadoOuPromise = proximaDeclaracao();
            return resultadoOuPromise instanceof Promise
                ? resultadoOuPromise.catch(tratarErro)
                : resultadoOuPromise;
        } catch (erro: any) {
            return tratarErro(erro);
        }
    }

    async visitarExpressaoTuplaN(expressao: TuplaN): Promise<any> {
        return super.visitarExpressaoTuplaN(expressao);
    }

    /**
     * Método que efetivamente inicia o processo de interpretação.
     * @param declaracoes Um vetor de declarações gerado pelo Avaliador Sintático.
     * @param manterAmbiente Se ambiente de execução (variáveis, classes, etc.) deve ser mantido. Normalmente usado
     *                       pelo modo REPL (LAIR).
     * @returns Um objeto com o resultado da interpretação.
     */
    override async interpretar(
        declaracoes: Declaracao[],
        manterAmbiente?: boolean
    ): Promise<RetornoInterpretadorInterface> {
        this.montao = new Montao();
        const resultados = await super.interpretar(declaracoes, manterAmbiente);
        if (resultados.resultado.length > 0) {
            const ultimoResultado = resultados.resultado[resultados.resultado.length - 1];

            if (
                ultimoResultado &&
                ultimoResultado.valorRetornado instanceof RetornoQuebra &&
                ultimoResultado.valorRetornado.valor instanceof ReferenciaMontao
            ) {
                const ultimaDeclaracao = declaracoes[declaracoes.length - 1];
                ultimoResultado.valorRetornado.valor = this.montao.obterReferencia(
                    ultimaDeclaracao.hashArquivo,
                    ultimaDeclaracao.linha,
                    ultimoResultado.valorRetornado.valor.endereco
                );
            }
        }

        return resultados;
    }
}
